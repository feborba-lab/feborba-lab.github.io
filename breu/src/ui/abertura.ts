/**
 * A abertura: dez planos em silhueta, com narração curta. Tudo desenhado em código
 * sobre um palco de 360 × 640; cada plano é uma função do seu próprio tempo.
 */
import { elipse, fundo, halo, mistura, passo, poligono, TAU, vaga } from './cenas.ts';

type C = CanvasRenderingContext2D;
type Fala = [de: number, pt: string, en: string];

export interface Plano {
  dur: number;
  falas: Fala[];
  desenhar: (c: C, t: number) => void;
}

/** Número fixo por índice, para espalhar estrelas e poeira sem sorteio. */
const fixo = (i: number, k = 1): number => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

function ceu(c: C, cima: string, baixo: string): void {
  const g = c.createLinearGradient(0, -80, 0, 520);
  g.addColorStop(0, cima);
  g.addColorStop(1, baixo);
  c.fillStyle = g;
  c.fillRect(-360, -640, 1080, 1920);
}

/** Aproxima a câmera de (x, y) por um fator. */
function camera(c: C, x: number, y: number, zoom: number, desenho: () => void): void {
  c.save();
  c.translate(180, 320);
  c.scale(zoom, zoom);
  c.translate(-x, -y);
  desenho();
  c.restore();
}

function estrelas(c: C, t: number, alfa: number): void {
  for (let i = 0; i < 70; i++) {
    const a = alfa * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.4 + fixo(i, 3)) + i)));
    elipse(c, fixo(i) * 440 - 40, fixo(i, 2) * 380 - 40, 0.6 + fixo(i, 4) * 1.1, 0.6 + fixo(i, 4) * 1.1, `rgba(226,234,255,${a})`);
  }
}

function lua(c: C, x: number, y: number): void {
  halo(c, x, y, 90, '200,215,255', 0.5);
  elipse(c, x, y, 22, 22, '#eef1ff');
  elipse(c, x - 7, y - 4, 5, 5, 'rgba(150,165,205,.35)');
  elipse(c, x + 8, y + 7, 3.5, 3.5, 'rgba(150,165,205,.35)');
}

function ondas(c: C, y: number, cor: string, t: number, amp: number, vel: number): void {
  c.fillStyle = cor;
  c.beginPath();
  c.moveTo(-200, 900);
  for (let x = -200; x <= 560; x += 12) c.lineTo(x, y + Math.sin(x * 0.035 + t * vel) * amp + Math.sin(x * 0.011 - t * vel * 0.6) * amp * 1.6);
  c.lineTo(560, 900);
  c.fill();
}

function torreDoFarol(c: C, x: number, y: number, h: number, cor: string): void {
  poligono(c, cor, x - h * 0.15, y, x - h * 0.085, y - h, x + h * 0.085, y - h, x + h * 0.15, y);
  c.fillStyle = cor;
  c.fillRect(x - h * 0.13, y - h - 7, h * 0.26, 7);
  c.fillRect(x - h * 0.07, y - h - h * 0.16, h * 0.14, h * 0.16);
  poligono(c, cor, x - h * 0.11, y - h * 1.16 - 6, x, y - h * 1.28 - 6, x + h * 0.11, y - h * 1.16 - 6);
}

