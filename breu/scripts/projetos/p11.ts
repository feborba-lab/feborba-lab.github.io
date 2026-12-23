import { livres, sala } from './comum.ts';
// A luz que se empurra desfaz o chão debaixo do Olho.
export const base = sala(['##>##', '##.##', '#...#', '#...#', '#...#', '##.##'], { principal: ['caixa'], nina: [2, 5] });
export const vagas = [
  { nome: 'lanterna', opcoes: livres(base), aplicar: (f: any, v: any) => (f.lanternas = [v]) },
  { nome: 'olho', opcoes: livres(base), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'vaoLuz', opcoes: [[2, 1], [2, 2], [1, 2], [3, 3]], aplicar: (f: any, v: any) => { const [x, y] = v; f.luz[y] = f.luz[y].slice(0, x) + '_' + f.luz[y].slice(x + 1); } },
];
export const min = 5;
