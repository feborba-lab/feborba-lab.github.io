import { describe, expect, it } from 'vitest';
import { bestThreshold, confusion, evaluate } from '../src/triage/metrics.ts';
import { tickets } from '../src/triage/tickets.ts';

describe('triage', () => {
  it('measures each model against the person', () => {
    expect(tickets.length).toBe(40);
    expect(evaluate('haiku', 0.5).accuracyAll).toBe(0.8);
    expect(evaluate('sonnet', 0.5).accuracyAll).toBe(0.9);
  });

  it('trades wrong queues for human sorting as the line rises', () => {
    const low = evaluate('haiku', 0.6), high = evaluate('haiku', 0.85);
    expect(high.misrouted).toBeLessThan(low.misrouted);
    expect(high.review).toBeGreaterThan(low.review);
    expect(high.minutesPer1000).toBeLessThan(low.minutesPer1000);
  });

  it('finds the threshold that costs the team least, and it beats sorting by hand', () => {
    for (const m of ['haiku', 'sonnet', 'cascade'] as const) {
      const r = evaluate(m, bestThreshold(m));
      expect(r.minutesPer1000, m).toBeLessThan(r.minutesByHand);
    }
  });

  it('prices the cascade between the two models', () => {
    const c = evaluate('cascade', 0.8).costPer1000;
    expect(c).toBeGreaterThan(evaluate('haiku', 0.8).costPer1000);
    expect(c).toBeLessThan(evaluate('sonnet', 0.8).costPer1000);
  });

  it('raises health and legal messages to urgent whatever the model said', () => {
    const r = evaluate('haiku', 0.5).routed.filter((x) => /passou mal|Procon/.test(x.ticket.text));
    expect(r.length).toBe(2);
    for (const x of r) expect(x.urgency).toBe('alta');
  });

  it('counts every ticket once in the confusion matrix', () => {
    const m = confusion(evaluate('sonnet', 0.5).routed);
    expect(m.flat().reduce((a, b) => a + b, 0)).toBe(40);
    expect(m.reduce((a, row, i) => a + row[i]!, 0)).toBe(36);
  });
});
