/** A sala na tela: camadas, véu, personagens, partículas e animações. */
import { TOM_DO_ATO, desenharBalsa, desenharPlanta, desenharPoco, desenharSino } from './atos.ts';
import { Application, Container, type Filter, Graphics, Sprite, Texture, TilingSprite } from 'pixi.js';
import type { Estado, Evento, Fase, Terreno } from '../core/types.ts';
import { mundo, posVaga, versao, opaco, vizinho, facho, objetoEm } from '../core/world.ts';
import { olhar, passo as jogar } from '../core/step.ts';
import { brilho, desenharGuardada, desenharLampiao, Nina, Vaga } from './actors.ts';
import { contornoOutra, pintarCamada } from './paint.ts';
import { amortecer, canvas, sorteio } from './util.ts';
import { desenharBoi, desenharCera, desenharEco, desenharGiz, desenharAlavanca, desenharCulpado, desenharEspelho, desenharFarol, desenharLanterna, desenharMariposa, desenharOlhar, desenharOlho, desenharQuieto } from './criaturas.ts';
import type { Estilo } from './estilos/base.ts';
import { tinta } from './estilos/tinta.ts';
import { Veu } from './veil.ts';

const RES_MASCARA = 24;

interface Particula {
  g: Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  dura: number;
}

/** O caminho mais curto de cada laje ou alavanca até a porta dela. */
function tracarSulcos(fase: Fase): { porta: 'a' | 'b'; casas: number[] }[] {
  const solido = (p: number): boolean => fase.luz[p] === '#' && fase.breu[p] === '#';
  const r: { porta: 'a' | 'b'; casas: number[] }[] = [];
  for (const porta of ['a', 'b'] as const) {
    const portas = fase.luz.flatMap((t, p) => (t === porta.toUpperCase() || fase.breu[p] === porta.toUpperCase() ? [p] : []));
    if (!portas.length) continue;
    const fontes = fase.luz.flatMap((t, p) => (t === porta || fase.breu[p] === porta ? [p] : []));
    for (const l of fase.json.alavancas ?? []) if (l.porta === porta) fontes.push(l.em[1] * fase.w + l.em[0]);
    for (const fonte of fontes) {
      const veio = new Map<number, number>([[fonte, -1]]);
      const fila = [fonte];
      for (let k = 0; k < fila.length; k++) {
        const p = fila[k]!;
        if (portas.includes(p)) {
          const casas: number[] = [];
          for (let q = p; q >= 0; q = veio.get(q)!) casas.unshift(q);
          r.push({ porta, casas });
          break;
        }
        for (let d = 0; d < 4; d++) {
          const q = vizinho(fase, p, d);
          if (q >= 0 && !veio.has(q) && !solido(q)) {
            veio.set(q, p);
            fila.push(q);
          }
        }
      }
    }
  }
  return r;
}

export interface Guias {
  quem: 'nina' | 'vaga';
  passos: { p: number; d: number }[];
  voos: number[];
}

export class Cena {
  readonly app = new Application();
  movimento = true;
  estilo: Estilo = tinta;
  private raiz = new Container();
  private fundo = new Container();
  private sala = new Container();
  private grao!: TilingSprite;
  private texBrilho!: Texture;

  private fase!: Fase;
  private estado!: Estado;
  private lit: boolean[] = [];
  private terreno: Terreno[] = [];
  private s = 48;
  private origem = { x: 0, y: 0 };

  private camadaLuz!: [HTMLCanvasElement, CanvasRenderingContext2D];
  private camadaBreu!: [HTMLCanvasElement, CanvasRenderingContext2D];
  private mascara!: [HTMLCanvasElement, CanvasRenderingContext2D];
  private contornos!: [HTMLCanvasElement, CanvasRenderingContext2D];
  private texLuz!: Texture;
  private texBreu!: Texture;
  private texMascara!: Texture;
  private texContornos!: Texture;
  private veu: Veu | null = null;

  private nina = new Nina();
  private vaga!: Vaga;
  private caixas: { g: Graphics; luz: boolean; queda: number }[] = [];
  private quietos: Graphics[] = [];
  private olhos: Graphics[] = [];
  private mariposas: Graphics[] = [];
  private olhar!: Graphics;
  private guia!: Graphics;
  private sulco!: Graphics;
  /** Casas de cada risco, da laje (ou alavanca) até a porta. */
  private sulcos: { porta: 'a' | 'b'; casas: number[] }[] = [];
  /** Para onde cada criatura iria se o turno passasse agora. */
  private intencoes: { de: number; para: number }[] = [];
  /** Quem o dedo está mexendo e para onde pode ir: marcado no chão. */
  private guias: Guias = { quem: 'nina', passos: [], voos: [] };
  private lanternas: Graphics[] = [];
  private espelhos: Graphics[] = [];
  private alavancas: Graphics[] = [];
  private feixes!: Graphics;
  private chao!: Graphics;
  private sinos: Graphics[] = [];
  private bois: Graphics[] = [];
  private ceras: Graphics[] = [];
  private eco!: Graphics;
  private giz!: Graphics;
  private rapto: { g: Graphics; t: number; lado: number; fim: () => void } | null = null;
  private culpado: { g: Graphics; t: number } | null = null;
  private lampioes: { g: Graphics; halo: Sprite }[] = [];
  private particulas: Particula[] = [];

  private valor: number[] = [];
  private atraso: number[] = [];
  private mascaraSuja = true;
  private tempo = 0;
  private pulo = 0;
  private voo: { de: { x: number; y: number }; k: number; dur: number } | null = null;
  private tremor = 0;
  private morte = 0;
  private vitoria = 0;
  private empurrao = { x: 0, y: 0 };