/** Facho de luz a partir de (x, y), no ângulo `a`. */
function facho(c: C, x: number, y: number, a: number, alfa: number, alcance = 460): void {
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

function casa(c: C, x: number, y: number, w: number, h: number, janela: number, cor = '#0d1022'): void {
  c.fillStyle = cor;
  c.fillRect(x - w / 2, y - h, w, h);
  poligono(c, cor, x - w * 0.62, y - h, x, y - h - w * 0.42, x + w * 0.62, y - h);
  if (janela <= 0) return;
  halo(c, x, y - h * 0.5, w * 0.8, '255,190,100', janela * 0.6);
  c.fillStyle = `rgba(255,205,120,${janela})`;
  c.fillRect(x - w * 0.14, y - h * 0.68, w * 0.28, h * 0.36);
}

interface Pose {
  /** 1 = olhando para a direita. */
  lado?: number;
  /** Fase do passo; 0 = parada. */
  anda?: number;
  olhos?: number;
  cabeca?: number;
}

/** Nina de corpo inteiro: capa que balança, pernas que andam, olhos que piscam. */
function menina(c: C, x: number, y: number, h: number, t: number, p: Pose = {}): void {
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
function mulher(c: C, x: number, y: number, h: number, t: number, maos?: [number, number], inclina = 0, alfa = 1): void {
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

function poeira(c: C, t: number, cor: string, n = 26): void {
  for (let i = 0; i < n; i++) {
    const y = ((fixo(i, 2) * 560 - t * (6 + fixo(i, 3) * 14)) % 560 + 560) % 560;
    elipse(c, fixo(i) * 360 + Math.sin(t * 0.6 + i) * 12, y, 1 + fixo(i, 4), 1 + fixo(i, 4), cor);
  }
}

/** O quarto de Nina; `vela` de 0 a 1 é a força da luz. */
function quarto(c: C, t: number, vela: number): void {
  fundo(c, '#0c0a18');
  c.fillStyle = '#1c1630';
  c.fillRect(-200, 40, 760, 440);
  c.fillStyle = '#130f22';
  c.fillRect(-200, 480, 760, 420);
  // Janela com o céu da noite.
  c.fillStyle = '#16224a';
  c.fillRect(230, 130, 86, 112);
  for (let i = 0; i < 6; i++) elipse(c, 238 + fixo(i, 7) * 70, 138 + fixo(i, 8) * 94, 1.2, 1.2, '#dfe8ff');
  c.strokeStyle = '#2b2146';
  c.lineWidth = 6;
  c.strokeRect(230, 130, 86, 112);
  c.beginPath();
  c.moveTo(273, 130);
  c.lineTo(273, 242);
  c.stroke();
  const treme = 1 + Math.sin(t * 11) * 0.04 + Math.sin(t * 6.3) * 0.03;
  halo(c, 78, 338, 250 * vela * treme, '255,184,100', 0.75);
  c.fillStyle = '#2b2146';
  c.fillRect(54, 372, 50, 108);
  c.fillStyle = '#e8dcc0';
  c.fillRect(73, 348, 9, 24);
  if (vela > 0.05) {
    elipse(c, 77.5 + Math.sin(t * 9) * 1.2, 338, 4.5 * vela, 10 * vela * treme, '#ffd27a');
    elipse(c, 77.5, 341, 2 * vela, 5 * vela, '#fff6dc');
  }
}

function cama(c: C, t: number): void {
  c.fillStyle = '#4a3350';
  c.fillRect(140, 448, 190, 40);
  c.fillRect(322, 392, 14, 96);
  c.fillRect(138, 424, 10, 64);
  elipse(c, 300, 436, 26, 13, '#e8dcc0');
  const respira = Math.sin(t * 1.5) * 3;
  c.fillStyle = '#6a3b52';
  c.beginPath();
  c.moveTo(146, 452);
  c.quadraticCurveTo(200, 424 - respira, 280, 438);
  c.lineTo(284, 462);
  c.lineTo(146, 462);
  c.fill();
}

function notas(c: C, t: number, x: number, y: number): void {
  for (let i = 0; i < 5; i++) {
    const k = ((t * 0.28 + i / 5) % 1 + 1) % 1;
    const a = Math.sin(k * Math.PI);
    const px = x + k * 90 + Math.sin(k * 9 + i) * 12;
    const py = y - k * 130;
    elipse(c, px, py, 4.5, 3.5, `rgba(255,214,140,${a})`);
    c.fillStyle = `rgba(255,214,140,${a})`;
    c.fillRect(px + 3, py - 14, 1.6, 14);
  }
}

/** A mancha da noite: borda viva que desce de `y0` até `y1`. */
function mancha(c: C, t: number, y0: number, y1: number, larg: number): void {
  if (y1 <= y0) return;
  for (const [folga, cor] of [[16, 'rgba(34,24,62,.55)'], [0, '#100c22']] as const) {
    c.fillStyle = cor;
    c.beginPath();
    for (let lado = -1; lado <= 1; lado += 2)
      for (let i = 0; i <= 28; i++) {
        const k = lado < 0 ? i / 28 : 1 - i / 28;
        const w = folga + (10 + larg * Math.pow(k, 1.6)) * (1 + 0.16 * Math.sin(k * 13 - t * 1.7 + lado * 2) + 0.08 * Math.sin(k * 29 + t * 2.3));
        c.lineTo(180 + lado * w + Math.sin(k * 5 + t * 0.8) * 14 * k, mistura(y0, y1, k));
      }
    c.quadraticCurveTo(180, y1 + 46 + folga, 180 - larg * 0.9, y1);
    c.fill();
  }
}

function parDeOlhos(c: C, x: number, y: number, r: number, cor: string, t: number, k: number): void {
  const abre = passo(t, k, k + 0.4) * ((t + k) % 2.9 < 0.14 ? 0.15 : 1);
  halo(c, x, y, r * 7, '150,220,160', 0.12 * abre);
  for (const l of [-1, 1]) elipse(c, x + l * r * 2.1, y, r, r * 1.15 * abre, cor);
}

export const ABERTURA: Plano[] = [
  // 1. A vila de noite, vista do mar.
  {
    dur: 10,
    falas: [
      [1.2, 'Havia uma vila na beira do mar.', 'There was a village by the sea.'],
      [5.4, 'E ali, como em todo lugar, anoitecia.', 'And there, as everywhere, night would fall.'],
    ],
    desenhar(c, t) {
      ceu(c, '#070a1c', '#22305c');
      estrelas(c, t, 1);
      lua(c, 74, 118 - t);
      camera(c, mistura(160, 196, passo(t, 0, 10)), mistura(300, 330, passo(t, 0, 10)), mistura(1, 1.16, passo(t, 0, 10)), () => {
        facho(c, 272, 236, Math.PI + Math.sin(t * 0.55) * 0.5 + 0.1, 0.55);
        ondas(c, 402, '#141d40', t, 3, 0.9);
        poligono(c, '#0a0d1d', -200, 470, 60, 418, 190, 440, 250, 404, 330, 408, 560, 470, 560, 900, -200, 900);
        torreDoFarol(c, 272, 410, 150, '#0a0d1d');
        halo(c, 272, 236, 50, '255,222,150');
        for (const [x, y, w, h, f] of [[60, 428, 40, 34, 1], [112, 438, 32, 28, 0.4], [158, 446, 46, 40, 1], [222, 432, 30, 26, 0.7]] as const) casa(c, x, y, w, h, f);
        ondas(c, 478, '#0d1430', t, 5, 1.3);
        ondas(c, 522, '#080d22', t + 2, 7, 1.7);
      });
    },
  },
  // 2. A canção de ninar.
  {
    dur: 9,
    falas: [
      [0.8, 'Toda noite, a faroleira cantava para a filha dormir.', 'Every night, the lighthouse keeper sang her daughter to sleep.'],
    ],
    desenhar(c, t) {
      camera(c, mistura(160, 205, passo(t, 0, 9)), mistura(330, 368, passo(t, 0, 9)), mistura(1.02, 1.22, passo(t, 0, 9)), () => {
        quarto(c, t, 1);
        cama(c, t);
        menina(c, 278, 458, 64, t, { lado: -1, olhos: 1 - passo(t, 5.5, 7.5) * 0.9, cabeca: passo(t, 6, 8) });
        cama_manta(c, t);
        mulher(c, 196, 488, 170, t, [252, 430 + Math.sin(t * 1.6) * 4], 0.12);
        notas(c, t, 206, 318);
      });
      poeira(c, t, 'rgba(255,214,140,.35)', 14);
    },
  },
  // 3. A vela se apaga.
  {
    dur: 10,
    falas: [
      [0.8, 'Nina gostava da canção.', 'Nina loved the song.'],
      [4.4, 'Do que ela não gostava era do que vinha depois.', 'What she did not love was what came after.'],
    ],
    desenhar(c, t) {
      const vela = 1 - passo(t, 2.6, 3.6);
      const medo = passo(t, 3.8, 8);
      camera(c, 196, mistura(350, 372, medo), mistura(1.1, 1.32, medo), () => {
        quarto(c, t, vela);
        // Sombras compridas saem dos cantos.
        for (let i = 0; i < 4; i++) {
          const lado = i % 2 ? 1 : -1;
          const base = lado < 0 ? -20 : 390;
          const y = 120 + i * 78;
          const ate = base - lado * (90 + i * 26) * medo;
          c.strokeStyle = '#07060f';
          c.lineWidth = 16 * medo;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(base, y);
          c.quadraticCurveTo((base + ate) / 2, y - 50 + Math.sin(t * 1.4 + i) * 16, ate, y + 40);
          c.stroke();
          c.lineWidth = 5 * medo;
          for (const d of [-14, 4, 20]) {
            c.beginPath();
            c.moveTo(ate, y + 40);
            c.quadraticCurveTo(ate - lado * 16, y + 40 + d, ate - lado * 30 * medo, y + 52 + d * 1.6);
            c.stroke();
          }
        }
        cama(c, t * 2.6);
        menina(c, 278 + Math.sin(t * 26) * 1.2 * medo, 458, 64, t, { lado: -1, olhos: 0.3 + 1.1 * passo(t, 3, 4), cabeca: -0.6 * medo });
        cama_manta(c, t * 2.6);
        parDeOlhos(c, 96, 214, 3, '#cfe8ff', t, 5);
        parDeOlhos(c, 172, 152, 2.2, '#cfe8ff', t, 6.2);
        parDeOlhos(c, 40, 300, 2.6, '#cfe8ff', t, 7);
      });
    },
  },
  // 4. A promessa.
  {
    dur: 10,
    falas: [
      [1, '“Nada vai te machucar”, a mãe prometeu.', '“Nothing will ever hurt you,” her mother promised.'],
      [5.6, '“Nem o escuro.”', '“Not even the dark.”'],
    ],
    desenhar(c, t) {
      const luz = passo(t, 1.6, 4);
      fundo(c, '#0a0814');
      camera(c, 180, mistura(352, 340, passo(t, 0, 10)), mistura(1.25, 1.06, passo(t, 0, 10)), () => {
        halo(c, 182, 372, 150 + 150 * passo(t, 5.6, 8), '255,190,110', 0.7 * luz);
        c.fillStyle = 'rgba(70,52,88,.5)';
        c.fillRect(-100, 470, 560, 5);
        mulher(c, 126, 474, 190, t, [178, 392], 0.22);
        menina(c, 232, 474, 112, t, { lado: -1, cabeca: 0.6 - passo(t, 2.4, 3.6) });
        if (luz > 0) {
          elipse(c, 181, 390, 7 * luz, 8 * luz, '#fff1c4');
          halo(c, 181, 390, 46 * luz, '255,224,150');
        }
        c.strokeStyle = '#3a2b52';
        c.lineWidth = 8;
        c.beginPath();
        c.arc(181, 388, 15, 0.25, Math.PI - 0.25);
        c.stroke();
      });
      poeira(c, t, `rgba(255,214,140,${0.5 * luz})`);
    },
  },
  // 5. A subida do farol.
  {
    dur: 10,
    falas: [
      [0.8, 'Naquela madrugada, ela subiu os degraus do farol.', 'Before dawn, she climbed the lighthouse stairs.'],
      [5.6, 'Todos eles. Sem parar.', 'Every one of them. Without stopping.'],
    ],
    desenhar(c, t) {
      const sobe = (t / 10) * 620;
      fundo(c, '#0b0a18');
      c.save();
      c.translate(0, sobe);
      // Parede redonda, janelinhas e a escada em caracol.
      c.fillStyle = '#1a1730';
      c.fillRect(60, -760, 240, 1500);
      for (let i = 0; i < 9; i++) {
        const y = 420 - i * 130;
        c.fillStyle = '#22305c';
        c.beginPath();
        c.arc(i % 2 ? 100 : 260, y - 50, 13, Math.PI, 0);
        c.rect((i % 2 ? 100 : 260) - 13, y - 50, 26, 26);
        c.fill();
        elipse(c, (i % 2 ? 96 : 264), y - 48, 1.4, 1.4, '#dfe8ff');
      }
      for (let i = 0; i < 70; i++) {
        const a = i * 0.34;
        const x = 180 + Math.sin(a) * 92;
        const larg = 34 + Math.abs(Math.cos(a)) * 30;
        c.fillStyle = Math.cos(a) > 0 ? '#4c3f66' : '#2a2444';
        c.fillRect(x - larg / 2, 500 - i * 17, larg, 7);
      }
      c.restore();
      const i = (t * 62) / 17;
      const a = i * 0.34;
      const x = 180 + Math.sin(a) * 92;
      const y = 500 - i * 17 + sobe;
      halo(c, x + 14, y - 62, 130, '255,184,100', 0.65);
      mulher(c, x, y, 96, t * 4, [x + 24 * Math.sign(Math.cos(a) || 1), y - 62]);
      elipse(c, x + 24 * Math.sign(Math.cos(a) || 1), y - 68, 4, 7, '#ffd27a');
      poligono(c, '#05040c', -100, -100, 60, -100, 60, 800, -100, 800);
      poligono(c, '#05040c', 300, -100, 460, -100, 460, 800, 300, 800);
    },
  },
  // 6. A lâmpada vira para dentro.
  {
    dur: 11,
    falas: [
      [1, 'Lá em cima, segurou a grande lâmpada…', 'At the top, she took hold of the great lamp…'],
      [5.2, '…e a virou para dentro.', '…and turned it inward.'],
    ],
    desenhar(c, t) {
      const gira = passo(t, 3.4, 7);
      const branco = passo(t, 6.4, 9.6);
      ceu(c, '#070a1c', '#22305c');
      estrelas(c, t, 1 - branco);
      lua(c, 70, 120 - branco * 40);
      c.globalAlpha = branco;
      ceu(c, '#fdf6e3', '#f1dcae');
      c.globalAlpha = 1;
      camera(c, 180, 330, mistura(1.3, 1, passo(t, 2, 9)), () => {
        facho(c, 196, 286, mistura(-0.5, Math.PI / 2, gira), 1, 560);
        c.fillStyle = '#17132a';
        c.fillRect(40, 420, 280, 16);
        c.fillRect(56, 436, 248, 500);
        for (const x of [62, 298]) c.fillRect(x - 5, 200, 10, 230);
        poligono(c, '#17132a', 36, 204, 180, 132, 324, 204);
        halo(c, 196, 286, 90 + 130 * gira, '255,226,160', 0.9);
        elipse(c, 196, 286, 34, 40, '#fff3cf');
        c.strokeStyle = '#17132a';
        c.lineWidth = 5;
        c.save();
        c.translate(196, 286);
        c.rotate(gira * 1.9);
        c.beginPath();
        c.arc(0, 0, 46, 0, TAU);
        for (let i = 0; i < 6; i++) {
          c.moveTo(Math.cos((i * TAU) / 6) * 46, Math.sin((i * TAU) / 6) * 46);
          c.lineTo(Math.cos((i * TAU) / 6) * 60, Math.sin((i * TAU) / 6) * 60);
        }
        c.stroke();
        c.restore();
        c.fillStyle = '#17132a';
        c.fillRect(188, 330, 16, 92);
        const forca = Math.sin(t * 7) * 2 * (gira > 0 && gira < 1 ? 1 : 0);
        mulher(c, 108 + forca, 420, 176, t, [150 + Math.sin(gira * 1.9) * 8, 286 + Math.sin(gira * 3) * 30], 0.1 + gira * 0.1);
      });
    },
  },
  // 7. O dia que não acaba.
  {
    dur: 11,
    falas: [
      [0.8, 'Desde então, não anoiteceu mais.', 'Since then, night has not fallen.'],
      [4.8, 'Ninguém mais dormiu. Nada mais terminava.', 'No one slept. Nothing ever ended.'],
    ],
    desenhar(c, t) {
      ceu(c, '#fdf6e3', '#efd9a8');
      camera(c, mistura(150, 210, passo(t, 0, 11)), 330, 1.08, () => {
        // Um relógio sem sol: os ponteiros correm.
        c.strokeStyle = 'rgba(150,116,80,.55)';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(110, 150, 52, 0, TAU);
        const a = t * t * 0.09 + t;
        c.moveTo(110, 150);
        c.lineTo(110 + Math.sin(a * 6) * 40, 150 - Math.cos(a * 6) * 40);
        c.moveTo(110, 150);
        c.lineTo(110 + Math.sin(a) * 26, 150 - Math.cos(a) * 26);
        c.stroke();
        torreDoFarol(c, 290, 420, 180, '#c2a374');
        halo(c, 290, 218, 130, '255,230,170');
        poligono(c, '#d3b483', -200, 444, 90, 414, 200, 432, 330, 414, 560, 450, 560, 900, -200, 900);
        for (const [x, y, w, h] of [[70, 452, 54, 46], [146, 446, 42, 36], [316, 466, 60, 48]] as const) casa(c, x, y, w, h, 0, '#8d6f5a');
        // Gente de pé, parada, sem conseguir descansar.
        for (let i = 0; i < 4; i++) {
          const x = 62 + i * 56;
          const curva = passo(t, 3 + i * 0.6, 7 + i * 0.6);
          mulher(c, x, 512 + (i % 2) * 8, 62 + (i % 3) * 7, t * 0.5 + i, undefined, (i % 2 ? -1 : 1) * 0.22 * curva);
        }
        menina(c, 278, 516, 58, t, { lado: -1, olhos: 1 - passo(t, 5, 9) * 0.55, cabeca: passo(t, 5, 9) });
        // Flores que secam.
        for (let i = 0; i < 9; i++) {
          const x = 20 + i * 41;
          const cai = passo(t, 1 + fixo(i) * 3, 6 + fixo(i) * 3);
          c.strokeStyle = '#8d7a4c';
          c.lineWidth = 2.5;
          c.beginPath();
          c.moveTo(x, 556);
          c.quadraticCurveTo(x, 530, x + cai * 16, 528 + cai * 18);
          c.stroke();
          elipse(c, x + cai * 16, 526 + cai * 18, 5 - cai * 2, 5 - cai * 2, cai > 0.6 ? '#8d7a4c' : '#c2584a');
        }
      });
      poeira(c, t, 'rgba(160,120,70,.35)');
    },
  },
  // 8. A noite escorre para baixo do farol.
  {
    dur: 12,
    falas: [
      [1, 'Mas a noite não sumiu.', 'But the night did not disappear.'],
      [5.4, 'Expulsa, ela escorreu para baixo do farol, e levou junto os seus bichos.', 'Cast out, it poured down beneath the lighthouse, and took its creatures with it.'],
    ],
    desenhar(c, t) {
      const desce = passo(t, 2.4, 10) * 560;
      fundo(c, '#0b0a18');
      c.save();
      c.translate(0, -desce);
      c.fillStyle = '#efd9a8';
      c.fillRect(-200, -640, 760, 880);
      torreDoFarol(c, 180, 240, 150, '#c2a374');
      halo(c, 180, 66, 90, '255,230,170');
      c.fillStyle = '#8d6f5a';
      c.fillRect(-200, 240, 760, 26);
      // A torre invertida: andares cada vez mais fundos.
      for (let i = 0; i < 11; i++) {
        const y = 266 + i * 78;
        const meia = 112 - i * 3;
        c.fillStyle = i % 2 ? '#1c2a3a' : '#182434';
        c.fillRect(180 - meia, y, meia * 2, 70);
        c.fillStyle = '#31495c';
        c.fillRect(180 - meia, y + 70, meia * 2, 8);
        c.fillStyle = '#0d131f';
        c.fillRect(180 - meia + 18 + ((i * 53) % (meia * 2 - 60)), y + 26, 22, 44);
      }
      mancha(c, t, 236, 250 + passo(t, 1.2, 10) * 850, 96);
      parDeOlhos(c, 150, 520, 4, '#ffd94a', t, 5.4);
      parDeOlhos(c, 216, 650, 3, '#9fdc6a', t, 6.4);
      parDeOlhos(c, 168, 800, 6.5, '#efe4cc', t, 7.6);
      parDeOlhos(c, 196, 960, 4, '#ff6a5a', t, 8.8);
      c.restore();
    },
  },
  // 9. Onde estava a mãe.
  {
    dur: 12,
    falas: [
      [1, 'Quando Nina subiu atrás da mãe, a sala da lâmpada estava vazia.', 'When Nina climbed up after her mother, the lamp room was empty.'],
      [7, 'Só havia uma luzinha.', 'There was only a little light.'],
    ],
    desenhar(c, t) {
      const nasce = passo(t, 4.6, 6.4);
      const chega = passo(t, 7.2, 9.6);
      fundo(c, '#120f24');
      camera(c, mistura(180, 196, chega), mistura(330, 372, chega), mistura(1, 1.35, chega), () => {
        halo(c, 252, 250, 260, '255,226,160', 0.55);
        elipse(c, 252, 250, 40, 48, 'rgba(255,243,207,.9)');
        c.strokeStyle = '#2a2444';
        c.lineWidth = 6;
        c.beginPath();
        c.arc(252, 250, 56, 0, TAU);
        for (let k = 0; k < 8; k++) {
          c.moveTo(252 + Math.cos((k * TAU) / 8) * 56, 250 + Math.sin((k * TAU) / 8) * 56);
          c.lineTo(252 + Math.cos((k * TAU) / 8) * 70, 250 + Math.sin((k * TAU) / 8) * 70);
        }
        c.stroke();
        c.lineWidth = 14;
        for (const x of [20, 150, 354]) {
          c.beginPath();
          c.moveTo(x, 470);
          c.lineTo(x, 130);
          c.quadraticCurveTo(x + 40, 60, x + 90, 90);
          c.stroke();
        }
        poligono(c, '#2a2444', 236, 310, 268, 310, 282, 446, 222, 446);
        c.fillStyle = '#2a2444';
        c.fillRect(204, 446, 96, 26);
        c.fillStyle = '#1c1732';
        c.fillRect(-100, 470, 560, 400);
        // O xale da mãe, caído no chão.
        poligono(c, '#3a2b52', 196, 470, 222, 455, 250, 462, 278, 452, 296, 470);
        const nx = mistura(-20, 128, passo(t, 0.4, 4));
        menina(c, nx, 470, 104, t, { anda: t < 4 ? t : 0, cabeca: passo(t, 4, 4.6) - passo(t, 6, 6.8) });
        const vx = mistura(240, nx + 44, chega) + Math.sin(t * 2) * 4;
        const vy = mistura(446, 388, passo(t, 5.6, 7.4)) + Math.sin(t * 2.6) * 5;
        vaga(c, vx, vy, 13 * nasce, t);
      });
      poeira(c, t, 'rgba(255,224,150,.45)');
    },
  },
  // 10. A descida.
  {
    dur: 13,
    falas: [
      [0.8, 'A luzinha conhecia a canção.', 'The little light knew the song.'],
      [4.6, 'E apontava para baixo.', 'And it was pointing down.'],
      [8.4, 'Então Nina desceu.', 'So Nina went down.'],
    ],
    desenhar(c, t) {
      const vai = passo(t, 6, 12);
      fundo(c, '#05060c');
      camera(c, mistura(180, 220, vai), mistura(330, 420, vai), mistura(1.1, 1.4, vai), () => {
        c.fillStyle = '#e9d29e';
        c.fillRect(-200, -640, 760, 1020);
        halo(c, 60, 120, 320, '255,240,200');
        c.fillStyle = '#6d5a6e';
        c.fillRect(-200, 380, 760, 30);
        c.fillStyle = '#14101f';
        c.fillRect(-200, 410, 760, 500);
        // O alçapão e a escada que some no escuro.
        c.fillStyle = '#05060c';
        c.fillRect(196, 380, 170, 260);
        for (let i = 0; i < 9; i++) {
          c.fillStyle = `rgba(91,154,160,${0.85 - i * 0.09})`;
          c.fillRect(196 + i * 17, 398 + i * 22, 36, 6);
          c.fillStyle = `rgba(49,73,92,${0.6 - i * 0.065})`;
          c.fillRect(196 + i * 17, 404 + i * 22, 36, 16);
        }
        notas(c, t, 190, 320);
        // Anda até a borda e desce degrau por degrau.
        const degrau = passo(t, 8.8, 12.4) * 5;
        const nx = mistura(100, 190, passo(t, 6.4, 8.8)) + degrau * 17 + passo(t, 8.8, 9.3) * 22;
        const ny = 380 + passo(t, 8.8, 9.3) * 18 + degrau * 22;
        halo(c, nx + 30, ny - 40, 90, '255,196,110', vai);
        menina(c, nx, ny, 96, t, { anda: t > 6.4 ? t : 0, cabeca: passo(t, 4.8, 5.6) * (1 - vai) });
        const vx = mistura(150, 236, passo(t, 3.6, 6)) + passo(t, 8.6, 12.4) * 94;
        const vy = 300 + passo(t, 3.6, 6) * 74 + passo(t, 8.6, 12.4) * 112 + Math.sin(t * 2.6) * 6;
        vaga(c, vx, vy, 12, t);
      });
      const fim = passo(t, 11.2, 13);
      c.fillStyle = `rgba(5,6,12,${fim})`;
      c.fillRect(-360, -640, 1080, 1920);
    },
  },
];

/** A manta por cima das pernas, desenhada depois da menina. */
function cama_manta(c: C, t: number): void {
  const respira = Math.sin(t * 1.5) * 3;
  c.fillStyle = '#6a3b52';
  c.beginPath();
  c.moveTo(146, 462);
  c.quadraticCurveTo(210, 432 - respira, 300, 440);
  c.lineTo(322, 466);
  c.lineTo(146, 466);
  c.fill();
}

const FUSAO = 1.1;

/** Toca o filme por cima do jogo. Tocar na tela adianta um plano; "Pular" sai. */
export function tocarAbertura(idioma: 'pt' | 'en', parado: boolean, trilha: (inicios: number[], primeiro: number) => () => void, fim: () => void): void {
  const tela = document.createElement('div');
  tela.id = 'cena';
  const canvas = document.createElement('canvas');
  const frase = document.createElement('p');
  frase.setAttribute('aria-live', 'polite');
  const pular = document.createElement('button');
  pular.id = 'pular';
  pular.textContent = idioma === 'pt' ? 'Pular' : 'Skip';
  tela.append(canvas, frase, pular);
  document.getElementById('jogo')!.append(tela);

  const res = Math.min(window.devicePixelRatio || 1, 2);
  const { width: w, height: h } = tela.getBoundingClientRect();
  canvas.width = w * res;
  canvas.height = h * res;
  const outro = document.createElement('canvas');
  outro.width = canvas.width;
  outro.height = canvas.height;
  const c = canvas.getContext('2d')!;
  const d = outro.getContext('2d')!;
  const escala = Math.min(w / 360, h / 640) * res;
  const dx = (canvas.width - 360 * escala) / 2;
  const dy = (canvas.height - 640 * escala) / 2;

  const inicios = ABERTURA.reduce<number[]>((a, p) => [...a, a[a.length - 1]! + p.dur], [0]);
  const total = inicios[ABERTURA.length]!;
  let relogio = 0;
  let antes = 0;
  let quadro = 0;
  let calar = trilha(inicios.slice(0, -1), 0);

  const pintarPlano = (alvo: C, i: number, t: number): void => {
    const p = ABERTURA[i]!;
    alvo.setTransform(escala, 0, 0, escala, dx, dy);
    alvo.globalAlpha = 1;
    // Com movimento reduzido, cada plano é um quadro parado.
    p.desenhar(alvo, parado ? p.dur * 0.75 : Math.min(t, p.dur));
  };

  const acabar = (): void => {
    cancelAnimationFrame(quadro);
    calar();
    tela.remove();
    fim();
  };

  const pintar = (agora: number): void => {
    relogio += antes ? Math.min(0.1, (agora - antes) / 1000) : 0;
    antes = agora;
    if (relogio >= total) return acabar();
    const i = inicios.findIndex((v) => v > relogio) - 1;
    const t = relogio - inicios[i]!;
    const p = ABERTURA[i]!;
    pintarPlano(c, i, t);
    // Fusão: o plano anterior ainda está sumindo por cima.
    if (i > 0 && t < FUSAO) {
      pintarPlano(d, i - 1, ABERTURA[i - 1]!.dur);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1 - passo(t, 0, FUSAO);
      c.drawImage(outro, 0, 0);
      c.globalAlpha = 1;
    }
    // Vinheta e base escura para o texto.
    c.setTransform(1, 0, 0, 1, 0, 0);
    const v = c.createRadialGradient(canvas.width / 2, canvas.height * 0.45, canvas.width * 0.35, canvas.width / 2, canvas.height * 0.45, canvas.height * 0.75);
    v.addColorStop(0, 'rgba(3,4,10,0)');
    v.addColorStop(1, 'rgba(3,4,10,.75)');
    c.fillStyle = v;
    c.fillRect(0, 0, canvas.width, canvas.height);
    const base = c.createLinearGradient(0, canvas.height * 0.72, 0, canvas.height);
    base.addColorStop(0, 'rgba(3,4,10,0)');
    base.addColorStop(0.55, 'rgba(3,4,10,.85)');
    c.fillStyle = base;
    c.fillRect(0, canvas.height * 0.72, canvas.width, canvas.height * 0.28);

    const n = p.falas.reduce((a, f, k) => (t >= f[0] ? k : a), -1);
    const fala = p.falas[n];
    if (fala) {
      const texto = fala[idioma === 'pt' ? 1 : 2];
      if (frase.textContent !== texto) frase.textContent = texto;
      const ate = p.falas[n + 1]?.[0] ?? p.dur;
      const a = passo(t, fala[0], fala[0] + 0.8) * (1 - passo(t, ate - 0.5, ate));
      frase.style.opacity = String(a);
      frase.style.transform = `translateY(${(1 - passo(t, fala[0], fala[0] + 1.2)) * 8}px)`;
    } else frase.style.opacity = '0';
    tela.dataset.plano = String(i + 1);
    quadro = requestAnimationFrame(pintar);
  };

  tela.addEventListener('click', (e) => {
    if (e.target === pular) return acabar();
    const i = inicios.findIndex((v) => v > relogio) - 1;
    relogio = inicios[i + 1]!;
    // A música acompanha o salto.
    calar();
    calar = trilha(inicios.slice(i + 1, -1).map((v) => v - relogio), i + 1);
  });
  quadro = requestAnimationFrame(pintar);
}
