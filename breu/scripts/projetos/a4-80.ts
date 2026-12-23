import { casa, chao, peca, sala } from './a4-comum.ts';
// Catedral: sino para o sapo ir à laje, um palito para o vitral, e o Olho dormindo.
export const base = sala(['##>##', '##A##', '#...#', '#...#', '#...#', '##.##', '#...#', '#...#'], { principal: ['poder', 'sino', 'placa'], nina: [2, 7], vaga: 'nenhuma', poder: 'fosforo', palitos: 1 });
const nichos = [[1, 2], [3, 2], [1, 3], [3, 3], [1, 4], [3, 4], [1, 6], [3, 6], [1, 7], [3, 7]] as [number, number][];
const paredes = [[0, 2], [4, 2], [0, 3], [4, 3], [0, 4], [4, 4], [0, 6], [4, 6], [0, 7], [4, 7]] as [number, number][];
export const vagas = [
  casa([2, 5], 'L'),
  peca('sapo', nichos.slice(0, 6), (s, p) => (s.quietos = [p])),
  peca('laje', nichos.slice(0, 6), (s, p) => casa(p, 'a').aplicar(s, 'a' as never)),
  peca('sino', paredes, (s, p) => { s.sinos = [p]; for (const l of [s.luz, s.breu]) l[p[1]] = l[p[1]]!.slice(0, p[0]) + '.' + l[p[1]]!.slice(p[0] + 1); }),
  peca('olho', nichos, (s, p) => (s.olhos = [p])),
  casa([2, 3], '.#_L'), casa([2, 2], '.L'), casa([2, 4], '.#L'), casa([2, 6], '.#'),
];
export const min = 10;
export const max = 34;

