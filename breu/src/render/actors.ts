/** Personagens e objetos, desenhados em vetor. Coordenadas em frações da célula (`s`). */
import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { Estilo } from './estilos/base.ts';
import { tinta } from './estilos/tinta.ts';
import { amortecer, canvas } from './util.ts';

export function brilho(cor: string): Texture {
  const [c, x] = canvas(128, 128);
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${cor},1)`);
  g.addColorStop(0.35, `rgba(${cor},.35)`);
  g.addColorStop(1, `rgba(${cor},0)`);
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return Texture.from(c);
}

interface Ponto {
  x: number;
  y: number;
}


export class Nina extends Container {
  cores: Estilo['nina'] = tinta.nina;
  private sombra = new Graphics();
  private corpo = new Graphics();
  private capa: Ponto[] = [];
  private fita: Ponto[] = [];
  private rumo = 0;
  luz = 1;
  /** Há perigo por perto: olhos arregalados e um tremor. */
  medo = false;
  /** Lado em que há algo para empurrar: as mãos vão até lá. */
  apoio: { x: number; y: number } | null = null;

  constructor() {
    super();
    this.addChild(this.sombra, this.corpo);
  }

  assentar(): void {
    this.capa = [];
    this.fita = [];
  }

  corpoAlpha(a: number): void {
    this.corpo.alpha = a;
  }

  virar(dx: number): void {
    if (dx) this.rumo = Math.sign(dx);
  }

  desenhar(s: number, tempo: number, dt: number, pulo: number, movimento: boolean): void {
    const y = -pulo * s * 0.16;
    // Passada: enquanto o passo dura, uma perna sobe e depois a outra.
    const passada = movimento ? Math.sin(pulo * Math.PI * 2) * s * 0.07 : 0;
    this.corpo.x = this.medo && movimento ? Math.sin(tempo * 31) * s * 0.012 : 0;
    const vento = movimento ? Math.sin(tempo * 1.7) * s * 0.012 : 0;
    const corrente = (lista: Ponto[], ox: number, oy: number, n: number, passo: number): void => {
      // Cadeia que segue o ombro com atraso: capa e cabelo reagem ao movimento.
      const ax = this.x + ox;
      const ay = this.y + oy;
      if (lista.length !== n) lista.splice(0, lista.length, ...Array.from({ length: n }, (_, i) => ({ x: ax, y: ay + i * passo })));
      lista[0]!.x = ax;
      lista[0]!.y = ay;
      for (let i = 1; i < n; i++) {
        const p = lista[i]!;
        const q = lista[i - 1]!;
        p.x = amortecer(p.x, q.x - this.rumo * passo * 0.25 + vento * i, movimento ? 14 : 60, dt);
        p.y = amortecer(p.y, q.y + passo, movimento ? 14 : 60, dt);
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        const max = passo * 1.7;
        if (d > max) {
          p.x = q.x + ((p.x - q.x) / d) * max;
          p.y = q.y + ((p.y - q.y) / d) * max;
        }
      }
    };
    corrente(this.capa, 0, y - s * 0.08, 4, s * 0.11);
    corrente(this.fita, -this.rumo * s * 0.1, y - s * 0.32, 4, s * 0.065);

    // Sombra comprida, para o lado oposto da luz que ela carrega, tremendo com a chama.
    const treme = movimento ? Math.sin(tempo * 11) * s * 0.012 : 0;
    this.sombra.clear()
      .ellipse(0, s * 0.33, s * 0.23 * (1 - pulo * 0.25), s * 0.08)
      .fill({ color: 0x000000, alpha: 0.42 })
      .poly([-s * 0.14, s * 0.31, s * 0.08, s * 0.35, -s * 0.34 + treme, s * 0.5 + treme, -s * 0.44 + treme, s * 0.44])
      .fill({ color: 0x000000, alpha: this.luz > 0.5 ? 0.22 : 0 });
    // Respiração lenta e a cabeça um pouco caída.
    const folego = movimento ? Math.sin(tempo * 2.1) * s * 0.008 : 0;
    const inclina = this.rumo * s * 0.022;

    const g = this.corpo.clear();
    const rel = (p: Ponto) => ({ x: p.x - this.x, y: p.y - this.y });
    const { corpo: TINTA, capa, bordaLuz, bordaBreu, olhos } = this.cores;
    const contorno = this.luz > 0.5 ? bordaLuz : bordaBreu;
    const [, c1, c2, c3] = this.capa.map(rel) as [Ponto, Ponto, Ponto, Ponto];
    // Capa.
    g.moveTo(-s * 0.13, y - s * 0.1)
      .quadraticCurveTo(c1.x - s * 0.25, c1.y, c3.x - s * 0.19, c3.y)
      .quadraticCurveTo(c3.x, c3.y + s * 0.05, c3.x + s * 0.19, c3.y - s * 0.01)
      .quadraticCurveTo(c2.x + s * 0.23, c2.y - s * 0.03, s * 0.13, y - s * 0.1)
      .closePath()
      .fill(capa)
      .stroke({ width: s * 0.028, color: contorno, alpha: 0.9 });
    // Pernas e vestido.
    g.roundRect(-s * 0.09, y + s * 0.2 - Math.max(0, passada), s * 0.065, s * 0.13, s * 0.03).fill(TINTA);
    g.roundRect(s * 0.025, y + s * 0.2 - Math.max(0, -passada), s * 0.065, s * 0.13, s * 0.03).fill(TINTA);
    g.moveTo(-s * 0.08, y - s * 0.09).lineTo(s * 0.08, y - s * 0.09).lineTo(s * 0.15, y + s * 0.22).lineTo(-s * 0.15, y + s * 0.22).closePath().fill(TINTA);
    if (this.apoio) {
      const { x: ax, y: ay } = this.apoio;
      for (const lado of [-1, 1]) {
        const ox = -ay * lado * s * 0.09;
        const oy = y - s * 0.02 + ax * lado * s * 0.09;
        const mx = ox + ax * s * 0.34;
        const my = oy + ay * s * 0.34;
        g.moveTo(ox, oy).lineTo(mx, my).stroke({ width: s * 0.06, color: TINTA, cap: 'round' });
        g.circle(mx, my, s * 0.038).fill(olhos);
      }
    }
    // Cabelo: duas fitas que arrastam atrás.
    const [f0, f1, f2, f3] = this.fita.map(rel) as [Ponto, Ponto, Ponto, Ponto];
    g.moveTo(f0.x, f0.y).bezierCurveTo(f1.x, f1.y, f2.x, f2.y, f3.x, f3.y).stroke({ width: s * 0.075, color: TINTA, cap: 'round' });
    g.moveTo(f0.x + s * 0.05, f0.y).bezierCurveTo(f1.x + s * 0.1, f1.y, f2.x + s * 0.02, f2.y + s * 0.03, f3.x + s * 0.09, f3.y + s * 0.02).stroke({ width: s * 0.03, color: TINTA, cap: 'round' });
    // Cabeça.
    const cy = y - s * 0.22 + folego;
    g.circle(inclina, cy, s * 0.165).fill(TINTA).stroke({ width: s * 0.028, color: contorno, alpha: 0.95 });
    g.moveTo(inclina - s * 0.17, cy)
      .quadraticCurveTo(inclina - s * 0.12, cy - s * 0.26, inclina + s * 0.02, cy - s * 0.2)
      .quadraticCurveTo(inclina + s * 0.19, cy - s * 0.2, inclina + s * 0.175, cy + s * 0.02)
      .quadraticCurveTo(inclina + s * 0.06, cy - s * 0.1, inclina - s * 0.17, cy)
      .fill(TINTA);
    // Olhos: dois pontos claros, voltados para onde ela anda; piscam fora de compasso.
    const ox = this.rumo * s * 0.045;
    const pisca = movimento && (tempo % 4.3 < 0.12 || (tempo % 11.7 > 0.3 && tempo % 11.7 < 0.4)) ? 0.2 : 1;
    const olho = this.medo ? 1.7 : 1;
    g.ellipse(inclina + ox - s * 0.05, cy + s * 0.03, s * 0.017 * olho, s * 0.022 * olho * pisca).ellipse(inclina + ox + s * 0.05, cy + s * 0.03, s * 0.017 * olho, s * 0.022 * olho * pisca).fill(olhos);
    if (this.medo) g.moveTo(-s * 0.025, y - s * 0.115).quadraticCurveTo(0, y - s * 0.14, s * 0.025, y - s * 0.115).stroke({ width: s * 0.014, color: olhos });
  }
}

export class Vaga extends Container {
  private halo: Sprite;
  private corpo = new Graphics();
  private cauda: Ponto[] = [];
  /** Sobe quando ela se emociona (canção, fim de fase) e decai sozinho. */
  emocao = 0;
  /** Tempo restante do balanço de "não". */
  nao = 0;

  constructor(textura: Texture) {
    super();
    this.halo = new Sprite(textura);
    this.halo.anchor.set(0.5);
    this.halo.blendMode = 'add';
    this.addChild(this.halo, this.corpo);
  }

  assentar(): void {
    this.cauda = [];
  }

  desenhar(s: number, tempo: number, dt: number, movimento: boolean): void {
    this.emocao = Math.max(0, this.emocao - dt * 0.6);
    const flutua = movimento ? Math.sin(tempo * 2.4) * s * 0.035 : 0;
    const pulsa = 1 + (movimento ? Math.sin(tempo * 3.1) * 0.05 : 0) + this.emocao * 0.3 * (0.6 + 0.4 * Math.sin(tempo * 14));
    this.halo.width = this.halo.height = s * 2.1 * pulsa;
    this.halo.alpha = 0.42 + this.emocao * 0.25;
    this.halo.y = flutua;

    if (this.cauda.length !== 8) this.cauda = Array.from({ length: 8 }, () => ({ x: this.x, y: this.y }));
    // Flutua em oito, devagar.
    this.nao = Math.max(0, this.nao - dt);
    const recusa = movimento ? Math.sin(this.nao * 38) * this.nao * s * 0.28 : 0;
    const vx = (movimento ? Math.sin(tempo * 1.3) * s * 0.045 : 0) + recusa;
    const vy = flutua + (movimento ? Math.sin(tempo * 2.6) * s * 0.022 : 0);
    let ant: Ponto = { x: this.x + vx, y: this.y + vy };
    const g = this.corpo.clear();
    this.cauda.forEach((p, i) => {
      p.x = amortecer(p.x, ant.x + Math.sin(tempo * 3 - i * 0.8) * s * 0.006 * (movimento ? i : 0), 22 - i * 2, dt);
      p.y = amortecer(p.y, ant.y + s * 0.032, 22 - i * 2, dt);
      ant = p;
      g.circle(p.x - this.x, p.y - this.y, s * (0.07 - i * 0.0075) * pulsa).fill({ color: 0xffc97a, alpha: 0.55 - i * 0.06 });
    });
    const r = s * 0.13 * pulsa;
    const ponta = movimento ? Math.sin(tempo * 7) * r * 0.25 : 0;
    g.moveTo(vx + ponta, vy - r * 2)
      .bezierCurveTo(vx + r * 0.3, vy - r * 1.3, vx + r * 1.1, vy - r * 0.7, vx + r, vy + r * 0.1)
      .bezierCurveTo(vx + r * 0.95, vy + r * 1.25, vx - r * 0.95, vy + r * 1.25, vx - r, vy + r * 0.1)
      .bezierCurveTo(vx - r * 1.1, vy - r * 0.7, vx - r * 0.3, vy - r * 1.3, vx + ponta, vy - r * 2)
      .fill(0xfff1c4)
      .stroke({ width: s * 0.024, color: 0xc4641a, alpha: 0.9 });
    g.ellipse(vx, vy + r * 0.3, r * 0.62, r * 0.5).fill({ color: 0xffffff, alpha: 0.75 });
    const pisca = movimento && tempo % 5.1 < 0.14 ? 0.2 : 1;
    g.ellipse(vx - r * 0.34, vy, r * 0.13, r * 0.19 * pisca).ellipse(vx + r * 0.34, vy, r * 0.13, r * 0.19 * pisca).fill(0x5a2c12);
  }
}

/** Caixa guardada dentro de uma parede: só o contorno, para o jogador lembrar. */
export function desenharGuardada(g: Graphics, s: number): void {
  g.clear().roundRect(-s * 0.26, -s * 0.26, s * 0.52, s * 0.52, s * 0.05).stroke({ width: s * 0.025, color: 0xffd9a0, alpha: 0.45 });
  g.moveTo(-s * 0.26, -s * 0.26).lineTo(s * 0.26, s * 0.26).stroke({ width: s * 0.02, color: 0xffd9a0, alpha: 0.3 });
}

export function desenharLampiao(g: Graphics, s: number, tempo: number): void {
  const chama = 1 + Math.sin(tempo * 9) * 0.06 + Math.sin(tempo * 23) * 0.04;
  g.clear()
    .roundRect(-s * 0.2, -s * 0.24, s * 0.4, s * 0.48, s * 0.08)
    .fill(0x1b100a)
    .stroke({ width: s * 0.035, color: 0xe0a457 })
    .ellipse(0, s * 0.02, s * 0.08 * chama, s * 0.13 * chama)
    .fill(0xffe7a8)
    .rect(-s * 0.25, -s * 0.3, s * 0.5, s * 0.07)
    .fill(0xe0a457)
    .moveTo(0, -s * 0.3)
    .lineTo(0, -s * 0.42)
    .stroke({ width: s * 0.03, color: 0xe0a457 });
}
