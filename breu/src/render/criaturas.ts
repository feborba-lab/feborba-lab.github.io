/** Desenho das criaturas e objetos do ato. Cada um muda de forma (não só de cor) com o estado. */
import type { Graphics } from 'pixi.js';

/** Quieto: vulto de olhos abertos no breu; pedra trincada, de olhos fechados, na luz. */
export function desenharQuieto(g: Graphics, s: number, tempo: number, estatua: boolean, acordando: boolean): void {
  g.clear().ellipse(0, s * 0.34, s * 0.34, s * 0.08).fill({ color: 0x000000, alpha: 0.4 });
  if (estatua) {
    g.poly([-s * 0.34, s * 0.34, -s * 0.3, -s * 0.14, -s * 0.12, -s * 0.36, s * 0.16, -s * 0.34, s * 0.32, -s * 0.08, s * 0.34, s * 0.34])
      .fill(0x9b9283)
      .stroke({ width: s * 0.045, color: 0x3c362e })
      .moveTo(-s * 0.16, -s * 0.08)
      .lineTo(-s * 0.05, -s * 0.08)
      .moveTo(s * 0.05, -s * 0.08)
      .lineTo(s * 0.16, -s * 0.08)
      .moveTo(s * 0.02, -s * 0.34)
      .lineTo(-s * 0.04, -s * 0.2)
      .lineTo(s * 0.08, s * 0.02)
      .stroke({ width: s * 0.03, color: 0x3c362e });
    return;
  }
  const r = 1 + Math.sin(tempo * 2) * 0.05;
  const pontas: number[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const k = (i % 2 ? 0.3 : 0.41 + Math.sin(tempo * 3 + i) * 0.03) * s * r;
    pontas.push(Math.cos(a) * k, Math.sin(a) * k * 0.95);
  }
  g.poly(pontas).fill(0x0c0610).stroke({ width: s * 0.035, color: 0x7ff0d8 });
  const abre = acordando ? 0.25 : 1;
  for (const lado of [-1, 1]) g.ellipse(lado * s * 0.11, -s * 0.04, s * 0.065, s * 0.08 * abre).fill(0xeafff8);
}

/** Olho de pedra: fechado no breu, arregalado na luz. */
export function desenharOlho(g: Graphics, s: number, tempo: number, aberto: boolean): void {
  g.clear()
    .ellipse(0, s * 0.36, s * 0.36, s * 0.08)
    .fill({ color: 0x000000, alpha: 0.4 })
    .roundRect(-s * 0.32, -s * 0.4, s * 0.64, s * 0.74, s * 0.28)
    .fill(0x5d5468)
    .stroke({ width: s * 0.045, color: 0x1c1524 });
  if (!aberto) {
    g.moveTo(-s * 0.2, -s * 0.06).quadraticCurveTo(0, s * 0.08, s * 0.2, -s * 0.06).stroke({ width: s * 0.05, color: 0x1c1524, cap: 'round' });
    for (const x of [-0.12, 0, 0.12]) g.moveTo(x * s, s * 0.02).lineTo(x * s * 1.3, s * 0.11);
    g.stroke({ width: s * 0.025, color: 0x1c1524 });
    return;
  }
  g.moveTo(-s * 0.28, -s * 0.06)
    .quadraticCurveTo(0, -s * 0.34, s * 0.28, -s * 0.06)
    .quadraticCurveTo(0, s * 0.22, -s * 0.28, -s * 0.06)
    .fill(0xfff2e0)
    .stroke({ width: s * 0.035, color: 0x1c1524 })
    .circle(Math.sin(tempo * 1.3) * s * 0.04, -s * 0.06, s * 0.1)
    .fill(0xc22f3c)
    .circle(Math.sin(tempo * 1.3) * s * 0.04, -s * 0.06, s * 0.045)
    .fill(0x12060a);
}

