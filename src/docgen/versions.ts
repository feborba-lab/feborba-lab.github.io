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
body { font: 11px/1.45 Helvetica, Arial, sans-serif; color: #1d2733; margin: 0; }
.doc { padding: 28px 32px; }
header { display: flex; justify-content: space-between; border-bottom: 2px solid #1d2733; padding-bottom: 10px; margin-bottom: 14px; }
h1 { font-size: 18px; margin: 0; }
.meta { text-align: right; color: #5a6878; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; font-weight: 600; border-bottom: 1px solid #1d2733; padding: 4px 6px; }
td { border-bottom: 1px solid #d7dee6; padding: 4px 6px; }
td.n, th.n { text-align: right; white-space: nowrap; }
.totals { margin-top: 12px; margin-left: auto; width: 46%; }
.totals td { border: 0; padding: 2px 6px; }
.totals tr.grand td { border-top: 2px solid #1d2733; font-weight: 700; font-size: 13px; }
`;

const printCss = `
@page { size: A4; margin: 14mm 12mm 16mm; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
.totals { break-inside: avoid; }
td.desc { width: 46%; }
`;

const tpl = (client: string, money: string): string => `<div class="doc">
<header><div><h1>Proposta comercial {{ id }}</h1><p>Cliente: ${client}</p></div>
<div class="meta">Validade: 15 dias<br>Frete CIF</div></header>
<table><thead><tr><th>#</th><th>Item</th><th class="n">Qtd.</th><th class="n">Unitário</th><th class="n">Desc.</th><th class="n">Total</th></tr></thead>
<tbody>{{#each lines}}<tr><td>{{ n }}</td><td class="desc">{{ description }}</td><td class="n">{{ qty | int }}</td><td class="n">{{ unit_price | ${money} }}</td><td class="n">{{ discount | pct }}</td><td class="n">{{ total | ${money} }}</td></tr>{{/each}}</tbody></table>
<table class="totals">
<tr><td>Subtotal</td><td class="n">{{ subtotal | ${money} }}</td></tr>
<tr><td>Impostos ({{ tax_rate | pct }})</td><td class="n">{{ tax | ${money} }}</td></tr>
<tr><td>Frete</td><td class="n">{{ freight | ${money} }}</td></tr>
<tr class="grand"><td>Total</td><td class="n">{{ total | ${money} }}</td></tr>
<tr><td>Preço por tonelada</td><td class="n">{{ price_per_ton | ${money} }}</td></tr>
</table></div>`;

export const versions: Version[] = [
  {
    id: 'v0', label: bi('No skill', 'Sem skill'), adds: [],
    calc: {
      line: [['total', 'qty * unit_price * (1 - discount)']],
      doc: [['subtotal', 'SUM(lines.total)'], ['tax', 'subtotal * tax_rate / 100'], ['total', 'subtotal + tax + freight'], ['price_per_ton', 'total / tons']],
    },
    template: tpl('{{{ client }}}', 'fixed'), css: baseCss,
  },
  {
    id: 'v1', label: bi('Skill v1', 'Skill v1'),
    adds: [
      'Discount and tax fields hold percentages from 0 to 100. Divide by 100 in every formula that uses them.',
      'Show money only through the brl filter (R$ 1.234,56). Never toFixed, never a bare number.',
    ],
    calc: {
      line: [['total', 'qty * unit_price * (1 - discount / 100)']],
      doc: [['subtotal', 'SUM(lines.total)'], ['tax', 'subtotal * tax_rate / 100'], ['total', 'subtotal + tax + freight'], ['price_per_ton', 'total / tons']],
    },
    template: tpl('{{{ client }}}', 'brl'), css: baseCss,
  },
  {
    id: 'v2', label: bi('Skill v2', 'Skill v2'),
    adds: [
      'Round every money value to 2 places where it is computed, and add the rounded values. What the reader sums on paper must equal the total.',
      'Guard every division: IF(divisor > 0, …, 0).',
      'Data from the CRM goes through {{ }}, which escapes it. Triple braces are for HTML we wrote ourselves, never for a field.',
    ],
    calc: {
      line: [['total', 'ROUND(qty * unit_price * (1 - discount / 100), 2)']],
      doc: [['subtotal', 'SUM(lines.total)'], ['tax', 'ROUND(subtotal * tax_rate / 100, 2)'], ['total', 'subtotal + tax + freight'], ['price_per_ton', 'IF(tons > 0, ROUND(total / tons, 2), 0)']],
    },
    template: tpl('{{ client }}', 'brl'), css: baseCss,
  },
  {
    id: 'v3', label: bi('Skill v3', 'Skill v3'),
    adds: [
      'Every document is printed. Declare @page A4 with margins, repeat the table header on each page (thead as table-header-group), never split a row, keep the totals block together.',
      'Give the description column a fixed width so long product names wrap instead of pushing numbers off the page.',
    ],
    calc: {
      line: [['total', 'ROUND(qty * unit_price * (1 - discount / 100), 2)']],
      doc: [['subtotal', 'SUM(lines.total)'], ['tax', 'ROUND(subtotal * tax_rate / 100, 2)'], ['total', 'subtotal + tax + freight'], ['price_per_ton', 'IF(tons > 0, ROUND(total / tons, 2), 0)']],
    },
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
