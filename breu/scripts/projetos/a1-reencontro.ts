import { ponha, sala, vaoNoBreu } from './comum.ts';
import type { Ponto } from '../../src/core/types.ts';
// Ela ficou em cima, iluminando o Olho. Chamá-la de longe apaga o chão dele, e ele cai na laje de baixo.
const g = ['#####', '#...#', '#...#', '#...#', '#####', '##>##', '##A##', '#...#', '#...#', '#####'];
export const base = sala(g, { principal: ['vaga', 'placa'], andares: 2 });
const cima: Ponto[] = [1, 2, 3].flatMap((y) => [1, 2, 3].map((x) => [x, y] as Ponto));
const baixo: Ponto[] = [7, 8].flatMap((y) => [1, 2, 3].map((x) => [x, y] as Ponto));
export const vagas = [
  { nome: 'olho', opcoes: cima.filter(([, y]) => y >= 2), aplicar: (f: any, v: any) => { f.olhos = [v]; vaoNoBreu(f, v); ponha(f, [v[0], v[1] + 5], 'a'); if (f.breu[v[1]][v[0]] === 'a') return; } },
  { nome: 'vaga', opcoes: cima, aplicar: (f: any, v: any) => (f.vaga = v) },
  { nome: 'sobe', opcoes: baixo, aplicar: (f: any, v: any) => (f.__s = v) },
  { nome: 'chega', opcoes: cima, aplicar: (f: any, v: any) => { f.passagens = [[f.__s, v]]; delete f.__s; } },
  { nome: 'nina', opcoes: [[1, 8], [2, 8], [3, 8]], aplicar: (f: any, v: any) => (f.nina = v) },
  { nome: 'muro', opcoes: [null, ...cima], aplicar: (f: any, v: any) => v && ponha(f, v, '#') },
  { nome: 'caixa', opcoes: [null, ...cima], aplicar: (f: any, v: any) => v && (f.caixas = [v]) },
];
export const min = 8;
export const max = 20;