export function desenharMariposa(g: Graphics, s: number, tempo: number): void {
  const bate = 0.6 + Math.abs(Math.sin(tempo * 9)) * 0.4;
  g.clear().ellipse(0, s * 0.36, s * 0.22, s * 0.06).fill({ color: 0x000000, alpha: 0.3 });
  for (const lado of [-1, 1]) {
    g.moveTo(0, -s * 0.08)
      .quadraticCurveTo(lado * s * 0.48 * bate, -s * 0.46, lado * s * 0.42 * bate, -s * 0.06)
      .quadraticCurveTo(lado * s * 0.28 * bate, s * 0.02, 0, 0)
      .fill(0xc9b7e8)
      .stroke({ width: s * 0.03, color: 0x2a1d44 });
    g.moveTo(0, 0)
      .quadraticCurveTo(lado * s * 0.36 * bate, s * 0.04, lado * s * 0.24 * bate, s * 0.26)
      .quadraticCurveTo(lado * s * 0.1, s * 0.22, 0, s * 0.08)
      .fill(0x9a86c8)
      .stroke({ width: s * 0.03, color: 0x2a1d44 });
    g.circle(lado * s * 0.24 * bate, -s * 0.18, s * 0.06).fill(0x2a1d44);
    g.moveTo(lado * s * 0.02, -s * 0.16).lineTo(lado * s * 0.13, -s * 0.36).stroke({ width: s * 0.022, color: 0x2a1d44 });
  }
  g.ellipse(0, 0, s * 0.06, s * 0.19).fill(0x2a1d44);
}

/** Linha do olhar: tracejada, do Olho até o primeiro obstáculo. */
export function desenharOlhar(g: Graphics, s: number, x0: number, y0: number, x1: number, y1: number): void {
  const d = Math.hypot(x1 - x0, y1 - y0);
  for (let k = s * 0.45; k < d; k += s * 0.22) {
    const a = k / d;
    const b = Math.min(1, (k + s * 0.11) / d);
    g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a).lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b);
  }
  g.stroke({ width: s * 0.05, color: 0xff5a5f, alpha: 0.75 });
}

/** Lampião solto: caixote baixo com a chama em cima, para não confundir com o da parede. */
export function desenharLanterna(g: Graphics, s: number, tempo: number): void {
  const c = 1 + Math.sin(tempo * 7) * 0.08;
  g.clear()
    .ellipse(0, s * 0.36, s * 0.3, s * 0.08)
    .fill({ color: 0x000000, alpha: 0.4 })
    .roundRect(-s * 0.26, s * 0.16, s * 0.52, s * 0.18, s * 0.05)
    .fill(0x3a2416)
    .roundRect(-s * 0.2, -s * 0.24, s * 0.4, s * 0.4, s * 0.1)
    .fill({ color: 0xffd98a, alpha: 0.95 })
    .stroke({ width: s * 0.05, color: 0x3a2416 })
    .ellipse(0, -s * 0.02, s * 0.07 * c, s * 0.12 * c)
    .fill(0xff8a2a)
    .moveTo(-s * 0.14, -s * 0.24)
    .quadraticCurveTo(0, -s * 0.46, s * 0.14, -s * 0.24)
    .stroke({ width: s * 0.045, color: 0x3a2416 });
}

/** Espelho em pé, na diagonal. */
export function desenharEspelho(g: Graphics, s: number, tipo: '/' | '\\'): void {
  const k = tipo === '/' ? 1 : -1;
  g.clear()
    .ellipse(0, s * 0.36, s * 0.32, s * 0.08)
    .fill({ color: 0x000000, alpha: 0.4 })
    .moveTo(-s * 0.32, s * 0.32 * k)
    .lineTo(s * 0.32, -s * 0.32 * k)
    .stroke({ width: s * 0.2, color: 0x6b4a22, cap: 'round' })
    .moveTo(-s * 0.3, s * 0.3 * k)
    .lineTo(s * 0.3, -s * 0.3 * k)
    .stroke({ width: s * 0.1, color: 0xdcefff, cap: 'round' })
    .moveTo(-s * 0.12, s * 0.06 * k)
    .lineTo(s * 0.04, -s * 0.1 * k)
    .stroke({ width: s * 0.035, color: 0xffffff, cap: 'round' });
}

