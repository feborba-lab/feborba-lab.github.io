import { amostrar, livres, naLuz, ponha, sala } from './a3-comum.ts';
// Pedra não boia: o sapo que persegue vai parar na água cheia.
export const base = sala(['##>##', '##A##', '##.##', '.....', '....#', '##.##'], { principal: ['mare', 'quieto'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'laje', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'sapo', opcoes: c, aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'poco', opcoes: c, aplicar: (f: any, v: any) => (f.poco = [v]) },
  { nome: 'poco2', opcoes: c, aplicar: (f: any, v: any) => f.poco.push(v) },
  { nome: 'alavanca', opcoes: c, aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'mare' }]) },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'vao', opcoes: c, aplicar: (f: any, v: any) => naLuz(f, v, '_') },
];
vagas.push({ nome: 'vaga', opcoes: ['junto', ...livres(base).filter(([, y]) => y < 4)], aplicar: (f: any, v: any) => (f.vaga = v) });
vagas.push({ nome: 'pano', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && ponha(f, v, 'c') });
export const min = 8;
export const max = 20;
amostrar(vagas);
