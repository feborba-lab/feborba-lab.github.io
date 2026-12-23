import { celula, chao, peca, sala } from './a4-comum.ts';
import { estadoInicial, passo } from '../../src/core/step.ts';
import type { Acao, Fase } from '../../src/core/types.ts';
import type { Ponto } from '../../src/core/types.ts';
// O vão são dois: a caixa tapa só o que está aceso ou apagado quando cai.
export const base = sala(['#>###', '#.###', '#...#', '#...#', '##..#', '##..#', '##.##'], { principal: ['poder', 'caixa'], nina: [2, 6], vaga: 'nenhuma', poder: 'fosforo', palitos: 1 });
const v: Ponto[] = [[2, 5], [2, 4], [2, 3], [2, 2], [1, 2], [1, 1], [3, 3], [3, 4], [1, 3]];
export const vagas = [
  peca('vao', v, (s, p) => celula(s, p, '_')),
  peca('aceso', v, (s, p) => s.luz[p[1]]![p[0]] !== '_' && celula(s, p, 'L')),
  { nome: 'escuro', opcoes: [undefined, ...v], aplicar: ((s: any, p?: Ponto) => p && s.luz[p[1]][p[0]] === '.' && s.breu[p[1]][p[0]] === '.' && celula(s, p, 'D')) as never },
  peca('caixa', chao(base).filter(([, y]) => y > 1 && y < 6), (s, p) => (s.caixas = [p])),
];
export const min = 7;
export const max = 24;
/** A caixa tem de tapar a versão acesa: é a descoberta da sala. */
export const quer = (fase: Fase, s: Acao[]): boolean => s.reduce((e, a) => passo(fase, e, a).estado, estadoInicial(fase)).cheioLuz.length > 0;
