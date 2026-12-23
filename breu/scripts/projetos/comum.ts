import type { FaseJSON, Ponto } from '../../src/core/types.ts';

export const T = { pt: '-', en: '-' };

export const sala = (luz: string[], extra: Partial<FaseJSON>, breu = luz): FaseJSON => ({
  id: 99, nome: T, ideia: T, principal: [], luz, breu, nina: [0, 0], vaga: 'junto', dicas: [T, T, T], ...extra,
});

/** Todas as casas que não são parede nas duas versões. */
export function livres(f: FaseJSON): Ponto[] {
  const r: Ponto[] = [];
  f.luz.forEach((l, y) => [...l].forEach((c, x) => {
    if ((c !== '#' || f.breu[y]![x] !== '#') && c !== '>') r.push([x, y]);
  }));
  return r;
}

/** Põe um terreno na casa, nas duas versões. */
export const ponha = (f: FaseJSON, [x, y]: Ponto, c: string): void => {
  for (const l of [f.luz, f.breu]) l[y] = l[y]!.slice(0, x) + c + l[y]!.slice(x + 1);
};
/** Abre um vão só na versão do breu. */
export const vaoNoBreu = (f: FaseJSON, [x, y]: Ponto): void => {
  if (f.breu[y]![x] === '.') f.breu[y] = f.breu[y]!.slice(0, x) + '_' + f.breu[y]!.slice(x + 1);
};
