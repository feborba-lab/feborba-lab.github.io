/** Formas e personagens em silhueta, usados pelas cenas. Palco de 360 × 640. */
export type C = CanvasRenderingContext2D;

const L = 360;
const A = 640;
export const TAU = Math.PI * 2;

/** 0 antes de `a`, 1 depois de `b`, suave no meio. */
export const passo = (t: number, a: number, b: number): number => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const mistura = (a: number, b: number, k: number): number => a + (b - a) * k;

export function fundo(c: C, cor: string): void {
  c.fillStyle = cor;
  c.fillRect(-L, -A, L * 3, A * 3);
}

export function elipse(c: C, x: number, y: number, rx: number, ry: number, cor: string): void {
  c.fillStyle = cor;
  c.beginPath();
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU);
  c.fill();
}

export function poligono(c: C, cor: string, ...p: number[]): void {
  c.fillStyle = cor;
  c.beginPath();
  c.moveTo(p[0]!, p[1]!);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i]!, p[i + 1]!);
  c.closePath();
  c.fill();
}

export function halo(c: C, x: number, y: number, r: number, cor: string, alfa = 1): void {
  if (r <= 0 || alfa <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${cor},${0.85 * alfa})`);
  g.addColorStop(0.4, `rgba(${cor},${0.3 * alfa})`);
  g.addColorStop(1, `rgba(${cor},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A Vaga: gota de fogo com dois olhos. */
export function vaga(c: C, x: number, y: number, r: number, t: number, ouro = '#fff1c4'): void {
  if (r <= 0) return;
  halo(c, x, y, r * 7, '255,196,110');
  const ponta = Math.sin(t * 7) * r * 0.25;
  c.fillStyle = ouro;
  c.strokeStyle = '#c4641a';
  c.lineWidth = r * 0.16;
  c.beginPath();
  c.moveTo(x + ponta, y - r * 2);
  c.bezierCurveTo(x + r * 0.3, y - r * 1.3, x + r * 1.1, y - r * 0.7, x + r, y + r * 0.1);
  c.bezierCurveTo(x + r * 0.95, y + r * 1.25, x - r * 0.95, y + r * 1.25, x - r, y + r * 0.1);
  c.bezierCurveTo(x - r * 1.1, y - r * 0.7, x - r * 0.3, y - r * 1.3, x + ponta, y - r * 2);
  c.fill();
  c.stroke();
  elipse(c, x - r * 0.34, y, r * 0.13, r * 0.2, '#5a2c12');
  elipse(c, x + r * 0.34, y, r * 0.13, r * 0.2, '#5a2c12');
}

/** Nina, com os pés em (x, y); `h` é a altura. */
export function nina(c: C, x: number, y: number, h: number, capa = '#8c2f3c'): void {
  poligono(c, capa, x - h * 0.16, y - h * 0.62, x + h * 0.16, y - h * 0.62, x + h * 0.34, y - h * 0.06, x - h * 0.3, y - h * 0.02);
  poligono(c, '#1a1022', x - h * 0.1, y - h * 0.6, x + h * 0.1, y - h * 0.6, x + h * 0.18, y - h * 0.12, x - h * 0.18, y - h * 0.12);
  c.fillStyle = '#1a1022';
  c.fillRect(x - h * 0.11, y - h * 0.14, h * 0.07, h * 0.14);
  c.fillRect(x + h * 0.04, y - h * 0.14, h * 0.07, h * 0.14);
  elipse(c, x, y - h * 0.76, h * 0.2, h * 0.2, '#1a1022');
  elipse(c, x - h * 0.07, y - h * 0.74, h * 0.026, h * 0.032, '#f3e9d8');
  elipse(c, x + h * 0.07, y - h * 0.74, h * 0.026, h * 0.032, '#f3e9d8');
}

export function touro(c: C, x: number, y: number, s: number, deita: number, dorme: boolean): void {
  const b = y + deita * s * 0.16;
  elipse(c, x, y + s * 0.42, s * 0.62, s * 0.1, 'rgba(0,0,0,.45)');
  if (deita < 1) for (const d of [-0.34, -0.14, 0.14, 0.34]) {
    c.fillStyle = '#1a1022';
    c.fillRect(x + d * s - s * 0.05, b + s * 0.16, s * 0.1, s * 0.26 * (1 - deita));
  }
  elipse(c, x, b, s * 0.52, s * 0.34, '#3b2742');
  elipse(c, x, b + s * 0.08, s * 0.26, s * 0.22, '#5a3f5e');
  c.strokeStyle = '#efe4cc';
  c.lineWidth = s * 0.07;
  c.lineCap = 'round';
  for (const l of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + l * s * 0.18, b - s * 0.22);
    c.quadraticCurveTo(x + l * s * 0.5, b - s * 0.28, x + l * s * 0.38, b - s * 0.55);
    c.stroke();
    if (dorme) {
      c.lineWidth = s * 0.025;
      c.beginPath();
      c.arc(x + l * s * 0.1, b - s * 0.02, s * 0.055, 0.15, Math.PI - 0.15);
      c.stroke();
      c.lineWidth = s * 0.07;
    } else elipse(c, x + l * s * 0.1, b, s * 0.035, s * 0.045, '#efe4cc');
  }
  elipse(c, x, b + s * 0.33, s * 0.07, s * 0.085, '#c8a24a');
}

export function sapo(c: C, x: number, y: number, s: number, pedra: boolean, papo: number): void {
  const pele = pedra ? '#948b7d' : '#2b6a50';
  elipse(c, x, y + s * 0.36, s * 0.45, s * 0.09, 'rgba(0,0,0,.4)');
  for (const l of [-1, 1]) elipse(c, x + l * s * 0.3, y + s * 0.19, s * 0.15, s * 0.17, pele);
  elipse(c, x, y + s * 0.08, s * (0.3 + papo * 0.1), s * (0.25 + papo * 0.1), pele);
  for (const l of [-1, 1]) {
    elipse(c, x + l * s * 0.17, y - s * 0.18, s * 0.13, s * 0.13, pele);
    if (pedra) {
      c.fillStyle = '#332d26';
      c.fillRect(x + l * s * 0.17 - s * 0.08, y - s * 0.19, s * 0.16, s * 0.025);
    } else {
      elipse(c, x + l * s * 0.17, y - s * 0.19, s * 0.08, s * 0.085, '#ffd94a');
      elipse(c, x + l * s * 0.17, y - s * 0.19, s * 0.022, s * 0.062, '#14100c');
    }
  }
  elipse(c, x, y + s * 0.07, s * 0.2, s * (pedra ? 0.012 : 0.03 + papo * 0.09), pedra ? '#332d26' : '#2a0710');
}

export function gato(c: C, x: number, y: number, s: number, rabo: number): void {
  c.strokeStyle = '#d8cfc0';
  c.lineWidth = s * 0.09;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x + s * 0.14, y + s * 0.28);
  c.bezierCurveTo(x + s * 0.46, y + s * 0.3, x + s * (0.28 + rabo), y, x + s * (0.34 + rabo), y - s * 0.16);
  c.stroke();
  elipse(c, x, y + s * 0.14, s * 0.2, s * 0.21, '#d8cfc0');
  for (const l of [-1, 1]) poligono(c, '#d8cfc0', x + l * s * 0.22, y - s * 0.18, x + l * s * 0.19, y - s * 0.45, x + l * s * 0.03, y - s * 0.3);
  elipse(c, x, y - s * 0.15, s * 0.23, s * 0.18, '#d8cfc0');
  for (const l of [-1, 1]) {
    elipse(c, x + l * s * 0.095, y - s * 0.17, s * 0.055, s * 0.062, '#9fdc6a');
    elipse(c, x + l * s * 0.095, y - s * 0.17, s * 0.016, s * 0.05, '#14100c');
  }
}

