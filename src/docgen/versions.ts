/**
 * What the model produced for "generate the proposal document" under each
 * version of the skill. v0 is the model with no skill. Each later version
 * adds the rules learned from the failures of the one before, which is how
 * the real skill grew.
 */
import { bi, type Bi } from '../content/text.ts';
import type { Calc } from './render.ts';

export interface Version {
  id: 'v0' | 'v1' | 'v2' | 'v3';
  label: Bi;
  /** Rules this version added to the skill, as written in SKILL.md. */
  adds: string[];
  calc: Calc;
  template: string;
  css: string;
}

const baseCss = `
* { box-sizing: border-box; }
body { font: 10.5px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1c2a24; margin: 0; background: #fff; }
.doc { padding: 26px 30px 30px; }
.top { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; padding-bottom: 16px; border-bottom: 3px solid #17402f; }
.brand { display: flex; align-items: center; gap: 10px; }
.mark { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: #17402f; color: #f2d48a; font-weight: 700; font-size: 14px; letter-spacing: .5px; }
.brand strong { display: block; font-size: 15px; color: #17402f; }
.brand small { color: #6b7a72; }
.title { text-align: right; }
.title .kind { margin: 0; color: #6b7a72; font-size: 10px; }
.title .num { margin: 0; font-size: 22px; font-weight: 700; color: #17402f; letter-spacing: -.3px; }
.title .meta { margin: 2px 0 0; color: #6b7a72; }
.parties { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: 1px; background: #dfe5e0; border: 1px solid #dfe5e0; margin: 16px 0 18px; }
.parties > div { background: #f6f8f6; padding: 8px 10px; }
.lbl { margin: 0 0 2px; color: #6b7a72; font-size: 9px; }
.big { margin: 0; font-weight: 700; font-size: 11.5px; }
.parties p:last-child:not(.big) { margin: 0; color: #4a5a52; }
table { width: 100%; border-collapse: collapse; }
.items th { text-align: left; font-weight: 600; font-size: 9.5px; color: #fff; background: #17402f; padding: 6px 6px; }
.items td { border-bottom: 1px solid #e3e8e4; padding: 5px 6px; vertical-align: top; }
.items tbody tr:nth-child(even) td { background: #f7f9f7; }
.items td.i { color: #8a968f; width: 22px; }
.items td small { display: block; color: #8a968f; font-size: 9px; }
td.n, th.n { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.close { display: grid; grid-template-columns: 1fr 44%; gap: 22px; margin-top: 16px; align-items: start; }
.plan td { padding: 3px 0; border-bottom: 1px dotted #cfd8d2; }
.approval { margin: 10px 0 0; padding: 6px 8px; border-left: 3px solid #b8892b; background: #fbf6e9; color: #5d4614; }
.totals td { padding: 4px 8px; }
.totals tr td:first-child { color: #4a5a52; }
.totals tr.grand td { background: #17402f; color: #fff; font-weight: 700; font-size: 13px; padding: 8px; }
.totals tr.grand td:first-child { color: #f2d48a; }
.sign { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 34px; color: #6b7a72; font-size: 9.5px; }
.sign div { border-top: 1px solid #9aa79f; padding-top: 4px; }
`;

const printCss = `
@page { size: A4; margin: 14mm 12mm 16mm; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
.close, .sign { break-inside: avoid; }
td.desc { width: 38%; }
`;

const tpl = (client: string, money: string): string => `<div class="doc">
<header class="top"><div class="brand"><span class="mark">CF</span><div><strong>Campo Forte</strong><small>Insumos agrícolas · empresa fictícia</small></div></div>
<div class="title"><p class="kind">Proposta comercial</p><p class="num">{{ id }}</p><p class="meta">Emitida em {{ date }} · válida por 15 dias</p></div></header>
<section class="parties">
<div><p class="lbl">Cliente</p><p class="big">${client}</p><p>{{ city }}</p></div>
<div><p class="lbl">Entrega</p><p class="big">Frete {{ freight_mode }}</p><p>{{ tons | int }} t estimadas</p></div>
<div><p class="lbl">Pagamento</p><p class="big">{{ installments }}x</p><p>a cada 30 dias</p></div>
<div><p class="lbl">Consultora</p><p class="big">{{ seller }}</p><p>Campo Forte</p></div>
</section>
<table class="items"><thead><tr><th>#</th><th>Produto</th><th class="n">Qtd.</th><th class="n">Preço lista</th><th class="n">Desc.</th><th class="n">Líquido</th><th class="n">IPI</th><th class="n">Total</th></tr></thead>
<tbody>{{#each lines}}<tr><td class="i">{{ n }}</td><td class="desc">{{ description }}<small>{{ sku }}</small></td><td class="n">{{ qty | int }}</td><td class="n">{{ unit_price | ${money} }}</td><td class="n">{{ disc | pct }}</td><td class="n">{{ net_price | ${money} }}</td><td class="n">{{ ipi | pct }}</td><td class="n">{{ total | ${money} }}</td></tr>{{/each}}</tbody></table>
<section class="close">
<div><p class="lbl">Condições de pagamento</p>
<table class="plan">
<tr><td>Parcelas de</td><td class="n">{{ installment | ${money} }}</td></tr>
<tr><td>Última parcela</td><td class="n">{{ last_installment | ${money} }}</td></tr>
<tr><td>Preço médio por tonelada</td><td class="n">{{ price_per_ton | ${money} }}</td></tr>
</table>
<p class="approval">{{ approval }}</p></div>
<table class="totals">
<tr data-k="subtotal"><td>Produtos</td><td class="n">{{ subtotal | ${money} }}</td></tr>
<tr data-k="ipi"><td>IPI</td><td class="n">{{ ipi_total | ${money} }}</td></tr>
<tr data-k="freight"><td>Frete {{ freight_mode }}</td><td class="n">{{ freight | ${money} }}</td></tr>
<tr data-k="finance"><td>Encargo do parcelamento</td><td class="n">{{ finance | ${money} }}</td></tr>
<tr data-k="total" class="grand"><td>Total</td><td class="n">{{ total | ${money} }}</td></tr>
</table>
</section>
<footer class="sign"><div>Campo Forte Insumos Agrícolas</div><div>Aceite do cliente</div></footer>
</div>`;