  async iniciar(alvo: HTMLElement): Promise<void> {
    await this.app.init({
      resizeTo: alvo,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      background: 0x0a0b14,
      preference: 'webgl',
    });
    alvo.appendChild(this.app.canvas);
    this.texBrilho = brilho('255,205,130');
    this.vaga = new Vaga(this.texBrilho);

    const [c, x] = canvas(128, 128);
    const rnd = sorteio(7);
    for (let i = 0; i < 2600; i++) {
      x.fillStyle = rnd() < 0.5 ? `rgba(255,240,220,${rnd() * 0.5})` : `rgba(0,0,0,${rnd() * 0.7})`;
      x.fillRect(rnd() * 128, rnd() * 128, 1, 1);
    }
    this.grao = new TilingSprite({ texture: Texture.from(c), width: 10, height: 10 });
    this.grao.alpha = 0.16;

    this.raiz.addChild(this.fundo, this.sala);
    this.app.stage.addChild(this.raiz, this.grao);
    this.app.ticker.add((t) => this.quadro(Math.min(t.deltaMS / 1000, 0.05)));
    this.app.renderer.on('resize', () => {
      if (this.fase) this.montar(this.fase, this.estado);
    });
  }

  /** Área livre para a sala, descontando o cabeçalho e os botões. */
  private medir(): void {
    const W = this.app.screen.width;
    const H = this.app.screen.height;
    // A página de comparação tem um botão a mais no alto.
    const topo = document.getElementById('visual') ? 170 : 104;
    const base = 196; // botões e, acima deles, a escolha de quem mexer
    this.s = Math.floor(Math.min((W - 8) / this.fase.w, (H - topo - base) / this.fase.h, 88));
    this.origem = { x: Math.round((W - this.s * this.fase.w) / 2), y: Math.round(topo + (H - topo - base - this.s * this.fase.h) / 2) };
    this.grao.width = W;
    this.grao.height = H;
  }

  private centro(p: number): { x: number; y: number } {
    return { x: ((p % this.fase.w) + 0.5) * this.s, y: (Math.floor(p / this.fase.w) + 0.5) * this.s };
  }

  /** Célula sob um ponto da tela, ou -1. */
  celulaEm(x: number, y: number): number {
    const cx = Math.floor((x - this.origem.x) / this.s);
    const cy = Math.floor((y - this.origem.y) / this.s);
    return cx < 0 || cy < 0 || cx >= this.fase.w || cy >= this.fase.h ? -1 : cy * this.fase.w + cx;
  }

  /** Centro de uma célula em coordenadas da tela (usado pelos testes no navegador). */
  pontoNaTela(p: number): { x: number; y: number } {
    const c = this.centro(p);
    return { x: this.origem.x + c.x, y: this.origem.y + c.y };
  }

  trocarEstilo(estilo: Estilo): void {
    this.estilo = estilo;
    this.pintarFundo();
    this.montar(this.fase, this.estado);
  }

  private pintarFundo(): void {
    for (const f of this.fundo.removeChildren()) {
      // O brilho é compartilhado; só as texturas pintadas para este fundo são descartadas.
      const descartar = (f as Sprite).texture !== this.texBrilho;
      f.destroy({ texture: descartar, textureSource: descartar });
    }
    const W = this.app.screen.width;
    const H = this.app.screen.height;
    const rnd = sorteio(this.fase.json.id * 31);
    // Três planos de papel recortado: o poço do farol em volta da sala.
    const cores = this.estilo.planos;
    this.app.renderer.background.color = this.estilo.fundo;
    cores.forEach((cor, k) => {
      const [c, x] = canvas(W + 40, H + 40);
      x.fillStyle = cor;
      const larg = 70 - k * 18;
      for (const lado of [0, 1]) {
        x.beginPath();
        const borda = lado ? W + 40 : 0;
        const d = lado ? -1 : 1;
        x.moveTo(borda, 0);
        for (let y = 0; y <= H + 40; y += 46) x.lineTo(borda + d * larg * (0.3 + rnd() * 0.7), y);
        x.lineTo(borda, H + 40);
        x.fill();
      }
      // Vigas e degraus da escada em caracol.
      for (let i = 0; i < 4; i++) {
        const y = rnd() * H;
        x.save();
        x.translate(rnd() < 0.5 ? 0 : W + 40, y);
        x.rotate((rnd() - 0.5) * 0.5);
        x.fillRect(-90 + k * 20, 0, 180 - k * 40, 9 - k * 2);
        x.restore();
      }
      const s = new Sprite(Texture.from(c));
      s.position.set(-20, -20);
      this.fundo.addChild(s);
    });
    const poco = new Sprite(this.texBrilho);
    poco.anchor.set(0.5);
    poco.position.set(W / 2, H * 0.42);
    poco.width = W * 2;
    poco.height = H * 1.2;
    poco.alpha = 0.1;
    this.fundo.addChildAt(poco, 0);
  }

