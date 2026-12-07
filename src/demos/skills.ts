import skillText from '../skills/SKILL.md?raw';
import { PloomesFieldsApi, type Exchange } from '../ploomes/fields-api.ts';
import { contextFor, grade, request, withSkill, withoutSkill, FREIGHT_FORMULA, TOTAL_FORMULA, type RunStep } from '../skills/scenario.ts';
import { bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h, json, prefersReducedMotion, wait } from './dom.ts';

const T = {
  request: bi('The request', 'O pedido'),
  formulas: bi('The two formulas, as they go into the calculated fields', 'As duas fórmulas, como entram nos campos calculados'),
  without: bi('Before the skill', 'Antes da skill'),
  with: bi('With the skill', 'Com a skill'),
  run: bi('Replay', 'Reproduzir'),
  checks: bi('Checks', 'Verificações'),
  waiting: bi('Not run yet.', 'Ainda não rodou.'),
  skill: bi('Read the skill (in Portuguese, as I wrote it; client keys removed)', 'Ler a skill (como escrevi; chaves de cliente removidas)'),
  note: bi('Both runs replay recorded calls against a stand-in for the Ploomes API that reproduces its real behaviour on these routes. The checks are the rules of the skill, and they grade each run live.', 'As duas execuções reproduzem chamadas gravadas contra um substituto da API do Ploomes que imita o comportamento real dessas rotas. As verificações são as regras da skill, e avaliam cada execução ao vivo.'),
};

export function mountSkills(root: HTMLElement, getLang: () => Lang): () => void {
  const cols = (['without', 'with'] as const).map((id) => {
    const steps: RunStep[] = id === 'with' ? withSkill : withoutSkill;
    const title = h('h3', { class: 'demo-subtitle' });
    const btn = h('button', { class: `btn ${id === 'with' ? 'btn--signal' : ''}`, type: 'button' });
    const trace = h('ol', { class: 'trace' });
    const checksTitle = h('p', { class: 'demo-label' });
    const checks = h('ul', { class: 'checks' });
    let ctl: AbortController | null = null;
    let api: PloomesFieldsApi | null = null;

    const renderChecks = (): void => {
      const lang = getLang();
      checksTitle.textContent = T.checks[lang];
      if (!api) { checks.replaceChildren(h('li', { class: 'demo-note' }, T.waiting[lang])); return; }
      const res = grade(api);
      checks.replaceChildren(...res.map((c) => h('li', { class: c.pass ? 'is-pass' : 'is-fail' }, h('span', { 'aria-hidden': 'true' }, c.pass ? '✓' : '✗'), ` ${c.label[lang]}`)));
      const passed = res.filter((c) => c.pass).length;
      checksTitle.textContent = `${T.checks[lang]} · ${passed}/${res.length}`;
    };

    const row = (e: Exchange, why: string): HTMLElement => {
      const bad = e.res.status >= 400;
      return h('li', { class: `trace__call${bad ? ' is-bad' : ''}` },
        h('p', { class: 'trace__head' }, h('code', {}, `${e.req.method} ${e.req.path.split('?')[0]}`), h('span', { class: `chip ${bad ? 'chip--bad' : 'chip--ok'}` }, String(e.res.status))),
        h('p', { class: 'trace__why' }, why),
        h('details', {}, h('summary', {}, 'HTTP'), h('pre', {}, h('code', {}, `${e.req.method} ${e.req.path}\n${e.req.body !== undefined ? json(e.req.body) : ''}\n\n← ${e.res.status} ${json(e.res.body)}`))));
    };

    btn.addEventListener('click', async () => {
      ctl?.abort();
      const run = new AbortController();
      ctl = run;
      api = new PloomesFieldsApi();
      const ctx = contextFor(api);
      trace.replaceChildren();
      renderChecks();
      const lang = getLang();
      const pace = prefersReducedMotion() ? 0 : 420;
      try {
        for (const s of steps) {
          await wait(pace, run.signal);
          if (s.kind === 'say') { trace.append(h('li', { class: `trace__say${s.tone === 'bad' ? ' is-bad' : ''}` }, s.text[lang])); continue; }
          api.handle(s.req(ctx));
          trace.append(row(api.log.at(-1)!, s.why[lang]));
        }
        renderChecks();
      } catch { /* replaced */ }
    });

    const render = (): void => {
      const lang = getLang();
      title.textContent = (id === 'with' ? T.with : T.without)[lang];
      btn.textContent = T.run[lang];
      renderChecks();
    };
    return { el: h('div', { class: `skills__col skills__col--${id}` }, h('div', { class: 'demo-controls' }, title, btn), checksTitle, checks, trace), render };
  });

  const requestLabel = h('p', { class: 'demo-label' });
  const requestBox = h('blockquote', { class: 'request' });
  const note = h('p', { class: 'demo-note' });
  const formulasLabel = h('p', { class: 'demo-label' });
  const formulas = h('dl', { class: 'formulas formulas--js' },
    h('div', {}, h('dt', {}, 'Frete'), h('dd', {}, h('pre', {}, h('code', {}, FREIGHT_FORMULA)))),
    h('div', {}, h('dt', {}, 'Valor total'), h('dd', {}, h('pre', {}, h('code', {}, TOTAL_FORMULA)))));
  const skillSummary = h('summary', {});
  root.replaceChildren(
    h('div', {}, requestLabel, requestBox, formulasLabel, formulas),
    note,
    h('div', { class: 'skills' }, ...cols.map((c) => c.el)),
    h('details', { class: 'skill-text' }, skillSummary, h('pre', {}, h('code', {}, skillText))),
  );
  const render = (): void => {
    const lang = getLang();
    requestLabel.textContent = T.request[lang];
    requestBox.textContent = request[lang];
    formulasLabel.textContent = T.formulas[lang];
    note.textContent = T.note[lang];
    skillSummary.textContent = T.skill[lang];
    for (const c of cols) c.render();
  };
  render();
  return render;
}
