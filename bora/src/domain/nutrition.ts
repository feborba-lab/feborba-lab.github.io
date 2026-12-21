// Cálculo de metas: Mifflin-St Jeor x fator de atividade, com limites de segurança.
import type { Atividade, Objetivo, Perfil, Sexo } from './types.ts';
import { avaliarSeguranca } from './safety.ts';

export const FATOR_ATIVIDADE: Record<Atividade, number> = {
  sedentario: 1.2,
  leve: 1.375,
  moderado: 1.55,
  intenso: 1.725,
  muito: 1.9,
};

/** Faixas permitidas pelo app. */
export const AJUSTE_PADRAO: Record<Objetivo, number> = { perder: 0.15, manter: 0, ganhar: 0.075 };
export const AJUSTE_FAIXA: Record<Objetivo, [number, number]> = { perder: [0.1, 0.2], manter: [0, 0], ganhar: [0.05, 0.1] };
export const PROT_G_KG: Record<Objetivo, number> = { perder: 2.0, manter: 1.6, ganhar: 1.8 };
export const PROT_MIN_G_KG = 1.6;
export const PROT_MAX_G_KG = 2.2;
/** Perda máxima aceita: 1% do peso por semana. */
export const PERDA_SEMANAL_MAX = 0.01;
/** Aproximação clássica: 1 kg de gordura corporal ~ 7.700 kcal. */
export const KCAL_POR_KG = 7700;

export function bmrMifflin(x: { sexo: Sexo; pesoKg: number; alturaCm: number; idade: number }): number {
  return 10 * x.pesoKg + 6.25 * x.alturaCm - 5 * x.idade + (x.sexo === 'M' ? 5 : -161);
}

const arred = (n: number, passo: number) => Math.round(n / passo) * passo;
const arredCima = (n: number, passo: number) => Math.ceil(n / passo) * passo;

export interface Metas {
  semCalorias: boolean;
  motivosSemCalorias: string[];
  bmr: number;
  tdee: number;
  /** null quando semCalorias. */
  kcal: number | null;
  protG: number | null;
  carbG: number | null;
  gordG: number | null;
  aguaMl: number;
  /** Ajuste efetivamente aplicado (negativo = déficit). */
  ajusteKcal: number;
  ajustePctAplicado: number;
  /** Variação de peso estimada por semana (kg; negativo = perda). */
  variacaoSemanalKg: number;
  /** A meta subiu para não ficar abaixo da taxa basal ou para respeitar 1%/semana. */
  limitada: 'bmr' | 'perda-semanal' | null;
  avisos: string[];
}

type EntradaMetas = Pick<
  Perfil,
  'objetivo' | 'sexo' | 'idade' | 'alturaCm' | 'pesoKg' | 'atividade' | 'condicoes' | 'ajustePct' | 'metaKcalManual' | 'metaProtManual' | 'metaAguaMl' | 'semCalorias'
>;

export function calcularMetas(p: EntradaMetas): Metas {
  const seg = avaliarSeguranca(p);
  const bmr = bmrMifflin(p);
  const tdee = bmr * FATOR_ATIVIDADE[p.atividade];
  const aguaMl = p.metaAguaMl ?? Math.max(1500, arred(p.pesoKg * 35, 50));
  const semCalorias = seg.semCalorias || p.semCalorias;

  const base: Metas = {
    semCalorias,
    motivosSemCalorias: seg.motivos,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    kcal: null,
    protG: null,
    carbG: null,
    gordG: null,
    aguaMl,
    ajusteKcal: 0,
    ajustePctAplicado: 0,
    variacaoSemanalKg: 0,
    limitada: null,
    avisos: [],
  };
  if (semCalorias) return base;

  // Quem tem restrição de segurança nunca chega aqui. Aqui o objetivo é livre.
  const [minPct, maxPct] = AJUSTE_FAIXA[p.objetivo];
  const pct = Math.min(maxPct, Math.max(minPct, p.ajustePct ?? AJUSTE_PADRAO[p.objetivo]));
  const sinal = p.objetivo === 'perder' ? -1 : p.objetivo === 'ganhar' ? 1 : 0;
  let alvo = tdee * (1 + sinal * pct);
  let limitada: Metas['limitada'] = null;

  if (p.objetivo === 'perder') {
    // Limite de perda: 1% do peso por semana.
    const maxDeficitDia = (PERDA_SEMANAL_MAX * p.pesoKg * KCAL_POR_KG) / 7;
    if (tdee - alvo > maxDeficitDia) {
      alvo = tdee - maxDeficitDia;
      limitada = 'perda-semanal';
    }
  }
  // Nunca abaixo da taxa basal calculada.
  const piso = arredCima(bmr, 10);
  let kcal = arred(alvo, 10);
  if (p.objetivo === 'perder' && kcal < piso) {
    kcal = piso;
    limitada = 'bmr';
  }
  if (p.metaKcalManual !== null) {
    kcal = Math.max(piso, Math.round(p.metaKcalManual));
    if (p.metaKcalManual < piso) limitada = 'bmr';
  }

  const protGkg = Math.min(PROT_MAX_G_KG, Math.max(PROT_MIN_G_KG, PROT_G_KG[p.objetivo]));
  let protG = p.metaProtManual !== null
    ? Math.round(p.metaProtManual)
    : Math.round(protGkg * p.pesoKg);
  let gordG = Math.max(Math.round((0.25 * kcal) / 9), Math.round(0.6 * p.pesoKg));
  let carbG = Math.round((kcal - 4 * protG - 9 * gordG) / 4);
  if (carbG < 0) {
    gordG = Math.round(0.6 * p.pesoKg);
    carbG = Math.round((kcal - 4 * protG - 9 * gordG) / 4);
  }
  if (carbG < 0 && p.metaProtManual === null) {
    protG = Math.round(PROT_MIN_G_KG * p.pesoKg);
    carbG = Math.round((kcal - 4 * protG - 9 * gordG) / 4);
  }
  carbG = Math.max(0, carbG);

  const ajusteKcal = kcal - Math.round(tdee);
  const avisos: string[] = [];
  if (limitada === 'bmr') avisos.push('A meta não desce abaixo do gasto mínimo do seu corpo em repouso.');
  if (limitada === 'perda-semanal') avisos.push('A meta foi limitada para você não perder mais de 1% do peso por semana.');

  return {
    ...base,
    kcal,
    protG,
    carbG,
    gordG,
    ajusteKcal,
    ajustePctAplicado: tdee > 0 ? ajusteKcal / tdee : 0,
    variacaoSemanalKg: Math.round(((ajusteKcal * 7) / KCAL_POR_KG) * 100) / 100,
    limitada,
    avisos,
  };
}

/** Peso em kg com vírgula, para mostrar. */
export function fmtKg(n: number): string {
  return n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
