/** Desenho das criaturas e objetos do ato. Cada um muda de forma (não só de cor) com o estado. */
import type { Graphics } from 'pixi.js';

/**
 * Contorno recortado à mão: um círculo irregular cuja borda respira devagar,
 * como tinta. É a linguagem comum a todas as criaturas.
 */
function recorte(s: number, tempo: number, cx: number, cy: number, rx: number, ry: number, n: number, rugosidade: number, semente = 0): number[] {
  const p: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + rugosidade * (Math.sin(i * 2.7 + semente + tempo * 1.9) * 0.6 + Math.sin(i * 4.3 - tempo * 1.1 + semente * 2) * 0.4);
    p.push(cx + Math.cos(a) * rx * k * s, cy + Math.sin(a) * ry * k * s);
  }
  return p;
}

/**
 * Quieto: um sapo. No breu fica de olhos acesos e bocarra, inchando antes do
 * pulo; na luz se encolhe, fecha os olhos e vira pedra (que se empurra).
 */
export function desenharQuieto(g: Graphics, s: number, tempo: number, estatua: boolean, acordando: boolean): void {
  g.clear().ellipse(0, s * 0.34, s * 0.4, s * 0.085).fill({ color: 0x000000, alpha: 0.4 });
  const pele = estatua ? 0x948b7d : 0x1d4a38;
  const traco = estatua ? 0x332d26 : 0x8ff0b0;
  const papo = estatua ? 0 : Math.sin(tempo * 3.2) * s * 0.018;
  const linha = { width: s * 0.032, color: traco, alpha: 0.95 };
  // Patas traseiras dobradas, dos lados.
  for (const l of [-1, 1]) g.ellipse(l * s * 0.3, s * 0.19, s * 0.14, s * 0.16).fill(pele).stroke(linha);
  // Corpo largo e baixo, com os dois calombos dos olhos.
  g.ellipse(0, s * 0.08, s * 0.3 + papo, s * 0.25 + papo * 0.6).fill(pele).stroke(linha);
  for (const l of [-1, 1]) g.circle(l * s * 0.17, -s * 0.17, s * 0.13).fill(pele).stroke(linha);
  // Patas da frente com três dedos.
  for (const l of [-1, 1]) {
    for (const d of [-1, 0, 1]) {
      g.moveTo(l * s * 0.14, s * 0.24).lineTo(l * s * 0.14 + d * s * 0.075, s * 0.36).stroke({ width: s * 0.045, color: pele, cap: 'round' });
      g.circle(l * s * 0.14 + d * s * 0.075, s * 0.36, s * 0.025).fill(traco);
    }
  }
  if (estatua) {
    for (const l of [-1, 1]) g.moveTo(l * s * 0.1, -s * 0.18).quadraticCurveTo(l * s * 0.17, -s * 0.13, l * s * 0.24, -s * 0.18);
    g.moveTo(-s * 0.2, s * 0.07).lineTo(s * 0.2, s * 0.07);
    // Rachaduras de pedra.
    g.moveTo(s * 0.04, -s * 0.16).lineTo(-s * 0.03, -s * 0.05).lineTo(s * 0.04, s * 0.02).moveTo(-s * 0.2, s * 0.12).lineTo(-s * 0.12, s * 0.2).stroke({ width: s * 0.022, color: 0x332d26 });
    return;
  }
  const abre = acordando ? 0.25 : Math.sin(tempo * 0.9) > 0.97 ? 0.15 : 1;
  for (const l of [-1, 1]) {
    g.ellipse(l * s * 0.17, -s * 0.18, s * 0.078, s * 0.085 * abre).fill(0xffd94a);
    g.ellipse(l * s * 0.17, -s * 0.18, s * 0.022, s * 0.062 * abre).fill(0x14100c);
  }
  // Bocarra de um lado ao outro, com a língua.
  g.moveTo(-s * 0.23, s * 0.02).quadraticCurveTo(0, s * 0.22 + papo, s * 0.23, s * 0.02).quadraticCurveTo(0, s * 0.07, -s * 0.23, s * 0.02).fill(0x2a0710).stroke({ width: s * 0.022, color: traco });
  g.ellipse(0, s * 0.11, s * 0.07, s * 0.028).fill(0xff6f7d);
}

