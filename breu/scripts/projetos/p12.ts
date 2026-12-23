import { livres, sala } from './comum.ts';
// Pavio curto com largura e um Olho: menos luz abre caminho e também o adormece.
export const base = sala(['##>##', '#####', '#...#', '#...#', '#...#'], { principal: ['poder'], poder: 'pavio', nina: [2, 4] }, ['##>##', '##.##', '#._.#', '#...#', '#...#']);
export const vagas = [
  { nome: 'olho', opcoes: livres(base), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'cx', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && (f.caixas = [v]) },
  { nome: 'vao', opcoes: [undefined, [1, 2], [3, 3], [1, 3]], aplicar: (f: any, v: any) => { if (v) { const [x, y] = v; f.luz[y] = f.luz[y].slice(0, x) + '_' + f.luz[y].slice(x + 1); } } },
];
export const min = 8;
