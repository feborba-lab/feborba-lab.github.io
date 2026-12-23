import { livres, ponha, sala, vaoNoBreu } from './comum.ts';
// Ato 2: chão rachado aguenta uma passada; a ordem é o quebra-cabeça.
export const base = sala(['##>##', '#.A.#', '#rrr#', '#r.r#', '#rrr#', '#...#'], { principal: ['placa'], nina: [2, 5] });
export const vagas = [
  { nome: 'placa', opcoes: [[1, 1], [3, 1], [1, 3], [3, 3], [2, 3], [1, 5], [3, 5]], aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'caixa', opcoes: livres(base).filter(([, y]) => y > 1), aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'l2', opcoes: ['#rrr#', '#r.r#', '#.r.#'], aplicar: (f: any, v: any) => (f.luz[2] = f.breu[2] = v) },
  { nome: 'l4', opcoes: ['#rrr#', '#r.r#', '#.r.#'], aplicar: (f: any, v: any) => (f.luz[4] = f.breu[4] = v) },
];
export const min = 7;
export const max = 20;
