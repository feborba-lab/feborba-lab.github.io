import type { FaseJSON, Ponto } from '../../src/core/types.ts';
export { sala } from './comum.ts';

const por = (l: string[], [x, y]: Ponto, c: string): void => { l[y] = l[y]!.slice(0, x) + c + l[y]!.slice(x + 1); };
/** L: chão só iluminado. D: chão só no breu. P: porta só iluminada. Outro: igual nas duas. */
export const celula = (f: FaseJSON, p: Ponto, k: string): void => {
  por(f.luz, p, k === 'L' ? '.' : k === 'D' ? '_' : k === 'P' ? 'A' : k);
  por(f.breu, p, k === 'L' ? '_' : k === 'D' || k === 'P' ? '.' : k);
};
type V = { nome: string; opcoes: unknown[]; aplicar: (f: FaseJSON, v: never) => void };
/** Uma casa com tipos à escolha. */
export const casa = (p: Ponto, tipos: string): V => ({ nome: `c${p}`, opcoes: [...tipos], aplicar: (f: FaseJSON, k: never) => celula(f, p, k) });
/** Uma peça com posições à escolha. */
export const peca = (nome: string, pos: Ponto[], f: (s: FaseJSON, p: Ponto) => void): V => ({ nome, opcoes: pos, aplicar: f as never });
/** Casas de chão do desenho (nas duas versões). */
export const chao = (f: FaseJSON): Ponto[] => f.luz.flatMap((l, y) => [...l].flatMap((c, x) => (c !== '#' && c !== '>' ? [[x, y] as Ponto] : [])));
