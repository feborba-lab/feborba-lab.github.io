/**
 * Pinta as duas versões da sala com o estilo escolhido e rói a borda de fora.
 */
import type { Estado, Fase, Terreno } from '../core/types.ts';
import { versao, vizinho } from '../core/world.ts';
import { type Ctx, type Estilo, mancha, TAU } from './estilos/base.ts';
import { sorteio } from './util.ts';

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
export function pintarCamada(estilo: Estilo, c: Ctx, fase: Fase, e: Estado, s: number, luz: boolean, apertadas: boolean[]): void {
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
      const abertos = [0, 1, 2, 3].map((d) => {
        const q = vizinho(fase, p, d);
        return q >= 0 && terrenoDe(fase, e, q, luz) !== '#';
      });
      estilo.parede(c, rnd, x, y, s, luz, abertos);
      if (fase.luz[p] === 'p') pilar(c, x, y, s, luz);
    } else if (t === '_') {
      const cima = vizinho(fase, p, 0);
      estilo.vazio(c, rnd, x, y, s, luz, cima >= 0 && !'#_'.includes(terrenoDe(fase, e, cima, luz)));
    } else {
      estilo.chao(c, rnd, x, y, s, luz);
      if (t === 'r') rachaduras(c, x, y, s, luz);
      if (t === 'c') cortina(c, x, y, s, luz);
      // Erguidos quando vão matar quem ficar: a cada turno alternam.
      if (t === 's' || t === 'z') espinhos(c, x, y, s, (e.turno + (t === 's' ? 0 : 1)) % 2 === 0, luz);
      if ((fase.json.passagens ?? []).flat().some(([px, py]) => py * fase.w + px === p)) volta(c, x, y, s, luz);
      if (t === '>') estilo.saida(c, x, y, s, luz);
      else if (t === 'a' || t === 'b') estilo.placa(c, x, y, s, apertadas[p]!, luz);
      else if (t === 'A' || t === 'B') estilo.porta(c, x, y, s, t === 'A' ? e.portas.a : e.portas.b, luz);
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
  // O giz só brilha no breu: a história se lê onde a luz não está.
  if (!luz) desenharPista(c, fase, s);
  rasgar(c, fase, s);
}

/** Desenhos de criança nas paredes, sem uma palavra: quem é a Vaga. */
const PISTAS: Record<number, 'maos' | 'farol' | 'chama' | 'sozinha' | 'mae'> = { 1: 'maos', 5: 'farol', 9: 'chama', 16: 'sozinha', 19: 'mae' };

function desenharPista(c: Ctx, fase: Fase, s: number): void {
  const qual = PISTAS[fase.json.id];
  if (!qual) return;
  // A parede mais alta que tem chão logo abaixo: é a que o olho encontra primeiro.
  const p = fase.breu.findIndex((t, i) => t === '#' && i + fase.w < fase.breu.length && !'#_'.includes(fase.breu[i + fase.w]!));
  if (p < 0) return;
  const x = (p % fase.w) * s;
  const y = Math.floor(p / fase.w) * s;
  const tracos = (pontos: number[]): void => {
    c.beginPath();
    for (let i = 0; i < pontos.length; i += 2) c.lineTo(x + pontos[i]! * s, y + pontos[i + 1]! * s);
    c.stroke();
  };
  const roda = (px: number, py: number, r: number): void => {
    c.beginPath();
    c.arc(x + px * s, y + py * s, r * s, 0, TAU);
    c.stroke();
  };
  const gente = (px: number, alto: number): void => {
    const topo = 0.82 - alto;
    roda(px, topo, 0.065);
    tracos([px, topo + 0.07, px - 0.09, 0.82, px + 0.09, 0.82, px, topo + 0.07]);
  };
  const chama = (px: number, py: number): void => tracos([px, py - 0.14, px + 0.07, py, px, py + 0.06, px - 0.07, py, px, py - 0.14]);
  c.strokeStyle = 'rgba(214,240,232,.55)';
  c.lineWidth = Math.max(1, s * 0.022);
  c.lineJoin = c.lineCap = 'round';
  if (qual === 'maos') {
    gente(0.3, 0.55);
    gente(0.68, 0.38);
    tracos([0.34, 0.52, 0.49, 0.62, 0.64, 0.63]);
  } else if (qual === 'farol') {
    tracos([0.36, 0.85, 0.43, 0.32, 0.57, 0.32, 0.64, 0.85, 0.36, 0.85]);
    tracos([0.43, 0.32, 0.5, 0.18, 0.57, 0.32]);
    for (const l of [-1, 1]) tracos([0.5 + l * 0.14, 0.27, 0.5 + l * 0.34, 0.2]);
  } else if (qual === 'chama') {
    gente(0.45, 0.55);
    chama(0.45, 0.52);
    gente(0.75, 0.34);
  } else if (qual === 'sozinha') {
    gente(0.3, 0.38);
    chama(0.72, 0.22);
  } else {
    gente(0.36, 0.38);
    chama(0.62, 0.46);
    for (const [px, py] of [[0.75, 0.3], [0.8, 0.5], [0.52, 0.22]] as const) roda(px, py, 0.012);
  }
}

