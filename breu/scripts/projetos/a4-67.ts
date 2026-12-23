import { celula, sala } from './a4-comum.ts';
import type { Ponto } from '../../src/core/types.ts';
// A porta só é porta quando alguém a ilumina: passe depois que a chama morre.
export const base = sala(['#>###', '#.###', '#.###', '#...#', '###.#', '#...#', '#.###', '#.###'], { principal: ['poder'], nina: [1, 7], vaga: 'nenhuma', poder: 'fosforo', palitos: 1 });
const rua: Ponto[] = [[1, 6], [1, 5], [2, 5], [3, 5], [3, 4], [3, 3], [2, 3], [1, 3], [1, 2], [1, 1]];
const pares: [number, number, number][] = [];
for (let v = 0; v < 10; v++) for (let d = v + 1; d < 10; d++) for (let w = -1; w < 10; w++) if (w !== v && w !== d) pares.push([v, d, w]);
export const vagas = [{ nome: 'vao-porta', opcoes: pares, aplicar: ((s: any, [v, d, w]: number[]) => { celula(s, rua[v!]!, 'L'); celula(s, rua[d!]!, 'P'); if (w! >= 0) celula(s, rua[w!]!, 'D'); }) as never }];
export const min = 9;
