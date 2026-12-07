/**
 * Sheet: documents. Supplier invoices arrive as text (an OCR layer or an
 * email body). A model extracts fields, each with the position it read it
 * from and a confidence. Code then decides what happens: post to the ERP,
 * send to a person, return to the supplier, or hold for the buyer.
 *
 * The extractions are recorded model output. Everything after them runs here.
 */
import { bi, type Bi } from '../content/text.ts';
import { digits, grounded, parseBrl, validCnpj, validDate } from './validators.ts';

export interface Extracted<T = string> { value: T; at: number; confidence: number; corrected?: boolean }
export interface ItemX { description: Extracted; qty: Extracted; unit_price: Extracted; total: Extracted }
export interface Extraction {
  supplier_name: Extracted; supplier_cnpj: Extracted; invoice_number: Extracted; issue_date: Extracted;
  due_date: Extracted; po_number: Extracted; items: ItemX[]; total: Extracted;
}

export interface Doc { id: string; title: Bi; source: string; extraction: Extraction; story: Bi }

/** The buyer's side: purchase orders and what the warehouse received. */
export const purchaseOrders: Record<string, { cnpj: string; lines: Array<{ match: string; qty: number; price: number; received: number }> }> = {
  '9001': { cnpj: '12345678000195', lines: [{ match: 'NPK', qty: 300, price: 162.4, received: 300 }, { match: 'Ureia', qty: 120, price: 141.9, received: 120 }] },
  '9002': { cnpj: '98765432000198', lines: [{ match: 'Fungicida', qty: 40, price: 512.75, received: 40 }] },
  '9003': { cnpj: '45612378000184', lines: [{ match: 'Semente', qty: 80, price: 389.9, received: 80 }] },
  '9004': { cnpj: '12345678000195', lines: [{ match: 'Calcário', qty: 60, price: 214, received: 60 }] },
  '9005': { cnpj: '45612378000184', lines: [{ match: 'Inoculante', qty: 100, price: 74.5, received: 95 }] },
};

const at = (src: string, v: string, from = 0): number => src.indexOf(v, from);
const f = (src: string, v: string, confidence: number, from = 0): Extracted => ({ value: v, at: at(src, v, from), confidence });

const nfe = (o: { name: string; cnpj: string; nf: string; issue: string; due: string; po: string; items: Array<[string, string, string, string]>; total: string; note?: string }): string =>
`DANFE - DOCUMENTO AUXILIAR DA NOTA FISCAL ELETRONICA
EMITENTE: ${o.name}
CNPJ: ${o.cnpj}    IE: 115.448.920.114
NF-e No ${o.nf}  SERIE 1   EMISSAO: ${o.issue}
DESTINATARIO: Distribuidora Exemplo Ltda (ficticia)
PEDIDO DE COMPRA: ${o.po}
---------------------------------------------------------------
DESCRICAO                         QTD    V.UNIT       V.TOTAL
${o.items.map(([d, q, u, t]) => `${d.padEnd(32)} ${q.padStart(5)}  ${u.padStart(11)}  ${t.padStart(12)}`).join('\n')}
---------------------------------------------------------------
VALOR TOTAL DA NOTA: ${o.total}
VENCIMENTO: ${o.due}
${o.note ?? ''}`.trim();

function build(id: string, title: Bi, story: Bi, o: Parameters<typeof nfe>[0], tweak?: (x: Extraction, src: string) => void): Doc {
  const source = nfe(o);
  const itemsStart = source.indexOf('V.TOTAL');
  let cursor = itemsStart;
  const items: ItemX[] = o.items.map(([d, q, u, t]) => {
    const description = f(source, d, 0.97, cursor); cursor = description.at;
    const qty = f(source, q, 0.95, cursor + d.length);
    const unit_price = f(source, u, 0.95, qty.at);
    const total = f(source, t, 0.95, unit_price.at + u.length);
    cursor = total.at;
    return { description, qty, unit_price, total };
  });
  const extraction: Extraction = {
    supplier_name: f(source, o.name, 0.98),
    supplier_cnpj: f(source, o.cnpj, 0.93),
    invoice_number: f(source, o.nf, 0.97, source.indexOf('NF-e')),
    issue_date: f(source, o.issue, 0.95),
    due_date: f(source, o.due, 0.9, source.indexOf('VENCIMENTO')),
    po_number: f(source, o.po, 0.96, source.indexOf('PEDIDO')),
    items,
    total: f(source, o.total, 0.96, source.indexOf('VALOR TOTAL')),
  };
  tweak?.(extraction, source);
  return { id, title, story, source, extraction };
}