/** Alavanca: a haste tomba para o outro lado quando ligada. */
export function desenharAlavanca(g: Graphics, s: number, ligada: boolean): void {
  const x = ligada ? s * 0.24 : -s * 0.24;
  g.clear()
    .ellipse(0, s * 0.36, s * 0.32, s * 0.08)
    .fill({ color: 0x000000, alpha: 0.4 })
    .roundRect(-s * 0.3, s * 0.12, s * 0.6, s * 0.22, s * 0.08)
    .fill(0x554a5c)
    .stroke({ width: s * 0.04, color: 0x17121c })
    .moveTo(0, s * 0.2)
    .lineTo(x, -s * 0.24)
    .stroke({ width: s * 0.09, color: 0xc7a15a, cap: 'round' })
    .circle(x, -s * 0.26, s * 0.11)
    .fill(ligada ? 0x7fe6a0 : 0xe0685a)
    .stroke({ width: s * 0.035, color: 0x17121c });
}

/** Farol preso na rocha, com a boca virada para onde o facho sai. */
export function desenharFarol(g: Graphics, s: number, d: number): void {
  const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][d]!;
  g.clear()
    .circle(0, 0, s * 0.3)
    .fill(0x2b1c12)
    .stroke({ width: s * 0.05, color: 0xc7a15a })
    .circle(dx! * s * 0.14, dy! * s * 0.14, s * 0.14)
    .fill(0xfff1c4);
}

/** Aviso de morte: anéis pulsando sobre o culpado. */
export function desenharCulpado(g: Graphics, s: number, t: number): void {
  for (let i = 0; i < 2; i++) {
    const k = (t * 1.6 + i * 0.5) % 1;
    g.circle(0, 0, s * (0.35 + k * 0.5)).stroke({ width: s * 0.07 * (1 - k), color: 0xff5a5f, alpha: 1 - k });
  }
  g.circle(0, 0, s * 0.46).stroke({ width: s * 0.04, color: 0xfff1e0, alpha: 0.9 });
}

/**
 * O boi do farol: corpo baixo e largo. Preparado, abaixa a cabeça na direção
 * que vai investir e raspa o chão; tonto, gira pontinhos em volta.
 */
export function desenharBoi(g: Graphics, s: number, tempo: number, rumo: number, tonto: number): void {
  const [dx, dy] = rumo < 0 ? [0, 0] : [[0, -1], [1, 0], [0, 1], [-1, 0]][rumo]!;
  const tremor = rumo >= 0 ? Math.sin(tempo * 26) * s * 0.018 : 0;
  const bafo = 1 + Math.sin(tempo * 2.2) * 0.025;
  const cx = dx! * s * 0.14;
  const cy = dy! * s * 0.14 + (rumo >= 0 ? s * 0.04 : -s * 0.12);
  g.clear()
    .ellipse(0, s * 0.34, s * 0.4, s * 0.1)
    .fill({ color: 0x000000, alpha: 0.45 })
    .ellipse(tremor, s * 0.06, s * 0.38 * bafo, s * 0.28 * bafo)
    .fill(0x3b2a33)
    .stroke({ width: s * 0.04, color: 0xd9a86a, alpha: 0.85 })
    .circle(cx + tremor, cy, s * 0.2)
    .fill(0x46323c)
    .stroke({ width: s * 0.035, color: 0xd9a86a, alpha: 0.85 });
  for (const lado of [-1, 1])
    g.moveTo(cx + tremor + lado * s * 0.13, cy - s * 0.1)
      .quadraticCurveTo(cx + lado * s * 0.34, cy - s * 0.14, cx + lado * s * 0.27, cy - s * 0.3)
      .stroke({ width: s * 0.065, color: 0xf0e2c4, cap: 'round' });
  const olho = rumo >= 0 ? 0xff8a5a : 0xffe9c4;
  if (tonto > 0) {
    for (const lado of [-1, 1])
      g.moveTo(cx + lado * s * 0.08 - s * 0.03, cy).lineTo(cx + lado * s * 0.08 + s * 0.03, cy).stroke({ width: s * 0.025, color: olho });
    for (let i = 0; i < tonto + 1; i++) {
      const a = tempo * 3 + (i * Math.PI * 2) / (tonto + 1);
      g.circle(cx + Math.cos(a) * s * 0.24, cy - s * 0.27 + Math.sin(a) * s * 0.06, s * 0.035).fill(0xfff1c4);
    }
  } else g.circle(cx + tremor - s * 0.08, cy, s * 0.028).circle(cx + tremor + s * 0.08, cy, s * 0.028).fill(olho);
  // O sino do farol no pescoço.
  g.circle(tremor, s * 0.22, s * 0.075).fill(0xc7a15a).circle(tremor, s * 0.27, s * 0.02).fill(0x3b2a33);
}

