import { answer, check, drafts, escalations, facts, runEval, type Result } from '../rag/answer.ts';
import { corpus } from '../rag/corpus.ts';
import { ANSWER_THRESHOLD, norm } from '../rag/search.ts';
import { bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h } from './dom.ts';

const T = {
  askTitle: bi('1 · Ask the help desk', '1 · Pergunte ao atendimento'),
  askLead: bi(
    'The knowledge base is five policy documents of an agricultural supplies distributor, in Portuguese, like its customers. Pick a question or type your own.',
    'A base de conhecimento são cinco políticas de uma distribuidora de insumos agrícolas. Escolha uma pergunta ou digite a sua.',
  ),
  question: bi('Customer question', 'Pergunta do cliente'),
  found: bi('What retrieval found', 'O que a busca encontrou'),
  decision: bi('What happens', 'O que acontece'),
  reply: bi('The reply', 'A resposta'),
  answers: bi('Answers, citing the policy', 'Responde, citando a política'),
  handoffRule: bi('Goes to a person, by rule', 'Vai para uma pessoa, por regra'),
  handoffNone: bi('Goes to a person: the policies do not cover it', 'Vai para uma pessoa: as políticas não cobrem isso'),
  below: bi(`Best score is under ${ANSWER_THRESHOLD}, the line below which a passage is about something else.`, `A melhor nota ficou abaixo de ${ANSWER_THRESHOLD}, a linha abaixo da qual o trecho fala de outra coisa.`),
  ruleWhy: bi('This kind of message is never settled by a bot:', 'Esse tipo de mensagem nunca é resolvido por robô:'),
  ticket: bi('Ticket for the team', 'Chamado para a equipe'),
  grounded: bi('every fact in the reply is in the passage it cites', 'todo fato da resposta está no trecho que ela cita'),
  checkTitle: bi('2 · What the check catches', '2 · O que a conferência pega'),
  checkLead: bi(
    'Answers recorded from a model asked without the policies, or without the instruction to stay inside them. Each reads well. Code compares every number, deadline and amount with the passage cited, and blocks the reply.',
    'Respostas gravadas de um modelo perguntado sem as políticas, ou sem a instrução de ficar dentro delas. Todas soam bem. O código compara cada número, prazo e valor com o trecho citado e bloqueia a resposta.',
  ),
  noCite: bi('cites nothing', 'não cita nada'),
  notIn: bi('not in the cited passage:', 'não está no trecho citado:'),
  blocked: bi('Blocked before it reaches the customer', 'Bloqueada antes de chegar ao cliente'),
  passage: bi('Cited passage', 'Trecho citado'),
  evalTitle: bi('3 · The question set', '3 · O conjunto de perguntas'),
  evalLead: bi(
    'Sixteen questions written the way customers write, each with the passage that answers it, or a handoff. It runs in the test suite: a change to the search that breaks one of them does not ship.',
    'Dezesseis perguntas escritas do jeito que o cliente escreve, cada uma com o trecho que a responde, ou com repasse a uma pessoa. Roda nos testes: uma mudança na busca que quebre uma delas não vai para o ar.',
  ),
  expected: bi('Expected', 'Esperado'), got: bi('Got', 'Obtido'),
  handoff: bi('person', 'pessoa'),
};

const samples = [
  'Posso devolver semente com a embalagem aberta?',
  'Qual o prazo de entrega para o Nordeste?',
  'Paguei o boleto atrasado, tem juros?',
  'Quero que apaguem meus dados',
  'Se não me derem desconto vou no Procon',
  'Vocês vendem trator usado?',
];

/** Marks the facts (numbers, deadlines, amounts) in a sentence, red when they are missing from the source. */
function marked(text: string, missing: string[]): Array<Node | string> {
  const out: Array<Node | string> = [];
  const found = facts(text);
  if (!found.length) return [text];
  const lower = norm(text);
  let at = 0;
  for (const f of found) {
    const i = lower.indexOf(f, at);
    if (i < 0) continue;
    out.push(text.slice(at, i), h('mark', { class: missing.includes(f) ? 'fact is-bad' : 'fact' }, text.slice(i, i + f.length)));
    at = i + f.length;
  }
  out.push(text.slice(at));
  return out;
}

