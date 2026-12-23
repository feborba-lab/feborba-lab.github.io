import { livres, ponha, sala, vaoNoBreu } from './comum.ts';
// Ato 2: o facho do farol acende longe; o espelho escolhe onde.
export const base = sala(['##>##', '#...#', '#...#', '#...#', '#...#', '#####'], { principal: ['facho'], nina: [2, 4] }, ['##>##', '#___#', '#...#', '#...#', '#...#', '#####']);
export const vagas = [
  { nome: 'farol', opcoes: [[[0, 2], 1], [[4, 2], 3], [[0, 3], 1], [[4, 3], 3]], aplicar: (f: any, [em, d]: any) => (f.fachos = [{ em, d }]) },
  { nome: 'espelho', opcoes: livres(base).filter(([, y]) => y > 1), aplicar: (f: any, v: any) => (f.espelhos = [{ em: v, tipo: '/' }]) },
  { nome: 'tipo', opcoes: ['/', '\\'], aplicar: (f: any, v: any) => (f.espelhos[0].tipo = v) },
  { nome: 'vao', opcoes: [undefined, [1, 2], [2, 2], [3, 2], [2, 3]], aplicar: (f: any, v: any) => v && vaoNoBreu(f, v) },
];
export const min = 6;
export const max = 16;
