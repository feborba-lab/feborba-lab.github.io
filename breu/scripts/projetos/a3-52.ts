import { amostrar, espelho, farois, livres, naLuz, poeFarol, ponha, sala } from './a3-comum.ts';
// Dois espelhos, um facho só: primeiro um sapo vira pedra, depois o outro.
export const base = sala(['##>##', '##A##', '#...#', '.....', '#...#', '##.##'], { principal: ['facho'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'laje1', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'laje2', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'sapo1', opcoes: c, aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'sapo2', opcoes: c, aplicar: (f: any, v: any) => (f.quietos[1] = v) },
  { nome: 'farol', opcoes: farois(base), aplicar: poeFarol },
  ...espelho(c, 0),
  ...espelho(c, 1),
];
export const min = 7;
export const max = 20;
amostrar(vagas, 20000);
