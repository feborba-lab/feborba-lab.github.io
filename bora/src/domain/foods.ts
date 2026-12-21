// Catálogo de alimentos (TACO + receitas + cadastrados pelo usuário), cálculo de porções e busca.
import tacoJson from '../data/taco.json';
import receitasJson from '../data/receitas.json';
import medidasJson from '../data/medidas.json';
import type { Alimento, AlimentoCustom, Campo, Motivo, Nutri100, Medida } from './types.ts';

interface FoodRaw {
  i: number; n: string; g: number;
  k: number | null; p: number | null; l: number | null; c: number | null; f: number | null; s: number | null;
  q?: Partial<Record<Campo, Motivo>>;
  d?: string; a?: string[]; m?: 1;
}
interface ReceitaRaw {
  id: string; n: string; a?: string[]; nota: string; porcaoG: number; inc: number;
  k: number; p: number; l: number; c: number; f: number | null; s: number | null;
  ing: { i: number; n: string; g: number }[]; m?: 1; med: Medida[];
}

export const FONTE_TACO =
  'TACO, Tabela Brasileira de Composição de Alimentos, 4ª edição revisada e ampliada (NEPA/UNICAMP, 2011)';

const tipoFonte: Record<Alimento['fonte'], string> = {
  taco: 'TACO 4ª edição (NEPA/UNICAMP, 2011)',
  receita: 'Receita montada com ingredientes da TACO (estimativa)',
  rotulo: 'Rótulo, cadastrado por você',
  estimativa: 'Estimativa sua',
};
export const nomeFonte = (f: Alimento['fonte']) => tipoFonte[f];

/** Minúsculas, sem acento, só letras e números separados por espaço. */
export function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const taco = tacoJson as { grupos: string[]; foods: FoodRaw[] };
const receitas = receitasJson as ReceitaRaw[];
const medidasTaco = medidasJson as Record<string, Medida[]>;

function deTaco(f: FoodRaw): Alimento {
  const nome = f.d ?? f.n;
  return {
    key: `t:${f.i}`,
    nome,
    original: f.d ? f.n : null,
    grupo: taco.grupos[f.g] ?? '',
    per100: { k: f.k, p: f.p, l: f.l, c: f.c, f: f.f, s: f.s },
    q: f.q ?? {},
    fonte: 'taco',
    inc: 0.05,
    nota: null,
    ingredientes: null,
    medidas: medidasTaco[`t:${f.i}`] ?? [],
    comum: f.m === 1,
    busca: norm([nome, f.n, ...(f.a ?? [])].join(' ')),
    unidade: 'g',
  };
}

function deReceita(r: ReceitaRaw): Alimento {
  return {
    key: r.id,
    nome: r.n,
    original: null,
    grupo: 'Receitas',
    per100: { k: r.k, p: r.p, l: r.l, c: r.c, f: r.f, s: r.s },
    q: { ...(r.f === null ? { f: 'ND' as const } : {}), ...(r.s === null ? { s: 'ND' as const } : {}) },
    fonte: 'receita',
    inc: r.inc,
    nota: r.nota,
    ingredientes: r.ing,
    medidas: r.med,
    comum: r.m === 1,
    busca: norm([r.n, ...(r.a ?? [])].join(' ')),
    unidade: 'g',
  };
}

export function deCustom(c: AlimentoCustom): Alimento {
  return {
    key: c.id,
    nome: c.nome,
    original: null,
    grupo: 'Cadastrados por você',
    per100: { k: c.k, p: c.p, l: c.l, c: c.c, f: null, s: null },
    q: { ...(c.p === null ? { p: 'ND' as const } : {}), ...(c.l === null ? { l: 'ND' as const } : {}), ...(c.c === null ? { c: 'ND' as const } : {}), f: 'ND', s: 'ND' },
    fonte: c.fonte === 'rotulo' ? 'rotulo' : 'estimativa',
    inc: c.fonte === 'rotulo' ? 0.1 : 0.25,
    nota: null,
    ingredientes: null,
    medidas: c.porcaoG ? [{ l: 'porção do rótulo', g: c.porcaoG }] : [],
    comum: false,
    busca: norm(c.nome),
    unidade: c.unidade,
  };
}

const BASE: Alimento[] = [...taco.foods.map(deTaco), ...receitas.map(deReceita)];
const POR_KEY = new Map(BASE.map((a) => [a.key, a]));

export function todosAlimentos(custom: AlimentoCustom[] = []): Alimento[] {
  return custom.length ? [...BASE, ...custom.map(deCustom)] : BASE;
}

export function alimentoPorKey(key: string, custom: AlimentoCustom[] = []): Alimento | undefined {
  return POR_KEY.get(key) ?? custom.map(deCustom).find((a) => a.key === key);
}

// ---------- Cálculo de porções ----------

