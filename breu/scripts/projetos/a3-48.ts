import { amostrar, espelho, farois, livres, naLuz, poeFarol, ponha, sala } from './a3-comum.ts';
// Respiro: dois espelhos, o facho atravessa a sala em zigue-zague até a laje.
export const base = sala(['##>##', '##A##', '#...#', '.....', '.....', '#...#'], { principal: ['facho'], respiro: true, nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'laje1', opcoes: c, aplicar: (f: any, v: any) => { naLuz(f, v, 'a'); f.caixas = [v]; } },
  { nome: 'laje2', opcoes: c, aplicar: (f: any, v: any) => { naLuz(f, v, 'a'); f.caixas[1] = v; } },
  { nome: 'farol', opcoes: farois(base), aplicar: poeFarol },
  ...espelho(c, 0),
  ...espelho(c, 1),
];
export const min = 3;
export const max = 9;
amostrar(vagas);