/** Boneca de cera: três gotas em cima dizem quantos passos restam. */
export function desenharCera(g: Graphics, s: number, tempo: number, gotas: number, andando: boolean): void {
  const h = 0.22 + gotas * 0.07;
  g.clear()
    .ellipse(0, s * 0.34, s * (0.22 + (3 - gotas) * 0.07), s * 0.09)
    .fill({ color: 0xf1dfb4, alpha: 0.55 })
    .roundRect(-s * 0.16, s * 0.32 - s * h, s * 0.32, s * h, s * 0.12)
    .fill(0xf1dfb4)
    .stroke({ width: s * 0.03, color: 0x8a6a45 });
  const cy = s * 0.32 - s * h - s * 0.1;
  g.circle(0, cy, s * 0.15).fill(0xf7e9c6).stroke({ width: s * 0.03, color: 0x8a6a45 });
  if (andando) g.circle(-s * 0.05, cy, s * 0.024).circle(s * 0.05, cy, s * 0.024).fill(0x4a2f1a);
  else
    for (const lado of [-1, 1])
      g.moveTo(lado * s * 0.05 - s * 0.025, cy).lineTo(lado * s * 0.05 + s * 0.025, cy).stroke({ width: s * 0.02, color: 0x4a2f1a });
  for (let i = 0; i < gotas; i++) {
    const x = (i - (gotas - 1) / 2) * s * 0.12;
    const y = cy - s * 0.25 + Math.sin(tempo * 3 + i) * s * 0.012;
    g.moveTo(x, y - s * 0.06).quadraticCurveTo(x + s * 0.05, y + s * 0.02, x, y + s * 0.03).quadraticCurveTo(x - s * 0.05, y + s * 0.02, x, y - s * 0.06).fill(0xffe9b0);
  }
}

/** O eco: o contorno de Nina em cera, que repete os passos dela. */
export function desenharEco(g: Graphics, s: number, tempo: number): void {
  const y = Math.sin(tempo * 2) * s * 0.01;
  g.clear()
    .ellipse(0, s * 0.33, s * 0.22, s * 0.08)
    .fill({ color: 0x000000, alpha: 0.35 })
    .moveTo(-s * 0.08, y - s * 0.09)
    .lineTo(s * 0.08, y - s * 0.09)
    .lineTo(s * 0.17, y + s * 0.3)
    .lineTo(-s * 0.17, y + s * 0.3)
    .closePath()
    .fill({ color: 0xf1dfb4, alpha: 0.75 })
    .circle(0, y - s * 0.22, s * 0.165)
    .fill({ color: 0xf1dfb4, alpha: 0.75 })
    .stroke({ width: s * 0.028, color: 0x8a6a45 });
}

/** Risco de giz no chão: uma espiral de criança. */
export function desenharGiz(g: Graphics, s: number): void {
  g.clear();
  g.moveTo(0, 0);
  for (let a = 0.3; a < Math.PI * 5; a += 0.35) g.lineTo(Math.cos(a) * a * s * 0.022, Math.sin(a) * a * s * 0.022);
  g.stroke({ width: s * 0.035, color: 0xf4f0ff, alpha: 0.9, cap: 'round' });
  g.roundRect(-s * 0.42, -s * 0.42, s * 0.84, s * 0.84, s * 0.14).stroke({ width: s * 0.025, color: 0xf4f0ff, alpha: 0.6 });
}
