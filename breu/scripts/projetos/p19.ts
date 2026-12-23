import { livres, sala } from './comum.ts';
// O reencontro: subir de volta à sala de cima, onde a Vaga ficou.
const g = ['#####', '#...#', '#._.#', '#...#', '#####', '##>##', '##_##', '#...#', '#...#', '#####'];
const b = ['#####', '#...#', '#...#', '#...#', '#####', '##>##', '##.##', '#...#', '#...#', '#####'];
export const base = sala(g, { principal: ['vaga'], andares: 2, nina: [2, 8], vaga: [2, 1], passagens: [[[3, 8], [3, 3]]] }, b);
export const vagas = [
  { nome: 'vaga', opcoes: [[1, 1], [2, 1], [3, 1], [2, 2]], aplicar: (f: any, v: any) => (f.vaga = v) },
  { nome: 'olho', opcoes: livres(base).filter(([, y]) => y < 4), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'lant', opcoes: livres(base).filter(([, y]) => y > 5), aplicar: (f: any, v: any) => (f.lanternas = [v]) },
];
export const min = 8;