/** Chão rachado: as mesmas fendas em qualquer estilo, escuras na luz e claras no breu. */
function rachaduras(c: Ctx, x: number, y: number, s: number, luz: boolean): void {
  c.strokeStyle = luz ? '#2b120a' : '#d8fff4';
  c.lineWidth = Math.max(1.5, s * 0.035);
  c.lineJoin = 'round';
  for (const linha of [[0.1, 0.3, 0.36, 0.42, 0.5, 0.33, 0.72, 0.5, 0.92, 0.44], [0.5, 0.33, 0.46, 0.6, 0.58, 0.72, 0.5, 0.92], [0.46, 0.6, 0.22, 0.74]]) {
    c.beginPath();
    for (let i = 0; i < linha.length; i += 2) c.lineTo(x + linha[i]! * s, y + linha[i + 1]! * s);
    c.stroke();
  }
}

/** Pilar rachado: coluna com capitel e base, aberta por uma rachadura em galho. */
function pilar(c: Ctx, x: number, y: number, s: number, luz: boolean): void {
  const claro = luz ? '#b98a5e' : '#5c8790';
  const corpo = luz ? '#7d573a' : '#33545d';
  const sombra = luz ? '#4a3020' : '#1c3138';
  c.fillStyle = 'rgba(0,0,0,.45)';
  c.beginPath();
  c.ellipse(x + s / 2, y + s * 0.9, s * 0.38, s * 0.08, 0, 0, TAU);
  c.fill();
  c.fillStyle = corpo;
  c.fillRect(x + s * 0.27, y + s * 0.18, s * 0.46, s * 0.68);
  c.fillStyle = sombra;
  c.fillRect(x + s * 0.58, y + s * 0.18, s * 0.15, s * 0.68);
  c.fillStyle = claro;
  c.fillRect(x + s * 0.17, y + s * 0.07, s * 0.66, s * 0.13);
  c.fillRect(x + s * 0.17, y + s * 0.8, s * 0.66, s * 0.11);
  c.strokeStyle = '#0a0608';
  c.lineWidth = Math.max(2, s * 0.04);
  c.beginPath();
  c.moveTo(x + s * 0.55, y + s * 0.2);
  for (const [px, py] of [[0.43, 0.36], [0.55, 0.47], [0.39, 0.64], [0.47, 0.8]] as const) c.lineTo(x + px * s, y + py * s);
  c.moveTo(x + s * 0.55, y + s * 0.47);
  c.lineTo(x + s * 0.68, y + s * 0.55);
  c.stroke();
  // Lascas caídas ao pé.
  c.fillStyle = claro;
  for (const [px, py, r] of [[0.14, 0.88, 0.05], [0.86, 0.9, 0.04], [0.22, 0.95, 0.03]] as const) c.fillRect(x + px * s, y + py * s, r * s, r * s);
}

/** Cortina: tiras de pano penduradas; gente passa, luz não. */
function cortina(c: Ctx, x: number, y: number, s: number, luz: boolean): void {
  for (let i = 0; i < 5; i++) {
    const px = x + s * (0.06 + i * 0.18);
    c.fillStyle = luz ? (i % 2 ? '#7a2f3e' : '#8f3a47') : i % 2 ? '#24304f' : '#2d3b60';
    c.beginPath();
    c.moveTo(px, y);
    c.quadraticCurveTo(px + s * 0.05, y + s * 0.45, px - s * 0.01, y + s * 0.92);
    c.lineTo(px + s * 0.08, y + s * 0.82);
    c.lineTo(px + s * 0.15, y + s * 0.95);
    c.quadraticCurveTo(px + s * 0.11, y + s * 0.45, px + s * 0.16, y);
    c.fill();
  }
  c.fillStyle = luz ? '#c7a15a' : '#7d8fb8';
  c.fillRect(x, y, s, s * 0.07);
}

/** Espinhos: quatro furos sempre; pontas só quando erguidos. */
function espinhos(c: Ctx, x: number, y: number, s: number, erguidos: boolean, luz: boolean): void {
  for (const [px, py] of [[0.3, 0.34], [0.7, 0.34], [0.3, 0.74], [0.7, 0.74]] as const) {
    const cx = x + px * s;
    const cy = y + py * s;
    c.fillStyle = '#10070a';
    c.beginPath();
    c.ellipse(cx, cy, s * 0.11, s * 0.055, 0, 0, TAU);
    c.fill();
    if (!erguidos) continue;
    c.fillStyle = luz ? '#e9dccb' : '#cfe9ff';
    c.strokeStyle = '#2a1418';
    c.lineWidth = Math.max(1, s * 0.02);
    c.beginPath();
    c.moveTo(cx - s * 0.08, cy);
    c.lineTo(cx, cy - s * 0.27);
    c.lineTo(cx + s * 0.08, cy);
    c.closePath();
    c.fill();
    c.stroke();
  }
}

/** Escada de volta entre andares: degraus em leque. */
function volta(c: Ctx, x: number, y: number, s: number, luz: boolean): void {
  c.fillStyle = 'rgba(8,4,10,.55)';
  c.beginPath();
  c.arc(x + s / 2, y + s / 2, s * 0.4, 0, TAU);
  c.fill();
  c.strokeStyle = luz ? '#ffe2ae' : '#cfeee8';
  c.lineWidth = Math.max(1.5, s * 0.04);
  c.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = i * 0.8;
    c.moveTo(x + s / 2, y + s / 2);
    c.lineTo(x + s / 2 + Math.cos(a) * s * (0.16 + i * 0.035), y + s / 2 + Math.sin(a) * s * (0.16 + i * 0.035));
  }
  c.stroke();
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
      // A mordida nunca passa da própria rocha: não come a escada nem o chão vizinho.
      c.save();
      c.beginPath();
      c.rect(x * s, y * s, s, s);
      c.clip();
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
      c.restore();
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
