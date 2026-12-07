import { CrmMcpServer, tools, type RpcRequest, type RpcResponse } from '../crm/mcp.ts';
import { adapters, isGap, type Vendor } from '../crm/adapters.ts';
import { plan, request, steps, type Step } from './agent-scenario.ts';
import { bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h, json, prefersReducedMotion, wait } from './dom.ts';

const T = {
  request: bi('The request', 'O pedido'),
  run: bi('Run the agent', 'Rodar o agente'),
  again: bi('Run again on a clean account', 'Rodar de novo numa conta limpa'),
  replay: bi('Replay of a recorded run. The MCP server, its rules and the account are live code in your browser: every Id and error below is computed now.', 'Reprodução de uma execução gravada. O servidor MCP, as regras e a conta são código rodando no seu navegador: cada Id e erro abaixo é calculado agora.'),
  approve: bi('Approve the writes', 'Aprovar as gravações'),
  reject: bi('Reject', 'Recusar'),
  rejected: bi('Rejected. Nothing was written to the account.', 'Recusado. Nada foi gravado na conta.'),
  approved: bi('Approved by you', 'Aprovado por você'),
  account: bi('The account', 'A conta'),
  empty: bi('Empty account. Run the agent to watch it fill.', 'Conta vazia. Rode o agente para ver a conta se preencher.'),
  fields: bi('Deal fields', 'Campos do negócio'),
  automations: bi('Automations', 'Automações'),
  required: bi('required', 'obrigatório'),
  rpc: bi('JSON-RPC', 'JSON-RPC'),
  vendors: bi('The same plan, for each CRM', 'O mesmo plano, para cada CRM'),
  vendorsLead: bi('The agent plans once against a vendor-neutral model. Adapters write it in each platform’s API. Where a platform cannot do something through its API, the gap is shown.', 'O agente planeja uma vez sobre um modelo neutro. Adaptadores escrevem o plano na API de cada plataforma. Onde uma plataforma não consegue algo pela API, a lacuna aparece.'),
  gap: bi('Not available through the API', 'Não disponível pela API'),
  daysLimit: bi('d max', 'd máx'),
};

const typeName: Record<number, string> = { 1: 'texto', 2: 'texto longo', 4: 'inteiro', 5: 'moeda', 7: 'lista', 8: 'data', 10: 'sim/não', 13: '%' };

