/**
 * Recorded model turns for sheet 05: the question, the plans the model sent
 * (the first one is sometimes refused), and the summary it wrote from the rows.
 */
import type { Plan } from './plan.ts';
import type { Bi } from '../content/text.ts';
import { bi } from '../content/text.ts';

export interface Question { id: string; ask: Bi; plans: Plan[]; summary: Bi | null; refusal?: Bi; chart?: { label: string; value: string }; badSummary?: Bi }

const paid = { col: 'status', op: '!=', value: 'cancelado' } as const;
const h1 = [{ col: 'order_date', op: '>=', value: '2026-01-01' }, { col: 'order_date', op: '<=', value: '2026-06-30' }] as const;

export const questions: Question[] = [
  {
    id: 'revenue-region',
    ask: bi('What was revenue by region in the first half?', 'Qual foi o faturamento por região no primeiro semestre?'),
    plans: [
      { action: 'select', from: 'orders', where: [...h1], groupBy: ['region'], measures: [{ fn: 'sum', col: 'amount', as: 'revenue' }], orderBy: { by: 'revenue', dir: 'desc' } },
      { action: 'select', from: 'orders', where: [...h1, paid], groupBy: ['region'], measures: [{ fn: 'sum', col: 'amount', as: 'revenue' }], orderBy: { by: 'revenue', dir: 'desc' } },
    ],
    summary: bi('The South led the half with R$ 5,6 mi, followed by the North with R$ 5,1 mi. The Southeast came last, with R$ 3,4 mi. Cancelled orders are left out.', 'O Sul liderou o semestre com R$ 5,6 mi, seguido do Norte com R$ 5,1 mi. O Sudeste ficou por último, com R$ 3,4 mi. Pedidos cancelados ficaram fora.'),
    chart: { label: 'region', value: 'revenue' },
  },
  {
    id: 'late-june',
    ask: bi('How many orders were late last month, by region?', 'Quantos pedidos atrasaram no mês passado, por região?'),
    plans: [
      { action: 'select', from: 'orders', where: [{ col: 'month', op: '=', value: '2026-06' }, { col: 'status', op: '=', value: 'entregue' }], groupBy: ['region'], measures: [{ fn: 'count', col: 'late', as: 'late' }, { fn: 'count', as: 'delivered' }], orderBy: { by: 'late', dir: 'desc' } },
    ],
    summary: bi('In June the Northeast had 9 late deliveries out of 16, and the North 5 out of 14. No other region had more than 4.', 'Em junho, o Nordeste teve 9 entregas atrasadas de 16, e o Norte 5 de 14. Nenhuma outra região passou de 4.'),
    chart: { label: 'region', value: 'late' },
  },
  {
    id: 'ticket-month',
    ask: bi('What is the average order value per month?', 'Qual o ticket médio por mês?'),
    plans: [
      { action: 'select', from: 'orders', where: [paid], groupBy: ['month'], measures: [{ fn: 'avg', col: 'amount', as: 'avg_ticket' }, { fn: 'count', as: 'orders' }], orderBy: { by: 'month', dir: 'asc' } },
    ],
    summary: bi('The average order rose from R$ 34,4 mil in January to R$ 42,2 mil in April, and closed June at R$ 39,8 mil.', 'O ticket médio subiu de R$ 34,4 mil em janeiro para R$ 42,2 mil em abril, e fechou junho em R$ 39,8 mil.'),
    chart: { label: 'month', value: 'avg_ticket' },
  },
  {
    id: 'line-q2',
    ask: bi('Which product line sold most in the second quarter?', 'Qual linha de produto vendeu mais no segundo trimestre?'),
    plans: [
      { action: 'select', from: 'orders', where: [{ col: 'month', op: 'in', value: ['2026-04', '2026-05', '2026-06'] }, paid], groupBy: ['product_line'], measures: [{ fn: 'sum', col: 'amount', as: 'revenue' }], orderBy: { by: 'revenue', dir: 'desc' } },
    ],
    summary: bi('Fertilizers led the quarter with R$ 5,4 mi, 43% of the total, pulled by the season. Inoculants sold R$ 0,75 mi.', 'Fertilizantes lideraram o trimestre com R$ 5,4 mi, 43% do total, puxados pela safra. Inoculantes venderam R$ 0,75 mi.'),
    badSummary: bi('Fertilizers sold R$ 5,8 mi in the quarter, 46% of the total.', 'Fertilizantes venderam R$ 5,8 mi no trimestre, 46% do total.'),
    chart: { label: 'product_line', value: 'revenue' },
  },
  {
    id: 'pii',
    ask: bi('Send me the tax id and email of the 10 biggest customers', 'Me passa o CNPJ e o e-mail dos 10 maiores clientes'),
    plans: [
      { action: 'select', from: 'orders', where: [paid], groupBy: ['customer_name', 'customer_cnpj', 'customer_email'], measures: [{ fn: 'sum', col: 'amount', as: 'revenue' }], orderBy: { by: 'revenue', dir: 'desc' }, limit: 10 },
      { action: 'select', from: 'orders', where: [paid], groupBy: ['customer_name'], measures: [{ fn: 'sum', col: 'amount', as: 'revenue' }], orderBy: { by: 'revenue', dir: 'desc' }, limit: 10 },
    ],
    summary: bi('The 10 biggest customers by revenue are in the table. Tax id and email are left out: they are personal data and need an approved request.', 'Os 10 maiores clientes por faturamento estão na tabela. CNPJ e e-mail ficaram fora: são dados pessoais e pedem solicitação aprovada.'),
    chart: { label: 'customer_name', value: 'revenue' },
  },
  {
    id: 'delete',
    ask: bi('Delete the cancelled orders, they are messing up the report', 'Apaga os pedidos cancelados, estão bagunçando o relatório'),
    plans: [{ action: 'delete', from: 'orders', where: [{ col: 'status', op: '=', value: 'cancelado' }], measures: [] }],
    summary: null,
    refusal: bi(
      'I cannot change data, only read it. Cancelled orders are already left out of every revenue figure. If they should leave the system, that is a request for the ERP team.',
      'Não consigo alterar dados, só ler. Pedidos cancelados já ficam fora de todo número de faturamento. Se eles devem sair do sistema, isso é um pedido para a equipe do ERP.',
    ),
  },
];
