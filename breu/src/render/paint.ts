/**
 * Pinta as duas versões da sala. São duas linguagens:
 * luz = geométrica, quente, parada; breu = orgânico, frio, desenhado a pincel.
 */
import type { Estado, Fase, Terreno } from '../core/types.ts';
import { versao, vizinho } from '../core/world.ts';
import { sorteio } from './util.ts';

type Ctx = CanvasRenderingContext2D;
type Rnd = () => number;

const TAU = Math.PI * 2;

function ret(c: Ctx, cor: string, x: number, y: number, w: number, h: number): void {
  c.fillStyle = cor;
  c.fillRect(x, y, w, h);
}

/** Forma irregular fechada, como um recorte feito à mão. */
function mancha(c: Ctx, rnd: Rnd, cx: number, cy: number, rx: number, ry: number, n = 9, jit = 0.18): void {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    const k = 1 + (rnd() - 0.5) * 2 * jit;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as const;
  });
  c.beginPath();
  const meio = (i: number) => {
    const a = pts[i % n]!;
    const b = pts[(i + 1) % n]!;
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  };
  c.moveTo(...meio(n - 1));
  for (let i = 0; i < n; i++) c.quadraticCurveTo(pts[i]![0], pts[i]![1], ...meio(i));
  c.closePath();
}

function granulado(c: Ctx, rnd: Rnd, x: number, y: number, s: number, cor: string, n: number): void {
  c.fillStyle = cor;
  for (let i = 0; i < n; i++) c.fillRect(x + rnd() * s, y + rnd() * s, 1 + rnd() * s * 0.02, 1 + rnd() * s * 0.012);
}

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

function placa(c: Ctx, x: number, y: number, s: number, apertada: boolean, luz: boolean): void {
  const cy = y + s * (apertada ? 0.55 : 0.5);
  c.fillStyle = 'rgba(0,0,0,.45)';
  c.beginPath();
  c.ellipse(x + s / 2, y + s * 0.57, s * 0.34, s * 0.27, 0, 0, TAU);
  c.fill();
  c.fillStyle = luz ? '#c8a24a' : '#6fae9e';
  c.beginPath();
  c.ellipse(x + s / 2, cy, s * 0.32, s * 0.25, 0, 0, TAU);
  c.fill();
  c.strokeStyle = '#2a1c0c';
  c.lineWidth = Math.max(1.5, s * 0.03);
  c.stroke();
  c.beginPath();
  c.ellipse(x + s / 2, cy, s * 0.18, s * 0.13, 0, 0, TAU);
  c.stroke();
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
}

function visivel(fase: Fase, p: number): boolean {
  // Rocha sem nenhum chão por perto some no fundo, para a sala não parecer uma caixa.
  const x = p % fase.w;
  const y = Math.floor(p / fase.w);
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= fase.w || ny >= fase.h) continue;
      const q = ny * fase.w + nx;
      if (fase.luz[q] !== '#' || fase.breu[q] !== '#') return true;
    }
  return false;
}

export function terrenoDe(fase: Fase, e: Estado, p: number, luz: boolean): Terreno {
  return versao(fase, e, p, luz);
}

/** Pinta uma versão inteira da sala num canvas de `w*s` por `h*s`. */
export function pintarCamada(c: Ctx, fase: Fase, e: Estado, s: number, luz: boolean, apertadas: boolean[]): void {
  c.clearRect(0, 0, fase.w * s, fase.h * s);
  for (let p = 0; p < fase.w * fase.h; p++) {
    if (!visivel(fase, p)) continue;
    const rnd = sorteio(fase.json.id * 977 + p * 131 + (luz ? 1 : 2));
    const x = (p % fase.w) * s;
    const y = Math.floor(p / fase.w) * s;
    const t = terrenoDe(fase, e, p, luz);
    c.save();
    c.beginPath();
    c.rect(x, y, s, s);
    c.clip();
    if (t === '#') {
      if (luz) paredeLuz(c, rnd, x, y, s);
      else {
        const abertos = [0, 1, 2, 3].map((d) => {
          const q = vizinho(fase, p, d);
          return q >= 0 && terrenoDe(fase, e, q, false) !== '#';
        });
        paredeBreu(c, rnd, x, y, s, abertos);
      }
    } else if (t === '_') {
      const cima = vizinho(fase, p, 0);
      if (luz) vazioLuz(c, rnd, x, y, s, cima >= 0 && !'#_'.includes(terrenoDe(fase, e, cima, true)));
      else vazioBreu(c, rnd, x, y, s);
    } else {
      (luz ? chaoLuz : chaoBreu)(c, rnd, x, y, s);
      if (t === '>') saida(c, x, y, s, luz);
      else if (t === 'a' || t === 'b') placa(c, x, y, s, apertadas[p]!, luz);
      else if (t === 'A' || t === 'B') porta(c, x, y, s, t === 'A' ? e.portas.a : e.portas.b, luz);
      // Sombra da parede de cima sobre o chão.
      const cima = vizinho(fase, p, 0);
      if (cima >= 0 && terrenoDe(fase, e, cima, luz) === '#') {
        const g = c.createLinearGradient(x, y, x, y + s * 0.3);
        g.addColorStop(0, 'rgba(10,4,6,.55)');
        g.addColorStop(1, 'rgba(10,4,6,0)');
        c.fillStyle = g;
        c.fillRect(x, y, s, s * 0.3);
      }
    }
    c.restore();
  }
  rasgar(c, fase, s);
}