/**
 * O Olho: um vigia de manto. Dorme no breu; na luz abre um olho enorme que
 * acompanha Nina (`mx`, `my` entre -1 e 1).
 */
export function desenharOlho(g: Graphics, s: number, tempo: number, aberto: boolean, mx = 0, my = 0): void {
  const folego = 1 + Math.sin(tempo * (aberto ? 3.4 : 1.4)) * 0.025;
  g.clear().ellipse(0, s * 0.37, s * 0.34, s * 0.075).fill({ color: 0x000000, alpha: 0.4 });
  g.moveTo(-s * 0.3 * folego, s * 0.3)
    .bezierCurveTo(-s * 0.3, -s * 0.2, -s * 0.18, -s * 0.44, 0, -s * 0.45 * folego)
    .bezierCurveTo(s * 0.18, -s * 0.44, s * 0.3, -s * 0.2, s * 0.3 * folego, s * 0.3);
  // Franjas na barra do manto.
  for (let i = 0; i < 6; i++) {
    const x = s * (0.3 - i * 0.1) * folego;
    g.lineTo(x - s * 0.05, s * 0.4 + Math.sin(tempo * 2.2 + i) * s * 0.015).lineTo(x - s * 0.1, s * 0.3);
  }
  g.closePath().fill(0x2c2238).stroke({ width: s * 0.03, color: 0x8d7da8, alpha: 0.8 });
  const cy = -s * 0.1;
  if (!aberto) {
    g.moveTo(-s * 0.19, cy).quadraticCurveTo(0, cy + s * 0.13, s * 0.19, cy).stroke({ width: s * 0.04, color: 0xbfb0d6, cap: 'round' });
    for (const x of [-0.11, 0, 0.11]) g.moveTo(x * s, cy + s * 0.07).lineTo(x * s * 1.35, cy + s * 0.14);
    g.stroke({ width: s * 0.022, color: 0xbfb0d6 });
    return;
  }
  const pisca = tempo % 3.7 < 0.1 ? 0.15 : 1;
  g.moveTo(-s * 0.24, cy)
    .quadraticCurveTo(0, cy - s * 0.27 * pisca, s * 0.24, cy)
    .quadraticCurveTo(0, cy + s * 0.25 * pisca, -s * 0.24, cy)
    .fill(0xfff2e0)
    .stroke({ width: s * 0.035, color: 0x12060a });
  if (pisca < 1) return;
  g.circle(mx * s * 0.07, cy + my * s * 0.045, s * 0.095).fill(0xc22f3c).circle(mx * s * 0.085, cy + my * s * 0.055, s * 0.043).fill(0x12060a);
  g.circle(mx * s * 0.07 - s * 0.03, cy + my * s * 0.045 - s * 0.03, s * 0.018).fill(0xffffff);
}

/**
 * Mariposa nas regras, gato na tela: corre atrás da luz e, quando a alcança,
 * senta em cima e abafa. Rabo que balança, orelhas em ponta.
 */