  montar(fase: Fase, estado: Estado): void {
    const mesma = this.fase === fase;
    this.fase = fase;
    this.estado = estado;
    this.medir();
    const s = this.s;
    const res = Math.min(window.devicePixelRatio || 1, 2);
    const W = fase.w * s;
    const H = fase.h * s;

    this.sala.removeChildren();
    if (this.veu) {
      for (const f of this.veu.filters as Filter[]) f.destroy();
      this.veu.destroy();
      for (const t of [this.texLuz, this.texBreu, this.texMascara, this.texContornos]) t.destroy(true);
    }
    for (const c of this.caixas) c.g.destroy();
    for (const l of this.lampioes) {
      l.g.destroy();
      l.halo.destroy();
    }
    this.particulas.forEach((p) => p.g.destroy());
    this.particulas = [];

    this.camadaLuz = canvas(W * res, H * res);
    this.camadaBreu = canvas(W * res, H * res);
    this.contornos = canvas(W * res, H * res);
    for (const [, x] of [this.camadaLuz, this.camadaBreu, this.contornos]) x.scale(res, res);
    this.mascara = canvas(fase.w * RES_MASCARA, fase.h * RES_MASCARA);
    this.texLuz = Texture.from(this.camadaLuz[0]);
    this.texBreu = Texture.from(this.camadaBreu[0]);
    this.texMascara = Texture.from(this.mascara[0]);
    this.texContornos = Texture.from(this.contornos[0]);
    this.veu = new Veu(this.texLuz, this.texBreu, this.texMascara, fase.w, fase.h, this.estilo.veu);
    this.veu.width = W;
    this.veu.height = H;
    const contorno = new Sprite(this.texContornos);
    contorno.width = W;
    contorno.height = H;
    this.sala.addChild(this.veu, contorno);
    this.sulco = new Graphics();
    this.sala.addChild(this.sulco);
    this.chao = new Graphics();
    this.sala.addChild(this.chao);
    this.raiz.tint = TOM_DO_ATO[Math.min(4, Math.floor((fase.json.id - 1) / 20))]!;
    this.sulcos = tracarSulcos(fase);

    this.lampioes = (fase.json.lampioes ?? []).map((l) => {
      const halo = new Sprite(this.texBrilho);
      halo.anchor.set(0.5);
      halo.blendMode = 'add';
      halo.width = halo.height = s * 2.6;
      halo.alpha = 0.35;
      const g = new Graphics();
      const c = this.centro(l.em[1] * fase.w + l.em[0]);
      halo.position.set(c.x, c.y);
      g.position.set(c.x, c.y);
      this.sala.addChild(halo, g);
      return { g, halo };
    });
    this.caixas = [...estado.caixas, ...estado.balsas].map(() => this.novaCaixa());
    this.olhar = new Graphics();
    this.sala.addChild(this.olhar);
    const criar = (p: number): Graphics => {
      const g = new Graphics();
      const c = this.centro(Math.max(0, p));
      g.position.set(c.x, c.y);
      this.sala.addChild(g);
      return g;
    };
    this.guia = new Graphics();
    this.sala.addChild(this.guia);
    this.quietos = estado.quietos.map((q) => criar(q.pos));
    this.olhos = estado.olhos.map(criar);
    this.mariposas = estado.mariposas.map(criar);
    this.giz = criar(0);
    this.lanternas = estado.lanternas.map(criar);
    this.bois = estado.bois.map((b) => criar(b.pos));
    this.ceras = estado.ceras.map((c) => criar(c.pos));
    this.eco = criar(estado.eco);
    this.espelhos = estado.espelhos.map(criar);
    const em = (p: [number, number]): number => p[1] * fase.w + p[0];
    this.alavancas = (fase.json.alavancas ?? []).map((l) => criar(em(l.em)));
    this.sinos = (fase.json.sinos ?? []).map((p) => criar(em(p)));
    this.feixes = new Graphics();
    this.sala.addChild(this.feixes);
    for (const f of fase.json.fachos ?? []) desenharFarol(criar(em(f.em)), this.s, f.d);
    this.culpado = null;
    this.rapto = null;
    this.nina.cores = this.estilo.nina;
    this.sala.addChild(this.nina, this.vaga);
    // Mariposa pousa por cima da Vaga: dá para ver quem abafou a luz.
    for (const m of this.mariposas) this.sala.addChild(m);
    this.nina.assentar();
    this.vaga.assentar();
    this.morte = this.vitoria = this.pulo = this.tremor = 0;
    this.voo = null;
    this.nina.alpha = 1;
    this.nina.scale.set(1);
    if (!mesma) this.pintarFundo();

    this.recalcular(true);
    const n = this.centro(estado.nina);
    this.nina.position.set(n.x, n.y);
    const v = this.alvoVaga();
    this.vaga.position.set(v.x, v.y);
    this.valor = this.lit.map(Number);
    this.atraso = this.lit.map(() => 0);
    this.mascaraSuja = true;
    estado.caixas.forEach((p, i) => {
      if (p >= 0) this.caixas[i]!.g.position.set(this.centro(p).x, this.centro(p).y);
    });
    this.sala.position.set(this.origem.x, this.origem.y);
    // Se o tamanho da tela mudar, o fundo acompanha.
    if (mesma) this.pintarFundo();
  }

  private novaCaixa(): { g: Graphics; luz: boolean; queda: number } {
    const g = new Graphics();
    this.sala.addChild(g);
    return { g, luz: true, queda: 0 };
  }

