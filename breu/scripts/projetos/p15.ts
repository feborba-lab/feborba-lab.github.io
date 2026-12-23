import { livres, sala } from './comum.ts';
// Dois andares: em cima um vão; o que cai ali aparece embaixo.
const g = ['#####', '#...#', '#._.#', '#...#', '#####', '##>##', '##_##', '#...#', '#...#', '#####'];
export const base = sala(g, { principal: ['caixa'], andares: 2, nina: [1, 3], passagens: [[[3, 3], [1, 8]]] });
export const vagas = [
  { nome: 'caixa', opcoes: livres(base).filter(([, y]) => y < 4), aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'vao', opcoes: [[2, 2], [2, 1], [3, 2]], aplicar: (f: any, v: any) => {
    const poe = (l: string[], x: number, y: number, c: string) => (l[y] = l[y]!.slice(0, x) + c + l[y]!.slice(x + 1));
    poe(f.luz, 2, 2, '.'); poe(f.breu, 2, 2, '.'); poe(f.luz, v[0], v[1], '_'); poe(f.breu, v[0], v[1], '_');
  } },
  { nome: 'volta', opcoes: [[[3, 3], [1, 8]], [[3, 1], [2, 8]], [[1, 1], [2, 8]], [[3, 3], [3, 8]]], aplicar: (f: any, v: any) => (f.passagens = [v]) },
];
