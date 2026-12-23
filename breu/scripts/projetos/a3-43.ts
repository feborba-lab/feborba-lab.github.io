import { amostrar, espelho, farois, livres, naLuz, poeFarol, ponha, sala } from './a3-comum.ts';
// O gato abafa a Vaga, mas não há como deitar em cima de um farol.
export const base = sala(['##>##', '##A##', '##.##', '#...#', '....#', '##.##'], { principal: ['facho'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'laje', opcoes: c, aplicar: (f: any, v: any) => { naLuz(f, v, 'a'); f.caixas = [v]; } },
  { nome: 'gato', opcoes: c, aplicar: (f: any, v: any) => (f.mariposas = [v]) },
  { nome: 'vao', opcoes: [[2, 2], [2, 3]], aplicar: (f: any, v: any) => naLuz(f, v, '_') },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'farol', opcoes: farois(base), aplicar: poeFarol },
  ...espelho(c),
];
export const min = 6;
export const max = 18;
amostrar(vagas);
