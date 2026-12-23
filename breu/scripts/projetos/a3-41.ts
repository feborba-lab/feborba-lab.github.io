import { amostrar, espelho, farois, livres, naLuz, poeFarol, ponha, sala } from './a3-comum.ts';
// Duas lajes longe uma da outra só existem na luz: a Vaga segura uma, o facho a outra.
export const base = sala(['##>##', '##A##', '...##', '##.##', '##...', '##.##'], { principal: ['facho'], nina: [2, 5], caixas: [[0, 2], [4, 4]] });
naLuz(base, [0, 2], 'a');
naLuz(base, [4, 4], 'a');
const extra = [undefined, [1, 1], [3, 1], [3, 2], [1, 3], [3, 3], [1, 4], [1, 5], [3, 5], [4, 3], [0, 3], [4, 2], [0, 1]];
const c = [[1, 2], [2, 2], [2, 3], [2, 4], [3, 4], [1, 3], [3, 3], [3, 2], [1, 4]] as [number, number][];
export const vagas = [
  { nome: 'e1', opcoes: extra, aplicar: (f: any, v: any) => v && ponha(f, v, '.') },
  { nome: 'e2', opcoes: extra, aplicar: (f: any, v: any) => v && ponha(f, v, '.') },
  { nome: 'farol', opcoes: farois(sala(['#####', '#...#', '#...#', '#...#', '#...#', '#...#', '#####'], {})).map(([[x, y], d]) => [[x, y], d]), aplicar: poeFarol },
  ...espelho(c),
];
export const min = 4;
export const max = 14;
