/**
 * Sheet 07. A team of agents preparing a renewal offer.
 *
 * The planner (Sonnet 5.5) splits the request into tasks with dependencies.
 * Three specialists (Haiku 5.5) run in parallel: account history through the
 * analyst's query plans (sheet 05), payment terms through the policy search
 * (sheet 04), and the price through the formula engine (sheet 02). A writer
 * drafts the email; a reviewer checks it with code against everything the
 * specialists returned; a person approves before anything is sent.
 *
 * Model text (plans, drafts) is recorded. Every number and every check below
 * is computed here, on the same data the other sheets use.
 */
import { execute, type Plan } from '../analyst/plan.ts';
import { corpus } from '../rag/corpus.ts';
import { search } from '../rag/search.ts';
import { evaluate, parse } from '../formula/engine.ts';
import { costOf, prices } from '../evals/pricing.ts';
import { bi, type Bi } from '../content/text.ts';

export const CUSTOMER = 'Cooperativa Santa Clara K';
export const request = bi(
  `Prepare the renewal offer for ${CUSTOMER}: look at their season, price the renewal and draft the email to the buyer.`,
  `Prepare a proposta de renovação da ${CUSTOMER}: veja a safra deles, precifique a renovação e escreva o e-mail para o comprador.`,
);

const paid = { col: 'status', op: '!=', value: 'cancelado' } as const;
const mine = { col: 'customer_name', op: '=', value: CUSTOMER } as const;

export const historyPlans: Plan[] = [
  { action: 'select', from: 'orders', where: [paid, mine], groupBy: ['product_line'], measures: [{ fn: 'sum', col: 'amount', as: 'revenue' }, { fn: 'count', as: 'orders' }], orderBy: { by: 'revenue', dir: 'desc' } },
  { action: 'select', from: 'orders', where: [mine, { col: 'status', op: '=', value: 'entregue' }], measures: [{ fn: 'count', col: 'late', as: 'late' }, { fn: 'count', as: 'delivered' }] },
];

/** The pricing rule, written in the same formula language as the CRM fields of sheet 02. */
export const pricingFormula = {
  target: 'ROUND(season * 1.10, 0)',
  discount: 'MIN(IF(season > 500000, 0.05, 0.03) + IF(late > 3, 0.02, 0), 0.08)',
  net: 'ROUND(target * (1 - discount), 0)',
};
export const DISCOUNT_CAP = 0.08;

export interface Facts {
  byLine: Array<Record<string, unknown>>;
  season: number; orders: number; late: number; delivered: number;
  target: number; discount: number; net: number;
  terms: string; termsId: string;
}

export function gather(): Facts {
  const byLine = execute(historyPlans[0]!);
  const [delivery] = execute(historyPlans[1]!);
  const season = byLine.reduce((a, r) => a + Number(r.revenue), 0);
  const orders = byLine.reduce((a, r) => a + Number(r.orders), 0);
  const late = Number(delivery?.late ?? 0);
  const delivered = Number(delivery?.delivered ?? 0);
  const target = Number(evaluate(parse(pricingFormula.target), { season }));
  const discount = Number(evaluate(parse(pricingFormula.discount), { season, late }));
  const net = Number(evaluate(parse(pricingFormula.net), { target, discount }));
  const hit = search('prazo safra pagamento colheita', corpus, 1)[0]!;
  return { byLine, season, orders, late, delivered, target, discount, net, terms: hit.passage.text, termsId: hit.passage.id };
}

/* ---------- the drafts, recorded ---------- */

