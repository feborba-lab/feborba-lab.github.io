import { amostrar, espelho, farois, livres, naLuz, poeFarol, ponha, sala } from './a3-comum.ts';
// O sapo não entra na luz: o facho é uma cerca que se muda de lugar.
export const base = sala(['##>##', '##A##', '##.##', '.....', '#...#', '##.##'], { principal: ['facho'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'laje', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'sapo', opcoes: c, aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'vao', opcoes: c, aplicar: (f: any, v: any) => naLuz(f, v, '_') },
  { nome: 'farol', opcoes: farois(base), aplicar: poeFarol },
  ...espelho(c),
];
export const min = 6;
export const max = 16;
amostrar(vagas);
