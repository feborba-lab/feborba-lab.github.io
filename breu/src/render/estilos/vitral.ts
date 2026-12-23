/**
 * Vitral: cada casa é um caco de vidro preso em chumbo. Iluminado, o vidro
 * acende; no escuro, só a lua atravessa.
 */
import type { Graphics } from 'pixi.js';
import { type Ctx, type Estilo, granulado, ret, type Rnd, TAU } from './base.ts';

const CHUMBO = '#0a0809';

/** Divide a casa em quatro cacos a partir de um ponto interno. */
function cacos(c: Ctx, rnd: Rnd, x: number, y: number, s: number, cores: string[], chumbo: number): void {
  const mx = x + s * (0.35 + rnd() * 0.3);
  const my = y + s * (0.35 + rnd() * 0.3);
  const cima = [x + s * (0.3 + rnd() * 0.4), y] as const;
  const dir = [x + s, y + s * (0.3 + rnd() * 0.4)] as const;
  const baixo = [x + s * (0.3 + rnd() * 0.4), y + s] as const;
  const esq = [x, y + s * (0.3 + rnd() * 0.4)] as const;
  const formas = [
    [[x, y], cima, [mx, my], esq],
    [cima, [x + s, y], dir, [mx, my]],
    [[mx, my], dir, [x + s, y + s], baixo],
    [esq, [mx, my], baixo, [x, y + s]],
  ] as const;
  c.strokeStyle = CHUMBO;
  c.lineWidth = s * chumbo;
  c.lineJoin = 'round';
  for (const f of formas) {
    c.beginPath();
    for (const [px, py] of f) c.lineTo(px, py);
    c.closePath();
    c.fillStyle = cores[Math.floor(rnd() * cores.length)]!;
    c.fill();
    c.stroke();
  }
  c.strokeRect(x, y, s, s);
}

export const vitral: Estilo = {
  id: 'vitral',
  nome: 'Vitral',
  fundo: 0x08070c,
  planos: ['#15101c', '#0f0b15', '#09070d'],
  veu: { tinta: [0.01, 0.01, 0.02], fio: [1.0, 0.85, 0.5], forcaFio: 0.9, gota: [0.02, 0.015, 0.02], ondula: 0.7, calor: 0.8 },
  contorno: { naLuz: 'rgba(30,20,60,.75)', noBreu: 'rgba(255,210,120,.55)' },
  nina: { corpo: 0x0a0809, capa: 0x0a0809, bordaLuz: 0xfff6da, bordaBreu: 0x9fd8ff, olhos: 0xfff6e4 },
  chao(c, rnd, x, y, s, luz) {
    cacos(c, rnd, x, y, s, luz ? ['#ffd978', '#f7c255', '#ffe59c', '#f2b04a'] : ['#2b4a8c', '#24407c', '#33569c', '#1f3870'], 0.035);
    granulado(c, rnd, x, y, s, luz ? 'rgba(255,255,230,.5)' : 'rgba(160,200,255,.3)', 9);
  },
  parede(c, rnd, x, y, s, luz, abertos) {
    cacos(c, rnd, x, y, s, luz ? ['#6e1f2c', '#5a1a30', '#7c2a2a'] : ['#141022', '#100d1c', '#191328'], 0.07);
    const lados = [[x, y, x + s, y], [x + s, y, x + s, y + s], [x, y + s, x + s, y + s], [x, y, x, y + s]] as const;
    lados.forEach(([a, b, d, e], i) => {
      if (!abertos[i]) return;
      c.strokeStyle = CHUMBO;
      c.lineWidth = s * 0.17;
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(d, e);
      c.stroke();
    });
  },
  vazio(c, rnd, x, y, s, luz) {
    // Vidro quebrado: estilhaços nas bordas e nada no meio.
    ret(c, '#000000', x, y, s, s);
    c.fillStyle = luz ? '#c78a3a' : '#2b4a8c';
    const lados = [[0, 0, 1, 0, 0, 1], [1, 0, 1, 1, -1, 0], [1, 1, 0, 1, 0, -1], [0, 1, 0, 0, 1, 0]] as const;
    for (const [ax, ay, bx, by, nx, ny] of lados)
      for (let k = 0; k < 2; k++) {
        const t = (k + 0.2 + rnd() * 0.5) / 2;
        const px = x + (ax + (bx - ax) * t) * s;
        const py = y + (ay + (by - ay) * t) * s;
        const l = s * (0.09 + rnd() * 0.14);
        c.beginPath();
        c.moveTo(px - (bx - ax) * s * 0.11, py - (by - ay) * s * 0.11);
        c.lineTo(px + nx * l, py + ny * l);
        c.lineTo(px + (bx - ax) * s * 0.11, py + (by - ay) * s * 0.11);
        c.fill();
      }
  },
  saida(c, x, y, s, luz) {
    const g = c.createLinearGradient(x, y, x, y + s);
    g.addColorStop(0, '#fff6d0');
    g.addColorStop(1, '#c2541f');
    c.beginPath();
    c.moveTo(x + s * 0.14, y + s * 0.95);
    c.lineTo(x + s * 0.14, y + s * 0.42);
    c.arc(x + s / 2, y + s * 0.42, s * 0.36, Math.PI, 0);
    c.lineTo(x + s * 0.86, y + s * 0.95);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = luz ? CHUMBO : '#f2c078';
    c.lineWidth = s * 0.07;
    c.stroke();
    c.strokeStyle = CHUMBO;
    c.lineWidth = s * 0.045;
    for (const k of [0.5, 0.72]) {
      c.beginPath();
      c.moveTo(x + s * 0.14, y + s * k);
      c.lineTo(x + s * 0.86, y + s * k);
      c.stroke();
    }
  },
  placa(c, x, y, s, apertada) {
    c.fillStyle = '#2f9c74';
    c.strokeStyle = CHUMBO;
    c.lineWidth = s * 0.07;
    c.beginPath();
    c.arc(x + s / 2, y + s / 2, s * (apertada ? 0.24 : 0.31), 0, TAU);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(x + s / 2, y + s / 2, s * 0.11, 0, TAU);
    c.stroke();
  },
  porta(c, x, y, s, aberta, luz) {
    const cor = luz ? CHUMBO : '#c9a86a';
    for (let i = 0; i < 4; i++) ret(c, cor, x + s * (0.09 + i * 0.235), y, s * 0.1, s * (aberta ? 0.18 : 1));
    ret(c, cor, x, y, s, s * 0.13);
  },
  caixa(g: Graphics, s: number, luz: boolean): void {
    g.clear()
      .rect(-s * 0.36, -s * 0.37, s * 0.72, s * 0.72)
      .fill(luz ? 0x2f9c74 : 0x1d5c58)
      .stroke({ width: s * 0.08, color: 0x0a0809 })
      .moveTo(-s * 0.36, -s * 0.37)
      .lineTo(s * 0.36, s * 0.35)
      .moveTo(s * 0.36, -s * 0.37)
      .lineTo(-s * 0.36, s * 0.35)
      .stroke({ width: s * 0.045, color: 0x0a0809 })
      .rect(-s * 0.13, -s * 0.14, s * 0.26, s * 0.26)
      .fill(luz ? 0xbff0c8 : 0x4a9a8c)
      .stroke({ width: s * 0.04, color: 0x0a0809 });
  },
};
