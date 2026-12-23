/** A — Tinta: madeira âmbar na luz; rocha pintada a pincel no breu. */
import type { Graphics } from 'pixi.js';
import { type Ctx, type Estilo, granulado, mancha, ret, type Rnd, TAU } from './base.ts';

// ---------------- LUZ ----------------

function chaoLuz(c: Ctx, rnd: Rnd, x: number, y: number, s: number): void {
  ret(c, '#d79c55', x, y, s, s);
  // Tábuas retas, regulares.
  const n = 3;
  for (let i = 0; i < n; i++) {
    const yy = y + (i * s) / n;
    ret(c, ['#dda45c', '#cf914a', '#d99d53'][Math.floor(rnd() * 3)]!, x, yy, s, s / n);
    ret(c, '#9c6130', x, yy, s, Math.max(1, s * 0.018));
    const junta = x + s * (0.2 + rnd() * 0.6);
    ret(c, '#9c6130', junta, yy, Math.max(1, s * 0.018), s / n);
    ret(c, '#6f4020', junta - s * 0.05, yy + s / n / 2, s * 0.022, s * 0.022);
  }
  granulado(c, rnd, x, y, s, 'rgba(255,226,170,.28)', 26);
  c.strokeStyle = 'rgba(92,48,20,.55)';
  c.lineWidth = Math.max(1, s * 0.028);
  c.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
}

function paredeLuz(c: Ctx, rnd: Rnd, x: number, y: number, s: number): void {
  const topo = s * 0.7;
  ret(c, '#6d4028', x, y, s, topo);
  ret(c, '#8c5635', x + s * 0.06, y + s * 0.06, s * 0.88, topo - s * 0.12);
  ret(c, '#a2693f', x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.04);
  // Face da frente: alvenaria em fiadas.
  ret(c, '#3a2118', x, y + topo, s, s - topo);
  const fiada = (s - topo) / 2;
  for (let f = 0; f < 2; f++) {
    for (let i = -1; i < 3; i++) {
      const bx = x + (i + (f % 2) * 0.5) * (s / 2);
      const esq = Math.max(x, bx + 1);
      const dir = Math.min(x + s, bx + s / 2 - 1);
      if (dir > esq) ret(c, rnd() < 0.5 ? '#54301f' : '#5e3723', esq, y + topo + f * fiada + 1, dir - esq, fiada - 2);
    }
  }
  ret(c, '#f0b96e', x, y + topo - s * 0.025, s, s * 0.025);
  granulado(c, rnd, x, y, s, 'rgba(255,210,150,.14)', 16);
}

function vazioLuz(c: Ctx, rnd: Rnd, x: number, y: number, s: number, bordaTopo: boolean): void {
  ret(c, '#140a08', x, y, s, s);
  if (bordaTopo) {
    // Paredão do poço visível logo abaixo do chão, sumindo na profundidade.
    for (let f = 0; f < 3; f++) {
      c.globalAlpha = 0.75 - f * 0.26;
      for (let i = 0; i < 3; i++) ret(c, '#7a4627', x + ((i + (f % 2) * 0.5) * s) / 3 + 1, y + f * s * 0.13 + 1, s / 3 - 2, s * 0.11);
      c.globalAlpha = 1;
    }
  }
  const fundo = c.createRadialGradient(x + s / 2, y + s * 0.6, 0, x + s / 2, y + s * 0.6, s * 0.6);
  fundo.addColorStop(0, 'rgba(0,0,0,.85)');
  fundo.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = fundo;
  c.fillRect(x, y, s, s);
  granulado(c, rnd, x, y, s, 'rgba(255,180,100,.18)', 5);
}

// ---------------- BREU ----------------

function chaoBreu(c: Ctx, rnd: Rnd, x: number, y: number, s: number): void {
  ret(c, '#1b4a55', x, y, s, s);
  for (const [px, py] of [[0.27, 0.27], [0.74, 0.25], [0.3, 0.74], [0.72, 0.72], [0.5, 0.5]] as const) {
    mancha(c, rnd, x + px * s, y + py * s, s * (0.2 + rnd() * 0.08), s * (0.18 + rnd() * 0.07), 8, 0.24);
    c.fillStyle = ['#23606a', '#1f5661', '#276a70'][Math.floor(rnd() * 3)]!;
    c.fill();
    c.strokeStyle = 'rgba(122,196,190,.38)';
    c.lineWidth = Math.max(1, s * 0.016);
    c.stroke();
  }
  c.fillStyle = 'rgba(126,232,196,.5)';
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.arc(x + rnd() * s, y + rnd() * s, s * (0.008 + rnd() * 0.014), 0, TAU);
    c.fill();
  }
}

