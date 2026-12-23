import type { FaseJSON, Ponto } from '../../src/core/types.ts';
import { livres, ponha, sala } from './comum.ts';

export { livres, ponha, sala };

/** Casas de parede de borda que podem levar um farol, já com a direção para dentro. */
export function farois(f: FaseJSON): [Ponto, number][] {
  const w = f.luz[0]!.length;
  const h = f.luz.length;
  const r: [Ponto, number][] = [];
  const parede = (x: number, y: number) => f.luz[y]![x] === '#' && f.breu[y]![x] === '#';
  const chao = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && !parede(x, y);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!parede(x, y)) continue;
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy], d) => {
        if (chao(x + dx!, y + dy!)) r.push([[x, y], d]);
      });
    }
  return r;
}

export const poeFarol = (f: any, [em, d]: any) => (f.fachos = [{ em, d }]);

/** Muda o terreno só numa versão. */
export const naLuz = (f: FaseJSON, [x, y]: Ponto, c: string) => (f.luz[y] = f.luz[y]!.slice(0, x) + c + f.luz[y]!.slice(x + 1));
export const noBreu = (f: FaseJSON, [x, y]: Ponto, c: string) => (f.breu[y] = f.breu[y]!.slice(0, x) + c + f.breu[y]!.slice(x + 1));

export const espelho = (casas: Ponto[], i = 0) => [
  { nome: `esp${i}`, opcoes: casas, aplicar: (f: any, v: any) => ((f.espelhos ??= [])[i] = { em: v, tipo: '/' }) },
  { nome: `tipo${i}`, opcoes: ['/', '\\'], aplicar: (f: any, v: any) => (f.espelhos[i].tipo = v) },
];

/** Espalha as amostras: `n` por sala, com passo primo entre elas. */
export function amostrar(vagas: { opcoes: unknown[] }[], n = 12000) {
  const total = vagas.reduce((t, v) => t * v.opcoes.length, 1);
  if (total <= n) return;
  const primo = (x: number) => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; };
  let s = Math.floor(total / n) | 1;
  while (!primo(s) || total % s === 0) s += 2;
  process.env.SALTO = String(s);
}
