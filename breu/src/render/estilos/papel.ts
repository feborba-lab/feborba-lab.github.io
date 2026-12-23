/**
 * B — Teatro de papel: recortes chapados empilhados, com sombra dura de uma
 * folha sobre a outra. Luz em papel creme; breu em papel índigo rasgado.
 */
import type { Graphics } from 'pixi.js';
import { type Ctx, type Estilo, granulado, mancha, ret, type Rnd, TAU } from './base.ts';

function folha(c: Ctx, cor: string, sombra: string, s: number, traco: () => void): void {
  c.save();
  c.shadowColor = sombra;
  c.shadowOffsetX = s * 0.07;
  c.shadowOffsetY = s * 0.1;
  c.shadowBlur = 1;
  c.fillStyle = cor;
  traco();
  c.fill();
  c.restore();
}

/** Retângulo com a borda levemente torta, como cortado à tesoura. */
function recorte(c: Ctx, rnd: Rnd, x: number, y: number, w: number, h: number, j: number): void {
  const d = () => (rnd() - 0.5) * j;
  c.beginPath();
  c.moveTo(x + d(), y + d());
  c.lineTo(x + w / 2, y + d());
  c.lineTo(x + w + d(), y + d());
  c.lineTo(x + w + d(), y + h / 2);
  c.lineTo(x + w + d(), y + h + d());
  c.lineTo(x + w / 2, y + h + d());
  c.lineTo(x + d(), y + h + d());
  c.lineTo(x + d(), y + h / 2);
  c.closePath();
}

export const papel: Estilo = {
  id: 'papel',
  nome: 'B · Teatro de papel',
  fundo: 0x1c1430,
  planos: ['#2c1f45', '#231838', '#170f27'],
  veu: { tinta: [0.09, 0.04, 0.12], fio: [1.0, 0.96, 0.86], forcaFio: 0.95, gota: [0.93, 0.85, 0.72], ondula: 0.62, calor: 0.45 },
  contorno: { naLuz: 'rgba(88,52,130,.75)', noBreu: 'rgba(255,224,180,.6)' },
  nina: { corpo: 0x120a1a, capa: 0xd8503c, bordaLuz: 0x120a1a, bordaBreu: 0xfff0d6, olhos: 0xfff6e4 },
  chao(c, rnd, x, y, s, luz) {
    ret(c, luz ? '#efd9a9' : '#4a3d7c', x, y, s, s);
    folha(c, luz ? '#f6e6bd' : '#55478c', luz ? 'rgba(150,100,40,.35)' : 'rgba(10,4,30,.5)', s, () =>
      recorte(c, rnd, x + s * 0.07, y + s * 0.07, s * 0.84, s * 0.82, s * (luz ? 0.025 : 0.09)));
    granulado(c, rnd, x, y, s, luz ? 'rgba(140,100,50,.18)' : 'rgba(220,200,255,.14)', 30);
  },
  parede(c, rnd, x, y, s, luz, abertos) {
    ret(c, luz ? '#b4532f' : '#1d1436', x, y, s, s);
    if (luz) {
      folha(c, '#cd6a3c', 'rgba(60,15,5,.55)', s, () => recorte(c, rnd, x + s * 0.05, y + s * 0.04, s * 0.86, s * 0.62, s * 0.03));
      folha(c, '#e08a52', 'rgba(60,15,5,.35)', s, () => recorte(c, rnd, x + s * 0.16, y + s * 0.13, s * 0.62, s * 0.38, s * 0.03));
      ret(c, '#7c3420', x, y + s * 0.78, s, s * 0.22);
    } else {
      folha(c, '#271b47', 'rgba(0,0,0,.6)', s, () => mancha(c, rnd, x + s / 2, y + s / 2, s * 0.42, s * 0.4, 9, 0.22));
      // Borda de papel rasgado nos lados que dão para o chão.
      c.fillStyle = '#8c7cc4';
      const lados = [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]] as const;
      lados.forEach(([ax, ay, bx, by], i) => {
        if (!abertos[i]) return;
        for (let k = 0; k <= 6; k++) {
          const t = k / 6;
          mancha(c, rnd, x + (ax + (bx - ax) * t) * s, y + (ay + (by - ay) * t) * s, s * 0.09, s * 0.09, 6, 0.4);
          c.fill();
        }
      });
    }
  },
  vazio(c, rnd, x, y, s, luz) {
    ret(c, luz ? '#4a1f2a' : '#07040f', x, y, s, s);
    // Folhas cada vez mais fundas.
    for (let i = 0; i < 3; i++)
      folha(c, (luz ? ['#38151f', '#260d16', '#14060c'] : ['#0b0718', '#05030c', '#000000'])[i]!, 'rgba(0,0,0,.5)', s, () =>
        mancha(c, rnd, x + s / 2, y + s * 0.54, s * (0.42 - i * 0.11), s * (0.38 - i * 0.1), 9, 0.14));
  },
  saida(c, x, y, s, luz) {
    folha(c, luz ? '#3a1d30' : '#0d0a1c', 'rgba(0,0,0,.5)', s, () => {
      c.beginPath();
      c.moveTo(x + s * 0.12, y + s * 0.94);
      c.lineTo(x + s * 0.12, y + s * 0.4);
      c.arc(x + s / 2, y + s * 0.4, s * 0.38, Math.PI, 0);
      c.lineTo(x + s * 0.88, y + s * 0.94);
      c.closePath();
    });
    for (let i = 0; i < 4; i++) ret(c, ['#fff0c8', '#e8c98e', '#b98f5e', '#7d5a3e'][i]!, x + s * (0.2 + i * 0.07), y + s * (0.78 - i * 0.14), s * (0.6 - i * 0.14), s * 0.08);
  },
  placa(c, x, y, s, apertada, luz) {
    folha(c, luz ? '#d8503c' : '#ff8a70', 'rgba(0,0,0,.45)', s * (apertada ? 0.3 : 1), () => {
      c.beginPath();
      c.arc(x + s / 2, y + s / 2, s * 0.3, 0, TAU);
    });
    c.strokeStyle = luz ? '#fff0d0' : '#2a1020';
    c.lineWidth = s * 0.05;
    c.beginPath();
    c.arc(x + s / 2, y + s / 2, s * 0.16, 0, TAU);
    c.stroke();
  },
  porta(c, x, y, s, aberta, luz) {
    const cor = luz ? '#2a1228' : '#e9dcff';
    for (let i = 0; i < 4; i++) folha(c, cor, 'rgba(0,0,0,.45)', s, () => {
      c.beginPath();
      c.rect(x + s * (0.08 + i * 0.235), y, s * 0.11, s * (aberta ? 0.18 : 0.96));
    });
    ret(c, cor, x, y, s, s * 0.13);
  },
  caixa(g: Graphics, s: number, luz: boolean): void {
    g.clear()
      .rect(-s * 0.3, -s * 0.28, s * 0.72, s * 0.7)
      .fill({ color: 0x000000, alpha: 0.38 })
      .rect(-s * 0.37, -s * 0.38, s * 0.72, s * 0.7)
      .fill(luz ? 0xa8462a : 0x6d5cae)
      .stroke({ width: s * 0.04, color: luz ? 0x3a1420 : 0xf3e8ff })
      .rect(-s * 0.27, -s * 0.28, s * 0.52, s * 0.5)
      .fill(luz ? 0xd9713f : 0x8673c8)
      .moveTo(-s * 0.27, -s * 0.28)
      .lineTo(s * 0.25, s * 0.22)
      .stroke({ width: s * 0.08, color: luz ? 0xa8462a : 0x6d5cae });
  },
};
