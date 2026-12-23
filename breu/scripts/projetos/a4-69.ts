import { casa, chao, peca, sala } from './a4-comum.ts';
// Dois sinos: o primeiro leva o sapo, o segundo o deixa em cima da laje.
export const base = sala(['##>##', '##A##', '#...#', '#.#.#', '#...#', '#...#'], { principal: ['sino', 'placa'], nina: [2, 5], vaga: 'nenhuma' });
const nichos = [[1, 1], [3, 1], [0, 2], [4, 2], [0, 4], [4, 4], [0, 5], [4, 5], [2, 3]] as [number, number][];
const abre = (s: any, p: number[]) => { for (const l of [s.luz, s.breu]) l[p[1]!] = l[p[1]!].slice(0, p[0]) + '.' + l[p[1]!].slice(p[0]! + 1); };
export const vagas = [
  peca('sapo', chao(base).filter(([, y]) => y > 1 && y < 5), (s, p) => (s.quietos = [p])),
  peca('laje', chao(base).filter(([, y]) => y > 1), (s, p) => casa(p, 'a').aplicar(s, 'a' as never)),
  peca('sino1', nichos, (s, p) => { s.sinos = [p]; abre(s, p); }),
  peca('sino2', nichos, (s, p) => { s.sinos!.push(p); abre(s, p); }),
];
export const min = 7;
export const max = 22;
const semUm = (s: any) => { s.sinos = [s.sinos[0]]; };
const semOutro = (s: any) => { s.sinos = [s.sinos[1]]; };
export const exige = [semUm, semOutro];
