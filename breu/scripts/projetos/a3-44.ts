import { amostrar, espelho, farois, livres, naLuz, poeFarol, ponha, sala } from './a3-comum.ts';
// O facho faz do sapo uma pedra onde a Vaga não pode estar: ele é o peso que ficou longe.
export const base = sala(['##>##', '##A##', '##.##', '#...#', '.....'], { principal: ['facho', 'quieto'], nina: [2, 4] });
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 4));
export const vagas = [
  { nome: 'laje', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'sapo', opcoes: c, aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'vao', opcoes: [undefined, ...c], aplicar: (f: any, v: any) => v && naLuz(f, v, '_') },
  { nome: 'farol', opcoes: farois(base), aplicar: poeFarol },
  ...espelho(c),
  { nome: 'vaga', opcoes: ['junto', ...livres(base)], aplicar: (f: any, v: any) => (f.vaga = v) },
  { nome: 'pano', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && ponha(f, v, 'c') },
];
export const min = 6;
export const max = 18;
