import { deliver, type ErpBehavior, type LogEntry } from '../integration/delivery.ts';
import { bi, type Bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h, prefersReducedMotion, wait } from './dom.ts';

const T = {
  behaviour: bi('How the ERP behaves', 'Como o ERP se comporta'),
  run: bi('Win a deal', 'Ganhar um negócio'),
  again: bi('Win another deal', 'Ganhar outro negócio'),
  orders: bi('Orders in the ERP', 'Pedidos no ERP'),
  attempts: bi('Attempts', 'Tentativas'),
  outcome: bi('Outcome', 'Resultado'),
  delivered: bi('delivered', 'entregue'),
  dlq: bi('in the dead-letter queue, waiting for a person', 'na fila de mensagens mortas, esperando uma pessoa'),
  idle: bi('Pick how the ERP behaves, then win a deal.', 'Escolha como o ERP se comporta e ganhe um negócio.'),
  modulesTitle: bi('What each module holds, and what talks to it', 'O que cada módulo guarda, e quem conversa com ele'),
};

const behaviours: Array<{ id: string; label: Bi; erp: ErpBehavior }> = [
  { id: 'healthy', label: bi('Healthy', 'Saudável'), erp: { kind: 'healthy' } },
  { id: 'down3', label: bi('Down for 3 tries', 'Fora do ar por 3 tentativas'), erp: { kind: 'down', times: 3 } },
  { id: 'slow', label: bi('Commits, but answers too late', 'Grava, mas responde tarde demais'), erp: { kind: 'slow-commit', times: 2 } },
  { id: 'dead', label: bi('Down for good', 'Fora do ar de vez'), erp: { kind: 'down', times: 99 } },
];

const describe = (e: LogEntry, lang: Lang): string => {
  const pt = lang === 'pt';
  switch (e.kind) {
    case 'emit': return pt ? `CRM emite ${e.detail}` : `CRM emits ${e.detail}`;
    case 'enqueue': return pt ? `na fila, chave ${e.detail}` : `queued, key ${e.detail}`;
    case 'attempt': return `#${e.attempt}  ${e.detail}`;
    case 'fail': return `#${e.attempt}  ${e.status} ${e.detail}`;
    case 'erp-commit': return pt ? `ERP grava o pedido ${e.detail}` : `ERP writes order ${e.detail}`;
    case 'erp-dedupe': return pt ? `ERP reconhece a chave e não duplica` : `ERP recognises the key, no duplicate`;
    case 'timeout': return pt ? `#${e.attempt}  sem resposta em ${e.detail}` : `#${e.attempt}  no answer within ${e.detail}`;
    case 'ok': return `#${e.attempt}  ${e.status} ${pt ? (e.detail === 'created' ? 'criado' : 'repetição reconhecida') : e.detail}`;
    case 'wait': return pt ? `espera ${e.detail} antes de tentar de novo` : `waits ${e.detail} before trying again`;
    case 'dlq': return pt ? `tentativas esgotadas: vai para a fila de mensagens mortas` : `out of attempts: moved to the dead-letter queue`;
  }
};

const stationFor: Record<LogEntry['kind'], string> = {
  emit: 'crm', enqueue: 'queue', attempt: 'worker', fail: 'erp', 'erp-commit': 'erp', 'erp-dedupe': 'erp', timeout: 'worker', ok: 'erp', wait: 'queue', dlq: 'dlq',
};

