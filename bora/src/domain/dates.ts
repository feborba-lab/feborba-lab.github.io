// Datas no fuso do aparelho. O "dia" do Bora vira à meia-noite local.
import type { Refeicao } from './types.ts';

const dois = (n: number) => String(n).padStart(2, '0');

/** AAAA-MM-DD no fuso local. */
export function diaKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

/** Data local ao meio-dia (evita saltos de horário de verão) a partir de AAAA-MM-DD. */
export function dataDoDia(key: string): Date {
  const [a, m, d] = key.split('-').map(Number) as [number, number, number];
  return new Date(a, m - 1, d, 12, 0, 0, 0);
}

export function addDias(key: string, n: number): string {
  const d = dataDoDia(key);
  d.setDate(d.getDate() + n);
  return diaKey(d);
}

export function diasEntre(a: string, b: string): number {
  return Math.round((dataDoDia(b).getTime() - dataDoDia(a).getTime()) / 86_400_000);
}

/** Segunda-feira da semana que contém o dia (semana de segunda a domingo). */
export function inicioDaSemana(key: string): string {
  const d = dataDoDia(key);
  const dow = (d.getDay() + 6) % 7; // segunda = 0
  return addDias(key, -dow);
}

/** Milissegundos até a próxima meia-noite local. */
export function msAteViradaDoDia(agora: Date = new Date()): number {
  const prox = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1, 0, 0, 0, 0);
  return prox.getTime() - agora.getTime();
}

/** Refeição provável pelo horário. */
export function refeicaoPorHora(agora: Date = new Date()): Refeicao {
  const h = agora.getHours();
  if (h >= 5 && h < 11) return 'cafe';
  if (h >= 11 && h < 15) return 'almoco';
  if (h >= 15 && h < 19) return 'lanche';
  if (h >= 19 && h < 23) return 'jantar';
  return 'ceia';
}

export const NOME_REFEICAO: Record<Refeicao, string> = {
  cafe: 'Café da manhã',
  almoco: 'Almoço',
  lanche: 'Lanche',
  jantar: 'Jantar',
  ceia: 'Ceia',
};
export const ORDEM_REFEICAO: Refeicao[] = ['cafe', 'almoco', 'lanche', 'jantar', 'ceia'];

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function rotuloDia(key: string, hoje: string = diaKey()): string {
  if (key === hoje) return 'Hoje';
  if (key === addDias(hoje, -1)) return 'Ontem';
  const d = dataDoDia(key);
  return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

export function dataLonga(key: string): string {
  const d = dataDoDia(key);
  const nome = DIAS[d.getDay()]!;
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
}
