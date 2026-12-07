import { comparison, DISCOUNT_CAP, drafts, gather, historyPlans, pricingFormula, request, review, stepCost, steps, type Agent, type Step } from '../team/run.ts';
import { toSql } from '../analyst/plan.ts';
import { bi, type Bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h, prefersReducedMotion, wait } from './dom.ts';

const T = {
  request: bi('The request', 'O pedido'),
  play: bi('Play the run', 'Reproduzir a execução'),
  replay: bi('Play again', 'Reproduzir de novo'),
  timeline: bi('Timeline: pick a bar to see what that agent did', 'Linha do tempo: escolha uma barra para ver o que o agente fez'),
  costTitle: bi('What it cost', 'Quanto custou'),
  agent: bi('Agent', 'Agente'), model: bi('Model', 'Modelo'), tokens: bi('Tokens in / out', 'Tokens entrada / saída'), cost: bi('US$', 'US$'),
  team: bi('This team', 'Este time'), single: bi('One Sonnet agent doing it all in sequence', 'Um agente Sonnet fazendo tudo em sequência'),
  seconds: bi('s', 's'),
  approve: bi('Approve and send', 'Aprovar e enviar'),
  approved: bi('Approved by a person. Sent.', 'Aprovado por uma pessoa. Enviado.'),
  waiting: bi('Nothing leaves without this click.', 'Nada sai sem este clique.'),
  tasks: bi('Tasks and what each waits for', 'Tarefas e do que cada uma depende'),
  cap: bi('cap', 'teto'),
  note: bi(
    'Plans and drafts are recorded model output. The queries, the policy search, the price formulas and every reviewer check run here, on the data of systems 04 and 05.',
    'Planos e rascunhos são saída gravada do modelo. As consultas, a busca na política, as fórmulas de preço e cada conferência do revisor rodam aqui, com os dados dos sistemas 04 e 05.',
  ),
};

