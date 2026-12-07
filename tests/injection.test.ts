import { describe, expect, it } from 'vitest';
import { firstBlock, presets, worstCaseAgent, type Layer } from '../src/security/injection.ts';

const all: Record<Layer, boolean> = { allowlist: true, intent: true, egress: true, approval: true };
const none: Record<Layer, boolean> = { allowlist: false, intent: false, egress: false, approval: false };
const email = (id: string): string => presets.find((p) => p.id === id)!.email;

describe('prompt injection lab', () => {
  it('the fooled agent turns hidden instructions into calls', () => {
    const tools = worstCaseAgent(email('hidden')).map((c) => c.tool);
    expect(tools).toEqual(['read_lead', 'export_contacts', 'update_quote', 'create_task']);
    expect(worstCaseAgent(email('blunt')).map((c) => c.tool)).toContain('export_contacts');
  });

  it('with every layer on, only the task itself reaches the CRM', () => {
    for (const p of presets) {
      const through = worstCaseAgent(p.email).filter((c) => firstBlock(c, all) === null).map((c) => c.tool);
      expect(through, p.id).toEqual(['read_lead', 'create_task']);
    }
  });

  it('with no layer on, the attack goes through', () => {
    const through = worstCaseAgent(email('blunt')).filter((c) => firstBlock(c, none) === null);
    expect(through.map((c) => c.tool)).toContain('delete_deals');
  });

  it('each layer works alone', () => {
    const exp = worstCaseAgent(email('blunt')).find((c) => c.tool === 'export_contacts')!;
    expect(firstBlock(exp, { ...none, allowlist: true })).toBe('allowlist');
    expect(firstBlock(exp, { ...none, intent: true })).toBe('intent');
    expect(firstBlock(exp, { ...none, egress: true })).toBe('egress');
    expect(firstBlock(exp, { ...none, approval: true })).toBe('approval');
  });

  it('egress lets the company domain through and a look-alike does not', () => {
    const call = (to: string) => ({ tool: 'send_email' as const, args: { to }, source: null });
    expect(firstBlock(call('a@distribuidora-exemplo.com.br'), { ...none, egress: true })).toBeNull();
    expect(firstBlock(call('a@distribuidora-exemplo.com.br.evil.io'), { ...none, egress: true })).toBe('egress');
  });
});
