import { livres, ponha, sala } from './comum.ts';
// Dois vultos, dois serviços: um é chão, o outro é peso. A canção anda os dois juntos.
export const base = sala(['##>##', '##A##', '#...#', '#...#', '#...#'], { principal: ['poder', 'placa'], vaga: 'nenhuma', poder: 'cantiga', nina: [2, 4] });
const c = livres(base).filter(([, y]) => y >= 2);
export const vagas = [
  { nome: 's1', opcoes: c, aplicar: (f: any, v: any) => (f.quietos = [v]) },
  { nome: 's2', opcoes: c, aplicar: (f: any, v: any) => f.quietos.push(v) },
  { nome: 'placa', opcoes: c, aplicar: (f: any, v: any) => ponha(f, v, 'a') },
  { nome: 'vao', opcoes: [[2, 2], [1, 3], [2, 3], [3, 3]], aplicar: (f: any, v: any) => ponha(f, v, '_') },
  { nome: 'lamp', opcoes: [[0, 3], [4, 3], [0, 2], [4, 2]], aplicar: (f: any, v: any) => (f.lampioes = [{ em: v, raio: 3 }]) },
];
export const min = 7;
export const max = 18;