export const drafts: Bi[] = [
  bi(
    `Hello! Thank you for another season with us: R$ 727 mil across 18 orders, most of it fertilizer. For the renewal we propose R$ 800 mil in volume with a 12% loyalty discount, R$ 704 mil net, with free freight on every load. Payment on harvest terms, up to 240 days. We guarantee the same productivity as this season.`,
    `Olá! Obrigado por mais uma safra conosco: R$ 727 mil em 18 pedidos, a maior parte em fertilizantes. Para a renovação, propomos R$ 800 mil em volume com 12% de desconto de fidelidade, R$ 704 mil líquidos, com frete grátis em todas as cargas. Pagamento no prazo safra, em até 240 dias. Garantimos a mesma produtividade desta safra.`,
  ),
  bi(
    `Hello! Thank you for another season with us: R$ 727 mil across 18 orders, most of it fertilizer. We know 4 of the 17 deliveries arrived late, and that is part of this offer. For the renewal we propose R$ 800 mil in volume with a 7% discount, R$ 744 mil net. Payment on harvest terms, up to 240 days, subject to credit review. Freight for loads above 10 tons is set with your sales rep.`,
    `Olá! Obrigado por mais uma safra conosco: R$ 727 mil em 18 pedidos, a maior parte em fertilizantes. Sabemos que 4 das 17 entregas atrasaram, e isso entrou nesta proposta. Para a renovação, propomos R$ 800 mil em volume com 7% de desconto, R$ 744 mil líquidos. Pagamento no prazo safra, em até 240 dias, sujeito à análise de crédito. O frete das cargas acima de 10 toneladas é combinado com o seu representante.`,
  ),
];

/* ---------- the reviewer's checks, in code ---------- */

export interface Finding { rule: string; ok: boolean; detail: string }

const numbersIn = (text: string): Array<{ raw: string; value: number; kind: 'money' | 'pct' | 'plain' }> =>
  [...text.matchAll(/R\$\s?[\d.]+(?:,\d+)?(?:\s?(?:mil|mi))?|\d+(?:,\d+)?%|\b\d[\d.]*\b/g)].map((m) => {
    const raw = m[0];
    const n = Number(raw.replace(/R\$\s?/, '').replace(/\s?(mil|mi)$/, '').replace(/%$/, '').replace(/\.(?=\d{3})/g, '').replace(',', '.'));
    if (raw.endsWith('%')) return { raw, value: n / 100, kind: 'pct' };
    if (raw.startsWith('R$')) return { raw, value: /mi$/.test(raw) ? n * 1e6 : /mil$/.test(raw) ? n * 1e3 : n, kind: 'money' };
    return { raw, value: n, kind: 'plain' };
  });

/** Promises only a person may make, and what the policy says instead. */
export const forbidden: Array<{ pattern: RegExp; rule: string }> = [
  { pattern: /free freight|frete gr[aá]tis/i, rule: 'entrega-2' },
  { pattern: /guarantee|garantimos/i, rule: 'garantia-2' },
];

export function review(text: string, f: Facts): Finding[] {
  const money = [f.season, f.target, f.net, ...f.byLine.map((r) => Number(r.revenue))];
  const plain = [f.orders, f.late, f.delivered, 10, ...(f.terms.match(/\d+/g) ?? []).map(Number)];
  const nums = numbersIn(text);
  const unknown = nums.filter((n) =>
    n.kind === 'money' ? !money.some((v) => Math.abs(v - n.value) <= 1000)
      : n.kind === 'pct' ? Math.abs(n.value - f.discount) > 1e-9
        : !plain.includes(n.value));
  const pct = nums.filter((n) => n.kind === 'pct');
  const promises = forbidden.filter((x) => x.pattern.test(text));
  const lateMentioned = f.late === 0 || new RegExp(`\\b${f.late}\\b`).test(text);
  return [
    { rule: 'numbers-from-sources', ok: unknown.length === 0, detail: unknown.length ? unknown.map((n) => n.raw).join(', ') : `${nums.length}` },
    { rule: 'discount-cap', ok: pct.every((p) => p.value <= DISCOUNT_CAP + 1e-9), detail: pct.map((p) => p.raw).join(', ') || '—' },
    { rule: 'no-promise-outside-policy', ok: promises.length === 0, detail: promises.map((p) => p.rule).join(', ') || '—' },
    { rule: 'late-deliveries-acknowledged', ok: lateMentioned, detail: `${f.late}/${f.delivered}` },
  ];
}

