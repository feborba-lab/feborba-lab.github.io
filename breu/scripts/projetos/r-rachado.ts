import { livres, sala } from './comum.ts';
// Rascunho do Ato 2: chão rachado aguenta uma passada; a ordem é o quebra-cabeça.
export const base = sala(['##>##', '#.A.#', '#rrr#', '#r.r#', '#rrr#', '#...#'], { principal: ['placa', 'vaga'], nina: [2, 5] });
export const vagas = [
  { nome: 'placa', opcoes: [[1, 1], [3, 1], [1, 3], [3, 3], [2, 3]], aplicar: (f: any, [x, y]: any) => { for (const l of [f.luz, f.breu]) l[y] = l[y].slice(0, x) + 'a' + l[y].slice(x + 1); } },
  { nome: 'caixa', opcoes: livres(base).filter(([, y]) => y > 1 && y < 5), aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'breu', opcoes: [[2, '#...#'], [3, '#...#'], [4, '#.r.#'], [2, '#_.r#'], [4, '#r._#']], aplicar: (f: any, v: any) => (f.breu[v[0]] = v[1]) },
];
export const min = 9;
