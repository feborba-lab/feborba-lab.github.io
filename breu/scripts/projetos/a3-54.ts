import { amostrar, espelho, farois, livres, naLuz, poeFarol, ponha, sala } from './a3-comum.ts';
// Eclipse: o farol mantém o Olho aceso; a caixa posta no caminho do facho o fecha.
export const base = sala(['##>##', '##.##', '#...#', '.....', '#...#', '##.##'], { principal: ['caixa', 'vaga'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 1 && !(x === 2 && y === 5));
const d = c.filter(([, y]) => y >= 2);
export const vagas = [
  { nome: 'olho', opcoes: d, aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'caixa', opcoes: d, aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'muro', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'muro2', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'farol', opcoes: farois(base), aplicar: poeFarol },
  ...espelho(d),
];
export const min = 8;
export const max = 20;
amostrar(vagas);
