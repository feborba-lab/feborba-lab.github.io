import { casa, chao, peca, sala } from './a4-comum.ts';
// O sapo vem atrás de você e passa pela laje: empurre a luz para ele parar ali.
export const base = sala(['##>##', '##A##', '#...#', '#...#', '#...#', '#...#'], { principal: ['quieto', 'placa', 'caixa'], nina: [2, 5], vaga: 'nenhuma' });
export const vagas = [
  peca('laje', chao(base).filter(([, y]) => y > 1), (s, p) => casa(p, 'a').aplicar(s, 'a' as never)),
  peca('sapo', chao(base).filter(([, y]) => y > 1 && y < 5), (s, p) => (s.quietos = [p])),
  peca('lampiao', chao(base).filter(([, y]) => y > 1 && y < 5), (s, p) => (s.lanternas = [p])),
  casa([2, 3], '.#'), casa([1, 3], '.#'), casa([3, 3], '.#'), casa([2, 4], '.#'),
];
export const min = 7;
export const max = 22;