export const inbox: Doc[] = [
  build('nf-4471', bi('Fertilizantes Horizonte, NF 4471', 'Fertilizantes Horizonte, NF 4471'),
    bi('Clean, matches its purchase order line by line.', 'Limpa, bate com o pedido de compra linha a linha.'),
    { name: 'Fertilizantes Horizonte Ltda', cnpj: '12.345.678/0001-95', nf: '4471', issue: '02/12/2026', due: '01/01/2027', po: '9001',
      items: [['Fertilizante NPK 04-14-08 50kg', '300', 'R$ 162,40', 'R$ 48.720,00'], ['Ureia agricola 50kg', '120', 'R$ 141,90', 'R$ 17.028,00']], total: 'R$ 65.748,00' }),
  build('nf-0388', bi('Defensivos Serra Azul, NF 388', 'Defensivos Serra Azul, NF 388'),
    bi('The scan read the zeros of the CNPJ as the letter O. The model copied what it saw.', 'O scanner leu os zeros do CNPJ como a letra O. O modelo copiou o que viu.'),
    { name: 'Defensivos Serra Azul S.A.', cnpj: '98.765.432/OOO1-98', nf: '388', issue: '03/12/2026', due: '02/01/2027', po: '9002',
      items: [['Fungicida sistemico galao 5L', '40', 'R$ 512,75', 'R$ 20.510,00']], total: 'R$ 20.510,00' },
    (x) => { x.supplier_cnpj.confidence = 0.71; }),
  build('nf-1290', bi('Sementes Campo Novo, NF 1290', 'Sementes Campo Novo, NF 1290'),
    bi('The due date is “per contract”. The model filled in a date that is not in the document.', 'O vencimento é “conforme contrato”. O modelo preencheu uma data que não está no documento.'),
    { name: 'Sementes Campo Novo Ltda', cnpj: '45.612.378/0001-84', nf: '1290', issue: '04/12/2026', due: 'conforme contrato', po: '9003',
      items: [['Semente de soja saco 40kg', '80', 'R$ 389,90', 'R$ 31.192,00']], total: 'R$ 31.192,00' },
    (x) => { x.due_date = { value: '03/01/2027', at: -1, confidence: 0.88 }; }),
  build('nf-4502', bi('Fertilizantes Horizonte, NF 4502', 'Fertilizantes Horizonte, NF 4502'),
    bi('The supplier’s own lines do not add up to the total it charges.', 'As linhas do próprio fornecedor não somam o total cobrado.'),
    { name: 'Fertilizantes Horizonte Ltda', cnpj: '12.345.678/0001-95', nf: '4502', issue: '05/12/2026', due: '04/01/2027', po: '9004',
      items: [['Calcario dolomitico tonelada', '60', 'R$ 214,00', 'R$ 12.840,00']], total: 'R$ 13.480,00' }),
  build('nf-4471-dup', bi('Fertilizantes Horizonte, NF 4471 again', 'Fertilizantes Horizonte, NF 4471 de novo'),
    bi('The same invoice, sent again by email a week later.', 'A mesma nota, reenviada por e-mail uma semana depois.'),
    { name: 'Fertilizantes Horizonte Ltda', cnpj: '12.345.678/0001-95', nf: '4471', issue: '02/12/2026', due: '01/01/2027', po: '9001',
      items: [['Fertilizante NPK 04-14-08 50kg', '300', 'R$ 162,40', 'R$ 48.720,00'], ['Ureia agricola 50kg', '120', 'R$ 141,90', 'R$ 17.028,00']], total: 'R$ 65.748,00', note: 'Reenvio - favor desconsiderar duplicidade' }),
  build('nf-1302', bi('Sementes Campo Novo, NF 1302', 'Sementes Campo Novo, NF 1302'),
    bi('Invoices 100 units. The warehouse received 95.', 'Fatura 100 unidades. O almoxarifado recebeu 95.'),
    { name: 'Sementes Campo Novo Ltda', cnpj: '45.612.378/0001-84', nf: '1302', issue: '06/12/2026', due: '05/01/2027', po: '9005',
      items: [['Inoculante soja dose 100ha', '100', 'R$ 74,50', 'R$ 7.450,00']], total: 'R$ 7.450,00' }),
];

export type Outcome = 'post' | 'review' | 'return' | 'hold' | 'duplicate';

export interface Finding { id: string; pass: boolean; label: Bi; field?: string; outcome?: Outcome }

const REVIEW_BELOW = 0.8;

