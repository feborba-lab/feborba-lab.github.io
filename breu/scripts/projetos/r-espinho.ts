import { livres, sala } from './comum.ts';
// Rascunho do Ato 2: espinhos sobem em turnos alternados; esperar é uma jogada.
export const base = sala(['##>##', '#...#', '#szs#', '#zsz#', '#...#'], { principal: ['quieto'], nina: [2, 4] });
export const vagas = [
  { nome: 'quieto', opcoes: livres(base).filter(([, y]) => y < 3), aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'linha2', opcoes: ['#szs#', '#zsz#', '#s.z#', '#._.#', '#z.z#'], aplicar: (f: any, v: any) => (f.breu[2] = v) },
  { nome: 'linha3', opcoes: ['#zsz#', '#szs#', '#_s.#', '#...#'], aplicar: (f: any, v: any) => (f.breu[3] = v) },
];
export const min = 7;
