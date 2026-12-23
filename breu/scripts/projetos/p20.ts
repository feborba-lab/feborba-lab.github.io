import { livres, sala } from './comum.ts';
// Chefe: o boi do farol. Ele derruba os pilares que fecham a porta, e é o peso que falta.
const g = ['##>##', '##A##', '#.p.#', '#...#', '#a..#', '#...#', '##.##'];
export const base = sala(g, { principal: ['boi', 'placa'], nina: [2, 6] });
export const vagas = [
  { nome: 'boi', opcoes: livres(base), aplicar: (f: any, v: any) => (f.bois = [v]) },
  { nome: 'placa', opcoes: [['#a..#', '#...#'], ['#..a#', '#...#'], ['#...#', '#a..#'], ['#...#', '#.a.#']], aplicar: (f: any, v: any) => { f.luz[4] = f.breu[4] = v[0]; f.luz[5] = f.breu[5] = v[1]; } },
  { nome: 'topo', opcoes: ['#.p.#', '#pp.#', '##p.#'], aplicar: (f: any, v: any) => { f.luz[2] = f.breu[2] = v; } },
];
export const min = 6;
