/** Todo o som é sintetizado aqui. A luz soa limpa; o breu, abafado e grave. */

/** Canção de ninar (composição original): ré, fá, mi, lá, dó. Só se completa no fim do jogo. */
const CANCAO = [587.33, 698.46, 659.25, 440, 523.25];

export type Superficie = 'madeira' | 'pedra' | 'metal';

export class Som {
  ligado = true;
  vibra = true;
  private ctx: AudioContext | null = null;
  private saida!: GainNode;
  private filtro!: BiquadFilterNode;
  private ruido!: AudioBuffer;
  private ambiente: AudioScheduledSourceNode[] = [];
  private goteira = 0;

  /** Precisa ser chamado a partir de um toque do jogador. */
  acordar(): void {
    if (!this.ligado) return;
    if (!this.ctx) {
      const ctx = new AudioContext();
      this.ctx = ctx;
      this.saida = ctx.createGain();
      this.saida.gain.value = 0.7;
      this.filtro = ctx.createBiquadFilter();
      this.filtro.type = 'lowpass';
      this.filtro.frequency.value = 9000;
      this.filtro.connect(this.saida);
      this.saida.connect(ctx.destination);
      this.ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = this.ruido.getChannelData(0);
      let marrom = 0;
      for (let i = 0; i < d.length; i++) {
        marrom = marrom * 0.6 + (Math.random() * 2 - 1) * 0.4;
        d[i] = marrom * 1.8;
      }
      this.ambiencia();
    }
    void this.ctx.resume();
  }

  definirLigado(v: boolean): void {
    this.ligado = v;
    if (v) this.acordar();
    else void this.ctx?.suspend();
  }

  /** Ato 1: vento no poço do farol, um zumbido grave e goteiras. */
  private ambiencia(): void {
    const ctx = this.ctx!;
    const vento = ctx.createBufferSource();
    vento.buffer = this.ruido;
    vento.loop = true;
    const banda = ctx.createBiquadFilter();
    banda.type = 'bandpass';
    banda.frequency.value = 320;
    banda.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const prof = ctx.createGain();
    prof.gain.value = 140;
    lfo.connect(prof).connect(banda.frequency);
    vento.connect(banda).connect(g).connect(this.filtro);
    vento.start();
    lfo.start();
    this.ambiente = [vento, lfo];
    for (const f of [73.4, 110.3]) {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const v = ctx.createGain();
      v.gain.value = 0.018;
      o.connect(v).connect(this.filtro);
      o.start();
      this.ambiente.push(o);
    }
    window.clearInterval(this.goteira);
    this.goteira = window.setInterval(() => {
      if (this.ligado && Math.random() < 0.5) this.tom(900 + Math.random() * 700, 0.25, 0.018, 'sine', 0, 0.6);
    }, 2600);
  }

  /** 0 = Nina no breu, 1 = na luz. */
  clima(luz: number): void {
    if (!this.ctx) return;
    this.filtro.frequency.setTargetAtTime(luz ? 9000 : 850, this.ctx.currentTime, 0.18);
  }