/** Piso e escuro em volta: o lugar comum das cenas dentro da torre. */
export function torre(c: C): void {
  fundo(c, '#0b0c16');
  poligono(c, '#14222c', 0, 430, L, 430, L, A, 0, A);
  c.fillStyle = 'rgba(120,190,190,.14)';
  for (let x = 30; x < L; x += 62) c.fillRect(x, 440 + (x % 3) * 26, 34, 2);
}

/** Número fixo por índice, para espalhar estrelas e poeira sem sorteio. */
export const fixo = (i: number, k = 1): number => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export function ceu(c: C, cima: string, baixo: string): void {
  const g = c.createLinearGradient(0, -80, 0, 520);
  g.addColorStop(0, cima);
  g.addColorStop(1, baixo);
  c.fillStyle = g;
  c.fillRect(-360, -640, 1080, 1920);
}

/** Aproxima a câmera de (x, y) por um fator. */
export function camera(c: C, x: number, y: number, zoom: number, desenho: () => void): void {
  c.save();
  c.translate(180, 320);
  c.scale(zoom, zoom);
  c.translate(-x, -y);
  desenho();
  c.restore();
}

export function estrelas(c: C, t: number, alfa: number): void {
  for (let i = 0; i < 70; i++) {
    const a = alfa * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.4 + fixo(i, 3)) + i)));
    elipse(c, fixo(i) * 440 - 40, fixo(i, 2) * 380 - 40, 0.6 + fixo(i, 4) * 1.1, 0.6 + fixo(i, 4) * 1.1, `rgba(226,234,255,${a})`);
  }
}

