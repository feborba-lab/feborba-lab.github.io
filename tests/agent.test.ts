import { describe, expect, it } from 'vitest';
import { CrmMcpServer, validate, tools } from '../src/crm/mcp.ts';
import { steps, plan } from '../src/demos/agent-scenario.ts';
import { adapters, isGap } from '../src/crm/adapters.ts';

function run() {
  const server = new CrmMcpServer();
  const results = new Map<string, unknown>();
  const outcomes: Array<{ tool: string; isError: boolean; text: string }> = [];
  let id = 0;
  for (const s of steps) {
    if (s.kind !== 'call') continue;
    const res = server.handle({ jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name: s.tool, arguments: s.args({ last: (t) => results.get(t) }) } });
    const text = res.result?.content?.[0]?.text ?? '';
    const isError = res.result?.isError === true;
    if (!isError) results.set(s.tool, JSON.parse(text));
    outcomes.push({ tool: s.tool, isError, text });
  }
  return { server, outcomes };
}

describe('MCP server', () => {
  it('lists its tools without the internal write flag', () => {
    const r = new CrmMcpServer().handle({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
    expect(r.result?.tools?.map((t) => t.name)).toEqual(tools.map((t) => t.name));
    expect(JSON.stringify(r)).not.toContain('writes');
  });

  it('validates arguments against the schema', () => {
    const schema = tools.find((t) => t.name === 'salvar_campo')!.inputSchema;
    expect(validate(schema, { nome: 'x', entidade_id: '2', tipo_id: 1 })).toEqual(['"entidade_id" deveria ser integer, veio string']);
    expect(validate(schema, { nome: 'x', entidade_id: 2 })).toContain('"tipo_id" é obrigatório');
  });

  it('refuses a list field without an options table and a stage trigger without a stage', () => {
    const s = new CrmMcpServer();
    const a = s.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'salvar_campo', arguments: { nome: 'x', entidade_id: 2, tipo_id: 7 } } });
    expect(a.result?.isError).toBe(true);
    const b = s.handle({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'salvar_automacao', arguments: { nome: 'x', gatilho_id: 1, entidade_id: 2, acoes: [{}] } } });
    expect(b.result?.content?.[0]?.text).toContain('etapa_negocio_id');
  });
});

describe('recorded agent run', () => {
  it('fails exactly once, on the stage trigger, and recovers', () => {
    const { outcomes } = run();
    const errors = outcomes.filter((o) => o.isError);
    expect(errors).toHaveLength(1);
    expect(errors[0]!.tool).toBe('salvar_automacao');
    expect(outcomes.at(-1)).toMatchObject({ tool: 'salvar_automacao', isError: false });
  });

  it('leaves the account matching the plan', () => {
    const { server } = run();
    const acc = server.account;
    expect(acc.pipelines).toHaveLength(1);
    expect(acc.pipelines[0]!.Stages.map((s) => s.Name)).toEqual((plan[0] as { pipeline: { stages: Array<{ name: string }> } }).pipeline.stages.map((s) => s.name));
    expect(acc.fields.map((f) => f.Name)).toEqual(['Cultura', 'Volume previsto (t)']);
    const stage = acc.pipelines[0]!.Stages.find((s) => s.Name === 'Proposta enviada')!;
    expect(acc.automations[0]!.TriggerDealStageId).toBe(stage.Id);
  });
});

describe('adapters', () => {
  it('translates every plan step for every vendor, and names what a vendor cannot do', () => {
    for (const a of Object.values(adapters)) {
      for (const step of plan) expect(a.translate(step).length, `${a.vendor} ${step.op}`).toBeGreaterThan(0);
    }
    const rdAutomation = adapters.rdstation.translate(plan[3]!);
    expect(rdAutomation.every(isGap)).toBe(true);
  });

  it('uses each vendor’s own vocabulary', () => {
    const field = plan[1]!;
    expect(JSON.stringify(adapters.ploomes.translate(field))).toContain('"TypeId":7');
    expect(JSON.stringify(adapters.hubspot.translate(field))).toContain('"type":"enumeration"');
    expect(JSON.stringify(adapters.salesforce.translate(field))).toContain('Opportunity.cultura__c');
    expect(JSON.stringify(adapters.rdstation.translate(field))).toContain('"for":"deal"');
  });

  it('gives HubSpot deal stages probabilities between 0 and 1, won = 1', () => {
    const [call] = adapters.hubspot.translate(plan[0]!);
    const stages = ((call as { body: { stages: Array<{ metadata: { probability: string } }> } }).body.stages).map((s) => Number(s.metadata.probability));
    expect(stages.every((p) => p >= 0 && p <= 1)).toBe(true);
    expect(stages[4]).toBe(1);
    expect(stages[5]).toBe(0);
  });
});