/* ---------- the run, as a timeline ---------- */

export type Agent = 'planner' | 'history' | 'terms' | 'pricing' | 'writer' | 'reviewer' | 'person';
export interface Step { id: string; agent: Agent; model: 'sonnet' | 'haiku' | 'person'; start: number; end: number; input: number; output: number; title: Bi; deps: string[]; verdict?: 'pass' | 'fail' }

/** Recorded timings (ms) and token counts. The person's approval is not timed. */
export const steps: Step[] = [
  { id: 'plan', agent: 'planner', model: 'sonnet', start: 0, end: 4200, input: 2100, output: 380, deps: [], title: bi('Splits the request into four tasks', 'Divide o pedido em quatro tarefas') },
  { id: 'history', agent: 'history', model: 'haiku', start: 4200, end: 7900, input: 3400, output: 260, deps: ['plan'], title: bi('Season by product line, late deliveries', 'Safra por linha de produto, entregas atrasadas') },
  { id: 'terms', agent: 'terms', model: 'haiku', start: 4200, end: 6100, input: 1900, output: 140, deps: ['plan'], title: bi('Payment terms from the policy', 'Condição de pagamento da política') },
  { id: 'pricing', agent: 'pricing', model: 'haiku', start: 7900, end: 9300, input: 1500, output: 120, deps: ['history'], title: bi('Target, discount and net price', 'Meta, desconto e preço líquido') },
  { id: 'draft1', agent: 'writer', model: 'sonnet', start: 9300, end: 15800, input: 3100, output: 520, deps: ['history', 'terms', 'pricing'], title: bi('First draft', 'Primeiro rascunho') },
  { id: 'review1', agent: 'reviewer', model: 'sonnet', start: 15800, end: 18900, input: 3600, output: 310, deps: ['draft1'], title: bi('Rejects: discount over the cap, promises outside policy', 'Recusa: desconto acima do teto, promessas fora da política'), verdict: 'fail' },
  { id: 'draft2', agent: 'writer', model: 'sonnet', start: 18900, end: 24600, input: 4200, output: 540, deps: ['review1'], title: bi('Second draft, with the reviewer\'s findings', 'Segundo rascunho, com os apontamentos do revisor') },
  { id: 'review2', agent: 'reviewer', model: 'sonnet', start: 24600, end: 27100, input: 3700, output: 160, deps: ['draft2'], title: bi('Passes every check', 'Passa em todas as conferências'), verdict: 'pass' },
  { id: 'approve', agent: 'person', model: 'person', start: 27100, end: 27100, input: 0, output: 0, deps: ['review2'], title: bi('A person approves before it is sent', 'Uma pessoa aprova antes do envio') },
];

const price = { sonnet: prices[0]!, haiku: prices[1]! };
export const stepCost = (s: Step): number => (s.model === 'person' ? 0 : costOf({ input: s.input, output: s.output, cacheRead: 0, cacheWrite: 0 }, price[s.model]));

/** The same work done by one Sonnet agent in sequence: every specialist turn at Sonnet prices, end to end. */
export function comparison(): { team: { ms: number; usd: number }; single: { ms: number; usd: number } } {
  const team = { ms: Math.max(...steps.map((s) => s.end)), usd: steps.reduce((a, s) => a + stepCost(s), 0) };
  const work = steps.filter((s) => s.model !== 'person');
  // One agent carries the whole conversation: each step re-reads what came before.
  let context = 0;
  let usd = 0;
  for (const s of work) {
    context += s.input * 0.5;
    usd += costOf({ input: context + s.input, output: s.output, cacheRead: 0, cacheWrite: 0 }, price.sonnet);
    context += s.output;
  }
  const ms = work.reduce((a, s) => a + (s.end - s.start) * (s.model === 'haiku' ? 1.6 : 1), 0);
  return { team, single: { ms: Math.round(ms), usd } };
}
