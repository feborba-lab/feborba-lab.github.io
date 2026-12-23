import { amostrar, livres, naLuz, ponha, sala } from './a3-comum.ts';
// A caixa esconde do Olho; boiando ela vira chão e não esconde mais ninguém.
export const base = sala(['##>##', '##.##', '.....', '.....', '#...#', '##.##'], { principal: ['mare', 'caixa'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 1 && !(x === 2 && y === 5));
const d = c.filter(([, y]) => y >= 2);
export const vagas = [
  { nome: 'olho', opcoes: d.filter(([x]) => x === 0 || x === 4), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'caixa', opcoes: d, aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'poco', opcoes: [[[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]], [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3]]], aplicar: (f: any, v: any) => (f.poco = v) },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'muro2', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'alavanca', opcoes: d, aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'mare' }]) },
];
export const min = 8;
export const max = 22;
amostrar(vagas);
