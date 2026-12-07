/** The test suite every version of the skill is run against. */
import { bi, type Bi } from '../content/text.ts';
import { parse, refs, FormulaError } from '../formula/engine.ts';
import { compute, render, type Quote } from './render.ts';
import type { Version } from './versions.ts';

export interface CheckResult { id: string; label: Bi; pass: boolean; detail?: string | undefined }

const MONEY = /R\$ -?\d{1,3}(?:\.\d{3})*,\d{2}/g;
const parseMoney = (s: string): number => Number(s.replace('R$ ', '').replace(/\./g, '').replace(',', '.'));

export interface Output { html: string; computed: ReturnType<typeof compute> }

export function produce(v: Version, q: Quote): Output {
  const computed = compute(q, v.calc);
  const html = computed.error ? '' : render(v.template, computed.doc);
  return { html, computed };
}

export function check(v: Version, q: Quote, out: Output = produce(v, q)): CheckResult[] {
  const { html, computed } = out;
  const known = new Set([...Object.keys(q), ...Object.keys(q.lines[0] ?? {}), ...v.calc.line.map(([n]) => n), ...v.calc.doc.map(([n]) => n)]);
  let parseErr = '';
  for (const [name, f] of [...v.calc.line, ...v.calc.doc]) {
    try {
      const unknown = refs(parse(f)).find((p) => !known.has(p[0]!));
      if (unknown) parseErr = `${name}: unknown field ${unknown.join('.')}`;
    } catch (e) { parseErr = `${name}: ${(e as FormulaError).message}`; }
  }

  const nums = [...computed.lines.map((l) => l.total), ...Object.values(computed.doc)].filter((x): x is number => typeof x === 'number');
  const linesOk = computed.lines.every((l) => typeof l.total === 'number' && l.total >= 0 && l.total <= l.qty * l.unit_price + 0.0051);

  // Reconcile what a reader sees: the printed line totals add up to the products total, the totals block
  // adds up to the grand total, and the installments add up to it as well.
  const rows = [...html.matchAll(/<tr><td class="i">\d+<\/td>[\s\S]*?<\/tr>/g)].map((m) => m[0]);
  const shownLine = rows.map((r) => [...r.matchAll(MONEY)].at(-1)?.[0]);
  const shown = (k: string): number | null => {
    const m = new RegExp(`<tr data-k="${k}"[^>]*>[\\s\\S]*?(R\\$ -?[\\d.]+,\\d{2})`).exec(html);
    return m ? parseMoney(m[1]!) : null;
  };
  const planned = [...(/<table class="plan">([\s\S]*?)<\/table>/.exec(html)?.[1] ?? '').matchAll(MONEY)].map((m) => parseMoney(m[0]));
  let reconciles = false;
  const [subtotal, ipi, freight, finance, total] = ['subtotal', 'ipi', 'freight', 'finance', 'total'].map(shown);
  if (shownLine.length && shownLine.every(Boolean) && [subtotal, ipi, freight, finance, total].every((x) => x !== null) && planned.length >= 2) {
    const n = Number(q.installments) || 1;
    const sumLines = shownLine.reduce((s, x) => s + parseMoney(x!), 0);
    const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.005;
    reconciles = near(sumLines, subtotal!) && near(subtotal! + ipi! + freight! + finance!, total!) && near(planned[0]! * (n - 1) + planned[1]!, total!);
  }

  const moneyCells = [...html.matchAll(/<td class="n">([^<]*)<\/td>/g)].map((m) => m[1]!).filter((t) => !/^\d+(?:\.\d{3})*$/.test(t) && !t.endsWith('%'));
  const longDoc = q.lines.length > 18;
  const printRules = /@page[^{]*\{[^}]*size:\s*A4/.test(v.css) && /thead\s*\{[^}]*table-header-group/.test(v.css) && /tr\s*\{[^}]*break-inside:\s*avoid/.test(v.css);

  return [
    { id: 'formulas', label: bi('Every formula parses and reads known fields', 'Toda fórmula é válida e lê campos que existem'), pass: !parseErr && !computed.error, detail: parseErr || computed.error || undefined },
    { id: 'finite', label: bi('No NaN or Infinity anywhere', 'Nenhum NaN ou Infinity'), pass: !computed.error && nums.every(Number.isFinite) && !/NaN|Infinity|undefined/.test(html) },
    { id: 'bounds', label: bi('Each line total between zero and quantity × price', 'Total de cada linha entre zero e quantidade × preço'), pass: !computed.error && linesOk },
    { id: 'reconcile', label: bi('The printed numbers add up to the printed total', 'Os números impressos somam o total impresso'), pass: reconciles },
    { id: 'money', label: bi('Money in Brazilian format, R$ 1.234,56', 'Dinheiro no formato brasileiro, R$ 1.234,56'), pass: moneyCells.length > 0 && moneyCells.every((t) => /^R\$ -?\d{1,3}(?:\.\d{3})*,\d{2}$/.test(t)) },
    { id: 'escape', label: bi('Customer data cannot inject HTML', 'Dado do cliente não injeta HTML'), pass: !!html && !/<(?:img|script|iframe)\b/i.test(html) },
    { id: 'print', label: bi('Long tables print well: A4, header on every page, no split rows', 'Tabela longa imprime bem: A4, cabeçalho em toda página, linha inteira'), pass: !longDoc || printRules },
  ];
}

export interface Matrix { version: Version['id']; perCase: CheckResult[][]; casesPassed: number; checksPassed: number; checksTotal: number }

export function evaluateVersion(v: Version, quotes: Quote[]): Matrix {
  const perCase = quotes.map((q) => check(v, q));
  const flat = perCase.flat();
  return { version: v.id, perCase, casesPassed: perCase.filter((c) => c.every((x) => x.pass)).length, checksPassed: flat.filter((c) => c.pass).length, checksTotal: flat.length };
}
