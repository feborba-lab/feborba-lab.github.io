/**
 * Bordado: a torre inteira é um pano costurado pela mãe. Na luz, linho cru com
 * linha cor de ferrugem; no breu, tecido índigo com alinhavo branco.
 */
import type { Graphics } from 'pixi.js';
import { type Ctx, type Estilo, ret, type Rnd, TAU } from './base.ts';

function trama(c: Ctx, rnd: Rnd, x: number, y: number, s: number, cor: string, fio: string): void {
  ret(c, cor, x, y, s, s);
  c.strokeStyle = fio;
  c.lineWidth = 1;
  c.beginPath();
  for (let i = 2; i < s; i += 4) {
    c.moveTo(x + i + rnd(), y);
    c.lineTo(x + i - rnd(), y + s);
    c.moveTo(x, y + i + rnd());
    c.lineTo(x + s, y + i - rnd());
  }
  c.stroke();
}

function pontos(c: Ctx, x0: number, y0: number, x1: number, y1: number, s: number, cor: string, grossura = 0.045): void {
  c.save();
  c.strokeStyle = cor;
  c.lineWidth = s * grossura;
  c.lineCap = 'round';
  c.setLineDash([s * 0.11, s * 0.075]);
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  c.restore();
}

export const bordado: Estilo = {
  id: 'bordado',
  nome: 'Bordado',
  fundo: 0x14131f,
  planos: ['#1d1b2e', '#171526', '#100f1c'],
  veu: { tinta: [0.05, 0.05, 0.12], fio: [0.98, 0.92, 0.8], forcaFio: 0.8, gota: [0.55, 0.22, 0.18], ondula: 0.8, calor: 0.5 },
  contorno: { naLuz: 'rgba(38,48,100,.7)', noBreu: 'rgba(245,214,170,.6)' },
  nina: { corpo: 0x2a1420, capa: 0xa8323c, bordaLuz: 0xfff3dc, bordaBreu: 0xfff3dc, olhos: 0xfff6e4 },
  chao(c, rnd, x, y, s, luz) {
    trama(c, rnd, x, y, s, luz ? '#e8d3ac' : '#2c3670', luz ? 'rgba(150,110,60,.22)' : 'rgba(170,190,255,.14)');
    const cor = luz ? '#b4603a' : '#dfe6ff';
    const m = s * 0.09;
    pontos(c, x + m, y + m, x + s - m, y + m, s, cor, 0.028);
    pontos(c, x + m, y + s - m, x + s - m, y + s - m, s, cor, 0.028);
    pontos(c, x + m, y + m, x + m, y + s - m, s, cor, 0.028);
    pontos(c, x + s - m, y + m, x + s - m, y + s - m, s, cor, 0.028);
  },
  parede(c, rnd, x, y, s, luz, abertos) {
    trama(c, rnd, x, y, s, luz ? '#7d3b30' : '#141735', luz ? 'rgba(40,10,5,.35)' : 'rgba(90,100,190,.12)');
    // Ponto de cruz espaçado, como preenchimento.
    c.strokeStyle = luz ? 'rgba(240,200,150,.5)' : 'rgba(150,165,230,.28)';
    c.lineWidth = s * 0.028;
    c.lineCap = 'round';
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) {
        const cx = x + s * (i + 0.5) / 3;
        const cy = y + s * (j + 0.5) / 3;
        const d = s * 0.07;
        c.beginPath();
        c.moveTo(cx - d, cy - d);
        c.lineTo(cx + d, cy + d);
        c.moveTo(cx + d, cy - d);
        c.lineTo(cx - d, cy + d);
        c.stroke();
      }
    const lados = [[x, y, x + s, y], [x + s, y, x + s, y + s], [x, y + s, x + s, y + s], [x, y, x, y + s]] as const;
    lados.forEach(([a, b, d, e], i) => {
      if (!abertos[i]) return;
      c.strokeStyle = luz ? '#f3ddb4' : '#8d9be0';
      c.lineWidth = s * 0.09;
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(d, e);
      c.stroke();
    });
  },
  vazio(c, rnd, x, y, s, luz) {
    // Um rasgo no pano, com os fios soltos.
    trama(c, rnd, x, y, s, luz ? '#e8d3ac' : '#2c3670', 'rgba(0,0,0,.12)');
    c.fillStyle = '#05040a';
    c.beginPath();
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * TAU;
      const r = s * (0.36 + rnd() * 0.11);
      c.lineTo(x + s / 2 + Math.cos(a) * r, y + s / 2 + Math.sin(a) * r);
    }
    c.fill();
    c.strokeStyle = luz ? 'rgba(232,211,172,.8)' : 'rgba(150,165,230,.6)';
    c.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) {
      const a = rnd() * TAU;
      c.beginPath();
      c.moveTo(x + s / 2 + Math.cos(a) * s * 0.42, y + s / 2 + Math.sin(a) * s * 0.42);
      c.lineTo(x + s / 2 + Math.cos(a + 0.3) * s * 0.2, y + s / 2 + Math.sin(a + 0.3) * s * 0.2);
      c.stroke();
    }
  },
  saida(c, x, y, s, luz) {
    ret(c, '#0b0712', x + s * 0.1, y + s * 0.06, s * 0.8, s * 0.9);
    for (let i = 0; i < 4; i++) pontos(c, x + s * (0.18 + i * 0.07), y + s * (0.8 - i * 0.19), x + s * (0.82 - i * 0.07), y + s * (0.8 - i * 0.19), s, '#f2c078', 0.07);
    const cor = luz ? '#a8323c' : '#f3ddb4';
    pontos(c, x + s * 0.1, y + s * 0.06, x + s * 0.1, y + s * 0.96, s, cor);
    pontos(c, x + s * 0.9, y + s * 0.06, x + s * 0.9, y + s * 0.96, s, cor);
    pontos(c, x + s * 0.1, y + s * 0.06, x + s * 0.9, y + s * 0.06, s, cor);
  },
  placa(c, x, y, s, apertada, luz) {
    c.fillStyle = luz ? '#a8323c' : '#e8a0a0';
    c.beginPath();
    c.arc(x + s / 2, y + s / 2, s * (apertada ? 0.25 : 0.31), 0, TAU);
    c.fill();
    c.fillStyle = luz ? '#f3ddb4' : '#2c3670';
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      c.beginPath();
      c.arc(x + s / 2 + dx * s * 0.08, y + s / 2 + dy * s * 0.08, s * 0.04, 0, TAU);
      c.fill();
    }
  },
  porta(c, x, y, s, aberta, luz) {
    const cor = luz ? '#5a2018' : '#f3ddb4';
    for (let i = 0; i < 4; i++) pontos(c, x + s * (0.14 + i * 0.24), y, x + s * (0.14 + i * 0.24), y + s * (aberta ? 0.18 : 1), s, cor, 0.09);
    pontos(c, x, y + s * 0.08, x + s, y + s * 0.08, s, cor, 0.1);
  },
  caixa(g: Graphics, s: number, luz: boolean): void {
    const pano = luz ? 0x7a5a2c : 0x8d9be0;
    const linha = luz ? 0xfff0cc : 0x141735;
    g.clear()
      .ellipse(0, s * 0.37, s * 0.4, s * 0.09)
      .fill({ color: 0x000000, alpha: 0.4 })
      .roundRect(-s * 0.36, -s * 0.37, s * 0.72, s * 0.72, s * 0.18)
      .fill(pano)
      .stroke({ width: s * 0.05, color: linha })
      .moveTo(-s * 0.2, -s * 0.2)
      .lineTo(s * 0.2, s * 0.18)
      .moveTo(s * 0.2, -s * 0.2)
      .lineTo(-s * 0.2, s * 0.18)
      .stroke({ width: s * 0.06, color: linha, cap: 'round' })
      .circle(0, -s * 0.01, s * 0.08)
      .fill(linha);
  },
};
