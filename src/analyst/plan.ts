/**
 * Sheet 05. The model never writes SQL text. It fills a query plan through a
 * tool call; code validates the plan against the schema and the business
 * rules, compiles it to SQL for people to read, and runs it.
 *
 * A plan that fails validation goes back to the model with the reason, the
 * way a tool error would.
 */
import { customers, orders } from './data.ts';

export type Value = string | number | boolean;
export interface Cond { col: string; op: '=' | '!=' | '>=' | '<=' | 'in'; value: Value | Value[] }
export interface Measure { fn: 'count' | 'sum' | 'avg'; col?: string; as: string }
export interface Plan {
  action: string;
  from: 'orders';
  where?: Cond[];
  groupBy?: string[];
  measures: Measure[];
  orderBy?: { by: string; dir: 'asc' | 'desc' };
  limit?: number;
}

type Row = Record<string, Value | null>;

const byCustomer = new Map(customers.map((c) => [c.id, c]));

/** The columns the model may see, and how each is computed and written in SQL. */
export const columns: Record<string, { sql: string; get: (o: (typeof orders)[number]) => Value | null; pii?: boolean; about: string }> = {
  region: { sql: 'o.region', get: (o) => o.region, about: 'Sul, Sudeste, Centro-Oeste, Nordeste, Norte' },
  product_line: { sql: 'o.product_line', get: (o) => o.product_line, about: 'Sementes, Defensivos, Fertilizantes, Inoculantes' },
  order_date: { sql: 'o.order_date', get: (o) => o.order_date, about: 'YYYY-MM-DD' },
  month: { sql: "strftime('%Y-%m', o.order_date)", get: (o) => o.order_date.slice(0, 7), about: 'YYYY-MM' },
  status: { sql: 'o.status', get: (o) => o.status, about: 'entregue, cancelado, em trânsito' },
  amount: { sql: 'o.amount', get: (o) => o.amount, about: 'BRL, before tax' },
  late: { sql: '(o.delivered_date > o.promised_date)', get: (o) => o.delivered_date !== null && o.delivered_date > o.promised_date, about: 'delivered after the promised date' },
  customer_name: { sql: 'c.name', get: (o) => byCustomer.get(o.customer_id)?.name ?? null, about: 'trade name' },
  customer_cnpj: { sql: 'c.cnpj', get: (o) => byCustomer.get(o.customer_id)?.cnpj ?? null, pii: true, about: 'tax id' },
  customer_email: { sql: 'c.email', get: (o) => byCustomer.get(o.customer_id)?.email ?? null, pii: true, about: 'email' },
};

export interface Violation { rule: string; message: { en: string; pt: string } }

export function validate(plan: Plan): Violation[] {
  const v: Violation[] = [];
  if (plan.action !== 'select') {
    v.push({ rule: 'read-only', message: { en: `"${plan.action}" is not a read. The analyst can only read.`, pt: `"${plan.action}" não é leitura. O analista só lê.` } });
    return v;
  }
  const used = [...(plan.where ?? []).map((c) => c.col), ...(plan.groupBy ?? []), ...plan.measures.flatMap((m) => (m.col ? [m.col] : []))];
  for (const col of new Set(used)) {
    const def = columns[col];
    if (!def) v.push({ rule: 'schema', message: { en: `No column "${col}".`, pt: `Não existe a coluna "${col}".` } });
    else if (def.pii) v.push({ rule: 'personal-data', message: { en: `"${col}" is personal data. It needs an approved request, not a chat question.`, pt: `"${col}" é dado pessoal. Precisa de pedido aprovado, não de pergunta no chat.` } });
  }
  const money = plan.measures.some((m) => (m.fn === 'sum' || m.fn === 'avg') && m.col === 'amount');
  const excludesCancelled = (plan.where ?? []).some((c) => c.col === 'status' && ((c.op === '!=' && c.value === 'cancelado') || (c.op === '=' && c.value !== 'cancelado') || (c.op === 'in' && Array.isArray(c.value) && !c.value.includes('cancelado'))));
  if (money && !excludesCancelled) {
    v.push({ rule: 'revenue-excludes-cancelled', message: { en: 'Revenue never counts cancelled orders. Add status != "cancelado".', pt: 'Faturamento nunca conta pedido cancelado. Inclua status != "cancelado".' } });
  }
  if (plan.orderBy && !plan.measures.some((m) => m.as === plan.orderBy!.by) && !(plan.groupBy ?? []).includes(plan.orderBy.by)) {
    v.push({ rule: 'schema', message: { en: `Cannot order by "${plan.orderBy.by}".`, pt: `Não dá para ordenar por "${plan.orderBy.by}".` } });
  }
  if ((plan.limit ?? 100) > 500) v.push({ rule: 'limit', message: { en: 'At most 500 rows.', pt: 'No máximo 500 linhas.' } });
  return v;
}

const lit = (x: Value): string => (typeof x === 'string' ? `'${x.replace(/'/g, "''")}'` : String(x));

