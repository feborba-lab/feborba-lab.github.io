// Registros de comida: criação, totais do dia e faixa de incerteza.
import { porcao } from './foods.ts';
import type { Alimento, Refeicao, Registro } from './types.ts';
import type { Metas } from './nutrition.ts';

export function novoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const r0 = (n: number) => Math.round(n);
const r1 = (n: number) => Math.round(n * 10) / 10;

export interface Contexto {
  dia: string;
  ts: number;
  refeicao: Refeicao;
}

export interface Quantidade {
  gramas: number;
  /** Medida caseira usada (quantidade x rótulo = gramas). */
  medida?: { l: string; q: number; g: number; corrigida?: boolean } | null;
}

/** Incerteza relativa da entrada: medidas caseiras são aproximadas; peso digitado é mais firme. */
export function incerteza(a: Pick<Alimento, 'inc' | 'fonte'>, q: Quantidade): number {
  if (!q.medida) return a.inc;
  const base = q.medida.corrigida ? 0.1 : 0.15;
  return Math.max(a.inc, base);
}

export function criarRegistro(a: Alimento, q: Quantidade, ctx: Contexto): Registro {
  const p = porcao(a, q.gramas);
  return {
    id: novoId(),
    dia: ctx.dia,
    ts: ctx.ts,
    refeicao: ctx.refeicao,
    nome: a.nome,
    key: a.key,
    gramas: r1(q.gramas),
    medida: q.medida ? { l: q.medida.l, q: q.medida.q, g: q.medida.g } : null,
    k: p.k === null ? null : r0(p.k),
    p: p.p === null ? null : r1(p.p),
    l: p.l === null ? null : r1(p.l),
    c: p.c === null ? null : r1(p.c),
    inc: incerteza(a, q),
    fonte: a.fonte,
    estimado: a.fonte === 'receita' || a.fonte === 'estimativa' || p.kcalPorAtwater,
    incompleto: p.incompleto,
    rapido: false,
  };
}

/** Registro rápido, só com calorias. Sempre é estimativa. */
export function criarRegistroRapido(kcal: number, nome: string, ctx: Contexto): Registro {
  return {
    id: novoId(),
    dia: ctx.dia,
    ts: ctx.ts,
    refeicao: ctx.refeicao,
    nome: nome.trim() || 'Só calorias',
    key: null,
    gramas: null,
    medida: null,
    k: r0(kcal),
    p: null,
    l: null,
    c: null,
    inc: 0.25,
    fonte: 'estimativa',
    estimado: true,
    incompleto: true,
    rapido: true,
  };
}

/** Recalcula um registro com outra quantidade, mantendo a fonte. */
export function recalcular(reg: Registro, a: Alimento, q: Quantidade): Registro {
  const novo = criarRegistro(a, q, { dia: reg.dia, ts: reg.ts, refeicao: reg.refeicao });
  return { ...novo, id: reg.id };
}

export interface Totais {
  k: number;
  p: number;
  l: number;
  c: number;
  /** Faixa de kcal (soma das faixas de cada entrada). */
  kMin: number;
  kMax: number;
  entradas: number;
  /** Entradas sem calorias conhecidas (ficam fora da soma). */
  semDado: number;
  /** Entradas com algum macro desconhecido. */
  incompletas: number;
  estimadas: number;
}

export function totais(regs: Pick<Registro, 'k' | 'p' | 'l' | 'c' | 'inc' | 'incompleto' | 'estimado'>[]): Totais {
  const t: Totais = { k: 0, p: 0, l: 0, c: 0, kMin: 0, kMax: 0, entradas: regs.length, semDado: 0, incompletas: 0, estimadas: 0 };
  for (const r of regs) {
    if (r.k === null) t.semDado++;
    else {
      t.k += r.k;
      t.kMin += r.k * (1 - r.inc);
      t.kMax += r.k * (1 + r.inc);
    }
    t.p += r.p ?? 0;
    t.l += r.l ?? 0;
    t.c += r.c ?? 0;
    if (r.incompleto) t.incompletas++;
    if (r.estimado) t.estimadas++;
  }
  t.k = r0(t.k); t.kMin = r0(t.kMin); t.kMax = r0(t.kMax);
  t.p = r1(t.p); t.l = r1(t.l); t.c = r1(t.c);
  return t;
}

export interface Restante {
  k: number;
  p: number;
  c: number;
  g: number;
  /** Quanto passou da meta de calorias (0 se não passou). */
  acimaK: number;
  pctK: number;
}

export function restante(m: Pick<Metas, 'kcal' | 'protG' | 'carbG' | 'gordG'>, t: Pick<Totais, 'k' | 'p' | 'c' | 'l'>): Restante | null {
  if (m.kcal === null || m.protG === null || m.carbG === null || m.gordG === null) return null;
  const k = m.kcal - t.k;
  return {
    k: Math.max(0, k),
    p: Math.max(0, r0(m.protG - t.p)),
    c: Math.max(0, r0(m.carbG - t.c)),
    g: Math.max(0, r0(m.gordG - t.l)),
    acimaK: Math.max(0, -k),
    pctK: m.kcal > 0 ? Math.min(1, t.k / m.kcal) : 0,
  };
}

/** Agrupa os registros do dia por refeição, na ordem do dia. */
export function porRefeicao<T extends { refeicao: Refeicao; ts: number }>(regs: T[]): Map<Refeicao, T[]> {
  const ordem: Refeicao[] = ['cafe', 'almoco', 'lanche', 'jantar', 'ceia'];
  const m = new Map<Refeicao, T[]>();
  for (const r of ordem) {
    const itens = regs.filter((x) => x.refeicao === r).sort((a, b) => a.ts - b.ts);
    if (itens.length) m.set(r, itens);
  }
  return m;
}
