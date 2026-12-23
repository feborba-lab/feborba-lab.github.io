import { livres, sala } from './comum.ts';
// Chefe: o boi só vê o que está aceso. A Vaga decide quando ele ataca.
const g = ['##>##', '##A##', '#.p.#', '#...#', '#...#', '#a..#', '##.##'];
export const base = sala(g, { principal: ['boi', 'placa', 'vaga'], nina: [2, 6] });
export const vagas = [
  { nome: 'boi', opcoes: livres(base), aplicar: (f: any, v: any) => (f.bois = [v]) },
  { nome: 'placa', opcoes: [['#...#', '#a..#'], ['#a..#', '#...#'], ['#...#', '#..a#']], aplicar: (f: any, v: any) => { f.luz[4] = f.breu[4] = v[0]; f.luz[5] = f.breu[5] = v[1]; } },
  { nome: 'topo', opcoes: ['#.p.#', '#pp.#', '#ppp#'], aplicar: (f: any, v: any) => { f.luz[2] = f.breu[2] = v; } },
  { nome: 'breu', opcoes: [undefined, [3, '#._.#'], [4, '#._.#'], [3, '#_._#'], [4, '#._..']], aplicar: (f: any, v: any) => v && (f.breu[v[0]] = v[1]) },
];
export const min = 12;
