import skillText from '../skills/SKILL.md?raw';
import { BudgetGuard } from '../evals/budget.ts';
import { costs, runAll } from '../evals/harness.ts';
import { prices } from '../evals/pricing.ts';
import { bi } from '../content/text.ts';
import type { Lang } from '../content/i18n.ts';
import { h } from './dom.ts';

const T = {
  run: bi('Run', 'Execução'),
  sheet: bi('Sheet', 'Prancha'),
  checks: bi('Checks', 'Verificações'),
  turns: bi('Model turns', 'Turnos do modelo'),
  tokens: bi('Tokens in / out', 'Tokens entrada / saída'),
  cost: bi('Cost per run', 'Custo por execução'),
  cached: bi('with caching', 'com cache'),
  method: bi('Checks are the same functions the test suite runs on every change. Tokens are estimated until live mode records real usage: about 4 characters per token, and every turn of an agent loop re-reads the conversation so far. With prompt caching, the fixed prefix (tool definitions, or the skill) is read from cache after the first turn.', 'As verificações são as mesmas funções que a suíte de testes roda a cada alteração. Os tokens são estimados até o modo ao vivo registrar o uso real: cerca de 4 caracteres por token, e cada turno de um loop de agente relê a conversa até ali. Com cache de prompt, o prefixo fixo (definições de ferramentas, ou a skill) vem do cache depois do primeiro turno.'),
  budgetTitle: bi('The daily cap that guards live mode', 'O teto diário que protege o modo ao vivo'),
  budgetLead: bi('Before each call the worst case is reserved, and a call that could cross the cap is refused before it is made. Press the button to spend like a visitor would.', 'Antes de cada chamada o pior caso é reservado, e uma chamada que poderia passar do teto é recusada antes de acontecer. Aperte o botão para gastar como um visitante gastaria.'),
  spend: bi('Simulate 25 visitors running the agent', 'Simular 25 visitantes rodando o agente'),
  refused: bi('Refused: the worst case would cross today’s cap. Live mode falls back to the recording.', 'Recusado: o pior caso passaria do teto de hoje. O modo ao vivo volta para a gravação.'),
  spent: bi('Spent today', 'Gasto hoje'),
  runsLeft: bi('runs left today', 'execuções restantes hoje'),
};

const usd = (v: number): string => (v < 0.01 ? `US$ ${v.toFixed(4)}` : `US$ ${v.toFixed(3)}`);
const k = (n: number): string => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

export function mountEvals(root: HTMLElement, getLang: () => Lang): () => void {
  const results = runAll(skillText);
  const agent = results.find((r) => r.id === 'agent')!;
  const sonnet = prices[0]!;
  const agentCost = costs(agent)[0]!.cached;
  // Worst case reserved per run: the estimate with a 50% margin.
  const worst = agentCost * 1.5;
  const guard = new BudgetGuard(2);

  const table = h('table', { class: 'evals' });
  const method = h('p', { class: 'demo-note' });
  const budgetTitle = h('h3', { class: 'demo-subtitle' });
  const budgetLead = h('p', { class: 'demo-note' });
  const meter = h('div', { class: 'meter', role: 'img' });
  const fill = h('div', { class: 'meter__fill' });
  meter.append(fill);
  const meterText = h('p', { class: 'demo-summary' });
  const spendBtn = h('button', { class: 'btn btn--signal', type: 'button' });
  const refusal = h('p', { class: 'demo-note', 'aria-live': 'polite' });

  const renderBudget = (): void => {
    const lang = getLang();
    const spent = guard.spentToday;
    fill.style.width = `${(spent / guard.capUsd) * 100}%`;
    meter.setAttribute('aria-label', `${T.spent[lang]}: ${usd(spent)} / US$ ${guard.capUsd.toFixed(2)}`);
    meterText.replaceChildren(
      h('span', {}, `${T.spent[lang]}: `, h('strong', {}, `${usd(spent)} / US$ ${guard.capUsd.toFixed(2)}`)),
      h('span', {}, h('strong', {}, String(Math.floor(guard.remaining / worst))), ` ${T.runsLeft[lang]} (${sonnet.label}, ${usd(worst)} ${lang === 'en' ? 'reserved each' : 'reservados cada'})`),
    );
  };

  spendBtn.addEventListener('click', () => {
    const lang = getLang();
    // Spend a burst of 25 visitors at once, so the cap is reachable in a few clicks.
    for (let i = 0; i < 25; i++) {
      const ticket = guard.reserve(worst);
      if (!ticket) { refusal.textContent = T.refused[lang]; break; }
      ticket.settle(agentCost * (0.8 + ((i * 7) % 5) / 10));
    }
    renderBudget();
  });

  const render = (): void => {
    const lang = getLang();
    method.textContent = T.method[lang];
    const head = h('tr', {}, ...[T.run, T.checks, T.turns, T.tokens].map((x) => h('th', { scope: 'col' }, x[lang])),
      ...prices.map((p) => h('th', { scope: 'col' }, `${p.label}`, h('small', {}, `${T.cost[lang]} · ${T.cached[lang]}`))));
    table.replaceChildren(h('thead', {}, head), h('tbody', {}, ...results.map((r) => h('tr', { class: r.passed === r.total ? 'is-pass' : 'is-fail' },
      h('th', { scope: 'row' }, h('span', { class: 'evals__sheet' }, `${T.sheet[lang]} ${String(r.sheet).padStart(2, '0')}`), r.name[lang]),
      h('td', {}, `${r.passed}/${r.total}`),
      h('td', {}, String(r.turns)),
      h('td', {}, `${k(r.usage.input)} / ${k(r.usage.output)}`),
      ...costs(r).map((c) => h('td', {}, usd(c.plain), h('small', {}, usd(c.cached))))))));
    budgetTitle.textContent = T.budgetTitle[lang];
    budgetLead.textContent = T.budgetLead[lang];
    spendBtn.textContent = T.spend[lang];
    renderBudget();
  };

  root.replaceChildren(h('div', { class: 'evals-wrap' }, table), method, budgetTitle, budgetLead, meter, meterText, h('div', { class: 'demo-controls' }, spendBtn), refusal);
  render();
  return render;
}
