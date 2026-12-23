import { livres, sala } from './comum.ts';
// Ponte que só existe no breu, saída em cima; o lampião ilumina e desfaz a ponte.
const luz = ['##>##', '##_##', '#...#', '#...#', '##.##'];
const breu = ['##>##', '##.##', '#...#', '#...#', '##.##'];
export const base = sala(luz, { principal: ['caixa'], nina: [2, 4] }, breu);
export const vagas = [
  { nome: 'lanterna', opcoes: livres(base), aplicar: (f: any, v: any) => (f.lanternas = [v]) },
  { nome: 'olho', opcoes: livres(base), aplicar: (f: any, v: any) => (f.olhos = [v]) },
];