  private criaturas(dt: number): void {
    const s = this.s;
    const e = this.estado;
    const mover = (g: Graphics, p: number): boolean => {
      g.visible = p >= 0;
      if (p < 0) return false;
      const c = this.centro(p);
      g.x = amortecer(g.x, c.x, 14, dt);
      g.y = amortecer(g.y, c.y, 14, dt);
      return true;
    };
    const tempo = this.movimento ? this.tempo : 0;
    e.quietos.forEach((q, i) => {
      const g = this.quietos[i]!;
      if (mover(g, q.pos)) desenharQuieto(g, s, tempo, q.estatua, q.acordando);
    });
    e.mariposas.forEach((p, i) => {
      const g = this.mariposas[i]!;
      if (mover(g, p)) desenharMariposa(g, s, tempo);
    });
    e.lanternas.forEach((p, i) => {
      const g = this.lanternas[i]!;
      if (mover(g, p)) desenharLanterna(g, s, tempo);
    });
    e.espelhos.forEach((p, i) => {
      const g = this.espelhos[i]!;
      if (mover(g, p)) desenharEspelho(g, s, this.fase.json.espelhos![i]!.tipo);
    });
    e.bois.forEach((b, i) => {
      const g = this.bois[i]!;
      if (mover(g, b.pos)) desenharBoi(g, s, tempo, b.rumo, b.tonto);
    });
    e.ceras.forEach((c, i) => {
      const g = this.ceras[i]!;
      if (mover(g, c.pos)) desenharCera(g, s, tempo, c.gotas, !!this.lit[c.pos]);
    });
    if (mover(this.eco, e.eco)) desenharEco(this.eco, s, tempo);
    this.giz.visible = e.giz >= 0;
    if (e.giz >= 0) {
      const c = this.centro(e.giz);
      this.giz.position.set(c.x, c.y);
      desenharGiz(this.giz, s);
    }
    this.alavancas.forEach((g, i) => desenharAlavanca(g, s, e.alavancas[i]!));
    this.sinos.forEach((g, i) => {
      const [x, y] = this.fase.json.sinos![i]!;
      desenharSino(g, s, e.soando === y * this.fase.w + x, tempo);
    });
    this.chao.clear();
    for (const [x, y] of this.fase.json.poco ?? []) {
      const c = this.centro(y * this.fase.w + x);
      desenharPoco(this.chao, c.x, c.y, s, e.cheia, tempo);
    }
    (this.fase.json.plantas ?? []).forEach(([x, y], i) => {
      const p = y * this.fase.w + x;
      const c = this.centro(p);
      const vao = (this.lit[p] ? this.fase.luz : this.fase.breu)[p] === '_';
      desenharPlanta(this.chao, c.x, c.y, s, e.plantas[i]!, vao, tempo);
    });
    for (const p of e.balsas) {
      const c = this.centro(p);
      desenharBalsa(this.chao, c.x, c.y, s, tempo);
    }
    this.feixes.clear();
    for (const f of this.fase.json.fachos ?? []) {
      const caminho = facho(this.fase, e, f.em[1] * this.fase.w + f.em[0], f.d);
      caminho.forEach((p, k) => {
        const c = this.centro(p);
        if (k) this.feixes.lineTo(c.x, c.y);
        else this.feixes.moveTo(c.x, c.y);
      });
      this.feixes.stroke({ width: s * 0.2, color: 0xffe9b0, alpha: 0.28, cap: 'round' });
    }
    if (this.culpado) {
      this.culpado.t += dt;
      this.culpado.g.clear();
      desenharCulpado(this.culpado.g, s, this.culpado.t);
    }
    this.nina.medo = this.emPerigo();
    this.desenharSulcos();
    this.desenharGuias();
    this.nina.apoio = this.encostado();
    this.olhar.clear();
    const passo = [-this.fase.w, 1, this.fase.w, -1];
    // O boi preparado mostra por onde vai passar.
    for (const [i, b] of e.bois.entries()) {
      if (b.pos < 0 || b.rumo < 0) continue;
      let p = b.pos;
      for (;;) {
        const q = vizinho(this.fase, p, b.rumo);
        if (q < 0 || this.terreno[q] === '#') break;
        p = q;
        if (this.terreno[q] === '_') break;
      }
      const g = this.bois[i]!;
      if (p !== b.pos) desenharOlhar(this.olhar, s, g.x, g.y, this.centro(p).x, this.centro(p).y);
    }
    e.olhos.forEach((o, i) => {
      const g = this.olhos[i]!;
      if (!mover(g, o)) return;
      const aberto = !!this.lit[o] && this.terreno[o] !== '#';
      const n = this.centro(e.nina);
      const d = Math.hypot(n.x - g.x, n.y - g.y) || 1;
      desenharOlho(g, s, tempo, aberto, (n.x - g.x) / d, (n.y - g.y) / d);
      // Fechado, mostra de leve por onde veria se houvesse luz ali.
      // Quatro direções, até o primeiro obstáculo.
      for (let d = 0; d < 4; d++) {
        let p = o;
        for (;;) {
          const q = vizinho(this.fase, p, d);
          if (q < 0 || q !== p + passo[d]! || opaco(e, q, this.terreno[q]!)) break;
          p = q;
        }
        if (p !== o) desenharOlhar(this.olhar, s, g.x, g.y, this.centro(p).x, this.centro(p).y, aberto ? 0.75 : 0.25);
      }
    });
  }

  /** Algo que mata a até duas casas, um boi preparado, ou um Olho aberto na mesma linha. */
  private emPerigo(): boolean {
    const e = this.estado;
    const w = this.fase.w;
    const dist = (p: number): number => Math.abs((p % w) - (e.nina % w)) + Math.abs(Math.floor(p / w) - Math.floor(e.nina / w));
    return (
      e.quietos.some((q) => q.pos >= 0 && !q.estatua && dist(q.pos) <= 2) ||
      e.ceras.some((c) => c.pos >= 0 && !!this.lit[c.pos] && dist(c.pos) <= 2) ||
      e.bois.some((b) => b.pos >= 0 && b.rumo >= 0) ||
      e.olhos.some((o) => o >= 0 && !!this.lit[o] && (o % w === e.nina % w || Math.floor(o / w) === Math.floor(e.nina / w)))
    );
  }

