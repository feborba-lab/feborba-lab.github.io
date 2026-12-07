import { library, route, sampleTasks, THRESHOLD } from '../skills/library.ts';
import { skillAt, versions, type Version } from '../docgen/versions.ts';
import { cases } from '../docgen/cases.ts';
import { check, evaluateVersion, produce } from '../docgen/checks.ts';
import { evaluate, parse, FormulaError } from '../formula/engine.ts';
import { tokens } from '../evals/harness.ts';
import { bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h } from './dom.ts';
import { mountSkills } from './skills.ts';

const T = {
  routeTitle: bi('1 · Which skill does the task need?', '1 · Qual skill a tarefa pede?'),
  routeLead: bi('Only the one-line description of each skill sits in the model’s context. The body is read when the description matches. Type a task or pick one.', 'Só a descrição de uma linha de cada skill fica no contexto do modelo. O corpo é lido quando a descrição combina. Digite uma tarefa ou escolha uma.'),
  task: bi('Task', 'Tarefa'),
  loaded: bi('loaded', 'carregada'),
  none: bi('No description matches well enough: no skill is loaded, and the model works from what it already knows.', 'Nenhuma descrição combina o bastante: nenhuma skill é carregada, e o modelo trabalha com o que já sabe.'),
  ctx: bi('Always in context', 'Sempre no contexto'),
  onDemand: bi('Read on demand', 'Lido sob demanda'),
  descs: bi('descriptions', 'descrições'),
  body: bi('body of', 'corpo de'),
  mine: bi('mine, in production', 'minha, em produção'),
  scorer: bi('Scored with BM25 over the descriptions: a transparent stand-in for the model’s own choice. A description that loses here is a badly written description.', 'Pontuação BM25 sobre as descrições: um substituto transparente da escolha do próprio modelo. Descrição que perde aqui é descrição mal escrita.'),

  evalTitle: bi('2 · Growing a skill against a test set', '2 · Fazendo uma skill crescer contra um conjunto de testes'),
  evalLead: bi('The task: generate a printable proposal from a quote, with calculated fields. Six test quotes, each built to catch one failure. Each version of the skill adds the rules the previous run failed on, and every run is re-graded live below.', 'A tarefa: gerar uma proposta imprimível a partir de um orçamento, com campos calculados. Seis orçamentos de teste, cada um feito para pegar uma falha. Cada versão da skill acrescenta as regras em que a anterior falhou, e cada execução é reavaliada ao vivo aqui embaixo.'),
  passRate: bi('Test quotes passing every check', 'Orçamentos de teste passando em todas as verificações'),
  added: bi('Rules this version added', 'Regras que esta versão acrescentou'),
  noRules: bi('No skill: the model’s first attempt.', 'Sem skill: a primeira tentativa do modelo.'),
  formulas: bi('Formulas it wrote', 'Fórmulas que escreveu'),
  matrix: bi('Checks × test quotes', 'Verificações × orçamentos de teste'),
  preview: bi('The document it produced', 'O documento que produziu'),
  previewNote: bi('Rendered in a sandbox with scripts disabled.', 'Renderizado num sandbox com scripts desligados.'),
  catches: bi('catches', 'pega'),
  failed: bi('Failed', 'Falhou'),
  skillFile: bi('SKILL.md at this version', 'SKILL.md nesta versão'),

  tryTitle: bi('3 · The formula engine, open', '3 · O motor de fórmulas, aberto'),
  tryLead: bi('The documents above are calculated by a formula language written for this page: tokenizer, Pratt parser and evaluator, no eval(). Try it on the selected quote.', 'Os documentos acima são calculados por uma linguagem de fórmulas escrita para esta página: tokenizador, parser Pratt e avaliador, sem eval(). Teste no orçamento selecionado.'),
  result: bi('Result', 'Resultado'),

  realTitle: bi('4 · The same loop on a skill of mine', '4 · O mesmo ciclo numa skill minha'),
  realLead: bi('ploomes-editar-campos-e-modelos is a skill I wrote and use with client accounts. Here it is graded the same way: one run before it existed, one with it.', 'ploomes-editar-campos-e-modelos é uma skill que escrevi e uso em contas de clientes. Aqui ela é avaliada do mesmo jeito: uma execução antes de existir, outra com ela.'),
};

