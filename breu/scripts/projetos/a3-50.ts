import { amostrar, espelho, farois, livres, naLuz, noBreu, poeFarol, ponha, sala } from './a3-comum.ts';
// Meridiano: o facho risca uma linha de luz; de um lado dela o chão é um, do outro é outro.
export const base = sala(
  ['##>##', '##.##', '#...#', '#...#', '##.##'],
  { principal: ['duplas', 'vaga'], nina: [2, 4] },
);
const c = livres(base).filter(([x, y]) => y >= 1 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'vao', opcoes: c, aplicar: (f: any, v: any) => naLuz(f, v, '_') },
  { nome: 'vao2', opcoes: c, aplicar: (f: any, v: any) => naLuz(f, v, '_') },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => naLuz(f, v, '#') },
  { nome: 'gato', opcoes: c, aplicar: (f: any, v: any) => (f.mariposas = [v]) },
  { nome: 'farol', opcoes: farois(base), aplicar: poeFarol },
  ...espelho(c),
];
vagas.push({ nome: 'vaga', opcoes: ['junto', ...livres(base)], aplicar: (f: any, v: any) => (f.vaga = v) });
vagas.push({ nome: 'pano', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && ponha(f, v, 'c') });
export const min = 6;
export const max = 18;
amostrar(vagas);
