import { amostrar, livres, naLuz, ponha, sala } from './a3-comum.ts';
// Um Olho no leito seco: subir a água o leva embora.
export const base = sala(['##>##', '##.##', '.....', '.....', '.....', '.....'], { principal: ['mare'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 1 && !(x === 2 && y === 5));
const d = c.filter(([, y]) => y >= 2);
export const vagas = [
  { nome: 'olho', opcoes: d, aplicar: (f: any, v: any) => { f.olhos = [v]; f.poco = [v]; } },
  { nome: 'poco2', opcoes: d, aplicar: (f: any, v: any) => f.poco.push(v) },
  { nome: 'alavanca', opcoes: d, aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'mare' }]) },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'muro2', opcoes: d, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'vao', opcoes: c, aplicar: (f: any, v: any) => naLuz(f, v, '_') },
];
export const min = 6;
export const max = 18;
amostrar(vagas);
