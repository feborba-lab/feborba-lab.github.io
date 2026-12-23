import { casa, chao, peca, sala } from './a4-comum.ts';
// O poste fura o chão da porta de casa; a caixa faz a sombra que devolve.
export const base = sala(['##>##', '##.##', '#...#', '#...#', '#...#', '##.##'], { principal: ['sombra', 'caixa'], nina: [2, 5], vaga: 'nenhuma' });
export const vagas = [
  casa([2, 1], 'D'),
  peca('lamp', [[1, 0], [3, 0], [1, 1], [3, 1], [0, 2], [4, 2], [0, 3], [4, 3]], (s, em) => (s.lampioes = [{ em, raio: 2 }])),
  { nome: 'raio', opcoes: [2, 3], aplicar: ((s: any, r: number) => (s.lampioes[0].raio = r)) as never },
  peca('caixa', chao(base).filter(([, y]) => y > 1 && y < 5), (s, p) => (s.caixas = [p])),
  casa([1, 2], '.#_'), casa([3, 2], '.#_'),
];
export const min = 6;
export const semBecos = false;
