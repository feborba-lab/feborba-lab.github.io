import { bestThreshold, confusion, evaluate, MINUTES, type ModelId } from '../triage/metrics.ts';
import { topics, type Topic } from '../triage/tickets.ts';
import { bi, type Bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h } from './dom.ts';

const T = {
  model: bi('Who reads the tickets', 'Quem lê os chamados'),
  threshold: bi('Confidence needed to route without a person', 'Confiança mínima para encaminhar sem uma pessoa'),
  best: bi('Use the line that costs the team least', 'Usar a linha que custa menos à equipe'),
  auto: bi('straight to a queue', 'direto para a fila'),
  review: bi('sorted by a person', 'triados por uma pessoa'),
  wrong: bi('in the wrong queue', 'na fila errada'),
  urgent: bi('urgent ones marked normal', 'urgentes marcados como normais'),
  tokens: bi('model cost per 1,000 tickets', 'custo do modelo a cada 1.000 chamados'),
  minutes: bi('team minutes per 1,000 tickets', 'minutos da equipe a cada 1.000 chamados'),
  byHand: bi('by hand', 'à mão'),
  note: bi(
    `Labels are recorded model output on a set a person labelled. Sorting by hand costs ${MINUTES.sort} minutes a ticket; a ticket in the wrong queue costs ${MINUTES.misroute}, because someone has to notice and move it. Health and legal messages are raised to urgent by code, whatever the model said.`,
    `Os rótulos são saída gravada do modelo num conjunto rotulado por uma pessoa. Triar à mão custa ${String(MINUTES.sort).replace('.', ',')} minutos por chamado; um chamado na fila errada custa ${MINUTES.misroute}, porque alguém precisa perceber e mover. Mensagens de saúde e jurídicas viram urgentes pelo código, diga o modelo o que disser.`,
  ),
  ticketsTitle: bi('The forty tickets', 'Os quarenta chamados'),
  person: bi('person', 'pessoa'),
  toPerson: bi('to a person', 'para uma pessoa'),
  raised: bi('raised to urgent by rule', 'urgente por regra'),
  matrixTitle: bi('Where it gets confused', 'Onde ele se confunde'),
  matrixLead: bi('Rows: the label a person gave. Columns: the model. Everything off the diagonal is a mistake, before the threshold catches any.', 'Linhas: o rótulo que uma pessoa deu. Colunas: o modelo. Tudo fora da diagonal é erro, antes de o limite segurar qualquer um.'),
};

const models: Array<{ id: ModelId; label: Bi }> = [
  { id: 'haiku', label: bi('Haiku 5.5', 'Haiku 5.5') },
  { id: 'sonnet', label: bi('Sonnet 5.5', 'Sonnet 5.5') },
  { id: 'cascade', label: bi('Haiku, then Sonnet when unsure', 'Haiku, e Sonnet quando em dúvida') },
];

const topicName: Record<Topic, Bi> = {
  entrega: bi('Delivery', 'Entrega'), cobranca: bi('Billing', 'Cobrança'), troca: bi('Returns', 'Trocas'),
  tecnico: bi('Agronomy', 'Agronomia'), cadastro: bi('Account', 'Cadastro'), comercial: bi('Sales', 'Comercial'),
};
const short: Record<Topic, string> = { entrega: 'ENT', cobranca: 'COB', troca: 'TRO', tecnico: 'AGR', cadastro: 'CAD', comercial: 'COM' };

