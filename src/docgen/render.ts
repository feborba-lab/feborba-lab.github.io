/**
 * The template language of the proposal documents: {{ path | filter }} is
 * escaped, {{{ path }}} is raw, {{#each list}}…{{/each}} repeats. Plus the
 * computation of calculated fields, line by line and then for the document.
 */
import { evaluate, parse, type Scope } from '../formula/engine.ts';

export const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const filters: Record<string, (v: unknown) => string> = {
  brl: (v) => brl.format(Number(v)).replace(/ /g, ' '),
  fixed: (v) => Number(v).toFixed(2),
  pct: (v) => `${String(v).replace('.', ',')}%`,
  int: (v) => new Intl.NumberFormat('pt-BR').format(Number(v)),
};

const lookup = (scope: Scope, path: string): unknown => path.split('.').reduce<unknown>((cur, k) => (cur && typeof cur === 'object' ? (cur as Scope)[k] : undefined), scope);

const value = (scope: Scope, expr: string): string => {
  const [path, ...fs] = expr.split('|').map((s) => s.trim());
  let out: unknown = lookup(scope, path!);
  let text = '';
  if (fs.length === 0) text = String(out);
  for (const f of fs) { const fn = filters[f]; text = fn ? fn(out) : `{{unknown filter ${f}}}`; out = text; }
  return text;
};

export function render(tpl: string, scope: Scope): string {
  let out = '';
  let i = 0;
  while (i < tpl.length) {
    const open = tpl.indexOf('{{', i);
    if (open < 0) { out += tpl.slice(i); break; }
    out += tpl.slice(i, open);
    if (tpl.startsWith('{{{', open)) {
      const close = tpl.indexOf('}}}', open);
      out += value(scope, tpl.slice(open + 3, close));
      i = close + 3;
      continue;
    }
    const close = tpl.indexOf('}}', open);
    const tag = tpl.slice(open + 2, close).trim();
    if (tag.startsWith('#each ')) {
      const name = tag.slice(6).trim();
      const end = tpl.indexOf('{{/each}}', close);
      const body = tpl.slice(close + 2, end);
      const list = lookup(scope, name);
      if (Array.isArray(list)) out += list.map((row, n) => render(body, { ...scope, ...(row as Scope), n: n + 1 })).join('');
      i = end + '{{/each}}'.length;
      continue;
    }
    out += escapeHtml(value(scope, tag));
    i = close + 2;
  }
  return out;
}

export interface Line { sku: string; description: string; qty: number; unit_price: number; discount: number; ipi: number; cost: number }
export interface Quote {
  id: string; client: string; city: string; date: string; seller: string;
  lines: Line[];
  freight_mode: 'CIF' | 'FOB'; freight_per_ton: number; min_freight: number; tons: number;
  installments: number; monthly_rate: number;
}
export interface Calc { line: Array<[string, string]>; doc: Array<[string, string]> }

export interface Computed { lines: Array<Line & Record<string, unknown>>; doc: Record<string, unknown>; error: string | null }

export function compute(q: Quote, calc: Calc): Computed {
  try {
    const lines = q.lines.map((l) => {
      const row: Scope = { ...l };
      for (const [name, f] of calc.line) row[name] = evaluate(parse(f), { ...q, ...row });
      return row as Line & Record<string, unknown>;
    });
    const doc: Scope = { ...q, lines };
    for (const [name, f] of calc.doc) doc[name] = evaluate(parse(f), doc);
    return { lines, doc, error: null };
  } catch (e) {
    return { lines: [], doc: {}, error: (e as Error).message };
  }
}
