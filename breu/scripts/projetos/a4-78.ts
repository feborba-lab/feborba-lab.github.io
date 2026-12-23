import { casa, chao, peca, sala } from './a4-comum.ts';
// A janela lança um facho: o espelho decide qual rua fica acesa.
export const base = sala(['##>##', '##.##', '#...#', '#...#', '#...#', '##.##'], { principal: ['facho', 'caixa'], nina: [2, 5], vaga: 'nenhuma' });
export const vagas = [
  peca('facho', [[0, 2], [0, 3], [0, 4], [4, 2], [4, 3], [4, 4]], (s, p) => (s.fachos = [{ em: p, d: p[0] ? 3 : 1 }])),
  peca('espelho', chao(base).filter(([, y]) => y > 1 && y < 5), (s, p) => (s.espelhos = [{ em: p, tipo: '/' }])),
  { nome: 'tipo', opcoes: ['/', '\\'], aplicar: ((s: any, t: string) => (s.espelhos[0].tipo = t)) as never },
  casa([2, 1], 'LD.'), casa([2, 2], '.LD#'), casa([1, 3], '.LD#'), casa([2, 3], '.LD#'), casa([3, 3], '.LD#'), casa([2, 4], '.LD'),
];
export const min = 7;