export function mountAgent(root: HTMLElement, getLang: () => Lang): () => void {
  let server = new CrmMcpServer();
  let run: AbortController | null = null;
  let vendor: Vendor = 'ploomes';

  const trace = h('ol', { class: 'trace', 'aria-live': 'polite' });
  const runBtn = h('button', { class: 'btn btn--signal', type: 'button' });
  const replayNote = h('p', { class: 'demo-note' });
  const requestBox = h('blockquote', { class: 'request' });
  const requestLabel = h('p', { class: 'demo-label' });
  const accountBox = h('div', { class: 'account' });
  const accountTitle = h('h3', { class: 'demo-subtitle' });
  const vendorTitle = h('h3', { class: 'demo-subtitle' });
  const vendorLead = h('p', { class: 'demo-note' });
  const vendorTabs = h('div', { class: 'segmented', role: 'tablist' });
  const vendorOut = h('div', { class: 'calls', role: 'tabpanel' });

  const renderAccount = (): void => {
    const lang = getLang();
    const acc = server.account;
    accountTitle.textContent = `${T.account[lang]} · ${acc.name}`;
    if (!acc.pipelines.length && !acc.fields.length) { accountBox.replaceChildren(h('p', { class: 'demo-note' }, T.empty[lang])); return; }
    const parts: Node[] = [];
    for (const p of acc.pipelines) {
      parts.push(h('p', { class: 'account__pipeline' }, p.Name),
        h('ol', { class: 'stages' }, ...p.Stages.map((s) => h('li', { class: `stage${s.WinStage ? ' stage--won' : ''}${s.LoseStage ? ' stage--lost' : ''}` },
          h('span', {}, s.Name), h('small', {}, s.MaxDays ? `${s.MaxDays}${T.daysLimit[lang]}` : `#${s.Id}`)))));
    }
    if (acc.fields.length) {
      parts.push(h('p', { class: 'account__label' }, T.fields[lang]),
        h('ul', { class: 'account__list' }, ...acc.fields.map((f) => {
          const table = acc.optionsTables.find((t) => t.Id === f.OptionsTableId);
          return h('li', {}, h('strong', {}, f.Name), ` · ${typeName[f.TypeId] ?? f.TypeId}${f.Required ? ` · ${T.required[lang]}` : ''}`,
            table ? h('span', { class: 'account__opts' }, table.Options.map((o) => o.Name).join(', ')) : null,
            h('code', {}, f.Key));
        })));
    }
    if (acc.automations.length) {
      parts.push(h('p', { class: 'account__label' }, T.automations[lang]),
        h('ul', { class: 'account__list' }, ...acc.automations.map((a) => {
          const stage = acc.pipelines.flatMap((p) => p.Stages).find((s) => s.Id === a.TriggerDealStageId);
          return h('li', {}, h('strong', {}, a.Name), ` · ${stage ? `→ ${stage.Name}` : `gatilho ${a.TriggerId}`}`);
        })));
    }
    accountBox.replaceChildren(...parts);
  };

  const renderVendors = (): void => {
    const lang = getLang();
    vendorTitle.textContent = T.vendors[lang];
    vendorLead.textContent = T.vendorsLead[lang];
    vendorTabs.replaceChildren(...Object.values(adapters).map((a) => {
      const b = h('button', { type: 'button', role: 'tab', class: 'segmented__opt', 'aria-selected': String(a.vendor === vendor) }, a.label);
      b.addEventListener('click', () => { vendor = a.vendor; renderVendors(); });
      return b;
    }));
    const calls = plan.flatMap((s) => adapters[vendor].translate(s));
    vendorOut.replaceChildren(...calls.map((c) => isGap(c)
      ? h('div', { class: 'call call--gap' }, h('p', { class: 'call__line' }, T.gap[lang]), h('p', { class: 'demo-note' }, c.gap))
      : h('div', { class: 'call' },
        h('p', { class: 'call__line' }, h('span', { class: 'call__method' }, c.method), ` ${c.url}`),
        c.note ? h('p', { class: 'demo-note' }, c.note) : null,
        c.body !== undefined ? h('pre', {}, h('code', {}, json(c.body))) : null)));
  };

  const render = (): void => {
    const lang = getLang();
    requestLabel.textContent = T.request[lang];
    requestBox.textContent = request[lang];
    replayNote.textContent = T.replay[lang];
    runBtn.textContent = trace.childElementCount ? T.again[lang] : T.run[lang];
    renderAccount();
    renderVendors();
  };

  const callRow = (step: Extract<Step, { kind: 'call' }>, req: RpcRequest, res: RpcResponse, ms: number, lang: Lang): HTMLElement => {
    const isError = res.result?.isError === true;
    const writes = tools.find((t) => t.name === step.tool)?.writes;
    const text = res.result?.content?.[0]?.text ?? '';
    return h('li', { class: `trace__call${isError ? ' is-bad' : ''}` },
      h('p', { class: 'trace__head' },
        h('code', {}, step.tool), writes ? h('span', { class: 'chip' }, lang === 'en' ? 'writes' : 'grava') : null,
        h('span', { class: `chip ${isError ? 'chip--bad' : 'chip--ok'}` }, isError ? (lang === 'en' ? 'error' : 'erro') : 'ok'),
        h('span', { class: 'trace__ms' }, `${ms.toFixed(1)} ms`)),
      h('p', { class: 'trace__why' }, isError ? text : step.why[lang]),
      h('details', {}, h('summary', {}, T.rpc[lang]),
        h('pre', {}, h('code', {}, `→ ${json(req)}\n\n← ${json({ ...res, result: { ...res.result, content: [{ type: 'text', text: (() => { try { return JSON.parse(text) as unknown; } catch { return text; } })() }] } })}`))));
  };

  const approval = (text: string, lang: Lang, signal: AbortSignal): Promise<boolean> => new Promise((resolve, reject) => {
    const yes = h('button', { class: 'btn btn--signal btn--small', type: 'button' }, T.approve[lang]);
    const no = h('button', { class: 'btn btn--small', type: 'button' }, T.reject[lang]);
    const row = h('li', { class: 'trace__approval' }, h('p', {}, text), h('div', { class: 'trace__actions' }, yes, no));
    trace.append(row);
    yes.focus({ preventScroll: true });
    const done = (ok: boolean): void => {
      row.querySelector('.trace__actions')?.replaceWith(h('p', { class: 'chip chip--ok' }, ok ? T.approved[lang] : T.rejected[lang]));
      resolve(ok);
    };
    yes.addEventListener('click', () => done(true), { once: true });
    no.addEventListener('click', () => done(false), { once: true });
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  });

  runBtn.addEventListener('click', async () => {
    run?.abort();
    const ctl = new AbortController();
    run = ctl;
    server = new CrmMcpServer();
    trace.replaceChildren();
    renderAccount();
    const lang = getLang();
    runBtn.textContent = T.again[lang];
    const results = new Map<string, unknown>();
    const pace = prefersReducedMotion() ? 0 : 650;
    let id = 0;
    try {
      for (const step of steps) {
        await wait(pace, ctl.signal);
        if (step.kind === 'say') { trace.append(h('li', { class: 'trace__say' }, step.text[lang])); continue; }
        if (step.kind === 'approval') {
          if (!(await approval(step.text[lang], lang, ctl.signal))) return;
          continue;
        }
        const req: RpcRequest = { jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name: step.tool, arguments: step.args({ last: (t) => results.get(t) }) } };
        const t0 = performance.now();
        const res = server.handle(req);
        const ms = performance.now() - t0;
        if (!res.result?.isError) results.set(step.tool, JSON.parse(res.result?.content?.[0]?.text ?? 'null'));
        trace.append(callRow(step, req, res, ms, lang));
        renderAccount();
      }
    } catch { /* a newer run replaced this one */ }
  });

  root.replaceChildren(
    h('div', { class: 'agent' },
      h('div', { class: 'agent__left' }, requestLabel, requestBox, h('div', { class: 'demo-controls' }, runBtn), replayNote, trace),
      h('div', { class: 'agent__right' }, accountTitle, accountBox)),
    vendorTitle, vendorLead, vendorTabs, vendorOut,
  );
  render();
  return render;
}