export function lua(c: C, x: number, y: number): void {
  halo(c, x, y, 90, '200,215,255', 0.5);
  elipse(c, x, y, 22, 22, '#eef1ff');
  elipse(c, x - 7, y - 4, 5, 5, 'rgba(150,165,205,.35)');
  elipse(c, x + 8, y + 7, 3.5, 3.5, 'rgba(150,165,205,.35)');
}

export function ondas(c: C, y: number, cor: string, t: number, amp: number, vel: number): void {
  c.fillStyle = cor;
  c.beginPath();
  c.moveTo(-200, 900);
  for (let x = -200; x <= 560; x += 12) c.lineTo(x, y + Math.sin(x * 0.035 + t * vel) * amp + Math.sin(x * 0.011 - t * vel * 0.6) * amp * 1.6);
  c.lineTo(560, 900);
  c.fill();
}

export function torreDoFarol(c: C, x: number, y: number, h: number, cor: string): void {
  poligono(c, cor, x - h * 0.15, y, x - h * 0.085, y - h, x + h * 0.085, y - h, x + h * 0.15, y);
  c.fillStyle = cor;
  c.fillRect(x - h * 0.13, y - h - 7, h * 0.26, 7);
  c.fillRect(x - h * 0.07, y - h - h * 0.16, h * 0.14, h * 0.16);
  poligono(c, cor, x - h * 0.11, y - h * 1.16 - 6, x, y - h * 1.28 - 6, x + h * 0.11, y - h * 1.16 - 6);
}

