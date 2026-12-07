import { questions, type Question } from '../analyst/questions.ts';
import { checkSummary, columns, execute, toSql, validate } from '../analyst/plan.ts';
import { bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h, json } from './dom.ts';

const T = {
  askTitle: bi('1 · Ask a question about the business', '1 · Faça uma pergunta sobre o negócio'),
  askLead: bi(
    'Six months of orders of a fictional distributor: 640 orders, 48 customers. The model answers through one tool, query_orders, whose input is a plan, not SQL.',
    'Seis meses de pedidos de uma distribuidora fictícia: 640 pedidos, 48 clientes. O modelo responde por uma ferramenta só, query_orders, cuja entrada é um plano, não SQL.',
  ),
  attempt: bi('Plan sent by the model', 'Plano enviado pelo modelo'),
  refused: bi('Refused by code, sent back to the model:', 'Recusado pelo código, devolvido ao modelo:'),
  accepted: bi('Accepted. The SQL it compiles to:', 'Aceito. O SQL em que ele vira:'),
  result: bi('Result', 'Resultado'),
  summary: bi('Summary written by the model', 'Resumo escrito pelo modelo'),
  checked: bi('every number is in the result', 'todo número está no resultado'),
  unchecked: bi('numbers not in the result:', 'números que não estão no resultado:'),
  reply: bi('Reply', 'Resposta'),
  badTitle: bi('2 · A summary the check stops', '2 · Um resumo que a conferência para'),
  badLead: bi(
    'The same question, with a summary recorded from a model that rounded from memory. Code finds each number in the rows, as written or as a share of a column, and blocks the reply when one is missing.',
    'A mesma pergunta, com um resumo gravado de um modelo que arredondou de cabeça. O código procura cada número nas linhas, como está ou como fatia de uma coluna, e bloqueia a resposta quando falta um.',
  ),
  schemaTitle: bi('3 · What the model is allowed to see', '3 · O que o modelo pode ver'),
  schemaLead: bi(
    'The schema in the tool description, with the rules code enforces. Personal data is listed so the model can explain the refusal, never returned.',
    'O esquema na descrição da ferramenta, com as regras que o código impõe. Dado pessoal aparece na lista para o modelo saber explicar a recusa, nunca é devolvido.',
  ),
  rules: bi('Rules: read only · revenue never counts cancelled orders · personal data needs an approved request · at most 500 rows.', 'Regras: só leitura · faturamento nunca conta pedido cancelado · dado pessoal pede solicitação aprovada · no máximo 500 linhas.'),
  personal: bi('personal data', 'dado pessoal'),
};

const money = new Set(['revenue', 'avg_ticket', 'amount']);
const fmt = (k: string, v: unknown): string =>
  typeof v === 'number' ? (money.has(k) ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }) : v.toLocaleString('pt-BR')) : String(v);

function marked(text: string, numbers: Array<{ raw: string; found: boolean }>): Array<Node | string> {
  const out: Array<Node | string> = [];
  let at = 0;
  for (const n of numbers) {
    const i = text.indexOf(n.raw, at);
    if (i < 0) continue;
    out.push(text.slice(at, i), h('mark', { class: n.found ? 'fact' : 'fact is-bad' }, n.raw));
    at = i + n.raw.length;
  }
  out.push(text.slice(at));
  return out;
}

function bars(q: Question, rows: Array<Record<string, unknown>>): HTMLElement | null {
  if (!q.chart) return null;
  const { label, value } = q.chart;
  const max = Math.max(...rows.map((r) => Number(r[value])));
  return h('ol', { class: 'bars' }, ...rows.map((r) => h('li', {},
    h('span', { class: 'bars__label' }, String(r[label])),
    h('span', { class: 'bars__track' }, h('span', { class: 'bars__fill', style: `width:${(Number(r[value]) / max) * 100}%` })),
    h('span', { class: 'bars__value' }, fmt(value, r[value])))));
}

function table(rows: Array<Record<string, unknown>>): HTMLElement {
  const keys = Object.keys(rows[0] ?? {});
  return h('div', { class: 'evals-wrap' }, h('table', { class: 'qtable' },
    h('thead', {}, h('tr', {}, ...keys.map((k) => h('th', {}, k)))),
    h('tbody', {}, ...rows.map((r) => h('tr', {}, ...keys.map((k) => h('td', {}, fmt(k, r[k]))))))));
}

