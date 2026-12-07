/**
 * Routing and measurement for sheet 06. A ticket goes straight to its queue
 * only when the model is confident enough; below the line a person sorts it.
 * Where that line sits is a cost decision, so the page shows the cost both ways:
 * tokens, and the team's minutes.
 */
import { tickets, topics, type Ticket, type Topic, type Urgency } from './tickets.ts';
import { costOf, prices, type Price } from '../evals/pricing.ts';

export type ModelId = 'haiku' | 'sonnet' | 'cascade';
export const modelPrice: Record<'haiku' | 'sonnet', Price> = { haiku: prices[1]!, sonnet: prices[0]! };

/** Messages a model must never downgrade: health, legal threats. Code raises them, whatever the model said. */
export const forceUrgent = /passou mal|intoxic|procon|advogad|processo/i;

export interface Routed { ticket: Ticket; topic: Topic; urgency: Urgency; confidence: number; auto: boolean; correct: boolean; raised: boolean; by: 'haiku' | 'sonnet' }

/**
 * Cascade: the small model reads everything; what it is unsure of goes to the
 * larger model; what both are unsure of goes to a person.
 */
export function routeOne(t: Ticket, model: ModelId, threshold: number): Routed {
  const by = model === 'cascade' ? (t.haiku.confidence >= threshold ? 'haiku' : 'sonnet') : model;
  const p = t[by];
  const raised = forceUrgent.test(t.text) && p.urgency !== 'alta';
  const urgency: Urgency = forceUrgent.test(t.text) ? 'alta' : p.urgency;
  const auto = p.confidence >= threshold;
  return { ticket: t, topic: p.topic, urgency, confidence: p.confidence, auto, correct: p.topic === t.topic, raised, by };
}

/** Minutes a person spends: sorting one ticket by hand, and recovering one sent to the wrong queue. */
export const MINUTES = { sort: 1.5, misroute: 6 } as const;

/** Tokens per ticket: instructions and the category list are cached; the message and the label are not. */
export const TOKENS = { prefix: 620, message: 45, output: 28 } as const;

export interface Report {
  routed: Routed[];
  auto: number; review: number; misrouted: number;
  accuracyAll: number; accuracyAuto: number;
  urgentMissed: number;
  costPer1000: number;
  minutesPer1000: number;
  minutesByHand: number;
}

export function evaluate(model: ModelId, threshold: number, set: Ticket[] = tickets): Report {
  const routed = set.map((t) => routeOne(t, model, threshold));
  const auto = routed.filter((r) => r.auto);
  const misrouted = auto.filter((r) => !r.correct).length;
  const review = routed.length - auto.length;
  const urgentMissed = routed.filter((r) => r.ticket.urgency === 'alta' && r.urgency !== 'alta').length;
  const per = 1000 / routed.length;
  const perTicket = { input: TOKENS.message, output: TOKENS.output, cacheRead: TOKENS.prefix, cacheWrite: 0 };
  const scale = (k: number) => ({ input: perTicket.input * k, output: perTicket.output * k, cacheRead: perTicket.cacheRead * k, cacheWrite: 0 });
  const escalated = routed.filter((r) => r.by === 'sonnet').length * per;
  const cost = model === 'cascade'
    ? costOf(scale(1000), modelPrice.haiku) + costOf(scale(escalated), modelPrice.sonnet)
    : costOf(scale(1000), modelPrice[model]);
  return {
    routed,
    auto: auto.length,
    review,
    misrouted,
    accuracyAll: routed.filter((r) => r.correct).length / routed.length,
    accuracyAuto: auto.length ? (auto.length - misrouted) / auto.length : 1,
    urgentMissed,
    costPer1000: cost,
    minutesPer1000: Math.round((review * MINUTES.sort + misrouted * MINUTES.misroute) * per),
    minutesByHand: Math.round(routed.length * MINUTES.sort * per),
  };
}

/** The threshold, in steps of 0.05, that costs the team the fewest minutes. */
export function bestThreshold(model: ModelId): number {
  let best = { t: 0.5, m: Infinity };
  for (let t = 0.5; t <= 0.951; t += 0.05) {
    const m = evaluate(model, Number(t.toFixed(2))).minutesPer1000;
    if (m < best.m) best = { t: Number(t.toFixed(2)), m };
  }
  return best.t;
}

/** Rows: the person's label. Columns: the model's label. */
export function confusion(routed: Routed[]): number[][] {
  const m = topics.map(() => topics.map(() => 0));
  for (const r of routed) m[topics.indexOf(r.ticket.topic)]![topics.indexOf(r.topic)]!++;
  return m;
}
