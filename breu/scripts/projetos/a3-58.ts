import { amostrar, livres, naLuz, noBreu, ponha, sala } from './a3-comum.ts';
// A luva boia do outro lado; a Vaga, cansada, precisa baixar o pavio para não desfazer o caminho.
export const base = sala(['##>##', '##.##', '#...#', '.....', '#...#', '##.##'], { principal: ['mare', 'poder'], poder: 'pavio', nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 1 && !(x === 2 && y === 5));
const d = c.filter(([, y]) => y >= 2);
export const vagas = [
  { nome: 'caixa', opcoes: d, aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'poco', opcoes: [[[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]], [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3]]], aplicar: (f: any, v: any) => (f.poco = v) },
  { nome: 'alavanca', opcoes: d, aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'mare' }]) },
  { nome: 'olho', opcoes: d.filter(([x]) => x === 0 || x === 4), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'vao', opcoes: c, aplicar: (f: any, v: any) => naLuz(f, v, '_') },
  { nome: 'vao2', opcoes: c, aplicar: (f: any, v: any) => noBreu(f, v, '_') },
];
vagas.push({ nome: 'vaga', opcoes: ['junto', ...livres(base).filter(([, y]) => y < 4)], aplicar: (f: any, v: any) => (f.vaga = v) });
vagas.push({ nome: 'pano', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && ponha(f, v, 'c') });
export const min = 9;
export const max = 24;
amostrar(vagas);
