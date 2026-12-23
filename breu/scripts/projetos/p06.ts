import { livres, ponha, sala, vaoNoBreu } from './comum.ts';
// O vulto que perseguia vira o peso da porta.
export const base = sala(['##>##', '##A##', '#...#', '#...#', '#...#'], { principal: ['quieto', 'placa'], nina: [2, 4] });
export const vagas = [
  { nome: 'quieto', opcoes: livres(base).filter(([, y]) => y > 1), aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'placa', opcoes: livres(base).filter(([, y]) => y > 1), aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'vao', opcoes: [undefined, ...livres(base).filter(([, y]) => y > 1)], aplicar: (f: any, v: any) => v && vaoNoBreu(f, v) },
  { nome: 'muro', opcoes: [undefined, [1, 2], [3, 2], [1, 3], [3, 3], [2, 3]], aplicar: (f: any, v: any) => v && ponha(f, v, '#') },
];
export const min = 5;
export const max = 12;
