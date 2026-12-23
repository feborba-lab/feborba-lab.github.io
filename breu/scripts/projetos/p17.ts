import { livres, sala } from './comum.ts';
// O boi não freia no vazio: visto do lado certo do vão, ele mesmo vira ponte.
export const base = sala(['##>##', '#._.#', '#...#', '#...#', '##.##'], { principal: ['boi'], vaga: 'nenhuma', nina: [2, 4] });
export const vagas = [
  { nome: 'boi', opcoes: livres(base), aplicar: (f: any, v: any) => (f.bois = [v]) },
  { nome: 'lamp', opcoes: [[2, 3], [1, 2], [3, 2]], aplicar: (f: any, v: any) => (f.lampioes = [{ em: v, raio: 6 }]) },
  { nome: 'salao', opcoes: [['#._.#', '#...#'], ['#._..', '#.#.#'], ['#._..', '#...#'], ['#_..#', '#.#.#'], ['#._.#', '#.#.#']], aplicar: (f: any, v: any) => { f.luz[1] = f.breu[1] = v[0]; f.luz[2] = f.breu[2] = v[1]; } },
];
export const min = 4;