export function mountSupport(root: HTMLElement, getLang: () => Lang): () => void {
  let question = samples[0]!;
  let draftIdx = 0;

  const input = h('input', { class: 'field', type: 'text', id: 'support-q' }) as HTMLInputElement;
  input.value = question;
  const label = h('label', { class: 'demo-label', for: 'support-q' });
  const chips = h('div', { class: 'chips' });
  const out = h('div', { class: 'rag', 'aria-live': 'polite' });
  const askTitle = h('h3', { class: 'demo-subtitle' });
  const askLead = h('p', { class: 'demo-note' });

  const checkTitle = h('h3', { class: 'demo-subtitle' });
  const checkLead = h('p', { class: 'demo-note' });
  const draftTabs = h('div', { class: 'chips' });
  const draftOut = h('div', { class: 'rag__draft' });

  const evalTitle = h('h3', { class: 'demo-subtitle' });
  const evalLead = h('p', { class: 'demo-note' });
  const evalOut = h('div', {});

  const renderResult = (r: Result, lang: Lang): void => {
    const max = Math.max(ANSWER_THRESHOLD * 2, ...r.hits.map((x) => x.score));
    const found = h('ol', { class: 'route' }, ...r.hits.map((hit, i) =>
      h('li', { class: r.decision.kind === 'answer' && r.decision.sentences.some((s) => s.cites.includes(hit.passage.id)) ? 'is-chosen' : '' },
        h('div', { class: 'route__head' }, h('code', {}, `[${i + 1}] ${hit.passage.id}`), h('span', {}, `${hit.passage.doc} · ${hit.passage.section}`),
          h('span', { class: 'route__score' }, hit.score.toFixed(2))),
        h('div', { class: 'route__bar' }, h('span', { style: `width:${Math.min(100, (hit.score / max) * 100)}%` })),
        h('p', { class: 'route__desc' }, hit.passage.text))));
    if (!r.hits.length) found.append(h('li', {}, '—'));

    let decision: HTMLElement;
    let reply: HTMLElement;
    if (r.decision.kind === 'answer') {
      decision = h('p', { class: 'rag__verdict is-ok' }, T.answers[lang]);
      const ids = r.hits.map((x) => x.passage.id);
      reply = h('div', { class: 'rag__reply' },
        h('p', {}, ...r.decision.sentences.flatMap((s) => [...marked(s.text, []), ' ', h('sup', {}, s.cites.map((c) => `[${ids.indexOf(c) + 1}]`).join('')), ' '])),
        h('p', { class: 'rag__check' }, r.check.ok ? `✓ ${T.grounded[lang]}` : '✗'));
    } else if (r.decision.reason === 'escalation') {
      const rule = escalations.find((e) => e.id === (r.decision.kind === 'handoff' ? r.decision.rule : ''));
      decision = h('p', { class: 'rag__verdict is-hand' }, T.handoffRule[lang]);
      reply = h('div', { class: 'rag__reply' }, h('p', {}, `${T.ruleWhy[lang]} ${rule?.label[lang] ?? ''}.`),
        h('pre', { class: 'rag__ticket' }, `${T.ticket[lang]}\n  rule: ${rule?.id}\n  message: "${r.question}"\n  priority: ${rule?.id === 'safety' ? 'urgent' : 'high'}`));
    } else {
      decision = h('p', { class: 'rag__verdict is-hand' }, T.handoffNone[lang]);
      reply = h('div', { class: 'rag__reply' }, h('p', {}, T.below[lang]),
        h('pre', { class: 'rag__ticket' }, `${T.ticket[lang]}\n  rule: not-in-knowledge-base\n  message: "${r.question}"\n  best: ${r.hits[0]?.passage.id ?? 'none'} (${(r.hits[0]?.score ?? 0).toFixed(2)})`));
    }
    out.replaceChildren(
      h('div', {}, h('p', { class: 'demo-label' }, T.found[lang]), found),
      h('div', {}, h('p', { class: 'demo-label' }, T.decision[lang]), decision, h('p', { class: 'demo-label' }, T.reply[lang]), reply),
    );
  };

  const renderDraft = (lang: Lang): void => {
    draftTabs.replaceChildren(...drafts.map((d, i) => {
      const b = h('button', { type: 'button', class: 'chip-btn', 'aria-pressed': String(i === draftIdx) }, d.question);
      b.addEventListener('click', () => { draftIdx = i; renderDraft(getLang()); });
      return b;
    }));
    const d = drafts[draftIdx]!;
    const c = check(d.sentences);
    const sources = [...new Set(d.sentences.flatMap((s) => s.cites))].map((id) => corpus.find((p) => p.id === id)).filter((p) => p !== undefined);
    draftOut.replaceChildren(
      h('ul', { class: 'rag__claims' }, ...c.sentences.map((s) => h('li', { class: s.cited && !s.missing.length ? '' : 'is-bad' },
        h('p', {}, ...marked(s.text, s.missing)),
        h('small', {}, !s.cited ? `✗ ${T.noCite[lang]}` : s.missing.length ? `✗ ${T.notIn[lang]} ${s.missing.join(', ')}` : '✓')))),
      h('p', { class: 'rag__verdict is-bad' }, T.blocked[lang]),
      ...sources.map((p) => h('div', { class: 'rag__source' }, h('p', { class: 'demo-label' }, `${T.passage[lang]} · ${p.id}`), h('p', {}, ...marked(p.text, [])))),
    );
  };

  const renderEval = (lang: Lang): void => {
    const r = runEval();
    evalOut.replaceChildren(
      h('p', { class: 'rag__score' }, h('strong', {}, `${r.passed}/${r.total}`)),
      h('ol', { class: 'rag__eval' }, ...r.rows.map((row) => h('li', { class: row.pass && row.grounded ? 'is-pass' : 'is-fail' },
        h('span', {}, row.question),
        h('code', {}, `${row.expect === 'handoff' ? T.handoff[lang] : row.expect} → ${row.got === 'handoff' ? T.handoff[lang] : row.got}`)))),
    );
  };

  const ask = (): void => { renderResult(answer(question), getLang()); };

  const render = (): void => {
    const lang = getLang();
    askTitle.textContent = T.askTitle[lang];
    askLead.textContent = T.askLead[lang];
    label.textContent = T.question[lang];
    chips.replaceChildren(...samples.map((s) => {
      const b = h('button', { type: 'button', class: 'chip-btn', 'aria-pressed': String(s === question) }, s);
      b.addEventListener('click', () => { question = s; input.value = s; render(); });
      return b;
    }));
    checkTitle.textContent = T.checkTitle[lang];
    checkLead.textContent = T.checkLead[lang];
    evalTitle.textContent = T.evalTitle[lang];
    evalLead.textContent = T.evalLead[lang];
    ask();
    renderDraft(lang);
    renderEval(lang);
  };

  input.addEventListener('input', () => {
    question = input.value.trim() || samples[0]!;
    for (const b of chips.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.textContent === question));
    ask();
  });

  root.replaceChildren(
    h('div', { class: 'block' }, askTitle, askLead, chips, label, input, out),
    h('div', { class: 'block' }, checkTitle, checkLead, draftTabs, draftOut),
    h('div', { class: 'block' }, evalTitle, evalLead, evalOut),
  );
  render();
  return render;
}
