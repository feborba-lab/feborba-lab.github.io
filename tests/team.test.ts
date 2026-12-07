import { describe, expect, it } from 'vitest';
import { comparison, drafts, gather, review, steps } from '../src/team/run.ts';

describe('agent team', () => {
  const f = gather();

  it('computes the offer from the same data as the analyst', () => {
    expect(f.season).toBe(727270);
    expect(f.late).toBe(4);
    expect(f.discount).toBeCloseTo(0.07);
    expect(f.net).toBe(743997);
    expect(f.termsId).toBe('pagamento-2');
  });

  it('rejects the first draft for every reason, in both languages', () => {
    for (const lang of ['en', 'pt'] as const) {
      const failed = review(drafts[0]![lang], f).filter((x) => !x.ok).map((x) => x.rule);
      expect(failed).toEqual(['numbers-from-sources', 'discount-cap', 'no-promise-outside-policy', 'late-deliveries-acknowledged']);
    }
  });

  it('passes the second draft', () => {
    for (const lang of ['en', 'pt'] as const) expect(review(drafts[1]![lang], f).every((x) => x.ok), lang).toBe(true);
  });

  it('never starts a step before what it depends on ends', () => {
    const byId = new Map(steps.map((s) => [s.id, s]));
    for (const s of steps) for (const d of s.deps) expect(s.start, `${s.id} after ${d}`).toBeGreaterThanOrEqual(byId.get(d)!.end);
  });

  it('is cheaper and faster than one large agent doing it all', () => {
    const c = comparison();
    expect(c.team.usd).toBeLessThan(c.single.usd);
    expect(c.team.ms).toBeLessThan(c.single.ms);
  });
});
