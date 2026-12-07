/**
 * Webhook delivery from the CRM to an ERP, simulated on a virtual clock.
 *
 * What it models, because this is where real integrations break:
 * - at-least-once delivery from a queue, with exponential backoff between attempts;
 * - a request timeout on the worker side, which cannot tell "ERP never got it"
 *   from "ERP did it but the answer was lost";
 * - an idempotency key so a retry after a lost answer does not create a second order;
 * - a dead-letter queue when attempts run out, so nothing is dropped silently.
 */

export type ErpBehavior =
  | { kind: 'healthy' }
  /** The ERP commits the order but answers after the worker gave up waiting. */
  | { kind: 'slow-commit'; times: number }
  /** The ERP is down (HTTP 503) for the first `times` attempts. */
  | { kind: 'down'; times: number };

export interface RetryPolicy {
  maxAttempts: number;
  baseDelayMs: number;
  timeoutMs: number;
}

export const defaultPolicy: RetryPolicy = { maxAttempts: 5, baseDelayMs: 2000, timeoutMs: 10_000 };

export type LogKind = 'emit' | 'enqueue' | 'attempt' | 'erp-commit' | 'erp-dedupe' | 'ok' | 'fail' | 'timeout' | 'wait' | 'dlq';

export interface LogEntry {
  t: number;
  kind: LogKind;
  attempt?: number;
  status?: number;
  detail: string;
}

export interface DeliveryResult {
  log: LogEntry[];
  ordersCreated: number;
  outcome: 'delivered' | 'dead-letter';
  attempts: number;
}

export interface WonDeal {
  dealId: number;
  title: string;
  amount: number;
}

/** Backoff before attempt n+1, after attempt n failed: base · 2^(n-1). */
export function backoff(policy: RetryPolicy, attempt: number): number {
  return policy.baseDelayMs * 2 ** (attempt - 1);
}

export function idempotencyKey(deal: WonDeal): string {
  return `deal-won:${deal.dealId}`;
}

export function deliver(deal: WonDeal, erp: ErpBehavior, policy: RetryPolicy = defaultPolicy): DeliveryResult {
  const log: LogEntry[] = [];
  const key = idempotencyKey(deal);
  const committed = new Set<string>(); // the ERP's own record of processed keys
  let orders = 0;
  let t = 0;

  log.push({ t, kind: 'emit', detail: `deal.won #${deal.dealId}` });
  t += 40;
  log.push({ t, kind: 'enqueue', detail: key });

  for (let attempt = 1; attempt <= policy.maxAttempts; attempt++) {
    t += 60;
    log.push({ t, kind: 'attempt', attempt, detail: `POST /sales-orders  Idempotency-Key: ${key}` });

    const failingNow =
      (erp.kind === 'down' && attempt <= erp.times) ? 'down' :
      (erp.kind === 'slow-commit' && attempt <= erp.times) ? 'slow' : 'ok';

    if (failingNow === 'down') {
      t += 120;
      log.push({ t, kind: 'fail', attempt, status: 503, detail: 'Service Unavailable' });
    } else {
      // The ERP processes the request: once per key, whatever the number of calls.
      t += 300;
      const replay = committed.has(key);
      if (replay) {
        log.push({ t, kind: 'erp-dedupe', attempt, detail: key });
      } else {
        committed.add(key);
        orders++;
        log.push({ t, kind: 'erp-commit', attempt, detail: `SO-${10_400 + deal.dealId % 100}` });
      }
      if (failingNow === 'slow') {
        t = t - 300 + policy.timeoutMs;
        log.push({ t, kind: 'timeout', attempt, detail: `${policy.timeoutMs / 1000}s` });
      } else {
        t += 40;
        log.push({ t, kind: 'ok', attempt, status: replay ? 200 : 201, detail: replay ? 'replayed' : 'created' });
        return { log, ordersCreated: orders, outcome: 'delivered', attempts: attempt };
      }
    }

    if (attempt < policy.maxAttempts) {
      const wait = backoff(policy, attempt);
      log.push({ t, kind: 'wait', attempt, detail: `${wait / 1000}s` });
      t += wait;
    }
  }

  log.push({ t, kind: 'dlq', detail: key });
  return { log, ordersCreated: orders, outcome: 'dead-letter', attempts: policy.maxAttempts };
}