type F = Array<[string, string]>;

/** The calculated fields, from the line to the document. Each version fixes what the one before got wrong. */
const calc = (o: { pct: boolean; round: boolean; guard: boolean }): Calc => {
  const r = (e: string): string => (o.round ? `ROUND(${e}, 2)` : e);
  const div = (cond: string, e: string, otherwise: string): string => (o.guard ? `IF(${cond}, ${e}, ${otherwise})` : e);
  const pct = (x: string): string => (o.pct ? `${x} / 100` : x);
  const line: F = [
    ['vol_disc', 'IF(qty >= 100, 5, IF(qty >= 50, 3, 0))'],
    ['disc', 'MIN(discount + vol_disc, 12)'],
    ['net_price', r(`unit_price * (1 - ${pct('disc')})`)],
    ['total', r('qty * net_price')],
    ['ipi_value', r('total * ipi / 100')],
    ['cost_total', r('qty * cost')],
  ];
  const doc: F = [
    ['subtotal', 'SUM(lines.total)'],
    ['ipi_total', 'SUM(lines.ipi_value)'],
    ['freight', `IF(freight_mode == "CIF", MAX(min_freight, ${r('tons * freight_per_ton')}), 0)`],
    ['finance', `IF(installments > 1, ${r('(subtotal + ipi_total + freight) * monthly_rate / 100 * (installments - 1) / 2')}, 0)`],
    ['total', r('subtotal + ipi_total + freight + finance')],
    ['installment', div('installments > 0', r('total / installments'), 'total')],
    ['last_installment', r('total - installment * (installments - 1)')],
    ['price_per_ton', div('tons > 0', r('total / tons'), '0')],
    ['margin', div('subtotal > 0', o.round ? 'ROUND((subtotal - SUM(lines.cost_total)) / subtotal * 100, 1)' : '(subtotal - SUM(lines.cost_total)) / subtotal * 100', '0')],
    ['approval', 'IF(MAX(lines.disc) > 10 || margin < 18, "Sujeita à aprovação da diretoria: desconto acima de 10% ou margem abaixo de 18%.", "Dentro da alçada comercial: não precisa de aprovação.")'],
  ];
  return { line, doc };
};

export const versions: Version[] = [
  {
    id: 'v0', label: bi('No skill', 'Sem skill'), adds: [],
    calc: calc({ pct: false, round: false, guard: false }),
    template: tpl('{{{ client }}}', 'fixed'), css: baseCss,
  },
  {
    id: 'v1', label: bi('Skill v1', 'Skill v1'),
    adds: [
      'Discount and tax fields hold percentages from 0 to 100. Divide by 100 in every formula that uses them.',
      'Show money only through the brl filter (R$ 1.234,56). Never toFixed, never a bare number.',
    ],
    calc: calc({ pct: true, round: false, guard: false }),
    template: tpl('{{{ client }}}', 'brl'), css: baseCss,
  },
  {
    id: 'v2', label: bi('Skill v2', 'Skill v2'),
    adds: [
      'Round every money value to 2 places where it is computed, and add the rounded values. What the reader sums on paper must equal the total, and the installments must add up to it too: the last one takes the leftover cents.',
      'Guard every division: IF(divisor > 0, …, fallback).',
      'Data from the CRM goes through {{ }}, which escapes it. Triple braces are for HTML we wrote ourselves, never for a field.',
    ],
    calc: calc({ pct: true, round: true, guard: true }),
    template: tpl('{{ client }}', 'brl'), css: baseCss,
  },
  {
    id: 'v3', label: bi('Skill v3', 'Skill v3'),
    adds: [
      'Every document is printed. Declare @page A4 with margins, repeat the table header on each page (thead as table-header-group), never split a row, keep the totals block together.',
      'Give the description column a fixed width so long product names wrap instead of pushing numbers off the page.',
    ],
    calc: calc({ pct: true, round: true, guard: true }),
    template: tpl('{{ client }}', 'brl'), css: baseCss + printCss,
  },
];

/** The skill file as of a version: the frontmatter plus every rule added up to it. */
export function skillAt(v: Version['id']): string {
  const upto = versions.slice(0, versions.findIndex((x) => x.id === v) + 1).flatMap((x) => x.adds);
  if (!upto.length) return '';
  return `---
name: proposal-documents
description: Use when generating or changing a quote, proposal or order document: HTML/CSS templates, calculated fields and the formulas behind them.
---

# Proposal documents

${upto.map((r, i) => `${i + 1}. ${r}`).join('\n')}
`;
}

export const versionLabel = (id: Version['id']): Bi => versions.find((v) => v.id === id)!.label;
