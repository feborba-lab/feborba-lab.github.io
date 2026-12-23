/** Projeta uma sequência de planos por cima do jogo, com fusão e narração frase a frase. */
import { passo, type C } from './desenho.ts';

type Fala = [de: number, pt: string, en: string];

export interface Plano {
  dur: number;
  falas: Fala[];
  desenhar: (c: C, t: number) => void;
}

const FUSAO = 1.1;

/** Toca o filme por cima do jogo. Tocar na tela adianta um plano; "Pular" sai. */
export function tocarFilme(planos: Plano[], idioma: 'pt' | 'en', parado: boolean, trilha: (inicios: number[], primeiro: number) => () => void, fim: () => void): void {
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

  const inicios = planos.reduce<number[]>((a, p) => [...a, a[a.length - 1]! + p.dur], [0]);
  const total = inicios[planos.length]!;
  let relogio = 0;
  let antes = 0;
  let quadro = 0;
  let calar = trilha(inicios.slice(0, -1), 0);

  const pintarPlano = (alvo: C, i: number, t: number): void => {
    const p = planos[i]!;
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
    const p = planos[i]!;
    pintarPlano(c, i, t);
    // Fusão: o plano anterior ainda está sumindo por cima.
    if (i > 0 && t < FUSAO) {
      pintarPlano(d, i - 1, planos[i - 1]!.dur);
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
