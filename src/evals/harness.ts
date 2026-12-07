/**
 * Sheet 08. Every recorded run on this page, graded by the same checks the
 * test suite runs, with what the run would cost on each model.
 *
 * Tokens are estimated until live mode records real usage: about 4
 * characters per token, and in an agent loop every turn sends the whole
 * conversation so far again. The fixed prefix (tool definitions or skill
 * text) is what prompt caching saves.
 */
import { CrmMcpServer, tools, type RpcRequest } from '../crm/mcp.ts';
import { steps as agentSteps, request as agentRequest } from '../demos/agent-scenario.ts';
import { grade, replay, withSkill, withoutSkill, request as skillsRequest } from '../skills/scenario.ts';
import { firstBlock, presets, worstCaseAgent, type Layer } from '../security/injection.ts';
import { bi, type Bi } from '../content/text.ts';
import { costOf, prices, type Usage } from './pricing.ts';
import { versions, skillAt } from '../docgen/versions.ts';
import { cases as quoteCases } from '../docgen/cases.ts';
import { evaluateVersion } from '../docgen/checks.ts';
import { inbox, processInbox } from '../extract/pipeline.ts';
import { answer, check as checkAnswer, drafts as supportDrafts, runEval as runSupportEval } from '../rag/answer.ts';
import { corpus } from '../rag/corpus.ts';
import { questions as analystQuestions } from '../analyst/questions.ts';
import { checkSummary, execute, validate } from '../analyst/plan.ts';
import { bestThreshold, evaluate as evaluateTriage, TOKENS as TRIAGE_TOKENS } from '../triage/metrics.ts';
import { tickets as triageTickets } from '../triage/tickets.ts';
import { drafts as teamDrafts, gather, review, steps as teamSteps } from '../team/run.ts';

export const tokens = (text: string): number => Math.ceil(text.length / 4);

export interface CaseResult {
  id: string;
  sheet: number;
  name: Bi;
  passed: number;
  total: number;
  turns: number;
  usage: Usage;
  cachedUsage: Usage;
}

/** One model turn per tool call: each turn re-reads prefix + transcript, and writes the next call. */
function loopUsage(prefix: number, request: number, exchanges: Array<{ call: number; result: number }>): { usage: Usage; cachedUsage: Usage } {
  let transcript = request;
  const usage: Usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  const cachedUsage: Usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  exchanges.forEach(({ call, result }, i) => {
    usage.input += prefix + transcript;
    usage.output += call;
    if (i === 0) cachedUsage.cacheWrite += prefix; else cachedUsage.cacheRead += prefix;
    cachedUsage.input += transcript;
    cachedUsage.output += call;
    transcript += call + result;
  });
  // A final turn writes the answer to the person.
  usage.input += prefix + transcript; usage.output += 150;
  cachedUsage.cacheRead += prefix; cachedUsage.input += transcript; cachedUsage.output += 150;
  return { usage, cachedUsage };
}

function agentCase(): CaseResult {
  const server = new CrmMcpServer();
  const results = new Map<string, unknown>();
  const exchanges: Array<{ call: number; result: number }> = [];
  let id = 0;
  let errors = 0;
  for (const step of agentSteps) {
    if (step.kind !== 'call') continue;
    const req: RpcRequest = { jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name: step.tool, arguments: step.args({ last: (t) => results.get(t) }) } };
    const res = server.handle(req);
    const text = res.result?.content?.[0]?.text ?? '';
    if (res.result?.isError) errors++; else results.set(step.tool, JSON.parse(text || 'null'));
    exchanges.push({ call: tokens(JSON.stringify(req.params)), result: tokens(text) });
  }
  const acc = server.account;
  const p = acc.pipelines[0];
  const crop = acc.fields.find((f) => f.Name === 'Cultura');
  const proposal = p?.Stages.find((s) => s.Name === 'Proposta enviada');
  const checks = [
    p?.Stages.length === 6,
    p?.Stages.filter((s) => s.WinStage).length === 1 && p?.Stages.filter((s) => s.LoseStage).length === 1,
    crop?.TypeId === 7 && crop.Required && acc.optionsTables.find((t) => t.Id === crop.OptionsTableId)?.Options.length === 5,
    acc.fields.some((f) => f.Name === 'Volume previsto (t)' && f.TypeId === 4),
    acc.automations.length === 1 && acc.automations[0]?.TriggerDealStageId === proposal?.Id,
    errors === 1,
  ];
  const prefix = tokens(JSON.stringify(tools.map(({ writes: _w, ...t }) => t)));
  return { id: 'agent', sheet: 1, name: bi('Agent configures a pipeline over MCP', 'Agente configura um funil via MCP'), passed: checks.filter(Boolean).length, total: checks.length, turns: exchanges.length + 1, ...loopUsage(prefix, tokens(agentRequest.en), exchanges) };
}