const modules: Array<{ name: Bi; holds: Bi; talks: string }> = [
  { name: bi('Contacts', 'Clientes'), holds: bi('companies and people, tax id, addresses', 'empresas e pessoas, CNPJ, endereços'), talks: 'ERP · forms · WhatsApp' },
  { name: bi('Deals', 'Negócios'), holds: bi('opportunities moving through stages', 'oportunidades andando pelas etapas'), talks: 'automations · BI' },
  { name: bi('Pipelines', 'Funis'), holds: bi('stages, time limits, win and loss', 'etapas, prazos, ganho e perda'), talks: 'BI' },
  { name: bi('Quotes', 'Propostas'), holds: bi('products, prices, discounts, approval', 'produtos, preços, descontos, aprovação'), talks: 'ERP price tables · documents' },
  { name: bi('Orders', 'Vendas'), holds: bi('what was sold, ready for billing', 'o que foi vendido, pronto para faturar'), talks: 'ERP sales orders' },
  { name: bi('Documents', 'Documentos'), holds: bi('contracts and proposals from HTML templates', 'contratos e propostas de modelos HTML'), talks: 'e-signature · email' },
  { name: bi('Tasks', 'Tarefas'), holds: bi('follow-ups, visits, calls', 'follow-ups, visitas, ligações'), talks: 'calendar · automations' },
  { name: bi('Automations', 'Automações'), holds: bi('trigger + actions, by stage or event', 'gatilho + ações, por etapa ou evento'), talks: 'webhooks · email · WhatsApp' },
  { name: bi('Fields', 'Campos'), holds: bi('custom data and JavaScript-style formulas', 'dados próprios e fórmulas'), talks: 'every module' },
];

const marker = (id: string): string =>
  `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path class="bp-arrow" d="M0 0 L10 5 L0 10 z"/></marker></defs>`;

const stations = [
  { id: 'crm', label: 'CRM · deal.won' },
  { id: 'queue', label: 'Queue' },
  { id: 'worker', label: 'Worker' },
  { id: 'erp', label: 'ERP' },
];

/** Left to right, for wide screens. */
function wideDiagram(): string {
  let html = '';
  for (let i = 0; i < 3; i++) html += `<path class="bp-route bp-route-event" d="M${20 + i * 240 + 220} 70 H${20 + (i + 1) * 240}" marker-end="url(#flow-arrow-w)"/>`;
  html += `<path class="bp-route" d="M370 106 V170" stroke-dasharray="4 4" marker-end="url(#flow-arrow-w)"/>`;
  html += stations.map((s, i) => `<g class="bp-box" data-st="${s.id}"><rect x="${20 + i * 240}" y="34" width="220" height="72"/><text class="bp-label" x="${130 + i * 240}" y="78" text-anchor="middle">${s.label}</text></g>`).join('');
  html += `<g class="bp-box bp-queue" data-st="dlq"><rect x="260" y="170" width="220" height="52"/><text class="bp-label" x="370" y="203" text-anchor="middle">Dead-letter queue</text></g>`;
  return `<svg class="bp flow flow--wide" viewBox="0 0 1000 230" aria-hidden="true">${html}${marker('flow-arrow-w')}</svg>`;
}

/** Top to bottom, so it fits a phone without scrolling sideways. */
function tallDiagram(): string {
  let html = '';
  for (let i = 0; i < 3; i++) html += `<path class="bp-route bp-route-event" d="M125 ${10 + i * 96 + 64} V${10 + (i + 1) * 96}" marker-end="url(#flow-arrow-t)"/>`;
  html += `<path class="bp-route" d="M230 138 H272" stroke-dasharray="4 4" marker-end="url(#flow-arrow-t)"/>`;
  html += stations.map((s, i) => `<g class="bp-box" data-st="${s.id}"><rect x="20" y="${10 + i * 96}" width="210" height="64"/><text class="bp-label" x="125" y="${50 + i * 96}" text-anchor="middle">${s.label}</text></g>`).join('');
  html += `<g class="bp-box bp-queue" data-st="dlq"><rect x="272" y="96" width="128" height="84"/><text class="bp-label" x="336" y="132" text-anchor="middle">Dead-letter</text><text class="bp-label" x="336" y="160" text-anchor="middle">queue</text></g>`;
  return `<svg class="bp flow flow--tall" viewBox="0 0 420 390" aria-hidden="true">${html}${marker('flow-arrow-t')}</svg>`;
}

function diagram(): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'flow-wrap';
  wrap.innerHTML = wideDiagram() + tallDiagram();
  return wrap;
}

