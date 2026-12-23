import { livres, sala } from './comum.ts';
// Apresenta o boi como peso: uma investida o leva até a placa e a porta abre.
export const base = sala(['#>###', '#A###', '#...#', '#...#', '#...#'], { principal: ['boi', 'placa'], vaga: 'nenhuma', nina: [2, 4] });
const ponha = (f: any, [x, y]: any, c: string) => { for (const l of [f.luz, f.breu]) l[y] = l[y].slice(0, x) + c + l[y].slice(x + 1); };
export const vagas = [
  { nome: 'boi', opcoes: livres(base).filter(([, y]) => y > 1), aplicar: (f: any, v: any) => (f.bois = [v]) },
  { nome: 'placa', opcoes: livres(base).filter(([, y]) => y > 1), aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'luz', opcoes: livres(base).filter(([, y]) => y > 1), aplicar: (f: any, [x, y]: any) => (f.lanternas = [[x, y]]) },
];
export const min = 4;
export const max = 12;
