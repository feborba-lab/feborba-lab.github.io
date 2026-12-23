import { amostrar, espelho, farois, livres, naLuz, noBreu, poeFarol, ponha, sala } from './a3-comum.ts';
// Periscópio: a Vaga fica longe segurando a laje, e a luz do próprio chão vem pelo farol.
export const base = sala(
  ['##>##', '##A##', '#...#', '#...#', '##.##'],
  { principal: ['facho', 'vaga'], nina: [2, 4] },
);
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'laje', opcoes: c, aplicar: (f: any, v: any) => { naLuz(f, v, 'a'); f.caixas = [v]; } },
  { nome: 'ponte', opcoes: c, aplicar: (f: any, v: any) => noBreu(f, v, '_') },
  { nome: 'ponte2', opcoes: c, aplicar: (f: any, v: any) => noBreu(f, v, '_') },
  { nome: 'ponte3', opcoes: c, aplicar: (f: any, v: any) => noBreu(f, v, '_') },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'farol', opcoes: farois(base), aplicar: poeFarol },
  ...espelho(c, 0),
  ...espelho(c, 1),
];
vagas.push({ nome: 'vaga', opcoes: ['junto', ...livres(base).filter(([, y]) => y < 4)], aplicar: (f: any, v: any) => (f.vaga = v) });
vagas.push({ nome: 'pano', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && ponha(f, v, 'c') });
export const min = 7;
export const max = 20;
amostrar(vagas, 20000);