/** Rocha contínua: só ganha contorno nos lados que dão para algo que não é parede. */
function paredeBreu(c: Ctx, rnd: Rnd, x: number, y: number, s: number, abertos: boolean[]): void {
  ret(c, '#0a1d26', x, y, s, s);
  for (let i = 0; i < 4; i++) {
    mancha(c, rnd, x + rnd() * s, y + rnd() * s, s * (0.16 + rnd() * 0.2), s * (0.12 + rnd() * 0.14), 8, 0.28);
    c.fillStyle = rnd() < 0.5 ? '#0f2a34' : '#07161e';
    c.fill();
  }
  c.strokeStyle = 'rgba(91,154,160,.22)';
  c.lineWidth = Math.max(1, s * 0.014);
  const sx = x + s * (0.2 + rnd() * 0.6);
  c.beginPath();
  c.moveTo(sx, y + s * rnd() * 0.4);
  c.bezierCurveTo(sx + (rnd() - 0.5) * s * 0.5, y + s * 0.45, sx + (rnd() - 0.5) * s * 0.5, y + s * 0.7, sx + (rnd() - 0.5) * s * 0.6, y + s * 0.95);
  c.stroke();
  // Cima, direita, baixo, esquerda.
  const lados: [number, number, number, number][] = [
    [x, y, x + s, y],
    [x + s, y, x + s, y + s],
    [x + s, y + s, x, y + s],
    [x, y + s, x, y],
  ];
  const normal = [[0, 1], [-1, 0], [0, -1], [1, 0]] as const;
  lados.forEach(([x0, y0, x1, y1], i) => {
    if (!abertos[i]) return;
    const [nx, ny] = normal[i]!;
    const borda = (afasta: number): void => {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x0 + nx * s * afasta, y0 + ny * s * afasta);
      for (let k = 1; k <= 3; k++) {
        const t = k / 3;
        const m = t - 1 / 6;
        const f = afasta + (rnd() - 0.3) * 0.1;
        c.quadraticCurveTo(x0 + (x1 - x0) * m + nx * s * f, y0 + (y1 - y0) * m + ny * s * f, x0 + (x1 - x0) * t + nx * s * afasta, y0 + (y1 - y0) * t + ny * s * afasta);
      }
    };
    borda(0.13);
    c.lineTo(x1, y1);
    c.closePath();
    c.fillStyle = '#1a414c';
    c.fill();
    borda(0.13);
    c.strokeStyle = '#74b7ba';
    c.lineWidth = Math.max(1.5, s * 0.038);
    c.stroke();
  });
}

function vazioBreu(c: Ctx, rnd: Rnd, x: number, y: number, s: number): void {
  ret(c, '#02070c', x, y, s, s);
  const g = c.createRadialGradient(x + s / 2, y + s / 2, 0, x + s / 2, y + s / 2, s * 0.6);
  g.addColorStop(0, 'rgba(20,60,86,.5)');
  g.addColorStop(1, 'rgba(2,7,12,0)');
  c.fillStyle = g;
  c.fillRect(x, y, s, s);
  c.fillStyle = 'rgba(150,200,230,.55)';
  for (let i = 0; i < 4; i++) c.fillRect(x + s * (0.1 + rnd() * 0.8), y + s * (0.1 + rnd() * 0.8), 1.5, 1.5);
}

// ---------------- Peças comuns ----------------

function saida(c: Ctx, x: number, y: number, s: number, luz: boolean): void {
  ret(c, '#05070a', x + s * 0.08, y + s * 0.06, s * 0.84, s * 0.9);
  // Degraus descendo em espiral.
  for (let i = 0; i < 6; i++) {
    const k = 1 - i * 0.13;
    c.globalAlpha = k;
    ret(c, luz ? '#f2c078' : '#8fd0c8', x + s * (0.14 + i * 0.05), y + s * (0.14 + i * 0.13), s * (0.72 - i * 0.1), s * 0.07);
  }
  c.globalAlpha = 1;
  c.strokeStyle = luz ? '#ffdca0' : '#a5e6dc';
  c.lineWidth = Math.max(2, s * 0.045);
  c.strokeRect(x + s * 0.08, y + s * 0.06, s * 0.84, s * 0.9);
}

/** O sinal que liga placa e porta: o mesmo desenho nas duas. */
function sinal(c: Ctx, cx: number, cy: number, r: number, cor: string): void {
  c.fillStyle = cor;
  c.beginPath();
  c.moveTo(cx, cy - r);
  c.lineTo(cx + r, cy);
  c.lineTo(cx, cy + r);
  c.lineTo(cx - r, cy);
  c.closePath();
  c.fill();
}

/**
 * Laje de pressão quase do tamanho da casa: escura sobre o piso claro, com aro
 * claro, para se ver mesmo com alguém em cima. Solta, está alta; apertada,
 * afunda e o sinal acende.
 */