export interface Porcao {
  k: number | null;
  p: number | null;
  l: number | null;
  c: number | null;
  /** Calorias calculadas pelos macros (4/4/9) por falta do valor na fonte. */
  kcalPorAtwater: boolean;
  /** Algum macronutriente (ou as calorias) sem dado. */
  incompleto: boolean;
}

/** Tr e NA não contribuem (0). ND e RV deixam o valor desconhecido (null). */
export function valorDe(a: Pick<Alimento, 'per100' | 'q'>, campo: Campo): number | null {
  const v = a.per100[campo];
  if (v !== null) return v;
  const m = a.q[campo];
  return m === 'Tr' || m === 'NA' ? 0 : null;
}

export function porcao(a: Pick<Alimento, 'per100' | 'q'>, gramas: number): Porcao {
  const f = gramas / 100;
  const sc = (campo: Campo) => {
    const v = valorDe(a, campo);
    return v === null ? null : v * f;
  };
  const p = sc('p'), l = sc('l'), c = sc('c');
  let k = sc('k');
  let atwater = false;
  if (k === null && p !== null && l !== null && c !== null) {
    k = 4 * p + 9 * l + 4 * c;
    atwater = true;
  }
  return { k, p, l, c, kcalPorAtwater: atwater, incompleto: k === null || p === null || l === null || c === null };
}

/** Faixa de kcal considerando a incerteza relativa. */
export function faixa(k: number, inc: number): [number, number] {
  return [Math.round(k * (1 - inc)), Math.round(k * (1 + inc))];
}

/** Como mostrar o valor de um campo na ficha do alimento (nunca mostra ausente como 0). */
export function rotuloValor(a: Pick<Alimento, 'per100' | 'q'>, campo: Campo, unidade: string, casas = 1): string {
  const v = a.per100[campo];
  if (v !== null) return `${v.toLocaleString('pt-BR', { maximumFractionDigits: casas })} ${unidade}`;
  const m = a.q[campo];
  if (m === 'Tr') return 'traço (Tr)';
  if (m === 'NA') return 'não se aplica (NA)';
  if (m === 'RV') return 'sem dado (em reavaliação na TACO)';
  return 'sem dado (não analisado)';
}

// ---------- Busca ----------

/** Distância de edição com transposição (Damerau, versão restrita). */
export function distancia(a: string, b: string): number {
  if (a === b) return 0;
  const la = a.length, lb = b.length;
  if (!la) return lb;
  if (!lb) return la;
  const d: number[][] = Array.from({ length: la + 1 }, (_, i) => [i, ...new Array<number>(lb).fill(0)]);
  for (let j = 0; j <= lb; j++) d[0]![j] = j;
  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + custo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
    }
  }
  return d[la]![lb]!;
}

const PALAVRAS_VAZIAS = new Set(['de', 'da', 'do', 'com', 'e', 'a', 'o', 'em', 'na', 'no', 'sem']);

function pontuarToken(q: string, palavras: string[]): number {
  let melhor = 0;
  for (const w of palavras) {
    let s = 0;
    if (w === q) s = 4;
    else if (w.startsWith(q)) s = 3;
    else if (q.length >= 3 && w.includes(q)) s = 1.5;
    else if (q.length >= 4) {
      const max = q.length >= 8 ? 2 : 1;
      const alvo = w.length > q.length ? w.slice(0, q.length) : w;
      const dist = Math.min(distancia(q, w), distancia(q, alvo));
      if (dist <= max) s = 2 - dist * 0.3;
    }
    if (s > melhor) melhor = s;
  }
  return melhor;
}

export function buscar(consulta: string, lista: Alimento[], limite = 40): Alimento[] {
  const tokens = norm(consulta).split(' ').filter((t) => t && !PALAVRAS_VAZIAS.has(t));
  if (!tokens.length) return [];
  const resultados: { a: Alimento; s: number }[] = [];
  for (const a of lista) {
    const palavras = a.busca.split(' ');
    let total = 0;
    let ok = true;
    for (const t of tokens) {
      const s = pontuarToken(t, palavras);
      if (s === 0) { ok = false; break; }
      total += s;
    }
    if (!ok) continue;
    // O primeiro termo do nome pesa mais (o "Arroz" de "Arroz, tipo 1").
    const inicio = palavras[0] !== undefined && tokens[0] !== undefined && palavras[0].startsWith(tokens[0]) ? 1 : 0;
    const bonus = (a.comum ? 2.5 : 0) + inicio - Math.min(1.5, a.busca.length / 120);
    resultados.push({ a, s: total + bonus });
  }
  resultados.sort((x, y) => y.s - x.s || x.a.nome.length - y.a.nome.length);
  return resultados.slice(0, limite).map((r) => r.a);
}

export function comuns(lista: Alimento[]): Alimento[] {
  return lista.filter((a) => a.comum);
}

export type { Nutri100 };
