/**
 * Cenas do meio do caminho, narradas por Nina. Mesmo projetor da abertura.
 */
import { ABERTURA } from './abertura.ts';
import { FINAIS } from './finais.ts';
import { camera, ceu, elipse, fundo, gato, halo, menina, mistura, passo, poeira, poligono, sapo, TAU, torre, touro, vaga, ondas, } from './desenho.ts';
import type { Plano } from './filme.ts';

export const CENAS: Record<string, Plano[]> = {
  abertura: ABERTURA,
  ...FINAIS,

  // O sapo canta, a luz o alcança e o canto vira pedra.
  voz: [
    {
      dur: 10,
      falas: [
        [0.8, 'Em casa eles cantavam a noite inteira.', 'At home they sang all night long.'],
        [5.2, 'Aqui, se a luz encosta, eles param no meio.', 'Down here, when the light touches them, they stop halfway.'],
      ],
      desenhar(c, t) {
        torre(c);
        camera(c, mistura(160, 214, passo(t, 0, 10)), 368, mistura(1, 1.35, passo(t, 0, 10)), () => {
          const luz = passo(t, 4.6, 5.6);
          halo(c, 220, 390, 90, '110,220,170', 0.18 * (1 - luz));
          menina(c, 96, 440, 82, t, { cabeca: passo(t, 1, 2) * 0.5 });
          vaga(c, mistura(122, 158, passo(t, 3, 5.4)), 352 + Math.sin(t * 2.4) * 5, 11, t);
          const pedra = luz > 0.6;
          sapo(c, 232, 398, 120, pedra, pedra ? 0.5 : Math.abs(Math.sin(t * 4.2)) * 0.8);
          for (let i = 0; i < 6; i++) {
            const k = (t * 0.45 + i / 6) % 1;
            if (!pedra) elipse(c, 268 + k * 60 + Math.sin(t * 3 + i) * 5, 360 - k * 140, 4, 3.4, `rgba(143,240,176,${Math.sin(k * Math.PI)})`);
            else if (i < 3) elipse(c, 290 + i * 18, mistura(320 - i * 26, 452, passo(t, 5.6 + i * 0.3, 7 + i * 0.3) ** 2), 5, 4, '#948b7d');
          }
        });
        poeira(c, t, 'rgba(120,190,190,.3)', 16);
      },
    },
  ],

  // Dois olhos no escuro seguem a chama.
  cacador: [
    {
      dur: 11,
      falas: [
        [0.8, 'Reconheci pelos olhos: era o Farofa, o gato da vizinha.', 'I knew those eyes: it was Crumb, the neighbour’s cat.'],
        [6.2, 'Continuava não querendo colo. Só queria a luz.', 'He still didn’t want to be held. He only wanted the light.'],
      ],
      desenhar(c, t) {
        torre(c);
        camera(c, 180, mistura(350, 372, passo(t, 3, 8)), mistura(1.05, 1.28, passo(t, 0, 11)), () => {
          const pulo = passo(t, 5, 5.9);
          const vx = 170 + Math.sin(Math.min(t, 5) * 1.3) * 48;
          menina(c, 84, 440, 82, t, { cabeca: passo(t, 6.5, 7.5) * 0.4 });
          if (pulo < 1) vaga(c, vx, 356 + Math.sin(t * 2.6) * 6, 11, t);
          const gx = mistura(288, vx, pulo);
          const gy = mistura(404, 390, pulo) - Math.sin(pulo * Math.PI) * 96;
          if (t < 5) {
            const abre = passo(t, 0.6, 1.2) * (t % 2.3 < 0.12 ? 0.12 : 1);
            for (const l of [-1, 1]) elipse(c, 288 + l * 13 + (vx - 170) * 0.04, 384, 7, 8 * abre, '#9fdc6a');
          } else {
            halo(c, gx, gy + 30, 120 + Math.sin(t * 2.2) * 10, '255,196,110', 0.6 * passo(t, 5.7, 6.4));
            gato(c, gx, gy, 116, Math.sin(t * 2.4) * 0.14);
          }
        });
        poeira(c, t, 'rgba(120,190,190,.3)', 16);
      },
    },
  ],

  // Onde ela ficou.
  reencontro: [
    {
      dur: 14,
      falas: [
        [0.8, 'Ela estava num canto, miúda, quase azul.', 'She was in a corner, tiny, almost blue.'],
        [4.8, 'Cobri com a capa até em cima, como mamãe fazia comigo.', 'I covered her with my cape, right up, the way Mama did with me.'],
        [10, 'Demorou. Depois esquentou.', 'It took a while. Then she was warm.'],
      ],
      desenhar(c, t) {
        torre(c);
        camera(c, mistura(196, 176, passo(t, 0, 14)), mistura(392, 356, passo(t, 8, 13)), mistura(1.4, 1.08, passo(t, 8, 13)), () => {
          const chega = passo(t, 1, 4.6);
          const cobre = passo(t, 5.2, 7) * (1 - passo(t, 9.6, 11));
          const cresce = passo(t, 8, 11.5);
          const nx = mistura(10, 168, chega);
          menina(c, nx, 470, 128, t, { anda: t > 1 && t < 4.6 ? t : 0, cabeca: passo(t, 4.4, 5.4) - passo(t, 10, 11) * 0.6 });
          const vy = mistura(452, 380, cresce) + Math.sin(t * 2.2) * 4 * cresce;
          vaga(c, 226 + Math.sin(passo(t, 11, 13.4) * TAU) * 44, vy, mistura(5, 16, cresce), t, cresce > 0.5 ? '#fff1c4' : '#b9d6ff');
          // A capa estendida por cima da chama.
          if (cobre > 0) {
            halo(c, 226, 450, 50, '255,120,90', 0.5 * cobre * passo(t, 7, 9));
            c.globalAlpha = cobre;
            poligono(c, '#8c2f3c', nx + 6, 392, 250, mistura(392, 434, cobre), 262, 472, nx + 20, 450);
            c.globalAlpha = 1;
          }
        });
        poeira(c, t, `rgba(255,214,140,${0.45 * passo(t, 9, 12)})`);
      },
    },
  ],

  // O sino encosta no chão; o mar de antigamente.
  sino: [
    {
      dur: 8,
      falas: [[0.8, 'Era o boi que tocava o sino quando vinha neblina.', 'He was the ox that rang the bell when the fog came.']],
      desenhar(c, t) {
        ceu(c, '#56657c', '#aab4bd');
        camera(c, mistura(160, 200, passo(t, 0, 8)), 330, mistura(1, 1.14, passo(t, 0, 8)), () => {
          ondas(c, 384, '#3f5570', t, 4, 0.8);
          const bx = mistura(-20, 110, passo(t, 0, 8));
          poligono(c, '#242c40', bx, 374, bx + 60, 374, bx + 48, 392, bx + 12, 392);
          poligono(c, '#e8dcc0', bx + 30, 370, bx + 30, 324, bx + 56, 362);
          ondas(c, 420, '#2b3d58', t + 1, 5, 1.1);
          poligono(c, '#232338', 130, 500, 190, 442, 330, 436, 560, 470, 560, 900, 130, 900);
          touro(c, 250, 410 + Math.abs(Math.sin(t * 2)) * -3, 120, 0, false);
        });
        for (let i = 0; i < 5; i++) {
          const x = ((i * 130 + t * 16) % 620) - 130;
          elipse(c, x, 260 + i * 56, 150, 24, 'rgba(225,230,235,.3)');
        }
      },
    },
    {
      dur: 11,
      falas: [
        [1, 'Desde que a luz virou, ele não tinha deitado nenhuma vez.', 'Since the light turned, he had not lain down once.'],
        [6.4, 'Fiquei com a mão no focinho até ele pegar no sono.', 'I kept my hand on his nose until he fell asleep.'],
      ],
      desenhar(c, t) {
        torre(c);
        camera(c, 190, 396, mistura(1.1, 1.3, passo(t, 0, 11)), () => {
          const deita = passo(t, 1.5, 5);
          halo(c, 205, 420, 220, '255,196,110', 0.28);
          menina(c, mistura(20, 112, passo(t, 4, 6.4)), 474, 104, t, { anda: t > 4 && t < 6.4 ? t : 0 });
          const sono = passo(t, 8, 8.6) > 0.5;
          touro(c, 215, 420 + (sono ? Math.sin(t * 1.4) * 2 : 0), 170, deita, sono);
          vaga(c, 290, 330 + Math.sin(t * 2) * 6, 9, t);
        });
        poeira(c, t, 'rgba(255,214,140,.35)', 18);
      },
    },
  ],

  // Do outro lado de uma rachadura há céu escuro.
  estrela: [
    {
      dur: 15,
      falas: [
        [1, 'Tinha um buraco na parede, do tamanho da minha mão.', 'There was a hole in the wall, the size of my hand.'],
        [5.4, 'Do outro lado, um pontinho.', 'On the other side, a tiny dot.'],
        [8.6, 'Precisei pensar um pouco para lembrar o nome. Estrela.', 'I had to think a while to remember the word. Star.'],
      ],
      desenhar(c, t) {
        torre(c);
        camera(c, mistura(160, 236, passo(t, 5, 10)), mistura(350, 296, passo(t, 5, 10)), mistura(1, 1.38, passo(t, 5, 12)), () => {
          const abre = passo(t, 1.4, 3.4);
          c.save();
          c.beginPath();
          for (const [x, y] of [[236, 130], [262, 196], [248, 232], [288, 318], [250, 300], [222, 340], [230, 262], [206, 228], [232, 196]] as const) c.lineTo(mistura(244, x, abre), y);
          c.clip();
          fundo(c, '#141a44');
          const pisca = passo(t, 4, 6) * (0.75 + Math.sin(t * 2.4) * 0.25);
          halo(c, 244, 222, 46, '214,228,255', pisca);
          elipse(c, 244, 222, 3.5 * pisca, 3.5 * pisca, '#ffffff');
          c.restore();
          const chega = passo(t, 0.4, 5);
          menina(c, mistura(30, 170, chega), 470, 128, t, { anda: t > 0.4 && t < 5 ? t : 0, cabeca: -passo(t, 5.4, 6.4) * 0.5 });
          vaga(c, mistura(70, 128, chega) - passo(t, 10, 12) * 20, 384 + Math.sin(t * 2.2) * 5, 12, t);
        });
      },
    },
  ],
};

