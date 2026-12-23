import { amostrar, livres, ponha, sala } from './a3-comum.ts';
// A mesma caixa é ponte na cheia e peso na vazante.
export const base = sala(['##>##', '##A##', '##.##', '##.##', '#...#', '.....'], { principal: ['mare', 'caixa', 'placa'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 4 && !(x === 2 && y === 5));
const rio: [number, number][] = [[2, 3]];
export const vagas = [
  { nome: 'caixa', opcoes: c, aplicar: (f: any, v: any) => { f.poco = rio; f.caixas = [v]; } },
  { nome: 'laje', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'muro2', opcoes: [...rio, ...c], aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'alavanca', opcoes: c, aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'mare' }]) },
  { nome: 'alavanca2', opcoes: [undefined], aplicar: (f: any, v: any) => { if (v) { ponha(f, v, '.'); f.alavancas.push({ em: v, porta: 'mare' }); } } },
];
export const min = 8;
export const max = 24;
amostrar(vagas);
