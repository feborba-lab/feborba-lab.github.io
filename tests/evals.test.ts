import { describe, expect, it } from 'vitest';
import skill from '../src/skills/SKILL.md?raw';
import { BudgetGuard } from '../src/evals/budget.ts';
import { costs, runAll } from '../src/evals/harness.ts';
import { costOf, prices } from '../src/evals/pricing.ts';

describe('budget guard', () => {
  it('refuses a call whose worst case would cross the cap, even with calls in flight', () => {
    const g = new BudgetGuard(2);
    const a = g.reserve(1.2);
    expect(a).not.toBeNull();
    expect(g.reserve(1)).toBeNull();
    a!.settle(0.3);
    expect(g.spentToday).toBeCloseTo(0.3);
    expect(g.reserve(1)).not.toBeNull();
  });

  it('never books more than was reserved, and settles only once', () => {
    const g = new BudgetGuard(2);
    const t = g.reserve(0.5)!;
    t.settle(9);
    t.settle(9);
    expect(g.spentToday).toBe(0.5);
  });

  it('starts again at midnight UTC', () => {
    let now = new Date('2026-12-07T23:59:00Z');
    const g = new BudgetGuard(2, () => now);
    g.reserve(2)!.settle(2);
    expect(g.remaining).toBe(0);
    now = new Date('2026-12-08T00:00:01Z');
    expect(g.remaining).toBe(2);
  });
});

describe('evaluation panel', () => {
  const results = runAll(skill);

  it('grades every recorded run', () => {
    const by = Object.fromEntries(results.map((r) => [r.id, `${r.passed}/${r.total}`]));
    expect(by).toEqual({ agent: '6/6', 'proposal-v0': '0/6', 'proposal-v3': '6/6', 'skills-without': '0/8', 'skills-with': '8/8', documents: '6/6', support: '19/19', analyst: '6/6', triage: '39/40', team: '3/3', injection: '4/4' });
  });

  it('prices are applied per million tokens', () => {
    expect(costOf({ input: 1_000_000, output: 1_000_000, cacheRead: 0, cacheWrite: 0 }, prices[0]!)).toBe(12);
  });

  it('caching never costs more than no caching on a multi-turn run, and Haiku is cheaper than Sonnet', () => {
    for (const r of results) {
      const [sonnet, haiku] = costs(r);
      expect(sonnet!.cached).toBeLessThanOrEqual(sonnet!.plain);
      expect(haiku!.plain).toBeLessThan(sonnet!.plain);
    }
  });
});
