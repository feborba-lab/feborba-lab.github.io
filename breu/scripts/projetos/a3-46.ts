import { amostrar, livres, ponha, sala } from './a3-comum.ts';
// Duas fileiras de água e duas caixas: cada uma precisa estar no lugar antes de encher.
export const base = sala(['##>##', '##.##', '##.##', '##.##', '.....', '.....'], { principal: ['mare', 'caixa'], nina: [2, 5] });
const agua: [number, number][] = [[2, 2], [2, 3]];
const c = livres(base).filter(([x, y]) => y >= 4 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'caixa1', opcoes: c, aplicar: (f: any, v: any) => { f.poco = agua; f.caixas = [v]; } },
  { nome: 'caixa2', opcoes: c, aplicar: (f: any, v: any) => (f.caixas[1] = v) },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'muro2', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'alavanca', opcoes: c, aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'mare' }]) },
];
export const min = 8;
export const max = 22;
amostrar(vagas);