function placa(c: Ctx, x: number, y: number, s: number, apertada: boolean, luz: boolean): void {
  const alto = apertada ? 0 : s * 0.07;
  const m = s * 0.07;
  c.fillStyle = 'rgba(0,0,0,.55)';
  c.fillRect(x + m, y + m + s * 0.03, s - m * 2, s - m * 2);
  c.fillStyle = luz ? '#5a3418' : '#0c2a33';
  c.fillRect(x + m, y + m + s * 0.02, s - m * 2, s - m * 2.3);
  c.fillStyle = luz ? '#1f4a55' : '#2f6d72';
  c.fillRect(x + m, y + m + s * 0.07 - alto, s - m * 2, s - m * 2.3 - s * 0.07);
  c.strokeStyle = apertada ? '#9dffd0' : '#fff6de';
  c.lineWidth = Math.max(2, s * 0.06);
  c.strokeRect(x + m + s * 0.04, y + m + s * 0.11 - alto, s - m * 2 - s * 0.08, s - m * 2.3 - s * 0.15);
  // Cantos com rebite, que aparecem em volta de quem estiver pisando.
  c.fillStyle = '#fff6de';
  for (const px of [0.14, 0.86]) for (const py of [0.2, 0.78]) c.fillRect(x + px * s - s * 0.035, y + py * s - alto, s * 0.07, s * 0.07);
  sinal(c, x + s / 2, y + s * 0.52 - alto, s * 0.17, apertada ? '#9dffd0' : '#f2c078');
}

function porta(c: Ctx, x: number, y: number, s: number, aberta: boolean, luz: boolean): void {
  const metal = luz ? '#2e1d14' : '#0a1c24';
  const fio = luz ? '#e3ab62' : '#77bcbc';
  ret(c, metal, x, y, s * 0.14, s);
  ret(c, metal, x + s * 0.86, y, s * 0.14, s);
  const alto = aberta ? 0.16 : 1;
  for (let i = 0; i < 4; i++) {
    const bx = x + s * (0.2 + i * 0.18);
    ret(c, metal, bx, y, s * 0.085, s * alto);
    ret(c, fio, bx, y, s * 0.022, s * alto);
  }
  ret(c, metal, x, y, s, s * 0.14);
  ret(c, fio, x, y + s * 0.14, s, s * 0.025);
  if (!aberta) ret(c, fio, x + s * 0.14, y + s * 0.62, s * 0.72, s * 0.045);
  sinal(c, x + s / 2, y + s * 0.14, s * 0.13, '#1a0f08');
  sinal(c, x + s / 2, y + s * 0.14, s * 0.09, aberta ? '#9dffd0' : '#f2c078');
}

function caixa(g: Graphics, s: number, luz: boolean): void {
  const madeira = luz ? 0x8a4f26 : 0x23505a;
  const clara = luz ? 0xc4833f : 0x3f7f86;
  const escura = luz ? 0x3d2010 : 0x08191f;
  g.clear()
    .ellipse(0, s * 0.34, s * 0.4, s * 0.1)
    .fill({ color: 0x000000, alpha: 0.4 })
    .roundRect(-s * 0.36, -s * 0.38, s * 0.72, s * 0.74, s * 0.05)
    .fill(madeira)
    .stroke({ width: s * 0.045, color: escura })
    .rect(-s * 0.36, s * 0.14, s * 0.72, s * 0.22)
    .fill({ color: escura, alpha: 0.45 })
    .rect(-s * 0.28, -s * 0.31, s * 0.56, s * 0.39)
    .stroke({ width: s * 0.05, color: clara })
    .moveTo(-s * 0.28, -s * 0.31)
    .lineTo(s * 0.28, s * 0.08)
    .moveTo(s * 0.28, -s * 0.31)
    .lineTo(-s * 0.28, s * 0.08)
    .stroke({ width: s * 0.05, color: clara });
}

export { saida as saidaTinta };

export const tinta: Estilo = {
  id: 'tinta',
  nome: 'A · Tinta',
  fundo: 0x0a0b14,
  planos: ['#141428', '#10101f', '#0b0b16'],
  veu: { tinta: [0.012, 0.02, 0.045], fio: [1.0, 0.78, 0.45], forcaFio: 0.55, gota: [0.62, 0.42, 0.22], ondula: 1, calor: 1 },
  contorno: { naLuz: 'rgba(14,62,86,.8)', noBreu: 'rgba(255,205,130,.55)' },
  nina: { corpo: 0x160f1c, capa: 0x2a1d36, bordaLuz: 0xffe2ae, bordaBreu: 0xaef2e6, olhos: 0xfff3dc },
  chao: (c, rnd, x, y, s, luz) => (luz ? chaoLuz : chaoBreu)(c, rnd, x, y, s),
  parede: (c, rnd, x, y, s, luz, abertos) => (luz ? paredeLuz(c, rnd, x, y, s) : paredeBreu(c, rnd, x, y, s, abertos)),
  vazio: (c, rnd, x, y, s, luz, borda) => (luz ? vazioLuz(c, rnd, x, y, s, borda) : vazioBreu(c, rnd, x, y, s)),
  saida,
  placa,
  porta,
  caixa,
};