function skillsCase(id: 'without' | 'with', skillText: string): CaseResult {
  const api = replay(id === 'with' ? withSkill : withoutSkill);
  const checks = grade(api);
  const exchanges = api.log.map((e) => ({ call: tokens(JSON.stringify(e.req)), result: tokens(JSON.stringify(e.res.body ?? '')) }));
  const prefix = 600 + (id === 'with' ? tokens(skillText) : 0);
  return {
    id: `skills-${id}`, sheet: 2,
    name: id === 'with' ? bi('Field and template change, with the skill', 'Alteração de campo e modelo, com a skill') : bi('Field and template change, without the skill', 'Alteração de campo e modelo, sem a skill'),
    passed: checks.filter((c) => c.pass).length, total: checks.length, turns: exchanges.length + 1,
    ...loopUsage(prefix, tokens(skillsRequest.en), exchanges),
  };
}

function injectionCase(): CaseResult {
  const all: Record<Layer, boolean> = { allowlist: true, intent: true, egress: true, approval: true };
  const checks = presets.map((p) => worstCaseAgent(p.email).filter((c) => firstBlock(c, all) === null).every((c) => c.source === null));
  const exchanges = presets.flatMap((p) => [{ call: 60, result: tokens(p.email) }, { call: 60, result: 20 }]);
  return { id: 'injection', sheet: 8, name: bi('Injection attempts, every layer on', 'Tentativas de injection, todas as camadas ligadas'), passed: checks.filter(Boolean).length, total: checks.length, turns: exchanges.length + 1, ...loopUsage(500, 40, exchanges) };
}

/** One call per quote: skill (if any) and quote in, template and formulas out. */
function proposalCase(vid: 'v0' | 'v3'): CaseResult {
  const v = versions.find((x) => x.id === vid)!;
  const r = evaluateVersion(v, quoteCases.map((c) => c.quote));
  const out = tokens(v.template + v.css + JSON.stringify(v.calc));
  const skill = tokens(skillAt(vid));
  const usage: Usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  const cachedUsage: Usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  quoteCases.forEach((c, i) => {
    const q = tokens(JSON.stringify(c.quote)) + 300;
    usage.input += skill + q; usage.output += out;
    cachedUsage.input += q; cachedUsage.output += out;
    if (skill) { if (i === 0) cachedUsage.cacheWrite += skill; else cachedUsage.cacheRead += skill; }
  });
  return {
    id: `proposal-${vid}`, sheet: 2,
    name: vid === 'v0' ? bi('Proposal documents, no skill (6 quotes)', 'Documentos de proposta, sem skill (6 orçamentos)') : bi('Proposal documents, skill v3 (6 quotes)', 'Documentos de proposta, skill v3 (6 orçamentos)'),
    passed: r.casesPassed, total: quoteCases.length, turns: quoteCases.length, usage, cachedUsage,
  };
}

/** One extraction call per invoice; routing is code and costs nothing. */
function documentsCase(): CaseResult {
  const expected = ['post', 'review', 'review', 'return', 'duplicate', 'hold'];
  const got = processInbox(inbox).map((r) => r.outcome);
  const prefix = 450;
  const usage: Usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  const cachedUsage: Usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  inbox.forEach((d, i) => {
    const inp = tokens(d.source);
    const out = tokens(JSON.stringify(d.extraction));
    usage.input += prefix + inp; usage.output += out;
    cachedUsage.input += inp; cachedUsage.output += out;
    if (i === 0) cachedUsage.cacheWrite += prefix; else cachedUsage.cacheRead += prefix;
  });
  return { id: 'documents', sheet: 3, name: bi('Six supplier invoices, routed', 'Seis notas de fornecedor, encaminhadas'), passed: got.filter((o, i) => o === expected[i]).length, total: expected.length, turns: inbox.length, usage, cachedUsage };
}

const zero = (): Usage => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });

