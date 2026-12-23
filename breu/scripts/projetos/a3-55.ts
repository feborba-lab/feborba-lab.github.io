import { livres, naLuz, ponha, sala } from './a3-comum.ts';
// O boi não sabe que a maré subiu: chamado pela luz, corre para dentro dela.
export const base = sala(['##>##', '##.##', '##.##', '.....', '.....'], { principal: ['mare', 'boi'], nina: [2, 4] });
const c = livres(base).filter(([x, y]) => y >= 1 && !(x === 2 && y === 4));
export const vagas = [
  { nome: 'boi', opcoes: c, aplicar: (f: any, v: any) => (f.bois = [v]) },
  { nome: 'poco', opcoes: c, aplicar: (f: any, v: any) => (f.poco = [v]) },
  { nome: 'poco2', opcoes: c, aplicar: (f: any, v: any) => f.poco.push(v) },
  { nome: 'alavanca', opcoes: c, aplicar: (f: any, v: any) => (f.alavancas = [{ em: v, porta: 'mare' }]) },
  { nome: 'muro', opcoes: [undefined, ...c], aplicar: (f: any, v: any) => v && ponha(f, v, '#') },
  { nome: 'vao', opcoes: [undefined, ...c], aplicar: (f: any, v: any) => v && naLuz(f, v, '_') },
];
export const min = 6;
export const max = 18;
