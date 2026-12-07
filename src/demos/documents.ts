import { inbox, outcomeLabel, processInbox, type Extracted, type Extraction } from '../extract/pipeline.ts';
import { bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h } from './dom.ts';

const T = {
  inbox: bi('Inbox', 'Caixa de entrada'),
  source: bi('What arrived (OCR text)', 'O que chegou (texto do OCR)'),
  fields: bi('What the model extracted', 'O que o modelo extraiu'),
  checks: bi('What code checked', 'O que o código conferiu'),
  field: bi('Field', 'Campo'), value: bi('Value', 'Valor'), conf: bi('Confidence', 'Confiança'),
  notFound: bi('not in the document', 'não está no documento'),
  fix: bi('Correct', 'Corrigir'),
  fixHint: bi('Type the right value, as a reviewer would', 'Digite o valor certo, como um revisor faria'),
  corrected: bi('corrected by a person', 'corrigido por uma pessoa'),
  note: bi('Extractions are recorded model output, with the character position each value was read from. Grounding, check digits, arithmetic, duplicates and the three-way match run here, on every change you make.', 'As extrações são saída gravada do modelo, com a posição de cada valor no texto. Ancoragem, dígitos verificadores, contas, duplicidade e conferência tripla rodam aqui, a cada alteração sua.'),
  reset: bi('Reset corrections', 'Desfazer correções'),
};

type Path = string;

const getField = (x: Extraction, path: Path): Extracted => {
  const m = /^items\[(\d+)\]\.(\w+)$/.exec(path);
  if (m) return (x.items[Number(m[1])] as unknown as Record<string, Extracted>)[m[2]!]!;
  return (x as unknown as Record<string, Extracted>)[path]!;
};

const setField = (x: Extraction, path: Path, e: Extracted): Extraction => {
  const copy: Extraction = JSON.parse(JSON.stringify(x)) as Extraction;
  const m = /^items\[(\d+)\]\.(\w+)$/.exec(path);
  if (m) (copy.items[Number(m[1])] as unknown as Record<string, Extracted>)[m[2]!] = e;
  else (copy as unknown as Record<string, Extracted>)[path] = e;
  return copy;
};

const paths = (x: Extraction): Path[] => [
  'supplier_name', 'supplier_cnpj', 'invoice_number', 'issue_date', 'due_date', 'po_number',
  ...x.items.flatMap((_, i) => ['description', 'qty', 'unit_price', 'total'].map((k) => `items[${i}].${k}`)), 'total',
];

