import { casa, chao, peca, sala } from './a4-comum.ts';
// O sapo tapa o único corredor e vem para quem faz barulho: faça o sino fazer.
export const base = sala(['##>##', '##.##', '#...#', '#...#', '#...#'], { principal: ['sino'], nina: [2, 4], vaga: 'nenhuma' });
export const vagas = [
  peca('sapo', chao(base).filter(([, y]) => y < 4), (s, p) => (s.quietos = [p])),
  peca('sino', [[1, 1], [3, 1], [0, 2], [4, 2], [0, 3], [4, 3], [0, 4], [4, 4]], (s, p) => { s.sinos = [p]; for (const l of [s.luz, s.breu]) l[p[1]] = l[p[1]]!.slice(0, p[0]) + '.' + l[p[1]]!.slice(p[0] + 1); }),
  casa([1, 2], '.#'), casa([2, 2], '.#'), casa([3, 2], '.#'), casa([1, 3], '.#'), casa([2, 3], '.#'), casa([3, 3], '.#'), casa([1, 4], '.#'), casa([3, 4], '.#'),
];
export const min = 4;
export const max = 14;
