import { livres, sala } from './comum.ts';
// Rascunho do Ato 2: o eco repete os passos e segura uma placa longe.
export const base = sala(['##>##', '##A##', '#...#', '#...#', '#...#', '#...#'], { principal: ['poder', 'placa'], poder: 'eco', nina: [2, 5] });
export const vagas = [
  { nome: 'placa', opcoes: livres(base), aplicar: (f: any, [x, y]: any) => { for (const l of [f.luz, f.breu]) l[y] = l[y].slice(0, x) + 'a' + l[y].slice(x + 1); } },
  { nome: 'vao', opcoes: [[1, 3], [2, 3], [3, 3], [1, 4], [2, 4]], aplicar: (f: any, [x, y]: any) => { f.breu[y] = f.breu[y].slice(0, x) + '_' + f.breu[y].slice(x + 1); } },
  { nome: 'muro', opcoes: [[1, 3], [2, 3], [3, 3], [2, 2], [1, 2]], aplicar: (f: any, [x, y]: any) => { for (const l of [f.luz, f.breu]) l[y] = l[y].slice(0, x) + '#' + l[y].slice(x + 1); } },
];
export const min = 8;
