import { casa, peca, sala } from './a4-comum.ts';
// Duas travessias: uma só existe no escuro, a outra só debaixo do lampião.
export const base = sala(['##>##', '#...#', '#...#', '#...#', '#...#', '##.##'], { principal: ['duplas'], nina: [2, 5], vaga: 'nenhuma' });
export const vagas = [
  casa([1, 2], '_LD'), casa([2, 2], '#LD'), casa([3, 2], '_LD'), casa([1, 4], '_LD'), casa([2, 4], '#LD'), casa([3, 4], '_LD'),
  peca('lamp', [[0, 1], [4, 1], [0, 2], [4, 2]], (s, em) => (s.lampioes = [{ em, raio: 2 }])),
];
export const min = 6;
