import { casa, chao, peca, sala } from './a4-comum.ts';
// O boi só vê o que está aceso: acenda para ele vir quebrar o pilar.
export const base = sala(['##>##', '#.p.#', '#...#', '#...#', '#...#', '#...#'], { principal: ['boi', 'poder'], nina: [2, 5], vaga: 'nenhuma', poder: 'fosforo', palitos: 1 });
export const vagas = [
  peca('boi', chao(base).filter(([, y]) => y > 1), (s, p) => (s.bois = [p])),
  casa([1, 1], '.#'), casa([3, 1], '#.'), casa([1, 3], '.#_'), casa([3, 3], '.#_'), casa([2, 3], '.#_'), casa([2, 4], '.#'), casa([1, 2], '.#_'), casa([3, 2], '.#_'),
];
export const min = 6;
export const max = 22;
