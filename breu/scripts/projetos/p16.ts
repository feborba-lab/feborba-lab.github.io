import { livres, sala } from './comum.ts';
// Sem a Vaga: só o lampião que se empurra. No breu há chão onde a luz mostra vão.
const luz = ['##>##', '##_##', '#...#', '#._.#', '#...#', '#...#', '##.##'];
const breu = ['##>##', '##.##', '#._.#', '#...#', '#...#', '#...#', '##.##'];
export const base = sala(luz, { principal: ['caixa'], vaga: 'nenhuma', nina: [2, 6] }, breu);
export const vagas = [
  { nome: 'lant', opcoes: livres(base), aplicar: (f: any, v: any) => (f.lanternas = [v]) },
  { nome: 'quieto', opcoes: [undefined, ...livres(base)], aplicar: (f: any, v: any) => v && (f.quietos = [v]) },
];
export const min = 6;