export function mountMap(root: HTMLElement, getLang: () => Lang): () => void {
  let choice = behaviours[1]!;
  let run: AbortController | null = null;

  const svg = diagram();
  const log = h('ol', { class: 'log', 'aria-live': 'polite' });
  const summary = h('p', { class: 'demo-summary' });
  const runBtn = h('button', { class: 'btn btn--signal', type: 'button' });
  const radios = h('div', { class: 'segmented', role: 'radiogroup' });
  const legend = h('p', { class: 'demo-label' });
  const modulesTitle = h('h3', { class: 'demo-subtitle' });
  const moduleList = h('dl', { class: 'modules' });

  const render = (): void => {
    const lang = getLang();
    legend.textContent = T.behaviour[lang];
    radios.setAttribute('aria-label', T.behaviour[lang]);
    radios.replaceChildren(...behaviours.map((b) => {
      const btn = h('button', { type: 'button', role: 'radio', 'aria-checked': String(b === choice), class: 'segmented__opt' }, b.label[lang]);
      btn.addEventListener('click', () => { choice = b; render(); });
      return btn;
    }));
    runBtn.textContent = log.childElementCount ? T.again[lang] : T.run[lang];
    if (!log.childElementCount) summary.textContent = T.idle[lang];
    modulesTitle.textContent = T.modulesTitle[lang];
    moduleList.replaceChildren(...modules.flatMap((m) => [
      h('div', {}, h('dt', {}, m.name[lang]), h('dd', {}, m.holds[lang], h('span', { class: 'modules__talks' }, m.talks))),
    ]));
  };

  const light = (id: string | null, kind?: string): void => {
    for (const g of svg.querySelectorAll('[data-st]')) {
      g.classList.toggle('is-hot', g.getAttribute('data-st') === id && kind !== 'fail' && kind !== 'timeout' && kind !== 'dlq');
      g.classList.toggle('is-bad', g.getAttribute('data-st') === id && (kind === 'fail' || kind === 'timeout' || kind === 'dlq'));
    }
  };

  runBtn.addEventListener('click', async () => {
    run?.abort();
    const ctl = new AbortController();
    run = ctl;
    const lang = getLang();
    const result = deliver({ dealId: 48213 + Math.floor(Math.random() * 50), title: 'Insumos', amount: 86400 }, choice.erp);
    log.replaceChildren();
    summary.textContent = '';
    const fast = prefersReducedMotion();
    let prev = 0;
    try {
      for (const e of result.log) {
        // Virtual seconds are compressed: a 16 s backoff plays in under a second.
        if (!fast) await wait(Math.min(900, 140 + (e.t - prev) * 0.045), ctl.signal);
        prev = e.t;
        light(stationFor[e.kind], e.kind);
        const bad = e.kind === 'fail' || e.kind === 'timeout' || e.kind === 'dlq';
        log.append(h('li', { class: `log__row${bad ? ' is-bad' : ''}${e.kind === 'erp-commit' || e.kind === 'ok' ? ' is-good' : ''}` },
          h('span', { class: 'log__t' }, `${(e.t / 1000).toFixed(1)}s`), describe(e, lang)));
      }
      if (!fast) await wait(500, ctl.signal);
      light(null);
      summary.replaceChildren(
        h('span', {}, `${T.orders[lang]}: `, h('strong', {}, String(result.ordersCreated))),
        h('span', {}, `${T.attempts[lang]}: `, h('strong', {}, String(result.attempts))),
        h('span', {}, `${T.outcome[lang]}: `, h('strong', {}, result.outcome === 'delivered' ? T.delivered[lang] : T.dlq[lang])),
      );
      runBtn.textContent = T.again[lang];
    } catch { /* replaced by a newer run */ }
  });

  root.replaceChildren(
    h('div', { class: 'demo-controls' }, h('div', {}, legend, radios), runBtn),
    svg,
    h('div', { class: 'demo-split' }, log, summary),
    modulesTitle,
    moduleList,
  );
  render();
  return render;
}