export function mountDocuments(root: HTMLElement, getLang: () => Lang): () => void {
  let sel = 1;
  const overrides: Record<string, Extraction> = {};
  const list = h('ol', { class: 'inbox' });
  const pre = h('pre', { class: 'ocr' });
  const table = h('table', { class: 'xfields' });
  const findings = h('ul', { class: 'checks' });
  const outcome = h('p', { class: 'inj__verdict' });
  const story = h('p', { class: 'demo-note' });
  const note = h('p', { class: 'demo-note' });
  const reset = h('button', { class: 'btn btn--small', type: 'button' });
  const labels = { inbox: h('p', { class: 'demo-label' }), source: h('p', { class: 'demo-label' }), fields: h('p', { class: 'demo-label' }), checks: h('p', { class: 'demo-label' }) };
  reset.addEventListener('click', () => { for (const k of Object.keys(overrides)) delete overrides[k]; render(); });

  const highlight = (path: Path | null): void => {
    for (const m of pre.querySelectorAll('mark')) m.classList.toggle('is-on', m.dataset.path === path);
    for (const r of table.querySelectorAll<HTMLTableRowElement>('tr[data-path]')) r.classList.toggle('is-on', r.dataset.path === path);
  };

  const render = (): void => {
    const lang = getLang();
    const results = processInbox(inbox, overrides);
    labels.inbox.textContent = T.inbox[lang];
    labels.source.textContent = T.source[lang];
    labels.fields.textContent = T.fields[lang];
    labels.checks.textContent = T.checks[lang];
    note.textContent = T.note[lang];
    reset.textContent = T.reset[lang];
    reset.hidden = Object.keys(overrides).length === 0;

    list.replaceChildren(...results.map((r, i) => {
      const b = h('button', { type: 'button', class: `inbox__item${i === sel ? ' is-on' : ''}`, 'aria-pressed': String(i === sel) },
        h('span', {}, r.doc.title[lang]), h('span', { class: `chip outcome--${r.outcome}` }, outcomeLabel[r.outcome][lang]));
      b.addEventListener('click', () => { sel = i; render(); });
      return h('li', {}, b);
    }));

    const r = results[sel]!;
    story.textContent = r.doc.story[lang];
    const src = r.doc.source;
    const spans = paths(r.x).map((p) => ({ p, e: getField(r.x, p) })).filter(({ e }) => !e.corrected && e.at >= 0 && src.slice(e.at, e.at + e.value.length) === e.value).sort((a, b) => a.e.at - b.e.at);
    const parts: Node[] = [];
    let pos = 0;
    for (const { p, e } of spans) {
      if (e.at < pos) continue;
      parts.push(document.createTextNode(src.slice(pos, e.at)));
      const m = h('mark', { 'data-path': p }, e.value);
      m.addEventListener('mouseenter', () => highlight(p));
      m.addEventListener('mouseleave', () => highlight(null));
      parts.push(m);
      pos = e.at + e.value.length;
    }
    parts.push(document.createTextNode(src.slice(pos)));
    pre.replaceChildren(...parts);

    const flagged = new Set(r.findings.filter((f) => !f.pass && f.field && r.outcome === 'review').map((f) => f.field!));
    table.replaceChildren(
      h('thead', {}, h('tr', {}, h('th', {}, T.field[lang]), h('th', {}, T.value[lang]), h('th', {}, T.conf[lang]))),
      h('tbody', {}, ...paths(r.x).map((p) => {
        const e = getField(r.x, p);
        const ok = e.corrected || (e.at >= 0 && src.slice(e.at, e.at + e.value.length) === e.value);
        const row = h('tr', { 'data-path': p, class: ok ? '' : 'is-bad' },
          h('td', {}, h('code', {}, p)),
          h('td', {}, e.value, !ok ? h('small', {}, T.notFound[lang]) : null, e.corrected ? h('small', { class: 'is-good' }, T.corrected[lang]) : null),
          h('td', {}, h('span', { class: `conf${e.confidence < 0.8 ? ' is-low' : ''}` }, h('span', { style: `width:${e.confidence * 100}%` })), h('small', { class: 'conf__n' }, e.confidence.toFixed(2))));
        row.addEventListener('mouseenter', () => highlight(p));
        row.addEventListener('mouseleave', () => highlight(null));
        if (flagged.has(p)) {
          const input = h('input', { class: 'field field--mono', type: 'text', value: e.value, 'aria-label': `${T.fixHint[lang]}: ${p}` }) as HTMLInputElement;
          const btn = h('button', { class: 'btn btn--small', type: 'button' }, T.fix[lang]);
          btn.addEventListener('click', () => {
            overrides[r.doc.id] = setField(r.x, p, { value: input.value.trim(), at: -1, confidence: 1, corrected: true });
            render();
          });
          return [row, h('tr', { class: 'xfix' }, h('td', { colspan: '3' }, h('div', { class: 'xfix__row' }, input, btn)))];
        }
        return [row];
      }).flat()));

    findings.replaceChildren(...r.findings.map((f) => h('li', { class: f.pass ? 'is-pass' : 'is-fail' }, h('span', { 'aria-hidden': 'true' }, f.pass ? '✓' : '✗'), ` ${f.label[lang]}`)));
    outcome.className = `inj__verdict outcome--${r.outcome}`;
    outcome.textContent = outcomeLabel[r.outcome][lang];
  };

  root.replaceChildren(
    note,
    h('div', { class: 'docs' },
      h('div', { class: 'docs__inbox' }, labels.inbox, list, reset),
      h('div', { class: 'docs__src' }, labels.source, story, pre),
      h('div', { class: 'docs__out' }, outcome, labels.checks, findings, labels.fields, h('div', { class: 'evals-wrap' }, table))),
  );
  render();
  return render;
}
