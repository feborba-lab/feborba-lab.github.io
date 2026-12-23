import { livres, sala } from './comum.ts';
const g = ['##>##', '#...#', '#___#', '#...#', '##.##'];
export const base = sala(g, { principal: ['poder'], poder: 'troca', nina: [2, 4] });
export const vagas = [
  { nome: 'olho', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && (f.olhos = [v]) },
  { nome: 'caixa', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && (f.caixas = [v]) },
  { nome: 'topo', opcoes: ['#...#', '#.#.#', '##..#'], aplicar: (f: any, v: any) => { f.luz[1] = v; f.breu[1] = v; } },
];
