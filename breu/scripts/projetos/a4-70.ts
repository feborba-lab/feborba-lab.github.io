import { casa, chao, peca, sala } from './a4-comum.ts';
// A laje só existe iluminada: o lampião acende o chão em que pousa e ainda pesa.
export const base = sala(['##>##', '##A##', '#...#', '#...#', '#...#', '##.##'], { principal: ['placa', 'caixa'], nina: [2, 5], vaga: 'nenhuma' });
const laje = (s: any, [x, y]: number[]) => { s.luz[y!] = s.luz[y!].slice(0, x) + 'a' + s.luz[y!].slice(x! + 1); };
export const vagas = [
  peca('laje', chao(base).filter(([, y]) => y > 1 && y < 5), laje),
  peca('lampiao', chao(base).filter(([, y]) => y > 1 && y < 5), (s, p) => (s.lanternas = [p])),
  casa([1, 3], '.#_'), casa([2, 3], '.#'), casa([3, 3], '.#_'), casa([2, 4], '.#'), casa([1, 2], '.#'), casa([3, 4], '.#'),
];
export const min = 5;