export function mountTriage(root: HTMLElement, getLang: () => Lang): () => void {
  let model: ModelId = 'haiku';
  let threshold = 0.6;

  const modelLabel = h('p', { class: 'demo-label' });
  const radios = h('div', { class: 'segmented', role: 'radiogroup' });
  const sliderLabel = h('label', { class: 'demo-label', for: 'triage-threshold' });
  const slider = h('input', { type: 'range', id: 'triage-threshold', min: '0.5', max: '0.95', step: '0.05', class: 'range' }) as HTMLInputElement;
  const sliderValue = h('output', { class: 'range__value', for: 'triage-threshold' });
  const bestBtn = h('button', { type: 'button', class: 'btn' });
  const stats = h('dl', { class: 'tstats', 'aria-live': 'polite' });
  const note = h('p', { class: 'demo-note' });
  const listTitle = h('h3', { class: 'demo-subtitle' });
  const list = h('ol', { class: 'tlist' });
  const matrixTitle = h('h3', { class: 'demo-subtitle' });
  const matrixLead = h('p', { class: 'demo-note' });
  const matrix = h('div', { class: 'evals-wrap' });

  const render = (): void => {
    const lang = getLang();
    modelLabel.textContent = T.model[lang];
    radios.setAttribute('aria-label', T.model[lang]);
    radios.replaceChildren(...models.map((m) => {
      const b = h('button', { type: 'button', role: 'radio', class: 'segmented__opt', 'aria-checked': String(m.id === model) }, m.label[lang]);
      b.addEventListener('click', () => { model = m.id; render(); });
      return b;
    }));
    sliderLabel.textContent = T.threshold[lang];
    slider.value = String(threshold);
    sliderValue.textContent = threshold.toFixed(2);
    bestBtn.textContent = `${T.best[lang]} (${bestThreshold(model).toFixed(2)})`;
    note.textContent = T.note[lang];

    const r = evaluate(model, threshold);
    const stat = (n: string, label: string, cls = ''): HTMLElement => h('div', { class: cls }, h('dt', {}, n), h('dd', {}, label));
    stats.replaceChildren(
      stat(`${r.auto}/40`, T.auto[lang]),
      stat(String(r.review), T.review[lang]),
      stat(String(r.misrouted), T.wrong[lang], r.misrouted ? 'is-bad' : ''),
      stat(String(r.urgentMissed), T.urgent[lang], r.urgentMissed ? 'is-bad' : ''),
      stat(`US$ ${r.costPer1000.toFixed(2)}`, T.tokens[lang]),
      stat(r.minutesPer1000.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en'), `${T.minutes[lang]} (${T.byHand[lang]}: ${r.minutesByHand.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en')})`, 'is-key'),
    );

    listTitle.textContent = T.ticketsTitle[lang];
    list.replaceChildren(...r.routed.map((x) => h('li', { class: `${x.auto ? 'is-auto' : 'is-review'}${x.auto && !x.correct ? ' is-wrong' : ''}` },
      h('p', { class: 'tlist__text' }, x.ticket.text),
      h('p', { class: 'tlist__meta' },
        h('span', {}, `${T.person[lang]}: ${topicName[x.ticket.topic][lang]}${x.ticket.urgency === 'alta' ? ' · !' : ''}`),
        h('span', { class: 'tlist__model' }, `${x.by === 'sonnet' ? 'Sonnet' : 'Haiku'}: ${topicName[x.topic][lang]}${x.urgency === 'alta' ? ' · !' : ''} · ${x.confidence.toFixed(2)}`),
        h('span', { class: 'tlist__where' }, x.auto ? `→ ${topicName[x.topic][lang]}` : `→ ${T.toPerson[lang]}`),
        x.raised ? h('span', { class: 'chip' }, T.raised[lang]) : null))));

    matrixTitle.textContent = T.matrixTitle[lang];
    matrixLead.textContent = T.matrixLead[lang];
    const m = confusion(r.routed);
    matrix.replaceChildren(h('table', { class: 'cmatrix' },
      h('thead', {}, h('tr', {}, h('th', {}, ''), ...topics.map((t) => h('th', { title: topicName[t][lang] }, short[t])))),
      h('tbody', {}, ...topics.map((row, i) => h('tr', {}, h('th', { title: topicName[row][lang] }, short[row]),
        ...topics.map((_, j) => h('td', { class: m[i]![j] ? (i === j ? 'is-hit' : 'is-miss') : '' }, m[i]![j] ? String(m[i]![j]) : '·')))))));
  };

  slider.addEventListener('input', () => { threshold = Number(slider.value); render(); });
  bestBtn.addEventListener('click', () => { threshold = bestThreshold(model); render(); });

  root.replaceChildren(
    h('div', { class: 'demo-controls' }, h('div', {}, modelLabel, radios)),
    h('div', { class: 'range-row' }, h('div', {}, sliderLabel, h('div', { class: 'range-wrap' }, slider, sliderValue)), bestBtn),
    stats,
    note,
    h('div', { class: 'block' }, listTitle, list),
    h('div', { class: 'block' }, matrixTitle, matrixLead, matrix),
  );
  render();
  return render;
}
