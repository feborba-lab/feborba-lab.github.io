import { livres, ponha, sala, vaoNoBreu } from './comum.ts';
// Ato 2: a boneca de cera só anda acesa, três passos, e vira chão sobre o vão.
export const base = sala(['##>##', '#...#', '#___#', '#...#', '#...#'], { principal: ['cera'], nina: [2, 4] });
export const vagas = [
  { nome: 'cera', opcoes: livres(base).filter(([, y]) => y > 2), aplicar: (f: any, v: any) => (f.ceras = [v]) },
  { nome: 'meio', opcoes: ['#___#', '#_._#', '#__.#'], aplicar: (f: any, v: any) => { f.breu[2] = v; f.luz[2] = v; } },
  { nome: 'alto', opcoes: ['#...#', '#_.._', '#..._'], aplicar: (f: any, v: any) => { f.breu[1] = f.luz[1] = v.slice(0, 4) + '#'; } },
  { nome: 'lamp', opcoes: [undefined, [1, 1], [3, 1], [1, 3], [3, 3]], aplicar: (f: any, v: any) => v && (f.lampioes = [{ em: v, raio: 1 }]) },
];
export const min = 5;
export const max = 16;
