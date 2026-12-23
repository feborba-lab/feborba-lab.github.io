import { livres, sala } from './comum.ts';
// Duas casas vizinhas pedem o contrário: uma precisa de luz, a outra de breu. A sombra da caixa separa.
export const base = sala(['##>##', '##.##', '.....', '.....', '.....'], { principal: ['sombra', 'vaga'], nina: [2, 4] }, ['##>##', '##.##', '.....', '.....', '.....']);
const duas = (f: any, y: number, l: string, b: string) => { f.luz[y] = l; f.breu[y] = b; };
export const vagas = [
  { nome: 'vao', opcoes: [1, 2, 3], aplicar: (f: any, v: any) => { if (v === 3) { duas(f, 1, '##_##', '##.##'); duas(f, 2, '##.##', '##.##'); duas(f, 3, '..._.', '.....'); duas(f, 3, '.._..', '.._..'); duas(f, 3, '.....', '..._.'); duas(f, 2, '##.##', '##_##'); return; } duas(f, v, '##_##', '##.##'); duas(f, v + 1, '##.##', '##_##'); if (v === 1) duas(f, 3, '.....', '.....'); } },
  { nome: 'caixa', opcoes: livres(base).filter(([, y]) => y >= 2), aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'nina', opcoes: [[2, 4], [1, 4], [0, 4], [3, 4]], aplicar: (f: any, v: any) => (f.nina = v) },
  { nome: 'muros', opcoes: [[], [[1, 4]], [[0, 3]], [[1, 3]], [[0, 2], [4, 2]], [[0, 4], [4, 4]], [[1, 2]], [[3, 3], [4, 3]]], aplicar: (f: any, v: any) => { for (const [x, y] of v) for (const l of [f.luz, f.breu]) l[y] = l[y].slice(0, x) + '#' + l[y].slice(x + 1); } },
];
export const min = 6;
export const max = 20;