  private alvoVaga(): { x: number; y: number } {
    const c = this.centro(posVaga(this.estado));
    return this.estado.vaga < 0 ? { x: c.x + this.s * 0.36, y: c.y - this.s * 0.4 } : c;
  }

  /** Recalcula o que é real e repinta as camadas e contornos. */
  private recalcular(repintar: boolean): void {
    const m = mundo(this.fase, this.estado);
    this.lit = m.lit;
    this.terreno = m.terreno;
    this.intencoes = [];
    if (this.estado.status === 'jogando' && (this.estado.quietos.length || this.estado.mariposas.length)) {
      const depois = jogar(this.fase, this.estado, { t: 'esperar' }).estado;
      this.estado.quietos.forEach((q, i) => {
        const para = depois.quietos[i]!.pos;
        if (q.pos >= 0 && para >= 0 && para !== q.pos) this.intencoes.push({ de: q.pos, para });
      });
      this.estado.mariposas.forEach((de, i) => {
        const para = depois.mariposas[i]!;
        if (de >= 0 && para >= 0 && para !== de) this.intencoes.push({ de, para });
      });
    }
    const s = this.s;
    const apertadas = this.terreno.map((_, p) => p === this.estado.nina || objetoEm(this.estado, p));
    if (repintar) {
      pintarCamada(this.estilo, this.camadaLuz[1], this.fase, this.estado, s, true, apertadas);
      pintarCamada(this.estilo, this.camadaBreu[1], this.fase, this.estado, s, false, apertadas);
      this.texLuz.source.update();
      this.texBreu.source.update();
    }
    const c = this.contornos[1];
    c.clearRect(0, 0, this.fase.w * s, this.fase.h * s);
    for (let p = 0; p < this.fase.w * this.fase.h; p++) {
      const lit = this.lit[p]!;
      const atual = this.terreno[p]!;
      const outro = versao(this.fase, this.estado, p, !lit);
      if (outro !== atual) contornoOutra(c, outro, (p % this.fase.w) * s, Math.floor(p / this.fase.w) * s, s, lit ? this.estilo.contorno.naLuz : this.estilo.contorno.noBreu);
    }
    this.texContornos.source.update();
  }

  /** Aplica um turno já calculado pelo núcleo. */
  animar(estado: Estado, eventos: Evento[]): void {
    const antes = this.estado;
    const litAntes = this.lit;
    this.estado = estado;
    this.recalcular(true);
    const origemLuz = posVaga(estado);
    this.lit.forEach((l, p) => {
      if (l !== litAntes[p]) {
        const dist = Math.abs((p % this.fase.w) - (origemLuz % this.fase.w)) + Math.abs(Math.floor(p / this.fase.w) - Math.floor(origemLuz / this.fase.w));
        this.atraso[p] = this.movimento ? 0.035 * dist : 0;
      }
    });
    if (estado.nina !== antes.nina) {
      this.nina.virar((estado.nina % this.fase.w) - (antes.nina % this.fase.w));
      this.pulo = 1;
    }
    for (const e of eventos) {
      if (e.t === 'passou') {
        const c = this.centro(e.para);
        this.nina.position.set(c.x, c.y);
        this.nina.assentar();
        if (estado.vaga === -1) {
          this.vaga.position.set(c.x + this.s * 0.3, c.y - this.s * 0.36);
          this.vaga.assentar();
        }
      }
      if (e.t === 'voou') {
        const dist = Math.hypot(this.centro(e.para).x - this.vaga.x, this.centro(e.para).y - this.vaga.y) / this.s;
        this.voo = { de: { x: this.vaga.x, y: this.vaga.y }, k: 0, dur: 0.16 + dist * 0.04 };
      } else if (e.t === 'caiu') {
        const c = this.centro(e.em);
        this.soltar(c.x, c.y, 16, 0xd8a46a, 1.6);
        this.tremor = 0.25;
      } else if (e.t === 'empurrou') {
        this.soltar(this.nina.x, this.nina.y + this.s * 0.3, 7, 0xb98a5e, 0.8);
      } else if (e.t === 'porta') {
        this.tremor = 0.14;
      } else if (e.t === 'morreu') {
        this.morte = 0.001;
        this.apontar(e.causa);
      } else if (e.t === 'venceu') {
        this.vitoria = 0.001;
        this.vaga.emocao = 1;
      }
    }
  }

  /** Mostra quem matou: o Olho que viu, o Quieto, ou o chão que sumiu. */
  private apontar(causa: string): void {
    const boi = causa === 'boi' ? this.estado.bois.find((b) => b.pos === this.estado.nina) : undefined;
    const i = causa === 'olho' ? olhar(this.fase, this.estado, { lit: this.lit, terreno: this.terreno }) : -1;
    const p = boi ? boi.pos : i >= 0 ? this.estado.olhos[i]! : this.estado.nina;
    const g = new Graphics();
    const c = this.centro(p);
    g.position.set(c.x, c.y);
    this.sala.addChild(g);
    this.culpado = { g, t: 0 };
  }

  guiar(g: Guias): void {
    this.guias = g;
  }

