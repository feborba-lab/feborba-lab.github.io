import { sala } from './comum.ts';
const luz = ['##>##', '##.##', '##.##', '##.##', '##.##'];
export const base = sala(luz, { principal: ['poder'], poder: 'pavio', nina: [2, 3] });
export const vagas = [
  { nome: 'y', opcoes: ['##.##', '##..#', '#..##'], aplicar: (f: any, v: any) => { f.luz[1] = v.slice(0, 2) + '#' + v.slice(3); f.breu[1] = v; } },
  { nome: 'x', opcoes: ['##.##', '##..#', '#..##'], aplicar: (f: any, v: any) => { f.breu[2] = v.slice(0, 2) + '_' + v.slice(3); f.luz[2] = v; } },
  { nome: 'base', opcoes: [['##.##', '#####'], ['##..#', '#####'], ['##...', '#####']], aplicar: (f: any, v: any) => { f.luz[3] = f.breu[3] = v[0]; f.luz[4] = f.breu[4] = v[1]; } },
];
