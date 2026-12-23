import { livres, sala } from './comum.ts';
// Pavio curto: um trecho pede luz forte, outro pede luz fraca.
const luz = ['##>##', '#####', '##.##', '#...#', '#...#'];
export const base = sala(luz, { principal: ['poder'], poder: 'pavio', nina: [2, 4] }, ['##>##', '##.##', '##_##', '#...#', '#...#']);
export const vagas = [
  { nome: 'olho', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && (f.olhos = [v]) },
  { nome: 'ponte', opcoes: [['#...#', '#...#'], ['#_._#', '#...#'], ['#.._#', '#...#'], ['#...#', '##_##'], ['#...#', '#._.#']], aplicar: (f: any, v: any) => { f.luz[3] = v[0]; f.luz[4] = v[1]; } },
  { nome: 'breu', opcoes: [['#...#', '#...#'], ['#...#', '##.##'], ['#_._#', '#...#']], aplicar: (f: any, v: any) => { f.breu[3] = v[0]; f.breu[4] = v[1]; } },
];
export const min = 7;
