/**
 * A refinado: o mesmo calor, com três consertos — parede em pedra contínua (não
 * parece caixote), chão do breu em lajes (não parece água) e poço redondo.
 */
import type { Estilo } from './base.ts';
import { granulado, mancha, ret, TAU } from './base.ts';
import { tinta } from './tinta.ts';

export const tinta2: Estilo = {
  ...tinta,
  id: 'tinta2',
  nome: 'A · Tinta refinada',
  parede(c, rnd, x, y, s, luz, abertos) {
    ret(c, luz ? '#3b2119' : '#06121a', x, y, s, s);
    for (let i = 0; i < 9; i++) {
      mancha(c, rnd, x + rnd() * s, y + rnd() * s, s * (0.1 + rnd() * 0.16), s * (0.07 + rnd() * 0.1), 7, 0.3);
      c.fillStyle = (luz ? ['#4a2a1f', '#331c15', '#452619'] : ['#0b1c26', '#050e14', '#0e222c'])[Math.floor(rnd() * 3)]!;
      c.fill();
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
