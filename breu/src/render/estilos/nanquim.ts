/**
 * C — Nanquim: gravura. A luz é tinta preta sobre papel; o breu é o negativo,
 * riscado em branco frio sobre preto. A única cor quente é a Vaga (e a escada).
 */
import type { Graphics } from 'pixi.js';
import { type Ctx, type Estilo, granulado, mancha, ret, type Rnd, TAU } from './base.ts';

const PAPEL = '#e9dfc6';
const PRETO = '#14110f';
const NOITE = '#0b0f14';
const GIZ = '#cfe3e6';

function riscos(c: Ctx, rnd: Rnd, x: number, y: number, s: number, cor: string, passo: number, largura: number, inclina: number): void {
  c.strokeStyle = cor;
  c.lineWidth = largura;
  c.lineCap = 'round';
  for (let k = -s; k < s * 2; k += passo) {
    c.beginPath();
    c.moveTo(x + k + (rnd() - 0.5) * passo * 0.5, y);
    c.lineTo(x + k + s * inclina + (rnd() - 0.5) * passo * 0.5, y + s);
    c.stroke();
  }
}

export const nanquim: Estilo = {
  id: 'nanquim',
  nome: 'C · Nanquim',
  fundo: 0x0b0a09,
  planos: ['#1a1815', '#121110', '#080807'],
  veu: { tinta: [0.02, 0.015, 0.01], fio: [0.97, 0.93, 0.82], forcaFio: 0.75, gota: [0.05, 0.04, 0.03], ondula: 1.25, calor: 0.35 },
  contorno: { naLuz: 'rgba(20,17,15,.55)', noBreu: 'rgba(233,223,198,.5)' },
  nina: { corpo: 0x0e0c0b, capa: 0x0e0c0b, bordaLuz: 0xf6eed8, bordaBreu: 0xf6eed8, olhos: 0xf6eed8 },
  chao(c, rnd, x, y, s, luz) {
    if (luz) {
      ret(c, PAPEL, x, y, s, s);
      c.strokeStyle = PRETO;
      c.lineWidth = s * 0.025;
      c.strokeRect(x + s * 0.03, y + s * 0.03, s * 0.94, s * 0.94);
      c.lineWidth = s * 0.012;
      for (let i = 0; i < 3; i++) {
        const yy = y + s * (0.3 + i * 0.22 + rnd() * 0.05);
        c.beginPath();
        c.moveTo(x + s * (0.12 + rnd() * 0.3), yy);
        c.lineTo(x + s * (0.55 + rnd() * 0.33), yy);
        c.stroke();
      }
      granulado(c, rnd, x, y, s, 'rgba(40,30,20,.3)', 14);
    } else {
      ret(c, '#2a343c', x, y, s, s);
      c.strokeStyle = 'rgba(207,227,230,.55)';
      c.lineWidth = s * 0.016;
      for (let i = 0; i < 3; i++) {
        mancha(c, rnd, x + s * (0.25 + rnd() * 0.5), y + s * (0.25 + rnd() * 0.5), s * (0.12 + rnd() * 0.13), s * (0.09 + rnd() * 0.1), 7, 0.25);
        c.stroke();
      }
      granulado(c, rnd, x, y, s, 'rgba(207,227,230,.45)', 18);
    }
  },
  parede(c, rnd, x, y, s, luz, abertos) {
    ret(c, luz ? PRETO : NOITE, x, y, s, s);
    if (luz) {
      // Topo hachurado, face em blocos.
      riscos(c, rnd, x, y, s * 0.68, 'rgba(233,223,198,.55)', s * 0.1, s * 0.02, 0.9);
      ret(c, PRETO, x, y + s * 0.68, s, s * 0.32);
      ret(c, PAPEL, x, y + s * 0.66, s, s * 0.04);
      for (let i = 0; i < 3; i++) ret(c, PAPEL, x + s * (i / 3 + 0.16), y + s * 0.7, s * 0.02, s * 0.3);
    } else {
      riscos(c, rnd, x, y, s, 'rgba(207,227,230,.16)', s * 0.17, s * 0.015, -0.5);
      const lados = [[0, 0, 1, 0, 0, 1], [1, 0, 1, 1, -1, 0], [1, 1, 0, 1, 0, -1], [0, 1, 0, 0, 1, 0]] as const;
      c.strokeStyle = GIZ;
      lados.forEach(([ax, ay, bx, by, nx, ny], i) => {
        if (!abertos[i]) return;
        // Franja de riscos curtos, como rocha gravada.
        for (let k = 0; k < 11; k++) {
          const t = (k + rnd() * 0.6) / 11;
          const px = x + (ax + (bx - ax) * t) * s;
          const py = y + (ay + (by - ay) * t) * s;
          const l = s * (0.08 + rnd() * 0.22);
          c.lineWidth = s * (0.018 + rnd() * 0.022);
          c.beginPath();
          c.moveTo(px, py);
          c.lineTo(px + nx * l + (rnd() - 0.5) * s * 0.08, py + ny * l + (rnd() - 0.5) * s * 0.08);
          c.stroke();
        }
      });
    }
  },
  vazio(c, rnd, x, y, s, luz) {
    ret(c, '#000', x, y, s, s);
    // Espiral de poço: círculos riscados que somem no centro.
    c.strokeStyle = luz ? 'rgba(233,223,198,.6)' : 'rgba(207,227,230,.28)';
    for (let i = 0; i < 3; i++) {
      c.lineWidth = s * (0.022 - i * 0.006);
      c.beginPath();
      const a = rnd() * TAU;
      c.arc(x + s / 2, y + s / 2, s * (0.4 - i * 0.12), a, a + Math.PI * (1.4 - i * 0.25));
      c.stroke();
    }
  },
  saida(c, x, y, s, luz) {
    ret(c, '#000', x + s * 0.08, y + s * 0.06, s * 0.84, s * 0.9);
    for (let i = 0; i < 5; i++) ret(c, '#f2c078', x + s * (0.15 + i * 0.065), y + s * (0.15 + i * 0.16), s * (0.7 - i * 0.13), s * 0.075);
    c.strokeStyle = luz ? PRETO : GIZ;
    c.lineWidth = s * 0.07;
    c.strokeRect(x + s * 0.08, y + s * 0.06, s * 0.84, s * 0.9);
  },
  placa(c, x, y, s, apertada, luz) {
    c.fillStyle = luz ? PRETO : GIZ;
    c.beginPath();
    c.arc(x + s / 2, y + s / 2, s * (apertada ? 0.26 : 0.31), 0, TAU);
    c.fill();
    c.strokeStyle = luz ? PAPEL : NOITE;
    c.lineWidth = s * 0.035;
    for (const r of [0.2, 0.09]) {
      c.beginPath();
      c.arc(x + s / 2, y + s / 2, s * r, 0, TAU);
      c.stroke();
    }
  },
  porta(c, x, y, s, aberta, luz) {
    const cor = luz ? PRETO : GIZ;
    for (let i = 0; i < 4; i++) {
      const bx = x + s * (0.1 + i * 0.23);
      ret(c, cor, bx, y, s * 0.1, s * (aberta ? 0.18 : 1));
    }
    ret(c, cor, x, y, s, s * 0.12);
    if (!aberta) ret(c, cor, x, y + s * 0.6, s, s * 0.08);
  },
  caixa(g: Graphics, s: number, luz: boolean): void {
    const fundo = luz ? 0xe9dfc6 : 0x0b0f14;
    const traco = luz ? 0x14110f : 0xcfe3e6;
    g.clear()
      .ellipse(0, s * 0.36, s * 0.42, s * 0.09)
      .fill({ color: 0x000000, alpha: 0.45 })
      .rect(-s * 0.36, -s * 0.38, s * 0.72, s * 0.74)
      .fill(fundo)
      .stroke({ width: s * 0.07, color: traco })
      .rect(-s * 0.24, -s * 0.26, s * 0.48, s * 0.5)
      .stroke({ width: s * 0.035, color: traco });
    for (let i = -2; i <= 2; i++) g.moveTo(-s * 0.24, i * s * 0.1 - s * 0.01).lineTo(s * 0.24, i * s * 0.1 - s * 0.01);
    g.stroke({ width: s * 0.018, color: traco }).moveTo(-s * 0.24, s * 0.24).lineTo(s * 0.24, -s * 0.26).stroke({ width: s * 0.06, color: traco });
  },
};
