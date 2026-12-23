/**
 * Cenas curtas, sem diálogo, desenhadas em código. O roteiro está em docs/NARRATIVA.md.
 * Cada cena é uma função do tempo sobre um palco de 360 × 640 unidades.
 */
type C = CanvasRenderingContext2D;

const L = 360;
const A = 640;
const TAU = Math.PI * 2;

/** 0 antes de `a`, 1 depois de `b`, suave no meio. */
const passo = (t: number, a: number, b: number): number => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const mistura = (a: number, b: number, k: number): number => a + (b - a) * k;

function fundo(c: C, cor: string): void {
  c.fillStyle = cor;
  c.fillRect(-L, -A, L * 3, A * 3);
}

function elipse(c: C, x: number, y: number, rx: number, ry: number, cor: string): void {
  c.fillStyle = cor;
  c.beginPath();
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU);
  c.fill();
}

function poligono(c: C, cor: string, ...p: number[]): void {
  c.fillStyle = cor;
  c.beginPath();
  c.moveTo(p[0]!, p[1]!);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i]!, p[i + 1]!);
  c.closePath();
  c.fill();
}

function halo(c: C, x: number, y: number, r: number, cor: string, alfa = 1): void {
  if (r <= 0 || alfa <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${cor},${0.85 * alfa})`);
  g.addColorStop(0.4, `rgba(${cor},${0.3 * alfa})`);
  g.addColorStop(1, `rgba(${cor},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A Vaga: gota de fogo com dois olhos. */
function vaga(c: C, x: number, y: number, r: number, t: number, ouro = '#fff1c4'): void {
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
function nina(c: C, x: number, y: number, h: number, capa = '#8c2f3c'): void {
  poligono(c, capa, x - h * 0.16, y - h * 0.62, x + h * 0.16, y - h * 0.62, x + h * 0.34, y - h * 0.06, x - h * 0.3, y - h * 0.02);
  poligono(c, '#1a1022', x - h * 0.1, y - h * 0.6, x + h * 0.1, y - h * 0.6, x + h * 0.18, y - h * 0.12, x - h * 0.18, y - h * 0.12);
  c.fillStyle = '#1a1022';
  c.fillRect(x - h * 0.11, y - h * 0.14, h * 0.07, h * 0.14);
  c.fillRect(x + h * 0.04, y - h * 0.14, h * 0.07, h * 0.14);
  elipse(c, x, y - h * 0.76, h * 0.2, h * 0.2, '#1a1022');
  elipse(c, x - h * 0.07, y - h * 0.74, h * 0.026, h * 0.032, '#f3e9d8');
  elipse(c, x + h * 0.07, y - h * 0.74, h * 0.026, h * 0.032, '#f3e9d8');
}

/** A mãe: figura grande, de vestido comprido e cabelo preso. */
function mae(c: C, x: number, y: number, h: number, alfa = 1): void {
  c.globalAlpha = alfa;
  poligono(c, '#3a2b52', x - h * 0.1, y - h * 0.7, x + h * 0.1, y - h * 0.7, x + h * 0.24, y, x - h * 0.24, y);
  elipse(c, x, y - h * 0.82, h * 0.13, h * 0.14, '#2a1d3c');
  elipse(c, x + h * 0.09, y - h * 0.93, h * 0.065, h * 0.065, '#2a1d3c');
  c.globalAlpha = 1;
}

function farol(c: C, x: number, y: number, cor: string): void {
  poligono(c, cor, x - 34, y, x - 22, y - 190, x + 22, y - 190, x + 34, y);
  c.fillRect(x - 30, y - 196, 60, 8);
  c.fillRect(x - 18, y - 232, 36, 36);
  poligono(c, cor, x - 26, y - 232, x, y - 256, x + 26, y - 232);
}

function touro(c: C, x: number, y: number, s: number, deita: number, dorme: boolean): void {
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

function sapo(c: C, x: number, y: number, s: number, pedra: boolean, papo: number): void {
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

function gato(c: C, x: number, y: number, s: number, rabo: number): void {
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
function torre(c: C): void {
  fundo(c, '#0b0c16');
  poligono(c, '#14222c', 0, 430, L, 430, L, A, 0, A);
  c.fillStyle = 'rgba(120,190,190,.14)';
  for (let x = 30; x < L; x += 62) c.fillRect(x, 440 + (x % 3) * 26, 34, 2);
}

export interface Cena {
  dur: number;
  frase?: { pt: string; en: string };
  desenhar: (c: C, t: number) => void;
}

export const CENAS: Record<string, Cena> = {
  // A promessa: a mãe vira o farol para dentro, a noite escorre para baixo da terra.
  promessa: {
    dur: 10,
    frase: { pt: 'Na vila de Nina, faz anos que não anoitece.', en: 'In Nina’s village, night has not fallen for years.' },
    desenhar(c, t) {
      const gira = passo(t, 3.2, 4.4);
      const desce = passo(t, 6.8, 9.6);
      c.save();
      c.translate(0, -desce * 380);
      fundo(c, '#efe3c8');
      poligono(c, '#c9ab7c', 0, 420, L, 420, L, A + 400, 0, A + 400);
      c.fillStyle = '#6d5a6e';
      farol(c, 180, 420, '#6d5a6e');
      // O facho gira do céu para dentro da terra.
      const ang = mistura(-0.15, Math.PI / 2, gira);
      c.save();
      c.translate(180, 208);
      c.rotate(ang);
      poligono(c, 'rgba(255,214,120,.55)', 0, -8, 420, -70, 420, 70, 0, 8);
      c.restore();
      halo(c, 180, 208, 90, '255,214,120');
      // A noite escorre por baixo do farol.
      const noite = passo(t, 4.4, 6.6);
      if (noite > 0) {
        const fundoDaMancha = 430 + 420 * noite;
        const borda: number[] = [];
        for (let lado = -1; lado <= 1; lado += 2)
          for (let i = 0; i <= 12; i++) {
            const k = lado < 0 ? i / 12 : 1 - i / 12;
            const larg = (14 + 96 * k * noite) * (1 + 0.22 * Math.sin(k * 17 + t * 2 + lado));
            borda.push(180 + lado * larg, mistura(418, fundoDaMancha, k));
          }
        poligono(c, '#141026', ...borda);
        for (const [dx, atraso] of [[-58, 0.5], [12, 0.8], [66, 0.65]] as const) elipse(c, 180 + dx, fundoDaMancha + 46 * passo(noite, atraso, 1), 8, 20 * passo(noite, atraso, 1), '#141026');
      }
      // A mãe ao lado da menina; depois ela se desfaz numa chama.
      const some = passo(t, 5.4, 6.4);
      mae(c, 240, 520, 130, 1 - some);
      nina(c, 110 + passo(t, 1, 2.4) * 40, 520, 70);
      if (desce > 0) poligono(c, `rgba(11,12,22,${desce})`, 0, 560, L, 560, L, A + 400, 0, A + 400);
      if (some > 0) vaga(c, mistura(240, 180, desce), mistura(440, 700, desce), 13 * some, t);
      if (desce > 0.3) nina(c, 130, mistura(520, 780, passo(t, 7.6, 9.6)), 70);
      c.restore();
    },
  },

  // O sapo canta, a luz o alcança e o canto vira pedra.
  voz: {
    dur: 4.5,
    desenhar(c, t) {
      torre(c);
      const luz = passo(t, 1.6, 2.1);
      const x = mistura(-30, 110, passo(t, 0.6, 1.9));
      vaga(c, x, 330, 12, t);
      sapo(c, 220, 390, 150, luz > 0.6, luz > 0.6 ? 0.5 : Math.abs(Math.sin(t * 5)) * passo(t, 0.2, 0.6));
      for (let i = 0; i < 3; i++) {
        const cai = passo(t, 2.2 + i * 0.25, 3.4 + i * 0.25);
        if (t < 1 || (t > 2.1 && cai >= 1)) continue;
        const px = 290 + i * 18 + Math.sin(t * 4 + i) * 6 * (1 - cai);
        const py = mistura(320 - i * 26 - Math.min(t, 2) * 10, 450, cai * cai);
        elipse(c, px, py, 6, 5, luz > 0.6 ? '#948b7d' : '#8ff0b0');
      }
    },
  },

  // Dois olhos no escuro seguem a chama; o gato salta e a abraça.
  cacador: {
    dur: 5,
    desenhar(c, t) {
      torre(c);
      const pulo = passo(t, 2.2, 2.9);
      const vx = 110 + Math.sin(Math.min(t, 2.2) * 2.6) * 70;
      const fim = passo(t, 2.9, 3.2);
      if (fim < 1) vaga(c, vx, 360, 12, t);
      const gx = mistura(280, vx, pulo);
      const gy = mistura(405, 390, pulo) - Math.sin(pulo * Math.PI) * 90;
      if (t < 2.2) {
        for (const l of [-1, 1]) elipse(c, 280 + l * 13 + (vx - 180) * 0.05, 385, 7, t % 1.7 < 0.1 ? 1 : 8, '#9fdc6a');
      } else {
        if (fim > 0) halo(c, gx, gy + 30, 110 + Math.sin(t * 9) * 8, '255,196,110', 0.55);
        gato(c, gx, gy, 120, Math.sin(t * 6) * 0.12);
      }
    },
  },

  // Onde ela ficou: a chama miúda, a capa que a cobre, o desenho na parede.
  reencontro: {
    dur: 6,
    frase: { pt: 'Ela esperou.', en: 'She waited.' },
    desenhar(c, t) {
      torre(c);
      const chega = passo(t, 0.3, 1.8);
      const cresce = passo(t, 2.4, 3.8);
      const giz = passo(t, 3.4, 4.2);
      c.strokeStyle = `rgba(214,232,235,${0.7 * giz})`;
      c.lineWidth = 3;
      for (const [x, y, r] of [[150, 190, 22], [212, 214, 14]] as const) {
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.moveTo(x, y + r);
        c.lineTo(x, y + r * 3.4);
        c.moveTo(x - r, y + r * 4.6);
        c.lineTo(x, y + r * 3.4);
        c.lineTo(x + r, y + r * 4.6);
        c.moveTo(x, y + r * 1.6);
        c.lineTo(x + (x < 180 ? 40 : -40), y + r * 2.2);
        c.stroke();
      }
      const volta = passo(t, 4, 5.4);
      const nx = mistura(30, 150, chega);
      const vx = 214 + Math.sin(volta * TAU) * 70;
      const vy = mistura(430, 372, cresce) - Math.sin(volta * Math.PI) * 30;
      nina(c, nx, 470, 130);
      vaga(c, mistura(vx, nx + 34, passo(t, 5.1, 5.8)), mistura(vy, 380, passo(t, 5.1, 5.8)), mistura(5, 16, cresce), t, cresce > 0.5 ? '#fff1c4' : '#b9d6ff');
    },
  },

  // O sino encosta no chão; a sombra do touro lembra o mar e os barcos.
  sino: {
    dur: 7,
    desenhar(c, t) {
      torre(c);
      const mar = passo(t, 2.2, 3.4) * (1 - passo(t, 5.6, 6.4));
      c.globalAlpha = mar;
      c.fillStyle = '#1d3a52';
      c.fillRect(30, 150, 300, 190);
      for (let i = 0; i < 6; i++) elipse(c, 60 + i * 50 + Math.sin(t + i) * 8, 280 + (i % 2) * 18, 26, 3, '#5b9aa0');
      for (let i = 0; i < 3; i++) {
        const x = 40 + ((t * 26 + i * 96) % 280);
        poligono(c, '#e8dcc0', x, 262, x + 34, 262, x + 27, 274, x + 7, 274);
        poligono(c, '#e8dcc0', x + 18, 260, x + 18, 228, x + 34, 256);
      }
      c.globalAlpha = 1;
      const deita = passo(t, 0.4, 1.8);
      nina(c, mistura(30, 80, passo(t, 3.8, 5)), 476, 110);
      touro(c, 205, 420, 180, deita, deita >= 1 && t > 5);
      halo(c, 205, 420, 200, '255,196,110', 0.25);
    },
  },

  // Do outro lado de uma rachadura há céu escuro e uma estrela.
  estrela: {
    dur: 9,
    frase: { pt: 'Ela nunca tinha visto uma estrela.', en: 'She had never seen a star.' },
    desenhar(c, t) {
      torre(c);
      const abre = passo(t, 0.8, 2.2);
      c.save();
      c.beginPath();
      for (const [x, y] of [[236, 130], [262, 196], [248, 232], [288, 318], [250, 300], [222, 340], [230, 262], [206, 228], [232, 196]] as const) c.lineTo(mistura(244, x, abre), y);
      c.clip();
      fundo(c, '#141a44');
      const pisca = t > 2.4 ? 0.75 + Math.sin(t * 3) * 0.25 : 0;
      halo(c, 244, 222, 46, '214,228,255', pisca);
      elipse(c, 244, 222, 4 * pisca, 4 * pisca, '#ffffff');
      c.restore();
      const cobre = passo(t, 4.2, 5) * (1 - passo(t, 6.8, 7.8));
      nina(c, mistura(60, 150, passo(t, 0.2, 2.6)) - passo(t, 5.6, 6.6) * 34, 470, 130);
      vaga(c, mistura(110, 244, cobre) + passo(t, 7, 8) * 44, mistura(380, 222, cobre), mistura(13, 24, cobre), t);
    },
  },
};

/** Toca a cena por cima do jogo. Um toque pula. */
export function tocarCena(cena: Cena, idioma: 'pt' | 'en', parado: boolean, fim: () => void): void {
  const tela = document.createElement('div');
  tela.id = 'cena';
  tela.setAttribute('role', 'img');
  if (cena.frase) tela.setAttribute('aria-label', cena.frase[idioma]);
  const canvas = document.createElement('canvas');
  const frase = document.createElement('p');
  frase.textContent = cena.frase?.[idioma] ?? '';
  tela.append(canvas, frase);
  document.getElementById('jogo')!.append(tela);

  const res = Math.min(window.devicePixelRatio || 1, 2);
  const { width: w, height: h } = tela.getBoundingClientRect();
  canvas.width = w * res;
  canvas.height = h * res;
  const c = canvas.getContext('2d')!;
  // Preenche a tela inteira; o que sobrar nas bordas é só fundo.
  const escala = Math.min(w / L, h / A) * res;
  c.setTransform(escala, 0, 0, escala, (canvas.width - L * escala) / 2, (canvas.height - A * escala) / 2);

  let inicio = 0;
  let quadro = 0;
  const acabar = (): void => {
    cancelAnimationFrame(quadro);
    tela.remove();
    fim();
  };
  const pintar = (agora: number): void => {
    inicio ||= agora;
    const t = (agora - inicio) / 1000;
    // Com movimento reduzido, três quadros parados em vez da animação.
    const tc = parado ? [0.3, 0.6, 0.95][Math.min(2, Math.floor((t / cena.dur) * 3))]! * cena.dur : t;
    c.globalAlpha = 1;
    cena.desenhar(c, Math.min(tc, cena.dur));
    frase.style.opacity = String(passo(t, cena.dur * 0.45, cena.dur * 0.6));
    tela.style.opacity = String(passo(t, 0, 0.4) * (1 - passo(t, cena.dur - 0.5, cena.dur)));
    if (t >= cena.dur) return acabar();
    quadro = requestAnimationFrame(pintar);
  };
  tela.addEventListener('click', acabar, { once: true });
  quadro = requestAnimationFrame(pintar);
}
