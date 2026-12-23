import { livres, ponha, sala, vaoNoBreu } from './comum.ts';
// Ato 2: espinhos alternam a cada turno; esperar é jogada.
export const base = sala(['##>##', '#...#', '#szs#', '#zsz#', '#...#'], { principal: ['vaga'], nina: [2, 4], vaga: 'junto' });
export const vagas = [
  { nome: 'quieto', opcoes: livres(base).filter(([, y]) => y < 4), aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'linha2', opcoes: ['#szs#', '#zsz#', '#s.z#', '#._.#', '#z.z#', '#sss#'], aplicar: (f: any, v: any) => (f.breu[2] = v) },
  { nome: 'linha3', opcoes: ['#zsz#', '#szs#', '#_s.#', '#...#', '#zzz#'], aplicar: (f: any, v: any) => (f.breu[3] = v) },
];
export const min = 5;
