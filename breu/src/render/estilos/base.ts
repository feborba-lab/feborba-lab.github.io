/** Contrato de um estilo visual e ferramentas de desenho comuns. */
import type { Graphics } from 'pixi.js';

export type Ctx = CanvasRenderingContext2D;
export type Rnd = () => number;

export const TAU = Math.PI * 2;

export function ret(c: Ctx, cor: string, x: number, y: number, w: number, h: number): void {
  c.fillStyle = cor;
  c.fillRect(x, y, w, h);
}

/** Forma irregular fechada, como um recorte feito à mão. */
export function mancha(c: Ctx, rnd: Rnd, cx: number, cy: number, rx: number, ry: number, n = 9, jit = 0.18): void {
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

export function granulado(c: Ctx, rnd: Rnd, x: number, y: number, s: number, cor: string, n: number): void {
  c.fillStyle = cor;
  for (let i = 0; i < n; i++) c.fillRect(x + rnd() * s, y + rnd() * s, 1 + rnd() * s * 0.02, 1 + rnd() * s * 0.012);
}

export type Cor3 = [number, number, number];

export interface Estilo {
  id: 'tinta' | 'papel' | 'nanquim' | 'tinta2' | 'bordado' | 'vitral';
  nome: string;
  fundo: number;
  /** Três planos de cenário, do mais distante ao mais próximo. */
  planos: [string, string, string];
  veu: { tinta: Cor3; fio: Cor3; forcaFio: number; gota: Cor3; ondula: number; calor: number };
  /** Contorno da outra versão, visto sobre a luz e sobre o breu. */
  contorno: { naLuz: string; noBreu: string };
  nina: { corpo: number; capa: number; bordaLuz: number; bordaBreu: number; olhos: number };
  chao(c: Ctx, rnd: Rnd, x: number, y: number, s: number, luz: boolean): void;
  /** `abertos`: lados (cima, direita, baixo, esquerda) que dão para algo que não é parede. */
  parede(c: Ctx, rnd: Rnd, x: number, y: number, s: number, luz: boolean, abertos: boolean[]): void;
  vazio(c: Ctx, rnd: Rnd, x: number, y: number, s: number, luz: boolean, bordaTopo: boolean): void;
  saida(c: Ctx, x: number, y: number, s: number, luz: boolean): void;
  placa(c: Ctx, x: number, y: number, s: number, apertada: boolean, luz: boolean): void;
  porta(c: Ctx, x: number, y: number, s: number, aberta: boolean, luz: boolean): void;
  caixa(g: Graphics, s: number, luz: boolean): void;
}