export function desenharMariposa(g: Graphics, s: number, tempo: number): void {
  const pelo = 0xd8cfc0;
  const linha = { width: s * 0.028, color: 0x2a1d24 };
  const rabo = Math.sin(tempo * 2.6) * s * 0.12;
  const olhar = Math.sin(tempo * 0.7) * s * 0.012;
  g.clear().ellipse(0, s * 0.36, s * 0.3, s * 0.07).fill({ color: 0x000000, alpha: 0.35 });
  g.moveTo(s * 0.14, s * 0.28).bezierCurveTo(s * 0.46, s * 0.3, s * 0.28 + rabo, -s * 0.02, s * 0.34 + rabo, -s * 0.16).stroke({ width: s * 0.11, color: 0x2a1d24, cap: 'round' });
  g.moveTo(s * 0.14, s * 0.28).bezierCurveTo(s * 0.46, s * 0.3, s * 0.28 + rabo, -s * 0.02, s * 0.34 + rabo, -s * 0.16).stroke({ width: s * 0.065, color: pelo, cap: 'round' });
  // Corpo sentado e patinhas.
  g.moveTo(-s * 0.2, s * 0.33).bezierCurveTo(-s * 0.24, s * 0.02, -s * 0.12, -s * 0.04, 0, -s * 0.04).bezierCurveTo(s * 0.12, -s * 0.04, s * 0.24, s * 0.02, s * 0.2, s * 0.33).closePath().fill(pelo).stroke(linha);
  for (const l of [-1, 1]) g.ellipse(l * s * 0.075, s * 0.31, s * 0.06, s * 0.045).fill(pelo).stroke(linha);
  // Cabeça com orelhas.
  for (const l of [-1, 1]) {
    g.poly([l * s * 0.22, -s * 0.18, l * s * 0.19, -s * 0.43, l * s * 0.04, -s * 0.3]).fill(pelo).stroke(linha);
    g.poly([l * s * 0.18, -s * 0.24, l * s * 0.17, -s * 0.36, l * s * 0.09, -s * 0.29]).fill(0xd98a94);
  }
  g.ellipse(0, -s * 0.15, s * 0.23, s * 0.18).fill(pelo).stroke(linha);
  const pisca = tempo % 4.7 < 0.13 ? 0.15 : 1;
  for (const l of [-1, 1]) {
    g.ellipse(l * s * 0.095, -s * 0.17, s * 0.055, s * 0.062 * pisca).fill(0x9fdc6a).stroke({ width: s * 0.016, color: 0x2a1d24 });
    g.ellipse(l * s * 0.095 + olhar, -s * 0.17, s * 0.018, s * 0.05 * pisca).fill(0x14100c);
    for (const d of [0, 1]) g.moveTo(l * s * 0.07, -s * 0.08 + d * s * 0.035).lineTo(l * s * 0.3, -s * 0.11 + d * s * 0.07).stroke({ width: s * 0.012, color: 0x2a1d24 });
  }
  g.poly([-s * 0.028, -s * 0.095, s * 0.028, -s * 0.095, 0, -s * 0.062]).fill(0xd98a94);
}

/** Linha do olhar: tracejada, do Olho até o primeiro obstáculo. */
export function desenharOlhar(g: Graphics, s: number, x0: number, y0: number, x1: number, y1: number, alfa = 0.75): void {
  const d = Math.hypot(x1 - x0, y1 - y0);
  for (let k = s * 0.45; k < d; k += s * 0.22) {
    const a = k / d;
    const b = Math.min(1, (k + s * 0.11) / d);
    g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a).lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b);
  }
  g.stroke({ width: s * 0.05, color: 0xff5a5f, alpha: alfa });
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
 * O boi do farol: corcova pesada, quatro patas, sino em pêndulo. Preparado,
 * abaixa a cabeça para onde vai e raspa o chão; tonto, cambaleia.
 */
