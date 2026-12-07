import { describe, expect, it } from 'vitest';
import { backoff, defaultPolicy, deliver } from '../src/integration/delivery.ts';

const deal = { dealId: 48213, title: 'Expansion', amount: 86400 };

describe('webhook delivery', () => {
  it('delivers on the first attempt when the ERP is healthy', () => {
    const r = deliver(deal, { kind: 'healthy' });
    expect(r.outcome).toBe('delivered');
    expect(r.attempts).toBe(1);
    expect(r.ordersCreated).toBe(1);
  });

  it('backs off exponentially: 2s, 4s, 8s, 16s', () => {
    expect([1, 2, 3, 4].map((n) => backoff(defaultPolicy, n))).toEqual([2000, 4000, 8000, 16000]);
  });

  it('retries through an outage and creates exactly one order', () => {
    const r = deliver(deal, { kind: 'down', times: 3 });
    expect(r.outcome).toBe('delivered');
    expect(r.attempts).toBe(4);
    expect(r.ordersCreated).toBe(1);
    expect(r.log.filter((e) => e.kind === 'wait').map((e) => e.detail)).toEqual(['2s', '4s', '8s']);
  });

  it('does not duplicate the order when the ERP committed but the answer was lost', () => {
    const r = deliver(deal, { kind: 'slow-commit', times: 2 });
    expect(r.outcome).toBe('delivered');
    expect(r.attempts).toBe(3);
    expect(r.ordersCreated).toBe(1);
    expect(r.log.filter((e) => e.kind === 'erp-dedupe')).toHaveLength(2);
  });

  it('sends the event to the dead-letter queue when attempts run out, never dropping it', () => {
    const r = deliver(deal, { kind: 'down', times: 99 });
    expect(r.outcome).toBe('dead-letter');
    expect(r.attempts).toBe(defaultPolicy.maxAttempts);
    expect(r.ordersCreated).toBe(0);
    expect(r.log.at(-1)?.kind).toBe('dlq');
  });

  it('keeps time moving forward', () => {
    const r = deliver(deal, { kind: 'slow-commit', times: 1 });
    for (let i = 1; i < r.log.length; i++) expect(r.log[i]!.t).toBeGreaterThanOrEqual(r.log[i - 1]!.t);
  });
});
