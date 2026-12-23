import { livres, ponha, sala, vaoNoBreu } from './comum.ts';
// O sapo vira o peso; o gato vai atrás da mesma luz que o petrifica.
export const base = sala(['##>##', '##A##', '.....', '.....', '.....', '.....'], { principal: ['quieto', 'placa', 'vaga'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'sapo', opcoes: c, aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'gato', opcoes: c, aplicar: (f: any, v: any) => (f.mariposas = [v]) },
  { nome: 'placa', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'muro1', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'vao', opcoes: c, aplicar: (f: any, v: any) => vaoNoBreu(f, v) },
];
export const min = 9;
export const max = 24;
