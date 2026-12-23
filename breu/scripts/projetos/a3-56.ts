import { amostrar, espelho, farois, livres, naLuz, noBreu, poeFarol, ponha, sala } from './a3-comum.ts';
// A alga é ponte: o facho passa o tempo todo em cima dela até alguém tirar o espelho.
export const base = sala(['##>##', '##.##', '##_##', '#...#', '....#', '##.##'], { principal: ['facho', 'planta'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 3 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'alga', opcoes: [[[2, 2]]], aplicar: (f: any, v: any) => (f.plantas = v) },
  { nome: 'laje', opcoes: c, aplicar: (f: any, v: any) => { naLuz(f, v, 'a'); f.caixas = [v]; ponha(f, [2, 1], 'A'); } },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'farol', opcoes: [[[1, 2], 1], [[3, 2], 3], [[1, 1], 1], [[3, 1], 3], [[1, 2], 2], [[3, 2], 2]], aplicar: poeFarol },
  ...espelho([...c, [2, 2]]),
  ...espelho(c, 1),
];
export const min = 6;
export const max = 20;
amostrar(vagas);
