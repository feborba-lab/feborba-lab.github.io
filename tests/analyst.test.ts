import { describe, expect, it } from 'vitest';
import { questions } from '../src/analyst/questions.ts';
import { checkSummary, execute, toSql, validate, type Plan } from '../src/analyst/plan.ts';
import { orders } from '../src/analyst/data.ts';

const final = (id: string): Plan => questions.find((q) => q.id === id)!.plans.at(-1)!;

describe('data analyst', () => {
  it('generates the same data for everyone', () => {
    expect(orders.length).toBe(640);
    expect(orders[0]!.id).toBe(10001);
    expect(execute(final('revenue-region'))[0]).toEqual({ region: 'Sul', revenue: 5633570 });
  });

  it('refuses revenue that counts cancelled orders, then runs the corrected plan', () => {
    const q = questions.find((x) => x.id === 'revenue-region')!;
    expect(validate(q.plans[0]!).map((v) => v.rule)).toEqual(['revenue-excludes-cancelled']);
    expect(validate(q.plans[1]!)).toEqual([]);
  });

  it('refuses personal data and anything that is not a read', () => {
    expect(validate(questions.find((x) => x.id === 'pii')!.plans[0]!).map((v) => v.rule)).toEqual(['personal-data', 'personal-data']);
    expect(validate(questions.find((x) => x.id === 'delete')!.plans[0]!).map((v) => v.rule)).toEqual(['read-only']);
    expect(validate({ action: 'select', from: 'orders', groupBy: ['salary'], measures: [{ fn: 'count', as: 'n' }] }).map((v) => v.rule)).toEqual(['schema']);
  });

  it('agrees with a hand count', () => {
    const late = orders.filter((o) => o.order_date.startsWith('2026-06') && o.status === 'entregue' && o.region === 'Nordeste');
    const row = execute(final('late-june')).find((r) => r.region === 'Nordeste')!;
    expect(row.delivered).toBe(late.length);
    expect(row.late).toBe(late.filter((o) => o.delivered_date! > o.promised_date).length);
  });

  it('writes SQL people can read, with the join only when needed', () => {
    expect(toSql(final('late-june'))).toContain('SUM(CASE WHEN (o.delivered_date > o.promised_date) THEN 1 ELSE 0 END) AS late');
    expect(toSql(final('late-june'))).not.toContain('JOIN');
    expect(toSql(final('pii'))).toContain('JOIN customers c');
  });

  it('accepts every recorded summary and stops the one with invented numbers', () => {
    for (const q of questions.filter((x) => x.summary)) {
      const rows = execute(q.plans.at(-1)!);
      for (const lang of ['en', 'pt'] as const) expect(checkSummary(q.summary![lang], rows).ok, `${q.id} ${lang}`).toBe(true);
    }
    const q = questions.find((x) => x.badSummary)!;
    const bad = checkSummary(q.badSummary!.pt, execute(q.plans.at(-1)!));
    expect(bad.numbers.filter((n) => !n.found).map((n) => n.raw)).toEqual(['R$ 5,8 mi', '46%']);
  });
});
