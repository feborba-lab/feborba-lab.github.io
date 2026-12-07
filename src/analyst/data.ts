/**
 * Sheet 05 data: six months of orders of a fictional distributor, generated
 * from a fixed seed so every visitor (and every test) sees the same numbers.
 */
export interface Customer { id: number; name: string; region: string; cnpj: string; email: string }
export interface Order {
  id: number; customer_id: number; region: string; product_line: string;
  order_date: string; promised_date: string; delivered_date: string | null;
  amount: number; status: 'entregue' | 'cancelado' | 'em trânsito';
}

/** Mulberry32: small, fast, and the same everywhere. */
function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const regions = ['Sul', 'Sudeste', 'Centro-Oeste', 'Nordeste', 'Norte'] as const;
export const lines = ['Sementes', 'Defensivos', 'Fertilizantes', 'Inoculantes'] as const;
/** "Today" for the dataset: questions like "last month" mean June 2026. */
export const TODAY = '2026-07-01';

const firstNames = ['Agro', 'Fazenda', 'Cooperativa', 'Granja', 'Sítio', 'Rural'];
const lastNames = ['Boa Vista', 'Santa Clara', 'Rio Verde', 'Três Irmãos', 'Serra Azul', 'Campo Alto', 'São José', 'Vale do Sol', 'Ipê Roxo', 'Água Limpa'];

const day = (d: Date): string => d.toISOString().slice(0, 10);
const addDays = (iso: string, n: number): string => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return day(d); };

function build(): { customers: Customer[]; orders: Order[] } {
  const r = rng(20260701);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const customers: Customer[] = Array.from({ length: 48 }, (_, i) => ({
    id: i + 1,
    name: `${pick(firstNames)} ${pick(lastNames)} ${String.fromCharCode(65 + (i % 26))}`,
    region: regions[Math.min(4, Math.floor(r() ** 1.3 * 5))]!,
    cnpj: `${String(10 + i).padStart(2, '0')}.${String(Math.floor(r() * 1e3)).padStart(3, '0')}.${String(Math.floor(r() * 1e3)).padStart(3, '0')}/0001-${String(Math.floor(r() * 100)).padStart(2, '0')}`,
    email: `compras${i + 1}@exemplo.agr.br`,
  }));
  // Late deliveries get worse in the North and Northeast in June: the story the data tells.
  const orders: Order[] = [];
  for (let i = 0; i < 640; i++) {
    const c = customers[Math.floor(r() * customers.length)]!;
    const month = 1 + Math.floor(r() * 6);
    const order_date = `2026-${String(month).padStart(2, '0')}-${String(1 + Math.floor(r() * 28)).padStart(2, '0')}`;
    const promised_date = addDays(order_date, c.region === 'Sul' || c.region === 'Sudeste' ? 5 : 9);
    const line = pick(lines);
    const base = { Sementes: 42000, Defensivos: 31000, Fertilizantes: 55000, Inoculantes: 9000 }[line];
    const seasonal = line === 'Fertilizantes' && month >= 4 ? 1.35 : 1;
    const amount = Math.round(base * seasonal * (0.4 + r() * 1.2) / 10) * 10;
    const roll = r();
    const status: Order['status'] = roll < 0.07 ? 'cancelado' : order_date >= '2026-06-24' ? 'em trânsito' : 'entregue';
    const lateOdds = (c.region === 'Norte' || c.region === 'Nordeste') && month === 6 ? 0.45 : 0.12;
    const delivered_date = status === 'entregue' ? addDays(promised_date, r() < lateOdds ? 1 + Math.floor(r() * 6) : -Math.floor(r() * 3)) : null;
    orders.push({ id: 10001 + i, customer_id: c.id, region: c.region, product_line: line, order_date, promised_date, delivered_date, amount, status });
  }
  return { customers, orders };
}

export const { customers, orders } = build();