  /** O risco no chão que liga a laje à porta; acende quando a porta abre. */
  private desenharSulcos(): void {
    const g = this.sulco.clear();
    const s = this.s;
    for (const { porta, casas } of this.sulcos) {
      const aberta = this.estado.portas[porta];
      const pontos = casas.map((p) => this.centro(p));
      for (let i = 1; i < pontos.length; i++) {
        const a = pontos[i - 1]!;
        const b = pontos[i]!;
        for (let k = 0; k < 4; k++) {
          // Começa fora da laje e para antes da porta.
          if ((i === 1 && k < 2) || (i === pontos.length - 1 && k > 1)) continue;
          const t = (k + 0.5) / 4;
          const brilho = aberta && this.movimento ? 0.75 + 0.25 * Math.sin(this.tempo * 6 - (i * 4 + k) * 0.7) : 1;
          g.circle(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, s * 0.052).fill({ color: 0x14100c, alpha: 0.75 });
          g.circle(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, s * 0.028).fill({ color: aberta ? 0x9dffd0 : 0xcaa77a, alpha: brilho });
        }
      }
    }
  }

  /** Direção de algo empurrável ao lado de Nina, para ela pôr as mãos. */
  private encostado(): { x: number; y: number } | null {
    const e = this.estado;
    if (e.status !== 'jogando') return null;
    for (let d = 0; d < 4; d++) {
      const p = vizinho(this.fase, e.nina, d);
      if (p >= 0 && this.terreno[p] !== '#' && (e.caixas.includes(p) || e.quietos.some((q) => q.pos === p && q.estatua))) {
        return { x: [0, 1, 0, -1][d]!, y: [-1, 0, 1, 0][d]! };
      }
    }
    return null;
  }

