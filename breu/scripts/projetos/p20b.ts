import { livres, sala } from './comum.ts';
// Chefe, versão curta: quebrar o pilar e prender o boi na placa em poucos lances.
export const base = sala(['##>##', '##A##', '#.p.#', '#...#', '#...#', '#...#', '##.##'], { principal: ['boi', 'placa', 'vaga'], nina: [2, 6] });
const ponha = (f: any, [x, y]: any, c: string) => { for (const l of [f.luz, f.breu]) l[y] = l[y].slice(0, x) + c + l[y].slice(x + 1); };
export const vagas = [
  { nome: 'boi', opcoes: livres(base).filter(([, y]) => y > 0 && y < 5), aplicar: (f: any, v: any) => (f.bois = [v]) },
  { nome: 'placa', opcoes: [[1, 2], [3, 2], [1, 3], [3, 3], [1, 4], [3, 4], [1, 5], [3, 5]], aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'breu', opcoes: [undefined, [2, 5], [1, 3], [2, 3], [3, 3], [1, 4], [2, 4], [3, 4]], aplicar: (f: any, v: any) => { if (v && f.breu[v[1]][v[0]] === '.') f.breu[v[1]] = f.breu[v[1]].slice(0, v[0]) + '_' + f.breu[v[1]].slice(v[0] + 1); } },
];
export const min = 8;
export const max = 20;
