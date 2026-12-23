import { livres, sala } from './comum.ts';
// A cantiga: todos os vultos dão um passo para onde se canta.
const g = ['##>##', '##_##', '#...#', '#...#', '##.##'];
export const base = sala(g, { principal: ['poder'], poder: 'cantiga', vaga: 'nenhuma', nina: [2, 4], lampioes: [{ em: [2, 3], raio: 6 }] });
export const vagas = [
  { nome: 'q1', opcoes: livres(base), aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'q2', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && f.quietos.push(v) },
  { nome: 'topo', opcoes: [['##_##', '#...#'], ['##_##', '#._.#'], ['##_##', '#_._#']], aplicar: (f: any, v: any) => { f.luz[1] = f.breu[1] = v[0]; f.luz[2] = f.breu[2] = v[1]; } },
];
export const min = 4;