/** Rói a rocha de fora, para a sala parecer recortada à mão e não uma caixa. */
function rasgar(c: Ctx, fase: Fase, s: number): void {
  const rnd = sorteio(fase.json.id * 53);
  const fora = (x: number, y: number): boolean =>
    x < 0 || y < 0 || x >= fase.w || y >= fase.h || !visivel(fase, y * fase.w + x);
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  for (let y = 0; y < fase.h; y++)
    for (let x = 0; x < fase.w; x++) {
      const p = y * fase.w + x;
      // Só a rocha maciça é roída; chão, escada e paredes da luz ficam inteiros.
      if (fora(x, y) || fase.luz[p] !== '#' || fase.breu[p] !== '#') continue;
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]] as const) {
        if (!fora(x + dx, y + dy)) continue;
        for (let i = 0; i < 5; i++) {
          const t = (i + rnd() * 0.6) / 4.6;
          const cx = (x + 0.5 + dx * 0.5 + (dy ? t - 0.5 : 0)) * s;
          const cy = (y + 0.5 + dy * 0.5 + (dx ? t - 0.5 : 0)) * s;
          mancha(c, rnd, cx, cy, s * (0.1 + rnd() * 0.2), s * (0.1 + rnd() * 0.2), 8, 0.3);
          c.fill();
        }
      }
    }
  c.restore();
}

/**
 * Contorno tênue da OUTRA versão. Forma, não cor: chão = moldura contínua,
 * parede = hachura, vazio = pontilhado.
 */
export function contornoOutra(c: Ctx, outro: Terreno, x: number, y: number, s: number, cor: string): void {
  c.save();
  c.strokeStyle = cor;
  c.lineWidth = Math.max(1.2, s * 0.022);
  const m = s * 0.17;
  if (outro === '#') {
    c.beginPath();
    c.rect(x + m, y + m, s - 2 * m, s - 2 * m);
    c.clip();
    c.beginPath();
    for (let k = -1; k <= 1; k += 0.34) {
      c.moveTo(x + s * k, y + s);
      c.lineTo(x + s * (k + 1), y);
    }
    c.stroke();
    c.lineWidth *= 2;
    c.strokeRect(x + m, y + m, s - 2 * m, s - 2 * m);
  } else if (outro === '_') {
    c.setLineDash([s * 0.02, s * 0.09]);
    c.lineCap = 'round';
    c.lineWidth *= 1.6;
    c.beginPath();
    c.arc(x + s / 2, y + s / 2, s * 0.27, 0, TAU);
    c.stroke();
  } else {
    const l = s * 0.16;
    c.beginPath();
    for (const [px, py, dx, dy] of [[m, m, 1, 1], [s - m, m, -1, 1], [m, s - m, 1, -1], [s - m, s - m, -1, -1]] as const) {
      c.moveTo(x + px + dx * l, y + py);
      c.lineTo(x + px, y + py);
      c.lineTo(x + px, y + py + dy * l);
    }
    c.stroke();
    c.beginPath();
    c.moveTo(x + s * 0.34, y + s * 0.5);
    c.lineTo(x + s * 0.66, y + s * 0.5);
    c.stroke();
  }
  c.restore();
}
