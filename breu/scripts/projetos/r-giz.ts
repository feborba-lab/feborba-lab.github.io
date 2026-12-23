import { livres, ponha, sala, vaoNoBreu } from './comum.ts';
// Ato 2: o giz mantém uma casa no breu dentro da luz.
export const base = sala(['##>##', '##A##', '#...#', '#...#', '#...#', '#...#'], { principal: ['poder'], poder: 'giz', nina: [2, 5] });
export const vagas = [
  { nome: 'placa', opcoes: [[1, 2], [3, 2], [1, 3], [3, 4]], aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'caixa', opcoes: livres(base).filter(([, y]) => y > 1 && y < 5), aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'linha', opcoes: ['#___#', '#_._#', '#.._#', '#...#'], aplicar: (f: any, v: any) => (f.breu[3] = v) },
  { nome: 'muro', opcoes: [undefined, ['#.#.#'], ['##..#'], ['#..##']], aplicar: (f: any, v: any) => v && (f.luz[4] = f.breu[4] = v[0]) },
];
export const min = 6;
export const max = 16;
