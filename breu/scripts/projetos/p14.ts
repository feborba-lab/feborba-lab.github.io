import { livres, sala } from './comum.ts';
const g = ['##>##', '##A##', '#...#', '#.c.#', '#...#', '##.##'];
export const base = sala(g, { principal: ['alavanca'], nina: [2, 5] });
export const vagas = [
  { nome: 'alav', opcoes: livres(base), aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'a' }]) },
  { nome: 'olho', opcoes: livres(base), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'breu', opcoes: ['#...#', '#._.#', '#.#.#'], aplicar: (f: any, v: any) => (f.breu[2] = v) },
];
