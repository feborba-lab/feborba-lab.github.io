import { casa, chao, peca, sala } from './a4-comum.ts';
// Sem luz nenhuma, o que cresce é ponte e é muro: espere a coisa certa no lugar certo.
export const base = sala(['##>##', '##.##', '#...#', '#...#', '#...#', '#...#', '##.##'], { principal: ['planta'], nina: [2, 6], vaga: 'nenhuma' });
const casas = chao(base).filter(([, y]) => y > 0 && y < 6);
export const vagas = [
  peca('p1', casas, (s, p) => (s.plantas = [p])),
  peca('p2', casas, (s, p) => s.plantas!.push(p)),
  peca('sapo', casas.filter(([, y]) => y < 5), (s, p) => (s.quietos = [p])),
  casa([1, 3], '._#'), casa([2, 3], '._#'), casa([3, 3], '._#'), casa([2, 2], '._#'), casa([2, 4], '._#'), casa([1, 4], '.#'), casa([3, 4], '.#'),
];
export const min = 8;
export const max = 26;
const semSapo = (s: any) => { s.quietos = []; };