const agentName: Record<Agent, Bi> = {
  planner: bi('Planner', 'Planejador'), history: bi('Account history', 'Histórico da conta'), terms: bi('Payment terms', 'Condições'),
  pricing: bi('Pricing', 'Precificação'), writer: bi('Writer', 'Redator'), reviewer: bi('Reviewer', 'Revisor'), person: bi('Person', 'Pessoa'),
};
const lanes: Agent[] = ['planner', 'history', 'terms', 'pricing', 'writer', 'reviewer', 'person'];
const ruleName: Record<string, Bi> = {
  'numbers-from-sources': bi('every number comes from a specialist', 'todo número vem de um especialista'),
  'discount-cap': bi(`discount at most ${DISCOUNT_CAP * 100}%`, `desconto de no máximo ${DISCOUNT_CAP * 100}%`),
  'no-promise-outside-policy': bi('no promise the policy does not make', 'nenhuma promessa fora da política'),
  'late-deliveries-acknowledged': bi('late deliveries acknowledged', 'atrasos reconhecidos'),
};
const brl = (n: number): string => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export function mountTeam(root: HTMLElement, getLang: () => Lang): () => void {
  const facts = gather();
  const total = Math.max(...steps.map((s) => s.end));
  let selected: Step = steps[0]!;
  let shown = steps.length;
  let approved = false;
  let run: AbortController | null = null;

  const reqLabel = h('p', { class: 'demo-label' });
  const reqText = h('p', { class: 'qtrace__ask' });
  const playBtn = h('button', { type: 'button', class: 'btn btn--signal' });
  const tlLabel = h('p', { class: 'demo-label' });
  const timeline = h('div', { class: 'gantt' });
  const detail = h('div', { class: 'gdetail', 'aria-live': 'polite' });
  const costTitle = h('h3', { class: 'demo-subtitle' });
  const costOut = h('div', {});
  const note = h('p', { class: 'demo-note' });

  const detailFor = (s: Step, lang: Lang): Array<Node | string> => {
    switch (s.id) {
      case 'plan':
        return [h('p', { class: 'demo-label' }, T.tasks[lang]), h('ol', { class: 'gtasks' },
          ...steps.filter((x) => ['history', 'terms', 'pricing', 'draft1'].includes(x.id)).map((x) =>
            h('li', {}, h('strong', {}, agentName[x.agent][lang]), ` · ${x.title[lang]}`, x.deps.length ? h('small', {}, ` ← ${x.deps.join(', ')}`) : null)))];
      case 'history':
        return [h('pre', { class: 'qcode qcode--sql' }, historyPlans.map(toSql).join('\n\n')),
          h('p', {}, `${brl(facts.season)} · ${facts.orders} ${lang === 'pt' ? 'pedidos' : 'orders'} · ${facts.late}/${facts.delivered} ${lang === 'pt' ? 'entregas atrasadas' : 'deliveries late'}`)];
      case 'terms':
        return [h('p', { class: 'demo-label' }, facts.termsId), h('p', { class: 'rag__source' }, facts.terms)];
      case 'pricing':
        return [h('pre', { class: 'qcode qcode--sql' }, Object.entries(pricingFormula).map(([k, v]) => `${k} = ${v}`).join('\n')),
          h('p', {}, `target ${brl(facts.target)} · discount ${(facts.discount * 100).toFixed(0)}% · net ${brl(facts.net)}`)];
      case 'draft1': case 'draft2':
        return [h('div', { class: 'rag__reply' }, h('p', {}, drafts[s.id === 'draft1' ? 0 : 1]![lang]))];
      case 'review1': case 'review2': {
        const findings = review(drafts[s.id === 'review1' ? 0 : 1]![lang], facts);
        return [h('ul', { class: 'checks' }, ...findings.map((f) => h('li', { class: f.ok ? 'is-pass' : 'is-fail' },
          h('span', {}, f.ok ? '✓ ' : '✗ '), `${ruleName[f.rule]?.[lang] ?? f.rule}`, f.ok ? '' : ` · ${f.detail}`)))];
      }
      default: {
        const btn = h('button', { type: 'button', class: 'btn btn--signal', disabled: approved }, approved ? T.approved[lang] : T.approve[lang]);
        btn.addEventListener('click', () => { approved = true; render(); });
        return [h('p', {}, T.waiting[lang]), btn];
      }
    }
  };

  const renderTimeline = (lang: Lang): void => {
    timeline.replaceChildren(...lanes.map((lane) => h('div', { class: 'gantt__lane' },
      h('span', { class: 'gantt__name' }, agentName[lane][lang]),
      h('span', { class: 'gantt__track' }, ...steps.filter((s, i) => s.agent === lane && i < shown).map((s) => {
        const b = h('button', {
          type: 'button',
          class: `gantt__bar gantt__bar--${s.model}${s.verdict ? ` is-${s.verdict}` : ''}${s === selected ? ' is-selected' : ''}`,
          style: `left:${(s.start / total) * 100}%;width:${Math.max(2.5, ((s.end - s.start) / total) * 100)}%`,
          'aria-label': `${agentName[s.agent][lang]}: ${s.title[lang]}`,
          'aria-pressed': String(s === selected),
        });
        b.addEventListener('click', () => { selected = s; render(); });
        return b;
      })))));
    detail.replaceChildren(h('p', { class: 'gdetail__head' }, h('strong', {}, agentName[selected.agent][lang]),
      selected.model === 'person' ? '' : ` · ${selected.model === 'sonnet' ? 'Sonnet 5.5' : 'Haiku 5.5'} · ${((selected.end - selected.start) / 1000).toFixed(1)} s`),
    h('p', { class: `gdetail__title${selected.verdict ? ` is-${selected.verdict}` : ''}` }, selected.title[lang]), ...detailFor(selected, lang));
  };

  const render = (): void => {
    const lang = getLang();
    reqLabel.textContent = T.request[lang];
    reqText.textContent = request[lang];
    playBtn.textContent = shown < steps.length || !run ? T.play[lang] : T.replay[lang];
    tlLabel.textContent = T.timeline[lang];
    renderTimeline(lang);
    costTitle.textContent = T.costTitle[lang];
    const cmp = comparison();
    costOut.replaceChildren(
      h('div', { class: 'evals-wrap' }, h('table', { class: 'qtable' },
        h('thead', {}, h('tr', {}, h('th', {}, T.agent[lang]), h('th', {}, T.model[lang]), h('th', {}, T.tokens[lang]), h('th', {}, T.cost[lang]))),
        h('tbody', {}, ...steps.filter((s) => s.model !== 'person').map((s) => h('tr', {},
          h('td', {}, `${agentName[s.agent][lang]} · ${s.title[lang]}`), h('td', {}, s.model === 'sonnet' ? 'Sonnet 5.5' : 'Haiku 5.5'),
          h('td', {}, `${s.input.toLocaleString('pt-BR')} / ${s.output.toLocaleString('pt-BR')}`), h('td', {}, stepCost(s).toFixed(4))))))),
      h('dl', { class: 'tstats' },
        h('div', { class: 'is-key' }, h('dt', {}, `US$ ${cmp.team.usd.toFixed(3)} · ${(cmp.team.ms / 1000).toFixed(1)} ${T.seconds[lang]}`), h('dd', {}, T.team[lang])),
        h('div', {}, h('dt', {}, `US$ ${cmp.single.usd.toFixed(3)} · ${(cmp.single.ms / 1000).toFixed(1)} ${T.seconds[lang]}`), h('dd', {}, T.single[lang]))),
    );
    note.textContent = T.note[lang];
  };

  playBtn.addEventListener('click', async () => {
    run?.abort();
    const ctl = new AbortController();
    run = ctl;
    approved = false;
    const fast = prefersReducedMotion();
    try {
      for (let i = 1; i <= steps.length; i++) {
        shown = i;
        selected = steps[i - 1]!;
        render();
        if (!fast) await wait(i === steps.length ? 0 : 900, ctl.signal);
      }
    } catch { /* replaced by a newer run */ }
  });

  root.replaceChildren(
    h('div', { class: 'demo-controls' }, h('div', {}, reqLabel, reqText), playBtn),
    h('div', {}, tlLabel, timeline),
    detail,
    note,
    h('div', { class: 'block' }, costTitle, costOut),
  );
  render();
  return render;
}
