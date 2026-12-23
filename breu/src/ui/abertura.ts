/**
 * A abertura: dez planos em silhueta, narrados por Nina anos depois.
 * Cada plano é uma função do seu próprio tempo.
 */
import { camera, casa, ceu, elipse, estrelas, facho, fixo, fundo, halo, lua, menina, mistura, mulher, ondas, passo, poeira, poligono, TAU, torreDoFarol, vaga } from './desenho.ts';
import type { C } from './desenho.ts';
import type { Plano } from './filme.ts';

/** O quarto de Nina; `vela` de 0 a 1 é a força da luz. */
export function quarto(c: C, t: number, vela: number): void {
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

export function cama(c: C, t: number): void {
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

export function notas(c: C, t: number, x: number, y: number): void {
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
      [1.2, 'Lá em casa, a noite chegava com cheiro de querosene.', 'At home, night arrived smelling of lamp oil.'],
      [5.6, 'Mamãe subia para acender o farol e eu ficava contando sapos.', 'Mama went up to light the lamp, and I stayed counting frogs.'],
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
      [0.8, 'Ela descia com as mãos ainda mornas e cantava.', 'She came down with her hands still warm, and sang.'],
      [5, 'Desafinava sempre no mesmo lugar.', 'She always went flat in the same place.'],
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
      [0.8, 'Eu fingia que dormia.', 'I pretended to sleep.'],
      [4.4, 'Só abria os olhos quando a vela acabava.', 'I only opened my eyes when the candle ran out.'],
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
      [1, 'Uma noite gritei tanto que ela veio descalça.', 'One night I screamed so much she came barefoot.'],
      [5.6, '“Pronto, passou”, ela disse. “Mãe não deixa.”', '“There, it’s over,” she said. “Mama won’t let it.”'],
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
      [0.8, 'Naquela madrugada ela subiu de novo.', 'Before dawn she went up again.'],
      [5, 'Logo ela, que reclamava do joelho.', 'She, who always complained about her knee.'],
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
      [1, 'Encostou o ombro na lâmpada', 'She set her shoulder against the lamp'],
      [5.2, 'e empurrou, como quem empurra um barco para a água.', 'and pushed, the way you push a boat into the water.'],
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
      [0.8, 'Depois disso, não escureceu mais.', 'After that, it never got dark again.'],
      [4.6, 'O vizinho remendou a mesma rede até os dedos abrirem.', 'Our neighbour mended the same net until his fingers split.'],
      [8.2, 'Ninguém sabia a hora de parar.', 'No one knew when to stop.'],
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
      [1, 'Mas noite não morre.', 'But night doesn’t die.'],
      [5.4, 'Ela se encolheu embaixo do farol, com os sapos, os gatos e tudo que era dela.', 'It curled up under the lighthouse, with the frogs, the cats and all that was its own.'],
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
      [1, 'Subi chamando por minha mãe.', 'I climbed up calling for my mother.'],
      [5, 'Achei o xale.', 'I found her shawl.'],
      [7.4, 'E uma luzinha do tamanho de um caroço de pêssego.', 'And a little light the size of a peach stone.'],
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
      [0.8, 'A luzinha cantou. Desafinou no mesmo lugar.', 'The little light sang. It went flat in the same place.'],
      [5.4, 'Peguei o chinelo da mamãe, para quando a encontrasse.', 'I took Mama’s slippers, for when I found her.'],
      [9.6, 'E desci.', 'And I went down.'],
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
export function cama_manta(c: C, t: number): void {
  const respira = Math.sin(t * 1.5) * 3;
  c.fillStyle = '#6a3b52';
  c.beginPath();
  c.moveTo(146, 462);
  c.quadraticCurveTo(210, 432 - respira, 300, 440);
  c.lineTo(322, 466);
  c.lineTo(146, 466);
  c.fill();
}