  private desenharGuias(): void {
    const g = this.guia.clear();
    if (this.estado.status !== 'jogando') return;
    const s = this.s;
    const pulsa = this.movimento ? 0.5 + 0.5 * Math.sin(this.tempo * 3.2) : 0.5;
    // Intenção: uma ponta de seta mostra o próximo passo de cada criatura.
    for (const { de, para } of this.intencoes) {
      const a = this.centro(de);
      const b = this.centro(para);
      const dx = Math.sign(b.x - a.x);
      const dy = Math.sign(b.y - a.y);
      const x = a.x + dx * s * (0.42 + pulsa * 0.06);
      const y = a.y + dy * s * (0.42 + pulsa * 0.06);
      g.poly([x + dx * s * 0.12, y + dy * s * 0.12, x - dy * s * 0.12, y + dx * s * 0.12, x + dy * s * 0.12, y - dx * s * 0.12])
        .fill({ color: 0xff5a5f, alpha: 0.95 })
        .stroke({ width: s * 0.03, color: 0x1a1020 });
    }
    if (this.guias.quem === 'nina') {
      // Setas nas casas vizinhas: é para lá que um deslize (ou um toque) leva.
      for (const { p, d } of this.guias.passos) {
        const c = this.centro(p);
        const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][d]!;
        const ox = c.x - dx! * s * (0.2 - pulsa * 0.05);
        const oy = c.y - dy! * s * (0.2 - pulsa * 0.05);
        const pontos = [ox - dy! * s * 0.15, oy + dx! * s * 0.15, ox + dx! * s * 0.13, oy + dy! * s * 0.13, ox + dy! * s * 0.15, oy - dx! * s * 0.15];
        for (const [largura, cor] of [[0.11, 0x1a1020], [0.055, 0xfff4dc]] as const) {
          g.moveTo(pontos[0]!, pontos[1]!).lineTo(pontos[2]!, pontos[3]!).lineTo(pontos[4]!, pontos[5]!)
            .stroke({ width: s * largura, color: cor, alpha: 0.9, cap: 'round', join: 'round' });
        }
      }
    } else {
      for (const p of this.guias.voos) {
        const c = this.centro(p);
        g.circle(c.x, c.y, s * (0.3 + pulsa * 0.03)).fill({ color: 0xffe2a0, alpha: 0.12 }).stroke({ width: s * 0.05, color: 0xffd27a, alpha: 0.95 });
      }
    }
    // Um anel no chão mostra quem está escolhido.
    const quem = this.guias.quem === 'nina' ? this.nina : this.vaga;
    const y = quem.y + (this.guias.quem === 'nina' ? s * 0.33 : s * 0.12);
    g.ellipse(quem.x, y, s * (0.36 + pulsa * 0.04), s * (0.15 + pulsa * 0.02))
      .stroke({ width: s * 0.06, color: this.guias.quem === 'nina' ? 0xfff4dc : 0xffd27a });
  }

  /** A Vaga se desprende de Nina e sobe pelo poço até sumir. */
  /** O escuro arranca a Vaga de Nina: a causa de ela faltar nas salas seguintes. */
  raptar(fim: () => void): void {
    const g = new Graphics();
    this.sala.addChildAt(g, this.sala.getChildIndex(this.nina));
    const n = this.centro(this.estado.nina);
    this.rapto = { g, t: 0, lado: n.x < (this.fase.w * this.s) / 2 ? 1 : -1, fim };
  }

  get raptando(): boolean {
    return !!this.rapto;
  }

  private quadroRapto(dt: number): void {
    const r = this.rapto!;
    const s = this.s;
    r.t += dt;
    const fase = (de: number, ate: number): number => {
      const k = Math.min(1, Math.max(0, (r.t - de) / (ate - de)));
      return k * k * (3 - 2 * k);
    };
    const n = this.centro(this.estado.nina);
    const fenda = { x: n.x + r.lado * s * 0.95, y: n.y + s * 0.25 };
    const solta = { x: n.x + r.lado * s * 0.6, y: n.y - s * 0.6 };
    const puxa = fase(1.7, 2.7);
    const debate = this.movimento && r.t > 1.4 && puxa < 1 ? Math.sin(r.t * 34) * s * 0.07 * (1 - puxa) : 0;
    const x = n.x + r.lado * s * 0.36 + (solta.x - n.x - r.lado * s * 0.36) * fase(0.2, 1) + (fenda.x - solta.x) * puxa + debate;
    const y = n.y - s * 0.4 + (solta.y - n.y + s * 0.4) * fase(0.2, 1) + (fenda.y - solta.y) * puxa;
    this.vaga.visible = puxa < 0.98;
    this.vaga.position.set(x, y);
    this.vaga.scale.set(1 - puxa * 0.75);
    this.vaga.desenhar(s, this.tempo, dt, this.movimento);
    this.nina.virar(r.lado);
    this.nina.medo = r.t > 0.7;

    const abre = fase(0.4, 1.1) * (1 - fase(2.8, 3.4));
    const g = r.g.clear();
    g.ellipse(fenda.x, fenda.y, s * 0.62 * abre, s * 0.3 * abre).fill(0x020105).stroke({ width: s * 0.05, color: 0x8a6ad0, alpha: abre });
    // Três braços de sombra sobem, agarram e descem com ela.
    const sobe = fase(0.9, 1.6) * (1 - fase(2.6, 3));
    if (sobe > 0) {
      for (const [i, desvio] of [-0.34, 0, 0.34].entries()) {
        const px = fenda.x + desvio * s;
        const tx = px + (x + desvio * s * 0.4 - px) * sobe;
        const ty = fenda.y + (y + s * 0.05 - fenda.y) * sobe;
        const mx = (px + tx) / 2 + (desvio + (this.movimento ? Math.sin(r.t * 5 + i * 2) * 0.2 : 0)) * s;
        const my = (fenda.y + ty) / 2;
        for (const [largura, cor] of [[0.2, 0x8a6ad0], [0.14, 0x05030a]] as const) {
          g.moveTo(px, fenda.y).quadraticCurveTo(mx, my, tx, ty).stroke({ width: s * largura * sobe, color: cor, cap: 'round' });
        }
      }
    }
    if (r.t >= 3.5) {
      r.g.destroy();
      this.rapto = null;
      this.vaga.visible = false;
      this.vaga.scale.set(1);
      r.fim();
    }
  }

  emocionar(): void {
    this.vaga.emocao = 1;
  }

  /** Toque sem efeito: a sala treme de leve na direção pedida. */
  recusar(dx: number, dy: number): void {
    this.empurrao = { x: dx * 5, y: dy * 5 };
  }

  /** A Vaga balança a cabeça: ali não dá. */
  negarVaga(): void {
    this.vaga.nao = 0.5;
  }

  marcar(p: number, ok: boolean): void {
    const c = this.centro(p);
    const g = new Graphics().circle(0, 0, this.s * 0.32).stroke({ width: 2, color: ok ? 0xffe2ae : 0x8a93a8 });
    this.sala.addChild(g);
    this.particulas.push({ g, x: c.x, y: c.y, vx: 0, vy: 0, vida: 0.35, dura: 0.35 });
  }

  private soltar(x: number, y: number, n: number, cor: number, forca: number): void {
    if (!this.movimento) return;
    for (let i = 0; i < n; i++) {
      const g = new Graphics().circle(0, 0, 1 + Math.random() * this.s * 0.035).fill(cor);
      this.sala.addChild(g);
      const a = Math.random() * Math.PI * 2;
      const v = Math.random() * this.s * forca;
      this.particulas.push({ g, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vida: 0.5, dura: 0.5 });
    }
  }

  private poeira(): void {
    if (!this.movimento || this.particulas.length > 46 || Math.random() > 0.3) return;
    const p = Math.floor(Math.random() * this.lit.length);
    const t = this.terreno[p];
    if (t === '#' && this.fase.luz[p] === '#' && this.fase.breu[p] === '#') return;
    const luz = this.lit[p]!;
    const c = this.centro(p);
    const g = new Graphics().circle(0, 0, 0.7 + Math.random() * 1.4).fill(luz ? 0xffe3b0 : 0x7fe6cf);
    this.sala.addChild(g);
    const dura = 2.5 + Math.random() * 3;
    this.particulas.push({
      g,
      x: c.x + (Math.random() - 0.5) * this.s,
      y: c.y + (Math.random() - 0.5) * this.s,
      vx: (Math.random() - 0.5) * 5,
      vy: luz ? -2 - Math.random() * 5 : 2 - Math.random() * 6,
      vida: dura,
      dura,
    });
  }

  private pintarMascara(): void {
    const [cv, c] = this.mascara;
    c.fillStyle = '#000';
    c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = '#fff';
    const origem = posVaga(this.estado);
    const ox = origem % this.fase.w;
    const oy = Math.floor(origem / this.fase.w);
    this.valor.forEach((v, p) => {
      if (v <= 0.01) return;
      const x = p % this.fase.w;
      const y = Math.floor(p / this.fase.w);
      const k = v * v * (3 - 2 * v);
      const lado = RES_MASCARA * k;
      // A tinta entra pelo lado de onde vem a luz.
      const cx = (x + 0.5 + Math.sign(ox - x) * 0.5 * (1 - k)) * RES_MASCARA;
      const cy = (y + 0.5 + Math.sign(oy - y) * 0.5 * (1 - k)) * RES_MASCARA;
      c.beginPath();
      c.roundRect(cx - lado / 2 - 0.5, cy - lado / 2 - 0.5, lado + 1, lado + 1, (1 - k) * lado * 0.5);
      c.fill();
    });
    this.texMascara.source.update();
  }

  private quadro(dt: number): void {
    if (!this.fase || !this.veu) return;
    this.tempo += dt;
    const s = this.s;

    // Luz se espalhando célula a célula.
    this.lit.forEach((l, p) => {
      const alvo = Number(l);
      if (this.valor[p] === alvo) return;
      if (this.atraso[p]! > 0) {
        this.atraso[p]! -= dt;
        return;
      }
      const passo = this.movimento ? dt / 0.2 : 1;
      this.valor[p] = alvo ? Math.min(1, this.valor[p]! + passo) : Math.max(0, this.valor[p]! - passo);
      this.mascaraSuja = true;
    });
    if (this.mascaraSuja) {
      this.pintarMascara();
      this.mascaraSuja = false;
    }

    // Nina.
    const n = this.centro(this.estado.nina);
    this.nina.x = amortecer(this.nina.x, n.x, 26, dt);
    this.nina.y = amortecer(this.nina.y, n.y, 26, dt);
    this.pulo = Math.max(0, this.pulo - dt * 7);
    this.nina.luz = this.valor[this.estado.nina]!;
    this.nina.desenhar(s, this.tempo, dt, Math.sin(this.pulo * Math.PI), this.movimento);

    // Vaga: voa em arco.
    const v = this.alvoVaga();
    if (this.voo) {
      this.voo.k = Math.min(1, this.voo.k + dt / this.voo.dur);
      const k = 1 - (1 - this.voo.k) ** 3;
      const arco = this.movimento ? Math.sin(k * Math.PI) * s * 0.55 : 0;
      this.vaga.position.set(this.voo.de.x + (v.x - this.voo.de.x) * k, this.voo.de.y + (v.y - this.voo.de.y) * k - arco);
      if (this.voo.k >= 1) this.voo = null;
    } else {
      this.vaga.x = amortecer(this.vaga.x, v.x, 16, dt);
      this.vaga.y = amortecer(this.vaga.y, v.y, 16, dt);
    }
    this.vaga.visible = this.estado.vaga !== -2;
    this.vaga.scale.set(this.estado.pavio ? 0.7 : 1);
    this.nina.corpoAlpha(this.estado.sombra ? 0.45 : 1);
    this.vaga.desenhar(s, this.tempo, dt, this.movimento);
    if (this.rapto) this.quadroRapto(dt);

    this.criaturas(dt);

    // Caixas.
    this.caixas.forEach((c, i) => (c.g.visible = i < this.estado.caixas.length));
    this.estado.caixas.forEach((p, i) => {
      const cx = this.caixas[i]!;
      if (p < 0) {
        cx.queda = Math.min(1, cx.queda + dt * 4);
        cx.g.scale.set(1 - cx.queda * 0.75);
        cx.g.alpha = 1 - cx.queda;
          return;
      }
      cx.queda = 0;
      cx.g.scale.set(1);
      cx.g.alpha = 1;
      const c = this.centro(p);
      cx.g.x = amortecer(cx.g.x, c.x, 24, dt);
      cx.g.y = amortecer(cx.g.y, c.y, 24, dt);
      if (this.terreno[p] === '#') desenharGuardada(cx.g, s);
      else this.estilo.caixa(cx.g, s, this.valor[p]! > 0.5);
    });

    this.lampioes.forEach((l) => desenharLampiao(l.g, s, this.movimento ? this.tempo : 0));

    // Morte: a tinta engole Nina. Vitória: ela desce pela escada.
    if (this.morte) {
      this.morte = Math.min(1, this.morte + dt * 2.2);
      this.nina.alpha = 1 - this.morte;
      this.nina.scale.set(1 - this.morte * 0.5);
      if (this.morte < 0.2) this.soltar(this.nina.x, this.nina.y, 6, 0x0b0710, 2.4);
    }
    if (this.vitoria) {
      this.vitoria = Math.min(1, this.vitoria + dt * 1.8);
      this.nina.scale.set(1 - this.vitoria * 0.55);
      this.nina.alpha = 1 - Math.max(0, this.vitoria - 0.45) / 0.55;
    }

    this.poeira();
    for (let i = this.particulas.length - 1; i >= 0; i--) {
      const p = this.particulas[i]!;
      p.vida -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.g.position.set(p.x, p.y);
      p.g.alpha = Math.min(1, (p.vida / p.dura) * 2, (p.dura - p.vida) * 4 + 0.3) * 0.8;
      if (p.vida <= 0) {
        p.g.destroy();
        this.particulas.splice(i, 1);
      }
    }

    // Câmera: leve paralaxe e tremor.
    this.tremor = Math.max(0, this.tremor - dt);
    const trem = this.movimento && this.tremor > 0 ? Math.sin(this.tempo * 70) * this.tremor * 14 : 0;
    this.empurrao.x = amortecer(this.empurrao.x, 0, 16, dt);
    this.empurrao.y = amortecer(this.empurrao.y, 0, 16, dt);
    this.sala.position.set(this.origem.x + trem + this.empurrao.x, this.origem.y + this.empurrao.y);
    if (this.movimento) {
      const px = (this.nina.x / (this.fase.w * s) - 0.5) * -1;
      const py = (this.nina.y / (this.fase.h * s) - 0.5) * -1;
      this.fundo.children.forEach((f, i) => {
        if (i > 0) f.position.set(-20 + px * i * 6, -20 + py * i * 6);
      });
    }

    const fonte = this.vaga.position;
    this.veu.atualizar(this.tempo, this.movimento, fonte.x / (this.fase.w * s), fonte.y / (this.fase.h * s));
  }
}
