import { livres, sala } from './comum.ts';
// Duas trocas: onde Nina deixa a Vaga é onde ela vai voltar.
const g = ['##>##', '#...#', '#___#', '#...#', '#___#', '#...#'];
export const base = sala(g, { principal: ['poder'], poder: 'troca', nina: [2, 5] });
export const vagas = [
  { nome: 'olho', opcoes: livres(base), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'caixa', opcoes: livres(base).filter(([, y]) => y < 4), aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'meio', opcoes: ['#___#', '#_#_#', '#__.#'], aplicar: (f: any, v: any) => { f.luz[2] = f.breu[2] = v; } },
];
export const min = 7;
