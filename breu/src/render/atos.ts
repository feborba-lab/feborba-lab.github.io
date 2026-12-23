/** Desenho das peças que chegam nos atos 2 a 5: poço, planta e sino. */
import type { Graphics } from 'pixi.js';

/** Cor que banha a sala em cada ato. */
export const TOM_DO_ATO = [0xffffff, 0xd4f4d0, 0xc8dcff, 0xffd6cc, 0xfff0cc] as const;

export function desenharPoco(g: Graphics, x: number, y: number, s: number, cheia: boolean, t: number): void {
  if (!cheia) {
    // Seco: a borda de pedra mostra onde a água vai chegar.
    g.roundRect(x - s * 0.44, y - s * 0.44, s * 0.88, s * 0.88, s * 0.2).stroke({ width: s * 0.05, color: 0x6fa8c8, alpha: 0.75 });
    g.moveTo(x - s * 0.22, y + s * 0.2).quadraticCurveTo(x - s * 0.08, y + s * 0.1, x + s * 0.06, y + s * 0.2).stroke({ width: s * 0.035, color: 0x6fa8c8, alpha: 0.6 });
    return;
  }
  g.roundRect(x - s * 0.48, y - s * 0.48, s * 0.96, s * 0.96, s * 0.14).fill({ color: 0x1d4a72, alpha: 0.92 });
  for (let i = 0; i < 3; i++) {
    const yy = y - s * 0.26 + i * s * 0.26;
    const d = Math.sin(t * 1.8 + i * 2 + x) * s * 0.06;
    g.moveTo(x - s * 0.32 + d, yy).quadraticCurveTo(x - s * 0.16 + d, yy - s * 0.09, x + d, yy).quadraticCurveTo(x + s * 0.16 + d, yy + s * 0.09, x + s * 0.32 + d, yy).stroke({ width: s * 0.045, color: 0x9fd4ee, alpha: 0.7 });
  }
}

/** Caixa boiando: vista de cima, baixa na água, com espuma em volta. */
export function desenharBalsa(g: Graphics, x: number, y: number, s: number, t: number): void {
  const b = y + Math.sin(t * 2 + x) * s * 0.025;
  g.ellipse(x, b + s * 0.06, s * 0.46, s * 0.34).stroke({ width: s * 0.04, color: 0xd8f0fa, alpha: 0.6 });
  g.roundRect(x - s * 0.36, b - s * 0.32, s * 0.72, s * 0.62, s * 0.08).fill(0x8a5f38).stroke({ width: s * 0.05, color: 0x2b1a10 });
  for (const k of [-0.11, 0.09]) g.moveTo(x - s * 0.34, b + s * k).lineTo(x + s * 0.34, b + s * k).stroke({ width: s * 0.035, color: 0x2b1a10, alpha: 0.8 });
}

/** 0 semente, 1 broto, 2 crescida (moita no chão, cipó sobre o vão). */
export function desenharPlanta(g: Graphics, x: number, y: number, s: number, idade: number, ponte: boolean, t: number): void {
  const bal = Math.sin(t * 1.5 + x + y) * s * 0.02;
  if (idade === 2 && ponte) {
    g.roundRect(x - s * 0.44, y - s * 0.44, s * 0.88, s * 0.88, s * 0.24).fill({ color: 0x1f4a34, alpha: 0.95 });
    for (let i = 0; i < 4; i++) {
      const yy = y - s * 0.3 + i * s * 0.2;
      g.moveTo(x - s * 0.44, yy).bezierCurveTo(x - s * 0.1, yy - s * 0.14 + bal, x + s * 0.1, yy + s * 0.14, x + s * 0.44, yy + bal).stroke({ width: s * 0.06, color: 0x5fae6e });
    }
    return;
  }
  if (idade === 2) {
    for (const [dx, dy, r] of [[-0.22, 0.1, 0.24], [0.22, 0.12, 0.23], [0, -0.14, 0.3], [0, 0.18, 0.26]] as const)
      g.circle(x + dx * s + bal, y + dy * s, r * s).fill(0x23503a).stroke({ width: s * 0.035, color: 0x0f241b });
    for (const [dx, dy] of [[-0.14, -0.16], [0.2, 0.02], [-0.04, 0.16]] as const) g.circle(x + dx * s + bal, y + dy * s, s * 0.045).fill(0x9fe0a0);
    return;
  }
  const h = idade ? 0.34 : 0.13;
  g.circle(x, y + s * 0.22, s * 0.1).fill({ color: 0x2b1c12, alpha: 0.9 });
  g.moveTo(x, y + s * 0.22).quadraticCurveTo(x - bal * 3, y + s * (0.22 - h * 0.5), x + bal, y + s * (0.22 - h)).stroke({ width: s * 0.05, color: 0x5fae6e });
  for (const l of [-1, 1]) g.ellipse(x + l * s * (idade ? 0.13 : 0.07), y + s * (0.2 - h), s * (idade ? 0.12 : 0.07), s * (idade ? 0.07 : 0.045)).fill(0x8fd48f).stroke({ width: s * 0.025, color: 0x0f241b });
}

export function desenharSino(g: Graphics, s: number, tocando: boolean, t: number): void {
  const giro = tocando ? Math.sin(t * 14) * s * 0.07 : 0;
  g.clear().ellipse(0, s * 0.36, s * 0.3, s * 0.08).fill({ color: 0x000000, alpha: 0.4 });
  g.moveTo(-s * 0.3, s * 0.34).lineTo(-s * 0.24, -s * 0.36).lineTo(s * 0.24, -s * 0.36).lineTo(s * 0.3, s * 0.34).stroke({ width: s * 0.07, color: 0x4a3524, cap: 'round' });
  g.moveTo(giro - s * 0.2, s * 0.14).quadraticCurveTo(giro - s * 0.17, -s * 0.26, giro, -s * 0.26).quadraticCurveTo(giro + s * 0.17, -s * 0.26, giro + s * 0.2, s * 0.14).closePath().fill(0xd1a84a).stroke({ width: s * 0.045, color: 0x2b1c12 });
  g.circle(giro * 1.8, s * 0.19, s * 0.06).fill(0x2b1c12);
  if (tocando) for (const l of [-1, 1]) for (const r of [0.34, 0.46]) g.moveTo(l * s * r, -s * 0.2).quadraticCurveTo(l * s * (r + 0.08), -s * 0.05, l * s * r, s * 0.1).stroke({ width: s * 0.035, color: 0xffe9b0, alpha: 0.8 });
}
