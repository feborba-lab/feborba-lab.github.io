import { livres, ponha, sala, vaoNoBreu } from './comum.ts';
// Uma caixa, um buraco e um sapo: quem tapa o quê, o Olho ou o vão?
export const base = sala(['##>##', '##.##', '.....', '.....', '.....', '.....'], { principal: ['quieto', 'caixa', 'vaga'], nina: [2, 5] });
const c = livres(base).filter(([x, y]) => y >= 1 && !(x === 2 && y === 5));
const d = c.filter(([, y]) => y >= 2);
export const vagas = [
  { nome: 'sapo', opcoes: d, aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 'olho', opcoes: d.filter(([x]) => x === 0 || x === 4), aplicar: (f: any, v: any) => (f.olhos = [v]) },
  { nome: 'caixa', opcoes: d, aplicar: (f: any, v: any) => (f.caixas = [v]) },
  { nome: 'buraco', opcoes: [[2, 1], [2, 2]], aplicar: (f: any, v: any) => ponha(f, v, '_') },
  { nome: 'muro1', opcoes: d, aplicar: (f: any, v: any) => ponha(f, v, '#') },
  { nome: 'vao', opcoes: d, aplicar: (f: any, v: any) => vaoNoBreu(f, v) },
];
export const min = 10;
export const max = 24;
