import { casa, chao, peca, sala } from './a4-comum.ts';
// O fósforo acorda o Olho; atrás da cortina a luz não passa, você passa.
export const base = sala(['##>##', '#...#', '#...#', '#...#', '#...#', '##.##'], { principal: ['poder'], nina: [2, 5], vaga: 'nenhuma', poder: 'fosforo', palitos: 1 });
export const vagas = [
  casa([1, 1], '#'), casa([3, 4], '#.'),
  casa([2, 2], 'L'), casa([1, 2], '#_L'), casa([3, 2], '#_L'),
  casa([2, 3], '.c'), casa([1, 3], '.c#'), casa([3, 3], '.c#'),
  casa([2, 4], '.c'),
  peca('olho', chao(base).filter(([, y]) => y < 5), (s, p) => (s.olhos = [p])),
];
export const min = 5;
const semCortina = (f: any) => { for (const k of ['luz', 'breu']) f[k] = f[k].map((l: string) => l.replaceAll('c', '.')); };
const semOlho = (f: any) => { f.olhos = []; f.poder = undefined; };
export const exige = [semCortina];
