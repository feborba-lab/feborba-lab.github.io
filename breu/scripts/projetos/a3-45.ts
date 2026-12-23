import { amostrar, livres, ponha, sala } from './a3-comum.ts';
// Lição da maré: a caixa que boia é o chão.
export const base = sala(['##>##', '##.##', '#...#', '#...#', '#...#'], { principal: ['mare', 'caixa'], nina: [2, 4] });
const c = livres(base).filter(([x, y]) => y >= 3 && !(x === 2 && y === 4));
export const vagas = [
  { nome: 'poco', opcoes: [[[1, 2], [2, 2], [3, 2]]], aplicar: (f: any, v: any) => (f.poco = v) },
  { nome: 'caixa', opcoes: c, aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'alavanca', opcoes: [[1, 3], [3, 3], [1, 4], [3, 4]], aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'mare' }]) },
];
export const min = 4;
export const max = 14;
