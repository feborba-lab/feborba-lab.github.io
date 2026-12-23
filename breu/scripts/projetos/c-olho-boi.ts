import { livres, ponha, sala } from './comum.ts';
// O boi é o único peso; o Olho proíbe a luz justo onde o boi precisa enxergar Nina.
export const base = sala(['##>##', '##A##', '.....', '.....', '.....', '.....'], { principal: ['boi', 'placa', 'vaga'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 2 && !(x === 2 && y === 5));
export const vagas = [
  { nome: 'boi', opcoes: c, aplicar: (f: any, v: any) => (f.bois = [v]) },
  { nome: 'olho', opcoes: c.filter(([x]) => x === 0 || x === 4), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'placa', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'muro1', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'muro2', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
];
export const min = 9;
export const max = 24;