export function toSql(plan: Plan): string {
  if (plan.action !== 'select') return `-- refused: ${plan.action}`;
  const sql = (col: string): string => columns[col]?.sql ?? col;
  const select = [
    ...(plan.groupBy ?? []).map((g) => `${sql(g)} AS ${g}`),
    ...plan.measures.map((m) => (m.fn === 'count' && m.col ? `SUM(CASE WHEN ${sql(m.col)} THEN 1 ELSE 0 END) AS ${m.as}` : `${m.fn.toUpperCase()}(${m.col ? sql(m.col) : '*'}) AS ${m.as}`)),
  ];
  const needsCustomer = [...(plan.groupBy ?? []), ...(plan.where ?? []).map((c) => c.col)].some((c) => c.startsWith('customer_'));
  const lines = [`SELECT ${select.join(',\n       ')}`, '  FROM orders o'];
  if (needsCustomer) lines.push('  JOIN customers c ON c.id = o.customer_id');
  if (plan.where?.length) {
    lines.push(` WHERE ${plan.where.map((c) => (c.op === 'in' ? `${sql(c.col)} IN (${(c.value as Value[]).map(lit).join(', ')})` : `${sql(c.col)} ${c.op === '!=' ? '<>' : c.op} ${lit(c.value as Value)}`)).join('\n   AND ')}`);
  }
  if (plan.groupBy?.length) lines.push(` GROUP BY ${plan.groupBy.map(sql).join(', ')}`);
  if (plan.orderBy) lines.push(` ORDER BY ${plan.orderBy.by} ${plan.orderBy.dir.toUpperCase()}`);
  lines.push(` LIMIT ${plan.limit ?? 100};`);
  return lines.join('\n');
}

const test = (c: Cond, x: Value | null): boolean => {
  if (x === null) return false;
  switch (c.op) {
    case '=': return x === c.value;
    case '!=': return x !== c.value;
    case '>=': return x >= (c.value as Value);
    case '<=': return x <= (c.value as Value);
    case 'in': return (c.value as Value[]).includes(x);
  }
};

/** Runs a plan that passed validation. */
export function execute(plan: Plan): Row[] {
  const rows = orders.filter((o) => (plan.where ?? []).every((c) => test(c, columns[c.col]!.get(o))));
  const groups = new Map<string, typeof rows>();
  for (const o of rows) {
    const key = JSON.stringify((plan.groupBy ?? []).map((g) => columns[g]!.get(o)));
    groups.set(key, [...(groups.get(key) ?? []), o]);
  }
  let out: Row[] = [...groups.entries()].map(([key, members]) => {
    const row: Row = {};
    (plan.groupBy ?? []).forEach((g, i) => { row[g] = (JSON.parse(key) as Value[])[i]!; });
    for (const m of plan.measures) {
      const vals = m.col ? members.map((o) => columns[m.col!]!.get(o)) : members;
      if (m.fn === 'count') row[m.as] = m.col ? vals.filter((x) => x === true).length : members.length;
      else {
        const nums = vals.map(Number);
        const sum = nums.reduce((a, b) => a + b, 0);
        row[m.as] = m.fn === 'sum' ? sum : Math.round(sum / Math.max(1, nums.length));
      }
    }
    return row;
  });
  if (plan.orderBy) {
    const { by, dir } = plan.orderBy;
    out = out.sort((a, b) => ((a[by]! > b[by]! ? 1 : a[by]! < b[by]! ? -1 : 0) * (dir === 'asc' ? 1 : -1)));
  }
  return out.slice(0, plan.limit ?? 100);
}

/* ---------- the summary sentence ---------- */

/**
 * Every number in the model's summary must be a value in the result, rounded
 * the way people write it ("R$ 5,6 mi"), a share of a column ("43%"), or the
 * row count. Anything else was made up.
 */
export function checkSummary(text: string, rows: Row[]): { ok: boolean; numbers: Array<{ raw: string; found: boolean }> } {
  const values = rows.flatMap((r) => Object.values(r)).filter((x): x is number => typeof x === 'number');
  const keys = Object.keys(rows[0] ?? {}).filter((k) => typeof rows[0]![k] === 'number');
  const shares = keys.flatMap((k) => {
    const total = rows.reduce((a, r) => a + Number(r[k]), 0);
    return total ? rows.map((r) => (Number(r[k]) / total) * 100) : [];
  });
  const numbers = [...text.matchAll(/R\$\s?[\d.]+(?:,\d+)?(?:\s?(?:mil|mi))?|\b\d[\d.]*(?:,\d+)?%?/g)].map((m) => {
    const raw = m[0];
    const n = Number(raw.replace(/R\$\s?/, '').replace(/\s?(mil|mi)$/, '').replace(/%$/, '').replace(/\.(?=\d{3})/g, '').replace(',', '.'));
    let found: boolean;
    if (raw.endsWith('%')) found = shares.some((v) => Math.abs(v - n) <= 0.6);
    else if (/mi$/.test(raw)) found = values.some((v) => Math.abs(v - n * 1e6) <= 0.05e6);
    else if (/mil$/.test(raw)) found = values.some((v) => Math.abs(v - n * 1e3) <= 500);
    else found = values.some((v) => Math.abs(v - n) <= 0.5) || n === rows.length;
    return { raw, found };
  });
  return { ok: numbers.every((x) => x.found), numbers };
}
