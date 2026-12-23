import { celula, sala } from './a4-comum.ts';
import type { Ponto } from '../../src/core/types.ts';
// Três palitos, quatro buracos na rua: um deles só tem chão no escuro.
export const base = sala(['#>###', '#.###', '#...#', '###.#', '#...#', '#.###', '#...#', '###.#'], { principal: ['poder', 'duplas'], nina: [3, 7], vaga: 'nenhuma', poder: 'fosforo', palitos: 3 });
const rua: Ponto[] = [[3, 6], [2, 6], [1, 6], [1, 5], [1, 4], [2, 4], [3, 4], [3, 3], [3, 2], [2, 2], [1, 2], [1, 1]];
const op: [number, number, number, number, number][] = [];
for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) for (let d = c + 1; d < 12; d++) for (let q = 0; q < 4; q++) op.push([a, b, c, d, q]);
export const vagas = [{ nome: 'buracos', opcoes: op, aplicar: ((s: any, v: number[]) => v.slice(0, 4).forEach((i, n) => celula(s, rua[i]!, n === v[4] ? 'D' : 'L'))) as never }];
export const min = 13;
export const max = 24;