export function validate(doc: Doc, x: Extraction, posted: Array<{ cnpj: string; number: string }>): { findings: Finding[]; outcome: Outcome; minConfidence: number } {
  const fields: Array<[string, Extracted]> = [
    ['supplier_name', x.supplier_name], ['supplier_cnpj', x.supplier_cnpj], ['invoice_number', x.invoice_number], ['issue_date', x.issue_date],
    ['due_date', x.due_date], ['po_number', x.po_number], ['total', x.total],
    ...x.items.flatMap((it, i) => (['description', 'qty', 'unit_price', 'total'] as const).map((k): [string, Extracted] => [`items[${i}].${k}`, it[k]])),
  ];
  const ungrounded = fields.filter(([, e]) => !e.corrected && !grounded(doc.source, e.value, e.at)).map(([k]) => k);
  const lowConf = fields.filter(([, e]) => !e.corrected && e.confidence < REVIEW_BELOW).map(([k]) => k);
  const cnpj = digits(x.supplier_cnpj.value);
  const lineMath = x.items.every((it) => Math.abs(parseBrl(it.qty.value) * parseBrl(it.unit_price.value) - parseBrl(it.total.value)) < 0.01);
  const sum = x.items.reduce((s, it) => s + parseBrl(it.total.value), 0);
  const sumOk = Math.abs(sum - parseBrl(x.total.value)) < 0.01;
  const datesOk = validDate(x.issue_date.value) && validDate(x.due_date.value);
  const dup = posted.some((p) => p.cnpj === cnpj && p.number === x.invoice_number.value);
  const po = purchaseOrders[x.po_number.value];
  const matchOk = !!po && po.cnpj === cnpj && x.items.every((it) => {
    const line = po.lines.find((l) => it.description.value.toLowerCase().includes(l.match.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')) || it.description.value.includes(l.match));
    const qty = parseBrl(it.qty.value);
    return !!line && qty <= line.received && Math.abs(parseBrl(it.unit_price.value) - line.price) <= line.price * 0.005;
  });

  const findings: Finding[] = [
    { id: 'grounded', pass: ungrounded.length === 0, label: bi(`Every value is found where the model says it read it${ungrounded.length ? `: not ${ungrounded.join(', ')}` : ''}`, `Todo valor está onde o modelo diz que leu${ungrounded.length ? `: não ${ungrounded.join(', ')}` : ''}`), outcome: 'review', ...(ungrounded[0] ? { field: ungrounded[0] } : {}) },
    { id: 'confidence', pass: lowConf.length === 0, label: bi(`Confidence of every field ≥ ${REVIEW_BELOW}${lowConf.length ? `: not ${lowConf.join(', ')}` : ''}`, `Confiança de todo campo ≥ ${REVIEW_BELOW}${lowConf.length ? `: não ${lowConf.join(', ')}` : ''}`), outcome: 'review', ...(lowConf[0] ? { field: lowConf[0] } : {}) },
    { id: 'cnpj', pass: validCnpj(x.supplier_cnpj.value), label: bi('Supplier CNPJ check digits are valid', 'Dígitos verificadores do CNPJ do fornecedor conferem'), outcome: 'review', field: 'supplier_cnpj' },
    { id: 'dates', pass: datesOk, label: bi('Issue and due dates are real dates', 'Emissão e vencimento são datas reais'), outcome: 'review', field: 'due_date' },
    { id: 'math', pass: lineMath && sumOk, label: bi('Quantity × price = line total, and lines add up to the invoice total', 'Quantidade × preço = total da linha, e as linhas somam o total da nota'), outcome: 'return' },
    { id: 'duplicate', pass: !dup, label: bi('Not already posted (same CNPJ and number)', 'Ainda não lançada (mesmo CNPJ e número)'), outcome: 'duplicate' },
    { id: 'match', pass: matchOk, label: bi('Three-way match: purchase order, goods received, invoice', 'Conferência tripla: pedido, recebimento, nota'), outcome: 'hold' },
  ];
  // Precedence: a duplicate or a supplier error is not a person's job to fix field by field.
  const order: Outcome[] = ['duplicate', 'return', 'review', 'hold'];
  const failed = findings.filter((x2) => !x2.pass);
  const outcome = order.find((o) => failed.some((x2) => x2.outcome === o)) ?? 'post';
  return { findings, outcome, minConfidence: Math.min(...fields.map(([, e]) => e.confidence)) };
}

/** Process the inbox in order, as the ERP would: what gets posted counts for the duplicate check. */
export function processInbox(docs: Doc[], overrides: Record<string, Extraction> = {}): Array<{ doc: Doc; x: Extraction } & ReturnType<typeof validate>> {
  const posted: Array<{ cnpj: string; number: string }> = [];
  return docs.map((doc) => {
    const x = overrides[doc.id] ?? doc.extraction;
    const r = validate(doc, x, posted);
    if (r.outcome === 'post') posted.push({ cnpj: digits(x.supplier_cnpj.value), number: x.invoice_number.value });
    return { doc, x, ...r };
  });
}

export const outcomeLabel: Record<Outcome, Bi> = {
  post: bi('Posted to the ERP', 'Lançada no ERP'),
  review: bi('Waiting for a person', 'Esperando uma pessoa'),
  return: bi('Returned to the supplier', 'Devolvida ao fornecedor'),
  hold: bi('Held for the buyer', 'Retida para o comprador'),
  duplicate: bi('Rejected as a duplicate', 'Recusada por duplicidade'),
};