export function mountAnalyst(root: HTMLElement, getLang: () => Lang): () => void {
  let current = questions[0]!;
  const askTitle = h('h3', { class: 'demo-subtitle' });
  const askLead = h('p', { class: 'demo-note' });
  const chips = h('div', { class: 'chips' });
  const trace = h('div', { class: 'qtrace', 'aria-live': 'polite' });
  const badTitle = h('h3', { class: 'demo-subtitle' });
  const badLead = h('p', { class: 'demo-note' });
  const badOut = h('div', {});
  const schemaTitle = h('h3', { class: 'demo-subtitle' });
  const schemaLead = h('p', { class: 'demo-note' });
  const schemaOut = h('div', {});

  const renderTrace = (lang: Lang): void => {
    const q = current;
    const steps: HTMLElement[] = [h('p', { class: 'qtrace__ask' }, q.ask[lang])];
    let rows: Array<Record<string, unknown>> | null = null;
    q.plans.forEach((plan, i) => {
      const v = validate(plan);
      steps.push(h('div', { class: `qstep ${v.length ? 'is-bad' : 'is-ok'}` },
        h('p', { class: 'demo-label' }, `${T.attempt[lang]} · ${i + 1}`),
        h('pre', { class: 'qcode' }, json(plan)),
        v.length
          ? h('div', {}, h('p', { class: 'qstep__verdict' }, T.refused[lang]), h('ul', { class: 'qstep__why' }, ...v.map((x) => h('li', {}, h('code', {}, x.rule), ' ', x.message[lang]))))
          : h('div', {}, h('p', { class: 'qstep__verdict' }, T.accepted[lang]), h('pre', { class: 'qcode qcode--sql' }, toSql(plan)))));
      if (!v.length) rows = execute(plan);
    });
    if (rows) {
      const r: Array<Record<string, unknown>> = rows;
      steps.push(h('div', { class: 'qstep' }, h('p', { class: 'demo-label' }, `${T.result[lang]} · ${r.length}`), bars(q, r), table(r)));
    }
    if (q.summary && rows) {
      const c = checkSummary(q.summary[lang], rows);
      steps.push(h('div', { class: 'rag__reply' }, h('p', { class: 'demo-label' }, T.summary[lang]), h('p', {}, ...marked(q.summary[lang], c.numbers)),
        h('p', { class: 'rag__check' }, c.ok ? `✓ ${T.checked[lang]}` : `✗ ${T.unchecked[lang]} ${c.numbers.filter((n) => !n.found).map((n) => n.raw).join(', ')}`)));
    }
    if (q.refusal) steps.push(h('div', { class: 'rag__reply' }, h('p', { class: 'demo-label' }, T.reply[lang]), h('p', {}, q.refusal[lang])));
    trace.replaceChildren(...steps);
  };

  const renderBad = (lang: Lang): void => {
    const q = questions.find((x) => x.badSummary)!;
    const rows = execute(q.plans.at(-1)!);
    const c = checkSummary(q.badSummary![lang], rows);
    badOut.replaceChildren(
      h('p', { class: 'qtrace__ask' }, q.ask[lang]),
      h('ul', { class: 'rag__claims' }, h('li', { class: 'is-bad' }, h('p', {}, ...marked(q.badSummary![lang], c.numbers)),
        h('small', {}, `✗ ${T.unchecked[lang]} ${c.numbers.filter((n) => !n.found).map((n) => n.raw).join(', ')}`))),
      bars(q, rows) ?? '',
    );
  };

  const render = (): void => {
    const lang = getLang();
    askTitle.textContent = T.askTitle[lang];
    askLead.textContent = T.askLead[lang];
    chips.replaceChildren(...questions.map((q) => {
      const b = h('button', { type: 'button', class: 'chip-btn', 'aria-pressed': String(q === current) }, q.ask[lang]);
      b.addEventListener('click', () => { current = q; render(); });
      return b;
    }));
    renderTrace(lang);
    badTitle.textContent = T.badTitle[lang];
    badLead.textContent = T.badLead[lang];
    renderBad(lang);
    schemaTitle.textContent = T.schemaTitle[lang];
    schemaLead.textContent = T.schemaLead[lang];
    schemaOut.replaceChildren(
      h('dl', { class: 'schema' }, ...Object.entries(columns).map(([name, c]) => h('div', { class: c.pii ? 'is-pii' : '' },
        h('dt', {}, h('code', {}, name)), h('dd', {}, c.pii ? `${c.about} · ${T.personal[lang]}` : c.about)))),
      h('p', { class: 'demo-note' }, T.rules[lang]),
    );
  };

  root.replaceChildren(
    h('div', { class: 'block' }, askTitle, askLead, chips, trace),
    h('div', { class: 'block' }, badTitle, badLead, badOut),
    h('div', { class: 'block' }, schemaTitle, schemaLead, schemaOut),
  );
  render();
  return render;
}
