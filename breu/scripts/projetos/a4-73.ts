import { casa, chao, peca, sala } from './a4-comum.ts';
// Sem a Vaga, a luz se leva empurrando.
export const base = sala(['##>##', '#...#', '#...#', '#...#', '#...#', '#...#'], { principal: ['caixa'], nina: [2, 5], vaga: 'nenhuma' });
export const vagas = [
  peca('lampiao', [[1, 4], [2, 4], [3, 4], [2, 3]], (s, p) => (s.lanternas = [p])),
  casa([2, 1], 'L'), casa([1, 1], '.#'), casa([3, 1], '.#'),
  casa([1, 2], '.L#_'), casa([2, 2], '.L_#'), casa([3, 2], '.L#_'), casa([1, 3], '.L_'), casa([2, 3], '.L_'), casa([3, 3], '.L_'),
];
export const min = 6;
export const max = 24;
