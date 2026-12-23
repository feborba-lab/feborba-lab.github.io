import { amostrar, espelho, farois, livres, naLuz, noBreu, poeFarol, ponha, sala } from './a3-comum.ts';
// Farol submerso: água, facho e uma Vaga fraca; a escada só existe com quase tudo no breu.
export const base = sala(
  ['##>##', '##.##', '##A##', '#...#', '.....', '##.##'],
  { principal: ['mare', 'facho', 'vaga'], poder: 'pavio', nina: [2, 5] },
);
const c = livres(base).filter(([x, y]) => y >= 3 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'poco', opcoes: [[[1, 3], [2, 3], [3, 3]], [[1, 4], [2, 4], [3, 4]], [[2, 3], [1, 4]]], aplicar: (f: any, v: any) => { f.poco = v; naLuz(f, [2, 1], '_'); } },
  { nome: 'laje', opcoes: c, aplicar: (f: any, v: any) => naLuz(f, v, 'a') },
  { nome: 'caixa', opcoes: c, aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'caixa2', opcoes: c, aplicar: (f: any, v: any) => f.caixas.push(v) },
  { nome: 'olho', opcoes: [[1, 3], [3, 3], [0, 4], [4, 4]], aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'alavanca', opcoes: c, aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'mare' }]) },
  { nome: 'farol', opcoes: farois(base), aplicar: poeFarol },
  ...espelho(c),
];
vagas.push({ nome: 'vaga', opcoes: ['junto', ...livres(base).filter(([, y]) => y < 4)], aplicar: (f: any, v: any) => (f.vaga = v) });
vagas.push({ nome: 'pano', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && ponha(f, v, 'c') });
export const min = 13;
export const max = 28;
amostrar(vagas, 30000);