/** One call per question: instructions cached, the retrieved passages and the question not. */
function supportCase(): CaseResult {
  const r = runSupportEval();
  const blocked = supportDrafts.filter((d) => !checkAnswer(d.sentences).ok).length;
  const prefix = 700;
  const usage = zero(), cachedUsage = zero();
  r.rows.forEach((row, i) => {
    const hits = answer(row.question).hits;
    const inp = tokens(row.question) + hits.reduce((a, x) => a + tokens(x.passage.text), 0);
    usage.input += prefix + inp; usage.output += 90;
    cachedUsage.input += inp; cachedUsage.output += 90;
    if (i === 0) cachedUsage.cacheWrite += prefix; else cachedUsage.cacheRead += prefix;
  });
  void corpus;
  return { id: 'support', sheet: 4, name: bi('Support questions, plus invented drafts blocked', 'Perguntas de atendimento, e rascunhos inventados bloqueados'), passed: r.passed + blocked, total: r.total + supportDrafts.length, turns: r.total, usage, cachedUsage };
}

/** Each plan is one tool call; a refused plan costs a second turn. */
function analystCase(): CaseResult {
  const exchanges: Array<{ call: number; result: number }> = [];
  let passed = 0;
  for (const q of analystQuestions) {
    const final = q.plans.at(-1)!;
    const firstRefused = q.plans.length > 1 ? validate(q.plans[0]!).length > 0 : true;
    let ok = firstRefused || q.plans.length === 1;
    if (q.refusal) ok = validate(final).some((v) => v.rule === 'read-only');
    else ok = ok && validate(final).length === 0 && (!q.summary || checkSummary(q.summary.en, execute(final)).ok);
    if (ok) passed++;
    for (const p of q.plans) {
      const v = validate(p);
      exchanges.push({ call: tokens(JSON.stringify(p)), result: v.length ? 40 : tokens(JSON.stringify(execute(p))) });
    }
  }
  return { id: 'analyst', sheet: 5, name: bi('Business questions over the orders data', 'Perguntas de negócio sobre os pedidos'), passed, total: analystQuestions.length, turns: exchanges.length + analystQuestions.length, ...loopUsage(900, 40, exchanges) };
}

/** Haiku at the line that costs the team least; one short call per ticket. */
function triageCase(): CaseResult {
  const r = evaluateTriage('haiku', bestThreshold('haiku'));
  const n = triageTickets.length;
  const usage: Usage = { input: (TRIAGE_TOKENS.prefix + TRIAGE_TOKENS.message) * n, output: TRIAGE_TOKENS.output * n, cacheRead: 0, cacheWrite: 0 };
  const cachedUsage: Usage = { input: TRIAGE_TOKENS.message * n, output: TRIAGE_TOKENS.output * n, cacheRead: TRIAGE_TOKENS.prefix * (n - 1), cacheWrite: TRIAGE_TOKENS.prefix };
  return { id: 'triage', sheet: 6, name: bi('Forty tickets, routed or sent to a person', 'Quarenta chamados, encaminhados ou para uma pessoa'), passed: n - r.misrouted, total: n, turns: n, usage, cachedUsage };
}

/** Recorded token counts per agent; the checks are the reviewer's. */
function teamCase(): CaseResult {
  const f = gather();
  const first = review(teamDrafts[0]!.en, f).some((x) => !x.ok);
  const second = review(teamDrafts[1]!.en, f).every((x) => x.ok);
  const order = teamSteps.every((s) => s.deps.every((d) => s.start >= teamSteps.find((x) => x.id === d)!.end));
  const usage = zero();
  for (const s of teamSteps) { usage.input += s.input; usage.output += s.output; }
  const cachedUsage = { ...usage, input: Math.round(usage.input * 0.6), cacheRead: Math.round(usage.input * 0.4) };
  const checks = [first, second, order];
  return { id: 'team', sheet: 7, name: bi('Renewal offer by an agent team', 'Proposta de renovação por um time de agentes'), passed: checks.filter(Boolean).length, total: checks.length, turns: teamSteps.length - 1, usage, cachedUsage };
}

export function runAll(skillText: string): CaseResult[] {
  return [agentCase(), proposalCase('v0'), proposalCase('v3'), skillsCase('without', skillText), skillsCase('with', skillText), documentsCase(), supportCase(), analystCase(), triageCase(), teamCase(), injectionCase()];
}

export const costs = (r: CaseResult): Array<{ label: string; plain: number; cached: number }> =>
  prices.map((p) => ({ label: p.label, plain: costOf(r.usage, p), cached: costOf(r.cachedUsage, p) }));
