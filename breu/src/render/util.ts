/** Acaso reproduzível para a arte: o mesmo andar é pintado sempre igual. */
export function sorteio(semente: number): () => number {
  let a = semente >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const mistura = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Aproximação exponencial independente da taxa de quadros. */
export const amortecer = (a: number, b: number, forca: number, dt: number): number => mistura(a, b, 1 - Math.exp(-forca * dt));

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return [c, c.getContext('2d')!];
}