export function desenharBoi(g: Graphics, s: number, tempo: number, rumo: number, tonto: number): void {
  const [dx, dy] = rumo < 0 ? [0, 0] : [[0, -1], [1, 0], [0, 1], [-1, 0]][rumo]!;
  const preparado = rumo >= 0;
  const tremor = preparado ? Math.sin(tempo * 28) * s * 0.014 : tonto > 0 ? Math.sin(tempo * 5) * s * 0.04 : 0;
  const folego = 1 + Math.sin(tempo * (preparado ? 9 : 1.8)) * 0.03;
  g.clear().ellipse(0, s * 0.36, s * 0.42, s * 0.09).fill({ color: 0x000000, alpha: 0.45 });
  for (const [i, x] of [-0.24, -0.1, 0.1, 0.24].entries()) {
    const raspa = preparado && i === 1 ? Math.abs(Math.sin(tempo * 12)) * s * 0.07 : 0;
    g.roundRect(x * s - s * 0.045, s * 0.17 - raspa, s * 0.09, s * 0.19, s * 0.035).fill(0x1d131a);
  }
  g.poly(recorte(s, tempo * 0.4, tremor / s, 0.03, 0.39 * folego, 0.27 * folego, 26, 0.045, 2)).fill(0x33222c).stroke({ width: s * 0.03, color: 0xd9a86a, alpha: 0.8 });
  const cx = dx! * s * 0.17 + tremor;
  const cy = preparado ? dy! * s * 0.17 + s * 0.04 : -s * 0.15;
  for (const l of [-1, 1])
    g.moveTo(cx + l * s * 0.12, cy - s * 0.08)
      .bezierCurveTo(cx + l * s * 0.34, cy - s * 0.06, cx + l * s * 0.38, cy - s * 0.24, cx + l * s * 0.22, cy - s * 0.34)
      .stroke({ width: s * 0.06, color: 0xefe2c4, cap: 'round' });
  g.poly(recorte(s, tempo * 0.3, cx / s, cy / s, 0.185, 0.19, 18, 0.04)).fill(0x46313c).stroke({ width: s * 0.028, color: 0xd9a86a, alpha: 0.8 });
  g.ellipse(cx, cy + s * 0.11, s * 0.11, s * 0.07).fill(0x6b4a52);
  const vapor = preparado ? (tempo * 2.5) % 1 : -1;
  for (const l of [-1, 1]) {
    g.circle(cx + l * s * 0.045, cy + s * 0.11, s * 0.018).fill(0x1d131a);
    if (vapor >= 0) g.circle(cx + l * s * (0.06 + vapor * 0.18), cy + s * (0.14 + vapor * 0.08), s * (0.025 + vapor * 0.05)).fill({ color: 0xf3e3c8, alpha: 0.5 * (1 - vapor) });
  }
  const olho = preparado ? 0xff8a5a : 0xffe9c4;
  if (tonto > 0) {
    for (const l of [-1, 1])
      g.moveTo(cx + l * s * 0.08 - s * 0.03, cy - s * 0.04).lineTo(cx + l * s * 0.08 + s * 0.03, cy).stroke({ width: s * 0.022, color: olho });
    for (let i = 0; i < tonto + 1; i++) {
      const a = tempo * 3 + (i * Math.PI * 2) / (tonto + 1);
      g.circle(cx + Math.cos(a) * s * 0.24, cy - s * 0.3 + Math.sin(a) * s * 0.06, s * 0.03).fill(0xfff1c4);
    }
  } else g.ellipse(cx - s * 0.085, cy - s * 0.03, s * 0.026, s * (preparado ? 0.018 : 0.03)).ellipse(cx + s * 0.085, cy - s * 0.03, s * 0.026, s * (preparado ? 0.018 : 0.03)).fill(olho);
  // O sino do farol, balançando no pescoço.
  const b = Math.sin(tempo * (preparado ? 14 : 2)) * s * (preparado ? 0.07 : 0.02);
  g.moveTo(cx * 0.5, s * 0.14).lineTo(cx * 0.5 + b, s * 0.2).stroke({ width: s * 0.02, color: 0x8a6a45 });
  g.moveTo(cx * 0.5 + b - s * 0.07, s * 0.29)
    .quadraticCurveTo(cx * 0.5 + b, s * 0.13, cx * 0.5 + b + s * 0.07, s * 0.29)
    .closePath()
    .fill(0xc7a15a)
    .circle(cx * 0.5 + b * 1.5, s * 0.31, s * 0.022)
    .fill(0xc7a15a);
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
