import { livres, ponha, sala } from './comum.ts';
// O gato serve de anteparo ou de peso, mas não dos dois ao mesmo tempo.
export const base = sala(['##>##', '##A##', '.....', '.....', '.....', '.....'], { principal: ['placa', 'caixa', 'vaga'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'gato', opcoes: c, aplicar: (f: any, v: any) => (f.mariposas = [v]) },
  { nome: 'olho', opcoes: c.filter(([x]) => x === 0 || x === 4), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'caixa', opcoes: c, aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'placa', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'muro1', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'muro2', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
];
export const min = 10;
export const max = 24;
