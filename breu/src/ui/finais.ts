/** Cenas de fim de ato e o fim do jogo, narradas por Nina. */
import { cama, cama_manta, notas, quarto } from './abertura.ts';
import { camera, ceu, elipse, estrelas, fundo, gato, halo, lua, menina, mistura, mulher, ondas, passo, poeira, poligono, sapo, casa, torreDoFarol, touro, vaga, type C } from './desenho.ts';
import type { Plano } from './filme.ts';

/** A luva de faroleira, grande demais para mãos pequenas. */
function luva(c: C, x: number, y: number, s: number, giro: number): void {
  c.save();
  c.translate(x, y);
  c.rotate(giro);
  c.fillStyle = '#c9a56a';
  c.beginPath();
  c.roundRect(-s * 0.34, -s * 0.1, s * 0.68, s * 0.62, s * 0.18);
  for (let i = 0; i < 4; i++) c.roundRect(-s * 0.34 + i * s * 0.175, -s * 0.52 + Math.abs(i - 1.5) * s * 0.07, s * 0.15, s * 0.5, s * 0.075);
  c.roundRect(s * 0.28, s * 0.02, s * 0.3, s * 0.16, s * 0.08);
  c.fill();
  c.fillStyle = '#8a6a3c';
  c.fillRect(-s * 0.34, s * 0.4, s * 0.68, s * 0.14);
  c.restore();
}

