import { casa, chao, peca, sala } from './a4-comum.ts';
// O vão fica debaixo do poste; o sapo vira a pedra que o tapa.
export const base = sala(['##>##', '##.##', '#._.#', '#...#', '#...#', '#...#'], { principal: ['poder', 'quieto', 'caixa'], nina: [2, 5], vaga: 'nenhuma', poder: 'fosforo', palitos: 1, lampioes: [{ em: [2, 1], raio: 1 }] });
base.lampioes = [{ em: [1, 1], raio: 1 }];
export const vagas = [
  peca('sapo', chao(base).filter(([, y]) => y > 1), (s, p) => (s.quietos = [p])),
  peca('poste', [[1, 1], [3, 1], [0, 2], [4, 2]], (s, p) => (s.lampioes = [{ em: p, raio: 2 }])),
  casa([1, 3], '.#_'), casa([2, 3], '.#'), casa([3, 3], '.#_'), casa([1, 4], '.#'), casa([3, 4], '.#'), casa([2, 4], '.#_'),
];
export const min = 6;
