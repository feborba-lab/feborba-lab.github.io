import { casa, sala } from './a4-comum.ts';
// Um palito só: o começo da rua só existe no escuro, o meio só aceso.
export const base = sala(['##>##', '#...#', '#.#.#', '#...#', '#.#.#', '#...#'], { principal: ['poder', 'duplas'], nina: [1, 5], vaga: 'nenhuma', poder: 'fosforo', palitos: 1 });
export const vagas = [casa([1, 4], '#.LD'), casa([3, 4], '#.LD'), casa([1, 2], '#.LD'), casa([3, 2], '#.LD'), casa([2, 1], '.LD#'), casa([2, 3], '.LD#'), casa([2, 5], '.LD#')];
export const min = 7;