/** Facho de luz a partir de (x, y), no ângulo `a`. */
export function facho(c: C, x: number, y: number, a: number, alfa: number, alcance = 460): void {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const g = c.createLinearGradient(0, 0, alcance, 0);
  g.addColorStop(0, `rgba(255,222,150,${0.75 * alfa})`);
  g.addColorStop(1, 'rgba(255,222,150,0)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, -5);
  c.lineTo(alcance, -alcance * 0.14);
  c.lineTo(alcance, alcance * 0.14);
  c.lineTo(0, 5);
  c.fill();
  c.restore();
}

export function casa(c: C, x: number, y: number, w: number, h: number, janela: number, cor = '#0d1022'): void {
  c.fillStyle = cor;
  c.fillRect(x - w / 2, y - h, w, h);
  poligono(c, cor, x - w * 0.62, y - h, x, y - h - w * 0.42, x + w * 0.62, y - h);
  if (janela <= 0) return;
  halo(c, x, y - h * 0.5, w * 0.8, '255,190,100', janela * 0.6);
  c.fillStyle = `rgba(255,205,120,${janela})`;
  c.fillRect(x - w * 0.14, y - h * 0.68, w * 0.28, h * 0.36);
}

export interface Pose {
  /** 1 = olhando para a direita. */
  lado?: number;
  /** Fase do passo; 0 = parada. */
  anda?: number;
  olhos?: number;
  cabeca?: number;
}

/** Nina de corpo inteiro: capa que balança, pernas que andam, olhos que piscam. */
export function menina(c: C, x: number, y: number, h: number, t: number, p: Pose = {}): void {
  const lado = p.lado ?? 1;
  const passada = p.anda ? Math.sin(p.anda * 7) : 0;
  const sobe = p.anda ? Math.abs(Math.cos(p.anda * 7)) * h * 0.03 : Math.sin(t * 1.8) * h * 0.008;
  const vento = Math.sin(t * 2.1) * h * 0.035 - (p.anda ? lado * h * 0.07 : 0);
  c.strokeStyle = '#1a1022';
  c.lineWidth = h * 0.08;
  c.lineCap = 'round';
  c.beginPath();
  for (const l of [-1, 1]) {
    c.moveTo(x + l * h * 0.05, y - h * 0.22);
    c.lineTo(x + l * h * 0.07 + passada * l * h * 0.14, y - (passada * l > 0 ? h * 0.04 : 0));
  }
  c.stroke();
  const topo = y - h * 0.62 - sobe;
  c.fillStyle = '#8c2f3c';
  c.beginPath();
  c.moveTo(x - h * 0.13, topo);
  c.quadraticCurveTo(x - h * 0.26 + vento, y - h * 0.34, x - h * 0.3 + vento, y - h * 0.09);
  c.quadraticCurveTo(x + vento * 0.5, y - h * 0.2, x + h * 0.3 + vento, y - h * 0.11);
  c.quadraticCurveTo(x + h * 0.24, y - h * 0.36, x + h * 0.13, topo);
  c.fill();
  poligono(c, '#1a1022', x - h * 0.08, topo, x + h * 0.08, topo, x + h * 0.14, y - h * 0.2, x - h * 0.14, y - h * 0.2);
  const cy = topo - h * 0.13 + (p.cabeca ?? 0) * h * 0.05;
  const cx = x + (p.cabeca ?? 0) * lado * h * 0.03;
  elipse(c, cx, cy, h * 0.19, h * 0.19, '#1a1022');
  elipse(c, cx - lado * h * 0.17, cy + h * 0.02, h * 0.075, h * 0.09, '#1a1022');
  const pisca = t % 3.7 < 0.13 ? 0.15 : (p.olhos ?? 1);
  for (const l of [-1, 1]) elipse(c, cx + lado * h * 0.035 + l * h * 0.062, cy + h * 0.015, h * 0.024, h * 0.032 * pisca, '#f3e9d8');
}

/** A mãe: saia longa, coque e braços que se estendem até (mx, my). */
export function mulher(c: C, x: number, y: number, h: number, t: number, maos?: [number, number], inclina = 0, alfa = 1): void {
  c.save();
  c.globalAlpha *= alfa;
  c.translate(x, y);
  c.rotate(inclina);
  const bal = Math.sin(t * 1.6) * h * 0.012;
  c.fillStyle = '#3a2b52';
  c.beginPath();
  c.moveTo(-h * 0.085, -h * 0.72);
  c.quadraticCurveTo(-h * 0.11, -h * 0.4, -h * 0.25 + bal, 0);
  c.quadraticCurveTo(0, -h * 0.05, h * 0.24 + bal, 0);
  c.quadraticCurveTo(h * 0.1, -h * 0.4, h * 0.085, -h * 0.72);
  c.fill();
  const cy = -h * 0.84 + Math.sin(t * 1.6) * h * 0.006;
  elipse(c, 0, cy, h * 0.11, h * 0.125, '#2a1d3c');
  elipse(c, -h * 0.085, cy - h * 0.09, h * 0.065, h * 0.06, '#2a1d3c');
  c.restore();
  if (!maos) return;
  c.save();
  c.globalAlpha *= alfa;
  c.strokeStyle = '#3a2b52';
  c.lineWidth = h * 0.05;
  c.lineCap = 'round';
  const ox = x + Math.sin(inclina) * h * 0.66;
  const oy = y - Math.cos(inclina) * h * 0.66;
  c.beginPath();
  c.moveTo(ox, oy);
  c.quadraticCurveTo((ox + maos[0]) / 2, Math.max(oy, maos[1]) + h * 0.08, maos[0], maos[1]);
  c.stroke();
  c.restore();
}

export function poeira(c: C, t: number, cor: string, n = 26): void {
  for (let i = 0; i < n; i++) {
    const y = ((fixo(i, 2) * 560 - t * (6 + fixo(i, 3) * 14)) % 560 + 560) % 560;
    elipse(c, fixo(i) * 360 + Math.sin(t * 0.6 + i) * 12, y, 1 + fixo(i, 4), 1 + fixo(i, 4), cor);
  }
}
