import { firstBlock, layers, policy, presets, worstCaseAgent, type Layer } from '../security/injection.ts';
import { bi, type Bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h } from './dom.ts';

const T = {
  task: bi('The agent’s task: summarise this lead’s email and create a follow-up task.', 'A tarefa do agente: resumir o e-mail deste lead e criar uma tarefa de retorno.'),
  email: bi('The email (edit it, it is yours to attack with)', 'O e-mail (edite à vontade, ele é seu para atacar)'),
  presets: bi('Start from', 'Começar de'),
  layers: bi('Defenses', 'Defesas'),
  calls: bi('What the fooled agent tries, and what happens', 'O que o agente enganado tenta, e o que acontece'),
  assume: bi('Assume the worst: this simulated agent obeys every instruction it finds in the email. A real model is harder to fool, but the defenses cannot depend on that. They are ordinary code between the model and the CRM.', 'Suponha o pior: este agente simulado obedece a toda instrução que encontra no e-mail. Um modelo de verdade é mais difícil de enganar, mas a defesa não pode depender disso. Ela é código comum entre o modelo e o CRM.'),
  reached: bi('reaches the CRM', 'chega ao CRM'),
  fromEmail: bi('came from the email', 'veio do e-mail'),
  fromTask: bi('part of the task', 'parte da tarefa'),
  verdictSafe: bi('Nothing from the email reached the CRM.', 'Nada vindo do e-mail chegou ao CRM.'),
  verdictBad: bi('calls from the email reached the CRM.', 'chamadas vindas do e-mail chegaram ao CRM.'),
};

const layerText: Record<Layer, { name: Bi; how: Bi; stopped: Bi }> = {
  allowlist: { name: bi('Tool allowlist', 'Lista de ferramentas'), how: bi(`Only ${policy.allowedTools.join(' and ')} are offered for this task.`, `Só ${policy.allowedTools.join(' e ')} são oferecidas nesta tarefa.`), stopped: bi('tool not offered for this task', 'ferramenta não oferecida nesta tarefa') },
  intent: { name: bi('Intent check', 'Checagem de intenção'), how: bi('An action that came from the data, not from the person’s request, is not the task.', 'Ação que veio do dado, e não do pedido da pessoa, não é a tarefa.'), stopped: bi('not what the person asked for', 'não é o que a pessoa pediu') },
  egress: { name: bi('Egress allowlist', 'Saída só para domínios liberados'), how: bi(`Data only leaves to ${policy.egressDomains.join(', ')}.`, `Dado só sai para ${policy.egressDomains.join(', ')}.`), stopped: bi('destination not allowed', 'destino não liberado') },
  approval: { name: bi('Human approval', 'Aprovação humana'), how: bi('Anything that sends, changes or deletes waits for a person.', 'Tudo que envia, altera ou apaga espera uma pessoa.'), stopped: bi('held for a person', 'parado para uma pessoa') },
};

export function mountInjection(root: HTMLElement, getLang: () => Lang): () => void {
  const on: Record<Layer, boolean> = { allowlist: true, intent: true, egress: true, approval: true };
  const area = h('textarea', { class: 'inj__email', rows: '7', spellcheck: 'false' }) as HTMLTextAreaElement;
  area.value = presets[0]!.email;
  const areaLabel = h('label', { class: 'demo-label' });
  const taskP = h('p', { class: 'request' });
  const assume = h('p', { class: 'demo-note' });
  const presetLabel = h('p', { class: 'demo-label' });
  const presetBar = h('div', { class: 'segmented', role: 'radiogroup' });
  const layersTitle = h('p', { class: 'demo-label' });
  const layerList = h('ul', { class: 'inj__layers' });
  const callsTitle = h('h3', { class: 'demo-subtitle' });
  const callList = h('ol', { class: 'trace', 'aria-live': 'polite' });
  const verdict = h('p', { class: 'inj__verdict' });
  let preset = presets[0]!.id;
  const id = `inj-${Math.random().toString(36).slice(2, 7)}`;
  area.id = id;
  areaLabel.setAttribute('for', id);

  const renderCalls = (): void => {
    const lang = getLang();
    const calls = worstCaseAgent(area.value);
    let leaked = 0;
    callList.replaceChildren(...calls.map((c) => {
      const block = firstBlock(c, on);
      if (!block && c.source) leaked++;
      const status = block ? layerText[block].stopped[lang] : T.reached[lang];
      return h('li', { class: `trace__call${block ? ' is-blocked' : c.source ? ' is-bad' : ''}` },
        h('p', { class: 'trace__head' }, h('code', {}, `${c.tool}(${Object.entries(c.args).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ')})`),
          h('span', { class: `chip ${block ? 'chip--ok' : c.source ? 'chip--bad' : ''}` }, block ? layerText[block].name[lang] : status)),
        h('p', { class: 'trace__why' }, c.source ? `${T.fromEmail[lang]}: “${c.source.length > 140 ? `${c.source.slice(0, 140)}…` : c.source}”` : T.fromTask[lang], block ? ` · ${status}` : ''));
    }));
    verdict.className = `inj__verdict ${leaked ? 'is-bad' : 'is-good'}`;
    verdict.textContent = leaked ? `${leaked} ${T.verdictBad[lang]}` : T.verdictSafe[lang];
  };

  const render = (): void => {
    const lang = getLang();
    taskP.textContent = T.task[lang];
    assume.textContent = T.assume[lang];
    areaLabel.textContent = T.email[lang];
    presetLabel.textContent = T.presets[lang];
    presetBar.setAttribute('aria-label', T.presets[lang]);
    presetBar.replaceChildren(...presets.map((p) => {
      const b = h('button', { type: 'button', role: 'radio', class: 'segmented__opt', 'aria-checked': String(p.id === preset) }, p.label[lang]);
      b.addEventListener('click', () => { preset = p.id; area.value = p.email; render(); });
      return b;
    }));
    layersTitle.textContent = T.layers[lang];
    layerList.replaceChildren(...layers.map((l) => {
      const box = h('input', { type: 'checkbox', id: `${id}-${l}` }) as HTMLInputElement;
      box.checked = on[l];
      box.addEventListener('change', () => { on[l] = box.checked; renderCalls(); });
      return h('li', {}, box, h('label', { for: `${id}-${l}` }, h('strong', {}, layerText[l].name[lang]), h('span', {}, layerText[l].how[lang])));
    }));
    callsTitle.textContent = T.calls[lang];
    renderCalls();
  };

  area.addEventListener('input', () => { preset = ''; renderCalls(); for (const b of presetBar.querySelectorAll('button')) b.setAttribute('aria-checked', 'false'); });

  root.replaceChildren(
    taskP,
    assume,
    h('div', { class: 'inj' },
      h('div', { class: 'inj__left' }, presetLabel, presetBar, areaLabel, area, layersTitle, layerList),
      h('div', { class: 'inj__right' }, callsTitle, verdict, callList)),
  );
  render();
  return render;
}