export const FINAIS: Record<string, Plano[]> = {
  // Fim das raízes: o manjericão da janela.
  raizes: [
    {
      dur: 14,
      falas: [
        [1, 'Achei um manjericão igual ao da nossa janela.', 'I found a basil plant just like the one on our windowsill.'],
        [5.6, 'Ele só crescia quando a luzinha ficava longe.', 'It only grew when the little light stayed away.'],
        [10, 'Ela ficou longe um bom tempo, para eu poder sentir o cheiro.', 'She stayed away a long while, so I could smell it.'],
      ],
      desenhar(c, t) {
        fundo(c, '#08100d');
        camera(c, 180, mistura(380, 396, passo(t, 0, 14)), mistura(1.05, 1.3, passo(t, 0, 14)), () => {
          const longe = passo(t, 5.6, 8);
          const cresce = passo(t, 6.8, 12);
          poligono(c, '#142018', -200, 462, 560, 462, 560, 900, -200, 900);
          for (let i = 0; i < 7; i++) {
            c.strokeStyle = '#1d2c20';
            c.lineWidth = 10 - (i % 3) * 2;
            c.beginPath();
            c.moveTo(i * 70 - 40, -40);
            c.quadraticCurveTo(i * 58 + Math.sin(i * 3) * 60, 180, i * 66 - 20 + Math.sin(t * 0.6 + i) * 6, 300 + (i % 3) * 40);
            c.stroke();
          }
          c.fillStyle = '#7a4a32';
          poligono(c, '#7a4a32', 206, 462, 216, 428, 268, 428, 278, 462);
          c.strokeStyle = '#3c6b42';
          c.lineWidth = 3;
          for (const lado of [-18, 0, 18]) {
            c.beginPath();
            c.moveTo(242, 430);
            c.quadraticCurveTo(242 + lado * 0.3, 410 - cresce * 30, 242 + lado, 418 - cresce * 62);
            c.stroke();
          }
          for (let i = 0; i < 16; i++) {
            const nivel = i / 16;
            if (nivel > 0.25 + cresce * 0.75) continue;
            const x = 242 + Math.sin(i * 2.4) * (12 + nivel * 26) + Math.sin(t * 1.3 + i) * 1.5;
            const y = 426 - nivel * 86;
            elipse(c, x, y, 11, 7, i % 2 ? '#4f9a58' : '#6fbf72');
          }
          menina(c, mistura(90, 168, passo(t, 9.6, 11.6)), 462, 110, t, { cabeca: passo(t, 10.4, 12) * 0.8, olhos: 1 - passo(t, 11.6, 12.4) * 0.85, anda: t > 9.6 && t < 11.6 ? t : 0 });
          vaga(c, mistura(196, 40, longe), mistura(380, 250, longe) + Math.sin(t * 2) * 5, 11, t);
        });
        poeira(c, t, 'rgba(150,220,160,.35)', 18);
      },
    },
  ],

  // Fim do mar: a luva.
  mar: [
    {
      dur: 12,
      falas: [
        [1, 'A luva dela veio boiando.', 'Her glove came floating by.'],
        [6, 'Minha mão inteira cabia onde ficava o polegar.', 'My whole hand fit where her thumb used to go.'],
      ],
      desenhar(c, t) {
        fundo(c, '#061022');
        camera(c, 180, 340, mistura(1, 1.25, passo(t, 0, 12)), () => {
          c.save();
          c.translate(0, 190);
          c.scale(1, -1);
          ondas(c, 0, '#123054', t, 5, 1);
          ondas(c, -24, '#1a4470', t + 2, 7, 1.3);
          c.restore();
          const pega = passo(t, 4.4, 6.6);
          poligono(c, '#0d1a30', -200, 470, 560, 470, 560, 900, -200, 900);
          menina(c, 130, 470, 120, t, { cabeca: -0.5 + pega });
          luva(c, mistura(mistura(400, 232, passo(t, 0, 4.4)), 176, pega), mistura(248 + Math.sin(t * 1.4) * 12, 404, pega), 58, Math.sin(t * 0.9) * 0.5 * (1 - pega));
          vaga(c, 250, 320 + Math.sin(t * 2) * 6, 10, t);
        });
        poeira(c, t, 'rgba(150,200,240,.35)', 22);
      },
    },
    {
      dur: 13,
      falas: [
        [1, 'A luzinha veio se deitar na palma.', 'The little light came and lay down in the palm.'],
        [5, 'Foi aí que eu entendi.', 'That was when I understood.'],
        [9, 'Quando abri os olhos, ela tinha ido na frente.', 'When I opened my eyes, she had gone on ahead.'],
      ],
      desenhar(c, t) {
        fundo(c, '#05060c');
        camera(c, 180, 380, mistura(1.5, 1.15, passo(t, 7, 12)), () => {
          const some = passo(t, 7.4, 9);
          halo(c, 190, 400, 190 * (1 - some), '255,196,110', 0.5);
          menina(c, 140, 470, 118, t, { cabeca: 0.6 - passo(t, 9, 10) * 0.8, olhos: 1 - passo(t, 5.6, 6.6) + passo(t, 8.8, 9.2) });
          luva(c, 204, 430, 62, 0.25);
          vaga(c, mistura(mistura(270, 204, passo(t, 0.6, 3)), 420, some), mistura(mistura(300, 420, passo(t, 0.6, 3)), 260, some), mistura(10, 8, passo(t, 3, 5)), t);
        });
      },
    },
  ],

  // Fim da cidade: o reencontro.
  volta: [
    {
      dur: 14,
      falas: [
        [1, 'Encontrei a luzinha numa janela, tentando se apagar sozinha.', 'I found the little light in a window, trying to put herself out.'],
        [6.4, '“Não”, eu falei. Como se eu mandasse nela.', '“No,” I said. As if I could tell her what to do.'],
        [10.6, 'Ela acendeu de novo. Acho que por pena.', 'She lit up again. Out of pity, I think.'],
      ],
      desenhar(c, t) {
        fundo(c, '#0e0c16');
        camera(c, mistura(200, 180, passo(t, 6, 14)), mistura(330, 370, passo(t, 6, 14)), mistura(1.35, 1.08, passo(t, 0, 14)), () => {
          casa(c, 250, 480, 150, 170, 0.5, '#1d1830');
          poligono(c, '#141120', -200, 480, 560, 480, 560, 900, -200, 900);
          const fraca = passo(t, 1, 5) * (1 - passo(t, 10.4, 12.4));
          vaga(c, 250, 392 + Math.sin(t * 1.6) * 3 * (1 - fraca), mistura(12, 5, fraca) + Math.sin(t * 13) * fraca * 1.2, t, fraca > 0.5 ? '#b9d6ff' : '#fff1c4');
          menina(c, mistura(30, 188, passo(t, 3, 6.4)), 480, 120, t, { anda: t > 3 && t < 6.4 ? t : 0, cabeca: -0.4 });
        });
        poeira(c, t, 'rgba(255,214,140,.3)', 14);
      },
    },
  ],

  // O fim: a quinta nota, e anoitece.
  final: [
    {
      dur: 14,
      falas: [
        [1, 'No fundo de tudo estava a lâmpada, ainda virada.', 'At the bottom of everything was the lamp, still turned.'],
        [6, 'E o que faltava da minha mãe, segurando a luz.', 'And what was left of my mother, holding the light.'],
        [10.4, 'Ela estava muito cansada.', 'She was very tired.'],
      ],
      desenhar(c, t) {
        fundo(c, '#f4e6c2');
        camera(c, 180, mistura(280, 350, passo(t, 0, 14)), mistura(1, 1.3, passo(t, 0, 14)), () => {
          halo(c, 210, 260, 320, '255,240,200');
          elipse(c, 210, 260, 62, 74, '#fffdf4');
          c.strokeStyle = '#a4844f';
          c.lineWidth = 8;
          c.beginPath();
          c.arc(210, 260, 90, 0, Math.PI * 2);
          c.stroke();
          mulher(c, 268, 470, 190, t * 0.4, [236, 292], -0.24, 0.16 + 0.12 * passo(t, 5.6, 8));
          poligono(c, '#cdb27c', -200, 470, 560, 470, 560, 900, -200, 900);
          menina(c, mistura(20, 130, passo(t, 0.5, 5)), 470, 108, t, { anda: t > 0.5 && t < 5 ? t : 0 });
          vaga(c, mistura(46, 162, passo(t, 0.5, 5)), 376 + Math.sin(t * 2) * 5, 9, t);
        });
        poeira(c, t, 'rgba(170,130,80,.35)');
      },
    },
    {
      dur: 15,
      falas: [
        [1, 'Tinha uma parte da canção que ela sempre errava.', 'There was one part of the song she always got wrong.'],
        [6, 'Cantei certo, para ela poder parar.', 'I sang it right, so she could stop.'],
        [11.4, 'A chama ficou um pouco na minha mão. Depois não.', 'The flame stayed in my hand a little. Then it didn’t.'],
      ],
      desenhar(c, t) {
        const apaga = passo(t, 8.6, 12.8);
        ceu(c, '#f4e6c2', '#e7cf98');
        c.globalAlpha = apaga;
        ceu(c, '#070a1c', '#22305c');
        c.globalAlpha = 1;
        camera(c, 180, 370, mistura(1.5, 1.75, passo(t, 0, 15)), () => {
          menina(c, 160, 470, 130, t, { cabeca: 0.6, olhos: 1 - passo(t, 5.4, 6.4) * 0.9 });
          notas(c, t, 178, 366);
          vaga(c, 206, 406 + Math.sin(t * 1.2) * 3, 11 * (1 - apaga), t);
        });
      },
    },
    {
      dur: 14,
      falas: [
        [2, 'Aí escureceu.', 'And then it got dark.'],
        [6.4, 'O vizinho largou a rede. O Farofa dormiu em cima.', 'Our neighbour put down his net. Crumb fell asleep on it.'],
        [10.4, 'Os sapos voltaram a gritar.', 'The frogs started shouting again.'],
      ],
      desenhar(c, t) {
        const noite = passo(t, 0.4, 4);
        ceu(c, '#e7cf98', '#f4e6c2');
        c.globalAlpha = noite;
        ceu(c, '#070a1c', '#22305c');
        c.globalAlpha = 1;
        estrelas(c, t, passo(t, 3, 6));
        c.globalAlpha = noite;
        lua(c, 290, mistura(260, 120, passo(t, 0, 12)));
        c.globalAlpha = 1;
        camera(c, mistura(150, 215, passo(t, 0, 14)), 372, 1.14, () => {
          ondas(c, 404, '#141d40', t, 3, 0.8);
          poligono(c, '#0a0d1d', -200, 470, 60, 424, 190, 444, 330, 410, 560, 470, 560, 900, -200, 900);
          torreDoFarol(c, 306, 420, 140, '#0a0d1d');
          for (const [x, y, w, h, apaga] of [[60, 436, 44, 36, 5], [128, 448, 34, 30, 6.6], [222, 440, 44, 38, 8.4]] as const) casa(c, x, y, w, h, 1 - passo(t, apaga, apaga + 0.5));
          poligono(c, '#0d1022', 40, 540, 250, 500, 330, 540, 560, 560, 560, 900, -200, 900);
          gato(c, 96, 512, 44, 0.04);
          sapo(c, 268, 520, 44, false, Math.abs(Math.sin(t * 5)) * passo(t, 9.8, 10.4));
          touro(c, 180, 486, 46, 1, true);
        });
      },
    },
    {
      dur: 18,
      falas: [
        [1, 'Deitei com o chinelo dela do lado da cama.', 'I lay down with her slippers beside the bed.'],
        [6.4, 'Antes de eu fechar os olhos, uma estrela piscou duas vezes.', 'Before I closed my eyes, a star blinked twice.'],
        [12.6, 'Fim.', 'The end.'],
      ],
      desenhar(c, t) {
        const vela = 1 - passo(t, 4, 5.4);
        camera(c, mistura(200, 262, passo(t, 6, 9)), mistura(370, 220, passo(t, 6, 9)) + passo(t, 10.6, 13) * 150, mistura(1.25, 1.7, passo(t, 6, 9)) - passo(t, 10.6, 13) * 0.45, () => {
          quarto(c, t, vela);
          cama(c, t);
          menina(c, 278, 458, 64, t, { lado: -1, olhos: 1 - passo(t, 10.4, 12), cabeca: passo(t, 11, 12.5) });
          cama_manta(c, t);
          for (const x of [116, 132]) elipse(c, x, 490, 9, 4, '#8a6a3c');
          const pisca = [7.6, 8.7].reduce((a, k) => a * (1 - passo(t, k, k + 0.15) * (1 - passo(t, k + 0.35, k + 0.6))), passo(t, 6.4, 7.2));
          halo(c, 256, 172, 26, '214,228,255', pisca);
          elipse(c, 256, 172, 3 * pisca, 3 * pisca, '#ffffff');
        });
        const fim = passo(t, 15.6, 18);
        c.fillStyle = `rgba(3,4,10,${fim * 0.9})`;
        c.fillRect(-360, -640, 1080, 1920);
      },
    },
  ],
};