export function mountSkillEng(root: HTMLElement, getLang: () => Lang): () => void {
  // ---- 1. routing
  const routeTitle = h('h3', { class: 'demo-subtitle' });
  const routeLead = h('p', { class: 'demo-note' });
  const taskInput = h('input', { class: 'field', type: 'text', id: 'skill-task' }) as HTMLInputElement;
  const taskLabel = h('label', { class: 'demo-label', for: 'skill-task' });
  const chips = h('div', { class: 'chips' });
  const routeList = h('ol', { class: 'route' });
  const routeVerdict = h('p', { class: 'demo-summary' });
  const ctxBox = h('p', { class: 'demo-note' });
  const scorer = h('p', { class: 'demo-note' });
  let taskIdx = 0;

  const renderRoute = (): void => {
    const lang = getLang();
    const ranked = route(taskInput.value);
    const top = ranked[0]!;
    const max = Math.max(top.score, THRESHOLD * 2);
    const chosen = top.score >= THRESHOLD ? top.skill : null;
    routeList.replaceChildren(...ranked.map((r) => h('li', { class: r.skill === chosen ? 'is-chosen' : '' },
      h('div', { class: 'route__head' }, h('code', {}, r.skill.name), r.skill.mine ? h('span', { class: 'chip' }, T.mine[lang]) : null, r.skill === chosen ? h('span', { class: 'chip chip--ok' }, T.loaded[lang]) : null,
        h('span', { class: 'route__score' }, r.score.toFixed(2))),
      h('div', { class: 'route__bar' }, h('span', { style: `width:${Math.min(100, (r.score / max) * 100)}%` })),
      h('p', { class: 'route__desc' }, r.skill.description))));
    const descTokens = tokens(library.map((s) => `${s.name}: ${s.description}`).join('\n'));
    routeVerdict.textContent = chosen ? '' : T.none[lang];
    ctxBox.textContent = `${T.ctx[lang]}: ${library.length} ${T.descs[lang]}, ≈${descTokens} tokens.${chosen ? ` ${T.onDemand[lang]}: ${T.body[lang]} ${chosen.name}, ≈${tokens(chosen.body)} tokens.` : ''}`;
  };
  taskInput.addEventListener('input', () => { taskIdx = -1; renderChips(); renderRoute(); });
  const renderChips = (): void => {
    const lang = getLang();
    chips.replaceChildren(...sampleTasks.map((s, i) => {
      const b = h('button', { type: 'button', class: 'chip-btn', 'aria-pressed': String(i === taskIdx) }, s[lang]);
      b.addEventListener('click', () => { taskIdx = i; taskInput.value = s[lang]; renderChips(); renderRoute(); });
      return b;
    }));
  };

  // ---- 2. versions
  const evalTitle = h('h3', { class: 'demo-subtitle' });
  const evalLead = h('p', { class: 'demo-note' });
  const chart = h('div', { class: 'vchart' });
  const vTabs = h('div', { class: 'segmented', role: 'tablist' });
  const addedTitle = h('p', { class: 'demo-label' });
  const added = h('ol', { class: 'rules' });
  const formulasTitle = h('p', { class: 'demo-label' });
  const formulas = h('dl', { class: 'formulas' });
  const matrixTitle = h('p', { class: 'demo-label' });
  const matrix = h('div', { class: 'evals-wrap' });
  const previewTitle = h('p', { class: 'demo-label' });
  const caseTabs = h('div', { class: 'segmented segmented--wrap', role: 'tablist' });
  const frame = h('iframe', { class: 'docframe', sandbox: '', title: 'Proposal preview' }) as HTMLIFrameElement;
  const caseNote = h('p', { class: 'demo-note' });
  const fails = h('ul', { class: 'checks' });
  const skillFile = h('details', { class: 'skill-text' });
  let vIdx = 1;
  let cIdx = 1;
  const quotes = cases.map((c) => c.quote);
  const results = versions.map((v) => evaluateVersion(v, quotes));

  const renderVersions = (): void => {
    const lang = getLang();
    const v: Version = versions[vIdx]!;
    const res = results[vIdx]!;
    chart.replaceChildren(...results.map((r, i) => {
      const b = h('button', { type: 'button', class: `vchart__bar${i === vIdx ? ' is-on' : ''}`, 'aria-label': `${versions[i]!.label[lang]}: ${r.casesPassed}/${quotes.length}` },
        h('span', { class: 'vchart__fill', style: `height:${(r.casesPassed / quotes.length) * 100}%` }),
        h('span', { class: 'vchart__n' }, `${r.casesPassed}/${quotes.length}`),
        h('span', { class: 'vchart__label' }, versions[i]!.label[lang]));
      b.addEventListener('click', () => { vIdx = i; renderVersions(); });
      return b;
    }));
    vTabs.replaceChildren(...versions.map((x, i) => {
      const b = h('button', { type: 'button', role: 'tab', class: 'segmented__opt', 'aria-selected': String(i === vIdx) }, x.label[lang]);
      b.addEventListener('click', () => { vIdx = i; renderVersions(); });
      return b;
    }));
    addedTitle.textContent = T.added[lang];
    added.replaceChildren(...(v.adds.length ? v.adds.map((r) => h('li', {}, r)) : [h('li', { class: 'demo-note' }, T.noRules[lang])]));
    formulasTitle.textContent = T.formulas[lang];
    formulas.replaceChildren(...[...v.calc.line.map(([n, f]) => [`lines.${n}`, f]), ...v.calc.doc].map(([n, f]) => h('div', {}, h('dt', {}, n!), h('dd', {}, h('code', {}, f!)))));

    matrixTitle.textContent = `${T.matrix[lang]} · ${res.checksPassed}/${res.checksTotal}`;
    const checkIds = res.perCase[0]!;
    matrix.replaceChildren(h('table', { class: 'matrix' },
      h('thead', {}, h('tr', {}, h('th', {}), ...cases.map((c, i) => h('th', { scope: 'col' }, h('button', { type: 'button', class: `matrix__case${i === cIdx ? ' is-on' : ''}` }, c.name[lang]))))),
      h('tbody', {}, ...checkIds.map((chk, r) => h('tr', {}, h('th', { scope: 'row' }, chk.label[lang]),
        ...res.perCase.map((pc) => h('td', { class: pc[r]!.pass ? 'is-pass' : 'is-fail' }, pc[r]!.pass ? '✓' : '✗')))))));
    matrix.querySelectorAll<HTMLButtonElement>('.matrix__case').forEach((b, i) => b.addEventListener('click', () => { cIdx = i; renderVersions(); }));

    previewTitle.textContent = T.preview[lang];
    caseTabs.replaceChildren(...cases.map((c, i) => {
      const b = h('button', { type: 'button', role: 'tab', class: 'segmented__opt', 'aria-selected': String(i === cIdx) }, c.name[lang]);
      b.addEventListener('click', () => { cIdx = i; renderVersions(); });
      return b;
    }));
    const c = cases[cIdx]!;
    const out = produce(v, c.quote);
    frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><style>${v.css}</style></head><body>${out.html || `<pre style="color:#b00;padding:24px">${out.computed.error ?? ''}</pre>`}</body></html>`;
    const failed = check(v, c.quote, out).filter((x) => !x.pass);
    caseNote.textContent = `${c.name[lang]}: ${T.catches[lang]} ${c.catches[lang]}. ${T.previewNote[lang]}`;
    fails.replaceChildren(...(failed.length
      ? failed.map((f) => h('li', { class: 'is-fail' }, h('span', { 'aria-hidden': 'true' }, '✗'), ` ${f.label[lang]}${f.detail ? ` (${f.detail})` : ''}`))
      : [h('li', { class: 'is-pass' }, h('span', { 'aria-hidden': 'true' }, '✓'), lang === 'en' ? ' Every check passes.' : ' Todas as verificações passam.')]));
    skillFile.replaceChildren(h('summary', {}, T.skillFile[lang]), h('pre', {}, h('code', {}, skillAt(v.id) || '—')));
    renderTry();
  };

  // ---- 3. formula playground
  const tryTitle = h('h3', { class: 'demo-subtitle' });
  const tryLead = h('p', { class: 'demo-note' });
  const tryInput = h('input', { class: 'field field--mono', type: 'text', id: 'formula-try', spellcheck: 'false', value: 'IF(tons > 0, ROUND((SUM(lines.total) + freight) / tons, 2), 0)' }) as HTMLInputElement;
  const tryOut = h('pre', { class: 'try__out', 'aria-live': 'polite' });
  const renderTry = (): void => {
    const lang = getLang();
    const v = versions[vIdx]!;
    const { computed } = produce(v, cases[cIdx]!.quote);
    try {
      const val = evaluate(parse(tryInput.value), computed.error ? cases[cIdx]!.quote as never : computed.doc);
      tryOut.className = 'try__out';
      tryOut.textContent = `${T.result[lang]}: ${JSON.stringify(val)}`;
    } catch (e) {
      tryOut.className = 'try__out is-bad';
      const at = e instanceof FormulaError ? e.at : 0;
      tryOut.textContent = `${tryInput.value}\n${' '.repeat(at)}^ ${(e as Error).message}`;
    }
  };
  tryInput.addEventListener('input', renderTry);

  // ---- 4. the real skill
  const realTitle = h('h3', { class: 'demo-subtitle' });
  const realLead = h('p', { class: 'demo-note' });
  const realRoot = h('div', { class: 'demo__stage demo__stage--inner' });
  const renderReal = mountSkills(realRoot, getLang);

  root.replaceChildren(
    h('div', { class: 'block' }, routeTitle, routeLead, chips, taskLabel, taskInput, routeVerdict, routeList, ctxBox, scorer),
    h('div', { class: 'block' }, evalTitle, evalLead,
      h('div', { class: 'vgrid' },
        h('div', {}, h('p', { class: 'demo-label' }), chart, vTabs, addedTitle, added, formulasTitle, formulas, skillFile),
        h('div', {}, previewTitle, caseTabs, frame, caseNote, fails)),
      matrixTitle, matrix),
    h('div', { class: 'block' }, tryTitle, tryLead, tryInput, tryOut),
    h('div', { class: 'block' }, realTitle, realLead, realRoot),
  );

  const render = (): void => {
    const lang = getLang();
    routeTitle.textContent = T.routeTitle[lang];
    routeLead.textContent = T.routeLead[lang];
    taskLabel.textContent = T.task[lang];
    scorer.textContent = T.scorer[lang];
    if (taskIdx >= 0) taskInput.value = sampleTasks[taskIdx]![lang];
    renderChips();
    renderRoute();
    evalTitle.textContent = T.evalTitle[lang];
    evalLead.textContent = T.evalLead[lang];
    const chartLabel = root.querySelector('.vgrid .demo-label');
    if (chartLabel) chartLabel.textContent = T.passRate[lang];
    renderVersions();
    tryTitle.textContent = T.tryTitle[lang];
    tryLead.textContent = T.tryLead[lang];
    realTitle.textContent = T.realTitle[lang];
    realLead.textContent = T.realLead[lang];
    renderReal();
  };
  taskInput.value = sampleTasks[0]![getLang()];
  taskIdx = 0;
  render();
  return render;
}
