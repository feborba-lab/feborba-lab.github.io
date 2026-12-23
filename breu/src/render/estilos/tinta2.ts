/**
 * A refinado: o mesmo calor, com três consertos — parede em pedra contínua (não
 * parece caixote), chão do breu em lajes (não parece água) e poço redondo.
 */
import type { Estilo } from './base.ts';
import { granulado, ret, TAU } from './base.ts';
import { tinta } from './tinta.ts';

export const tinta2: Estilo = {
  ...tinta,
  id: 'tinta2',
  nome: 'A · Tinta refinada',
  parede(c, rnd, x, y, s, luz, abertos) {
    // Recorte liso e escuro, com poucos veios: nada de pedras soltas que pareçam chão.
    ret(c, luz ? '#2a1610' : '#040d13', x, y, s, s);
    c.strokeStyle = luz ? 'rgba(150,92,60,.22)' : 'rgba(70,120,135,.16)';
    c.lineWidth = Math.max(1, s * 0.018);
    for (let i = 0; i < 3; i++) {
      const px = x + rnd() * s;
      const py = y + rnd() * s;
      c.beginPath();
      c.moveTo(px - s * 0.18, py);
      c.quadraticCurveTo(px, py + (rnd() - 0.5) * s * 0.18, px + s * 0.2, py + (rnd() - 0.5) * s * 0.08);
      c.stroke();
    }
    // Só a beira que encara o chão recebe um fio de luz.
    const lados = [[x, y, s, s * 0.07], [x + s * 0.93, y, s * 0.07, s], [x, y + s * 0.82, s, s * 0.18], [x, y, s * 0.07, s]] as const;
    lados.forEach(([lx, ly, lw, lh], i) => {
      if (abertos[i]) ret(c, luz ? (i === 2 ? '#8a5030' : '#b57a48') : i === 2 ? '#16323e' : '#3c6a74', lx, ly, lw, lh);
    });
  },
  chao(c, rnd, x, y, s, luz) {
    if (luz) {
      tinta.chao(c, rnd, x, y, s, luz);
      return;
    }
    ret(c, '#102c36', x, y, s, s);
    ret(c, '#214d59', x + s * 0.05, y + s * 0.05, s * 0.9, s * 0.9);
    ret(c, '#2c626d', x + s * 0.05, y + s * 0.05, s * 0.9, s * 0.05);
    granulado(c, rnd, x, y, s, 'rgba(126,232,196,.35)', 20);
    c.strokeStyle = 'rgba(140,215,205,.3)';
    c.lineWidth = Math.max(1, s * 0.015);
    c.beginPath();
    c.moveTo(x + s * (0.15 + rnd() * 0.3), y + s * (0.2 + rnd() * 0.6));
    c.lineTo(x + s * (0.5 + rnd() * 0.35), y + s * (0.2 + rnd() * 0.6));
    c.stroke();
  },
  saida(c, x, y, s, luz) {
    // Arco recortado, com degraus que afundam na sombra.
    const arco = (folga: number): void => {
      c.beginPath();
      c.moveTo(x + s * (0.12 + folga), y + s * 0.96);
      c.lineTo(x + s * (0.12 + folga), y + s * 0.44);
      c.arc(x + s / 2, y + s * 0.44, s * (0.38 - folga), Math.PI, 0);
      c.lineTo(x + s * (0.88 - folga), y + s * 0.96);
      c.closePath();
    };
    c.fillStyle = luz ? '#e9bb78' : '#7fd8cc';
    arco(0);
    c.fill();
    c.fillStyle = '#05080c';
    arco(0.07);
    c.fill();
    c.fillStyle = luz ? '#f2c078' : '#9be8da';
    for (let i = 0; i < 4; i++) {
      const larg = s * (0.56 - i * 0.11);
      c.globalAlpha = 0.95 - i * 0.24;
      c.fillRect(x + (s - larg) / 2 + i * s * 0.035, y + s * (0.86 - i * 0.13), larg, s * 0.055);
    }
    c.globalAlpha = 1;
  },
  vazio(c, _rnd, x, y, s, luz) {
    ret(c, luz ? '#6f4020' : '#16323e', x, y, s, s);
    const g = c.createRadialGradient(x + s / 2, y + s / 2, s * 0.1, x + s / 2, y + s / 2, s * 0.47);
    g.addColorStop(0, '#000000');
    g.addColorStop(0.75, '#030101');
    g.addColorStop(1, luz ? '#2a150c' : '#06121a');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x + s / 2, y + s / 2, s * 0.46, 0, TAU);
    c.fill();
  },
};