  /** Música da abertura, plano a plano. Devolve como calá-la. */
  trilha(inicios: number[], primeiro = 0): () => void {
    const ctx = this.ctx;
    if (!ctx || !this.ligado) return () => {};
    this.clima(1);
    const mesa = ctx.createGain();
    mesa.connect(this.filtro);
    const t0 = ctx.currentTime;
    const soar = (f: number, quando: number, dur: number, vol: number, ataque: number, tipo: OscillatorType = 'sine'): void => {
      const o = ctx.createOscillator();
      o.type = tipo;
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0 + quando);
      g.gain.exponentialRampToValueAtTime(vol, t0 + quando + ataque);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + quando + dur);
      o.connect(g).connect(mesa);
      o.start(t0 + quando);
      o.stop(t0 + quando + dur + 0.05);
    };
    // Um acorde por plano: claro na vila, tenso no medo, fundo na descida.
    const acordes = [
      [146.8, 220, 370], [146.8, 220, 349.2], [138.6, 207.7, 293.7], [174.6, 261.6, 440], [146.8, 220, 329.6],
      [196, 293.7, 493.9], [185, 277.2, 370], [73.4, 103.8, 155.6], [174.6, 220, 329.6], [146.8, 220, 440],
    ];
    inicios.forEach((em, n) => {
      const i = (primeiro + n) % acordes.length;
      const dur = (inicios[n + 1] ?? em + 13) - em + 2;
      for (const f of acordes[i] ?? []) soar(f, em, dur, 0.022, 2.2, i === 7 ? 'triangle' : 'sine');
      if (i === 0 || i === 1 || i === 3 || i === 9)
        CANCAO.forEach((f, k) => {
          if (i === 9 && k > 2) return;
          for (const [h, v] of [[1, 0.06], [3, 0.008]] as const) soar(f * h, em + 1.4 + k * 0.85, 1.9 / h, v, 0.02);
        });
    });
    return () => {
      mesa.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
      window.setTimeout(() => mesa.disconnect(), 1500);
    };
  }

  private tom(f: number, dur: number, vol: number, tipo: OscillatorType = 'sine', quando = 0, deslize = 1): void {
    const ctx = this.ctx;
    if (!ctx || !this.ligado) return;
    const t0 = ctx.currentTime + quando;
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t0);
    if (deslize !== 1) o.frequency.exponentialRampToValueAtTime(f * deslize, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.filtro);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  private chiado(f: number, dur: number, vol: number, q = 1, quando = 0, ate = f): void {
    const ctx = this.ctx;
    if (!ctx || !this.ligado) return;
    const t0 = ctx.currentTime + quando;
    const s = ctx.createBufferSource();
    s.buffer = this.ruido;
    const b = ctx.createBiquadFilter();
    b.type = 'bandpass';
    b.Q.value = q;
    b.frequency.setValueAtTime(f, t0);
    b.frequency.exponentialRampToValueAtTime(ate, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(b).connect(g).connect(this.filtro);
    s.start(t0, Math.random());
    s.stop(t0 + dur + 0.02);
  }

  passo(s: Superficie): void {
    const v = 0.9 + Math.random() * 0.2;
    if (s === 'madeira') {
      this.chiado(520 * v, 0.07, 0.35, 2);
      this.tom(150 * v, 0.08, 0.08, 'triangle', 0, 0.7);
    } else if (s === 'pedra') {
      this.chiado(1500 * v, 0.06, 0.2, 1.2);
      this.tom(90 * v, 0.1, 0.1, 'sine', 0, 0.8);
    } else {
      this.tom(620 * v, 0.18, 0.06, 'triangle');
      this.tom(933 * v, 0.22, 0.03);
    }
  }

  empurrar(): void {
    this.chiado(240, 0.22, 0.5, 1.5, 0, 180);
    this.vibrar(15);
  }
  voar(dist: number): void {
    this.chiado(700, 0.12 + dist * 0.03, 0.12, 4, 0, 2400);
    this.tom(CANCAO[1]! * 2, 0.35, 0.035, 'sine', 0.05, 1.02);
    this.vibrar(8);
  }
  cair(): void {
    this.tom(130, 0.5, 0.25, 'sine', 0.12, 0.4);
    this.chiado(300, 0.4, 0.4, 0.8, 0.12, 90);
    this.vibrar([10, 90, 30]);
  }
  porta(aberta: boolean): void {
    this.chiado(aberta ? 160 : 260, 0.4, 0.5, 3, 0, aberta ? 320 : 110);
    this.tom(aberta ? 196 : 147, 0.3, 0.06, 'triangle', 0.05);
    this.vibrar(20);
  }
  morrer(): void {
    this.tom(220, 0.6, 0.18, 'sawtooth', 0, 0.3);
    this.chiado(1800, 0.5, 0.25, 0.7, 0, 100);
    this.vibrar(120);
  }
  /** O sino no pescoço do boi: avisa que ele abaixou a cabeça. */
  sino(): void {
    for (const [f, v] of [[784, 0.09], [2093, 0.02], [392, 0.05]] as const) this.tom(f, 1.3, v, 'sine', 0, 0.995);
    this.vibrar([20, 60, 20]);
  }
  investir(): void {
    for (let i = 0; i < 4; i++) this.tom(70 - i * 6, 0.16, 0.22, 'sine', i * 0.07, 0.6);
    this.chiado(200, 0.45, 0.5, 0.8, 0, 80);
    this.vibrar([30, 40, 30, 40, 60]);
  }
  /** Um timbre para cada poder, tudo curto. */
  poder(nome: string): void {
    if (nome === 'cantiga') this.cancao(3, 0);
    else if (nome === 'troca') (this.chiado(400, 0.3, 0.25, 5, 0, 2600), this.tom(330, 0.3, 0.05, 'sine', 0, 2));
    else (this.tom(nome === 'pavio' ? 990 : 520, 0.25, 0.05, 'triangle'), this.chiado(1200, 0.18, 0.12, 2, 0, 500));
  }
  /** Cera derretendo ou coisa mole caindo. */
  derreter(): void {
    this.tom(420, 0.7, 0.07, 'sine', 0, 0.3);
    this.chiado(900, 0.6, 0.12, 3, 0, 200);
  }
  negar(): void {
    this.tom(140, 0.09, 0.07, 'triangle');
  }
  toque(): void {
    this.tom(660, 0.08, 0.03);
  }
  /** As primeiras `n` notas da canção, como caixinha de música. */
  cancao(n: number, quando = 0): void {
    for (let i = 0; i < n; i++) {
      const f = CANCAO[i]!;
      this.tom(f, 1.1, 0.085, 'sine', quando + i * 0.34);
      this.tom(f * 3, 0.35, 0.012, 'sine', quando + i * 0.34);
    }
  }
  private vibrar(p: number | number[]): void {
    if (this.vibra && 'vibrate' in navigator) navigator.vibrate(p);
  }
}
