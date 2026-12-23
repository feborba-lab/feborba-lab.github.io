/** Liga o núcleo à cena, ao som, aos gestos e às telas. */
import { AVISOS } from './avisos.ts';
import { CENAS } from './cenas.ts';
import { tocarFilme } from './filme.ts';
import { acoes, estadoInicial, passo } from '../core/step.ts';
import type { Acao, Direcao, Estado, Fase } from '../core/types.ts';
import { mundo, vizinho } from '../core/world.ts';
import { FASES } from '../levels/index.ts';
import type { Som, Superficie } from '../audio/audio.ts';
import type { Cena } from '../render/scene.ts';
import { definirIdioma, HISTORIA, t, tx } from './i18n.ts';
import { carregar, gravar } from './save.ts';

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

const ARRASTE = 24;
const SEGURAR = 550;

/** Um desenho por poder: chama, troca, giz, fio, sino, boneco duplo e meia-lua. */
const ICONES = {
  fosforo: 'M14 4c2 2 3 3 3 5a3 3 0 0 1-6 0c0-1 1-3 3-5ZM11 12 4 20', pavio: 'M12 3c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9ZM12 17v4',
  troca: 'M7 7h11l-3-3M17 17H6l3 3',
  giz: 'M5 19l3-1 11-11-2-2L6 16ZM14 8l2 2',
  fio: 'M4 20c6-2 2-10 9-11s5-4 7-6M17 3h3v3',
  cantiga: 'M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3c2 0 3 1 3 3ZM19 16a3 3 0 1 1-3-3c2 0 3 1 3 3Z',
  eco: 'M9 7a3 3 0 1 0 0 .1M4 20l5-8 5 8M16 7a2.5 2.5 0 1 0 0 .1M14 13l2-2 4 8',
  sombra: 'M19 14a8 8 0 1 1-9-10 7 7 0 0 0 9 10Z',
} as const;

export class Jogo {
  readonly salvo = carregar();
  fase: Fase = FASES[0]!;
  estado: Estado = estadoInicial(this.fase);
  private historico: Estado[] = [];
  private dicas = 0;
  private travado = false;
  private espera = 0;

  constructor(
    private cena: Cena,
    private som: Som,
  ) {}

  iniciar(): void {
    this.aplicarOpcoes();
    this.ligarGestos();
    $('desfazer').addEventListener('click', () => this.desfazer());
    $('reiniciar').addEventListener('click', () => this.reiniciar());
    $('dica').addEventListener('click', () => this.abrirDica());
    $('pausa').addEventListener('click', () => this.telaPausa());
    $('objetivo').addEventListener('click', () => this.avisar(true));
    $('esperar').addEventListener('click', () => {
      this.som.acordar();
      if (this.agir({ t: 'esperar' })) this.som.toque();
    });
    $('quem-nina').addEventListener('click', () => this.escolher('nina'));
    $('quem-vaga').addEventListener('click', () => this.escolher('vaga'));
    $('poder').addEventListener('click', () => {
      this.som.acordar();
      this.usarPoder();
    });
    this.abrir(this.salvo.atual, false);
    this.telaTitulo();
  }

  private aplicarOpcoes(): void {
    definirIdioma(this.salvo.idioma);
    this.som.ligado = this.salvo.som;
    this.som.vibra = this.salvo.vibracao;
    this.cena.movimento = !this.salvo.menosMovimento;
    document.body.classList.toggle('parado', this.salvo.menosMovimento);
    for (const id of ['desfazer', 'reiniciar', 'dica', 'pausa'] as const) $(id).setAttribute('aria-label', t(id));
    $('palco').setAttribute('aria-label', t('sala'));
  }

  abrir(id: number, anunciar = true): void {
    // Uma vitória ou morte ainda pendente não pode trocar a sala escolhida depois.
    window.clearTimeout(this.espera);
    $('cortina').classList.remove('fechada');
    this.fase = FASES[Math.min(Math.max(id, 1), FASES.length) - 1]!;
    this.estado = estadoInicial(this.fase);
    this.historico = [];
    this.armado = false;
    this.quem = 'nina';
    this.dicas = 0;
    this.travado = false;
    this.salvo.atual = this.fase.json.id;
    gravar(this.salvo);
    this.cena.montar(this.fase, this.estado);
    this.atualizarCabecalho();
    if (anunciar) this.anunciar();
  }

  /** Cartão com o objetivo e como mexer. Sozinho, só na primeira visita à sala. */
  private avisar(pedido = false): void {
    const id = this.fase.json.id;
    const aviso = AVISOS[id];
    if (!pedido && (!aviso || this.salvo.avisos.includes(id))) return;
    if (!this.salvo.avisos.includes(id)) this.salvo.avisos.push(id);
    gravar(this.salvo);
    const linhas = (aviso ?? AVISOS[1]!)[this.salvo.idioma].map((l) => `<p>${l}</p>`).join('');
    const el = this.tela('folha aviso', `<h2>${t('comoJogar')}</h2>${linhas}<nav><button class="principal" data-a="ok">${t('entendi')}</button></nav>`);
    this.botao(el, '[data-a=ok]', () => this.fecharTela());
  }

  private filme(nome: string, depois: () => void): void {
    this.travado = true;
    this.som.acordar();
    tocarFilme(CENAS[nome]!, this.salvo.idioma, this.salvo.menosMovimento, (inicios, primeiro) => this.som.trilha(inicios, primeiro), () => {
      this.travado = false;
      this.som.clima(1);
      depois();
    });
  }

  /** Toca uma cena uma única vez e depois segue; a sala fica parada enquanto isso. */
  private cenar(nome: string, depois: () => void): void {
    if (this.salvo.cenas.includes(nome)) return depois();
    this.salvo.cenas.push(nome);
    gravar(this.salvo);
    this.filme(nome, depois);
  }

  private anunciar(): void {
    const cena = ({ 1: 'abertura', 3: 'voz', 9: 'cacador' } as const)[this.fase.json.id as 1 | 3 | 9];
    if (cena) return this.cenar(cena, () => this.apresentar());
    this.apresentar();
  }

  private apresentar(): void {
    this.avisar();
    const frase = HISTORIA[this.fase.json.id];
    const el = $('frase');
    el.textContent = frase ? tx(frase) : '';
    el.classList.remove('viva');
    void el.offsetWidth;
    if (frase) el.classList.add('viva');
    // Entre o 15 e o 16, o escuro leva a Vaga: Nina segue sozinha.
    if (this.fase.json.id === 16) {
      this.travado = true;
      this.som.cancao(2, 0.3);
      this.espera = window.setTimeout(() => this.som.cair(), 500);
      this.cena.raptar(() => (this.travado = false));
    }
    // Vaga reage à canção de ninar: uma pista plantada cedo.
    if (this.fase.json.id === 4) {
      this.som.cancao(2, 0.4);
      window.setTimeout(() => this.cena.emocionar(), 500);
    }
  }

  private armado = false;
  private quem: 'nina' | 'vaga' = 'nina';

  private escolher(quem: 'nina' | 'vaga'): void {
    if (this.travado || (quem === 'vaga' && this.estado.vaga === -2)) return;
    this.som.acordar();
    this.som.toque();
    this.quem = quem;
    this.armado = false;
    this.atualizarCabecalho();
  }

  /** Casas vizinhas para onde um passo faz alguma coisa (sem convidar para um buraco à vista). */
  private passos(): { p: number; d: Direcao }[] {
    const { terreno } = mundo(this.fase, this.estado);
    const r: { p: number; d: Direcao }[] = [];
    for (const a of acoes(this.fase, this.estado)) {
      if (a.t !== 'andar' || passo(this.fase, this.estado, a).estado === this.estado) continue;
      const p = vizinho(this.fase, this.estado.nina, a.d);
      if (p >= 0 && terreno[p] !== '_') r.push({ p, d: a.d });
    }
    return r;
  }

  private atualizarQuem(): void {
    if (this.estado.vaga === -2) this.quem = 'nina';
    for (const q of ['nina', 'vaga'] as const) {
      const b = $<HTMLButtonElement>(`quem-${q}`);
      b.setAttribute('aria-pressed', String(this.quem === q));
      b.setAttribute('aria-label', t(q === 'nina' ? 'nina' : 'luzinha'));
    }
    $<HTMLButtonElement>('quem-vaga').disabled = this.estado.vaga === -2;
    this.cena.guiar({
      quem: this.quem,
      passos: this.quem === 'nina' ? this.passos() : [],
      voos: this.quem === 'vaga' ? acoes(this.fase, this.estado).flatMap((a) => (a.t === 'vaga' && passo(this.fase, this.estado, a).estado !== this.estado ? [a.p] : [])) : [],
    });
  }

  private atualizarPoder(): void {
    const botao = $<HTMLButtonElement>('poder');
    const poder = this.fase.json.poder;
    botao.hidden = !poder;
    if (!poder) return;
    botao.querySelector('path')!.setAttribute('d', ICONES[poder]);
    botao.setAttribute('aria-label', t('poder'));
    botao.setAttribute('aria-pressed', String(this.armado));
    // Pavio e sombra são liga-desliga: o botão fica aceso enquanto valem.
    const ligado = (poder === 'pavio' && this.estado.pavio) || (poder === 'sombra' && this.estado.sombra);
    botao.classList.toggle('armado', this.armado || ligado);
    botao.setAttribute('aria-pressed', String(this.armado || ligado));
    // Apagado quando não há o que o poder faça agora.
    botao.disabled = !acoes(this.fase, this.estado).some((a) => a.t === 'poder' && passo(this.fase, this.estado, a).estado !== this.estado);
  }

  /** Poder sem alvo age na hora; os outros esperam o próximo deslizar ou toque. */
  usarPoder(): void {
    const poder = this.fase.json.poder;
    if (!poder || this.travado) return;
    if (poder === 'pavio' || poder === 'troca' || poder === 'sombra' || poder === 'fosforo') {
      if (!this.agir({ t: 'poder' })) this.som.negar();
    } else {
      this.armado = !this.armado;
      this.som.toque();
      this.atualizarPoder();
    }
  }

  private atualizarCabecalho(): void {
    this.atualizarPoder();
    this.atualizarQuem();
    // Passar o turno só aparece onde o tempo faz diferença.
    const espera = $('esperar');
    espera.hidden = !acoes(this.fase, this.estado).some((a) => a.t === 'esperar');
    espera.setAttribute('aria-label', t('esperar'));
    const poder = this.fase.json.poder;
    for (const [id, chave] of [['quem-nina', 'Nina'], ['quem-vaga', 'Vaga'], ['desfazer', t('desfazer')], ['reiniciar', t('reiniciar')], ['esperar', t('rotuloEsperar')], ['dica', t('dica')], ['poder', poder === 'fosforo' ? `${t('fosforo')} · ${this.estado.palitos}` : t('poder')]] as const) $(id).dataset.nome = chave;
    $('objetivo').textContent = t(this.fase.json.vaga === 'nenhuma' ? 'objetivo' : 'objetivoVaga');
    $('numero').textContent = String(this.fase.json.id);
    $('nome').textContent = tx(this.fase.json.nome);
    $<HTMLButtonElement>('desfazer').disabled = this.historico.length === 0;
    $<HTMLButtonElement>('reiniciar').disabled = this.historico.length === 0;
    this.clima();
  }

  private clima(): void {
    this.som.clima(mundo(this.fase, this.estado).lit[this.estado.nina] ? 1 : 0);
  }

  agir(acao: Acao): boolean {
    if (this.travado) return false;
    const antes = this.estado;
    const { estado, eventos } = passo(this.fase, antes, acao);
    if (estado === antes) return false;
    this.historico.push(antes);
    this.estado = estado;
    this.cena.animar(estado, eventos);
    this.atualizarCabecalho();
    const superficie = this.superficie();
    if (estado.bois.some((b, i) => b.rumo >= 0 && antes.bois[i]!.rumo < 0)) this.som.sino();
    // O reencontro do andar 19: a canção volta e a Vaga se acende.
    if (this.fase.json.id === 19 && antes.vaga >= 0 && estado.vaga === -1) {
      this.cenar('reencontro', () => {});
      this.som.cancao(4, 0.1);
      this.cena.emocionar();
      this.cena.marcar(estado.nina, true);
    }
    // Na escada sem a Vaga: ela brilha, pedindo para ser levada.
    if (estado.status === 'jogando' && estado.vaga >= 0 && mundo(this.fase, estado).terreno[estado.nina] === '>') this.cena.emocionar();
    for (const e of eventos) {
      if (e.t === 'andou') this.som.passo(superficie);
      else if (e.t === 'empurrou') this.som.empurrar();
      else if (e.t === 'voou') this.som.voar(Math.abs((e.para % this.fase.w) - (e.de % this.fase.w)) + Math.abs(Math.floor(e.para / this.fase.w) - Math.floor(e.de / this.fase.w)));
      else if (e.t === 'caiu' || e.t === 'quebrou') this.som.cair();
      else if (e.t === 'alavanca') this.som.porta(true);
      else if (e.t === 'investiu') this.som.investir();
      else if (e.t === 'desceu') this.som.cair();
      else if (e.t === 'poder') this.som.poder(e.poder);
      else if (e.t === 'sino') this.som.sino();
      else if (e.t === 'mare') this.som.derreter();
      else if (e.t === 'derreteu') this.som.derreter();
      else if (e.t === 'passou') this.som.toque();
      else if (e.t === 'porta') this.som.porta(e.aberta);
      else if (e.t === 'morreu') this.morrer();
      else if (e.t === 'venceu') this.vencer();
    }
    return true;
  }

  private superficie(): Superficie {
    const { lit, terreno } = mundo(this.fase, this.estado);
    const tr = terreno[this.estado.nina];
    if (tr === 'a' || tr === 'b') return 'metal';
    return lit[this.estado.nina] ? 'madeira' : 'pedra';
  }

  /** A sala mostra quem matou e recomeça. O desfazer ainda devolve o turno anterior. */
  private morrer(): void {
    this.travado = true;
    this.som.morrer();
    this.espera = window.setTimeout(() => {
      this.travado = false;
      this.estado = estadoInicial(this.fase);
      this.cena.montar(this.fase, this.estado);
      this.atualizarCabecalho();
    }, this.salvo.menosMovimento ? 900 : 1500);
  }

  private vencer(): void {
    this.travado = true;
    const id = this.fase.json.id;
    if (!this.salvo.vencidas.includes(id)) this.salvo.vencidas.push(id);
    this.salvo.atual = Math.min(id + 1, FASES.length);
    gravar(this.salvo);
    this.som.cancao(id === 10 ? 4 : 2 + (id % 2), 0.15);
    const seguir = (): void => {
      this.travado = true;
      const cortina = $('cortina');
      cortina.classList.add('fechada');
      this.espera = window.setTimeout(
        () => {
          if (id >= FASES.length) this.telaFim();
          else this.abrir(id + 1);
          cortina.classList.remove('fechada');
        },
        this.salvo.menosMovimento ? 60 : 420,
      );
    };
    const cena = ({ 20: 'sino', 24: 'estrela', 40: 'raizes', 60: 'mar', 80: 'volta', 100: 'final' } as const)[id as 20 | 24 | 40 | 60 | 80 | 100];
    this.espera = window.setTimeout(() => (cena ? this.cenar(cena, seguir) : seguir()), 620);
  }

  desfazer(): void {
    if (this.travado) return;
    const e = this.historico.pop();
    if (!e) return;
    this.estado = e;
    this.cena.montar(this.fase, e);
    this.atualizarCabecalho();
    this.som.toque();
  }

  reiniciar(): void {
    window.clearTimeout(this.espera);
    $('cortina').classList.remove('fechada');
    this.estado = estadoInicial(this.fase);
    this.historico = [];
    this.travado = false;
    this.cena.montar(this.fase, this.estado);
    this.atualizarCabecalho();
    this.som.toque();
  }

  // ---------------- gestos ----------------

  andar(d: Direcao): void {
    if (this.armado && this.fase.json.poder !== 'giz') {
      this.armado = false;
      if (!this.agir({ t: 'poder', d })) this.som.negar();
      this.atualizarPoder();
      return;
    }
    if (!this.agir({ t: 'andar', d }) && !this.travado) {
      this.cena.recusar([0, 1, 0, -1][d]!, [-1, 0, 1, 0][d]!);
      this.som.negar();
    }
  }

  tocar(p: number): void {
    if (p < 0 || this.travado) return;
    if (this.armado && this.fase.json.poder === 'giz') {
      this.armado = false;
      if (!this.agir({ t: 'poder', p })) this.som.negar();
      this.atualizarPoder();
      return;
    }
    const nina = this.estado.nina;
    const separada = this.estado.vaga >= 0;
    const emVaga = separada && p === this.estado.vaga;
    if (this.quem === 'vaga') {
      // Tocar em Nina ou na própria Vaga chama; em qualquer outra casa, manda.
      if (p === nina && !separada) return this.escolher('nina');
      const ok = this.agir(p === nina || emVaga ? { t: 'chamar' } : { t: 'vaga', p });
      this.cena.marcar(p, ok);
      if (!ok) {
        this.cena.negarVaga();
        return this.som.negar();
      }
      return this.escolher('nina');
    }
    if (emVaga) return this.escolher('vaga');
    if (p === nina) {
      // Tocar na Nina: chama a Vaga de volta; com ela junto, espera um turno.
      if (this.agir(separada ? { t: 'chamar' } : { t: 'esperar' })) this.cena.marcar(p, true);
      return;
    }
    const vizinha = this.passos().find((v) => v.p === p);
    if (vizinha) return this.andar(vizinha.d);
    const rota = this.rota(p);
    if (rota) return this.seguir(rota);
    // Longe demais para Nina: o retrato da Vaga pisca, mostrando quem vai lá.
    this.som.negar();
    const botao = $('quem-vaga');
    botao.classList.remove('chama');
    void botao.offsetWidth;
    botao.classList.add('chama');
  }

  /**
   * Caminho até `p` feito só de passos inofensivos: nada é empurrado, nada cai,
   * ninguém morre. Com criaturas na sala não há atalho: cada passo é uma jogada.
   */
  private rota(p: number): Direcao[] | null {
    const e = this.estado;
    if (e.quietos.length || e.mariposas.length || e.bois.length || e.ceras.length || e.chama || this.fase.json.plantas) return null;
    const fila: { e: Estado; passos: Direcao[] }[] = [{ e, passos: [] }];
    const vistos = new Set([e.nina]);
    for (let i = 0; i < fila.length; i++) {
      const no = fila[i]!;
      for (const d of [0, 1, 2, 3] as const) {
        const r = passo(this.fase, no.e, { t: 'andar', d });
        if (r.estado === no.e || vistos.has(r.estado.nina) || r.estado.status === 'morreu' || r.eventos.some((v) => v.t !== 'andou' && v.t !== 'venceu')) continue;
        const passos = [...no.passos, d];
        if (r.estado.nina === p) return passos;
        vistos.add(r.estado.nina);
        if (r.estado.status === 'jogando') fila.push({ e: r.estado, passos });
      }
    }
    return null;
  }

  /** Anda a rota passo a passo; qualquer outra jogada no meio interrompe. */
  private seguir(rota: Direcao[]): void {
    const [d, ...resto] = rota;
    if (d === undefined || !this.agir({ t: 'andar', d })) return;
    const depois = this.estado;
    if (resto.length) window.setTimeout(() => this.estado === depois && this.seguir(resto), 180);
  }

  private ligarGestos(): void {
    const palco = $('palco');
    let inicio: { x: number; y: number; id: number; usado: boolean } | null = null;
    let timer = 0;
    const soltar = (): void => {
      window.clearTimeout(timer);
      inicio = null;
    };
    palco.addEventListener('pointerdown', (e) => {
      if (inicio) return;
      this.som.acordar();
      this.clima();
      inicio = { x: e.clientX, y: e.clientY, id: e.pointerId, usado: false };
      palco.setPointerCapture(e.pointerId);
      timer = window.setTimeout(() => {
        if (!inicio) return;
        // Só consome o gesto se houve espera: um deslize lento continua valendo.
        if (!this.agir({ t: 'esperar' })) return;
        inicio.usado = true;
        this.som.toque();
      }, SEGURAR);
    });
    palco.addEventListener('pointermove', (e) => {
      if (!inicio || inicio.usado || e.pointerId !== inicio.id) return;
      const dx = e.clientX - inicio.x;
      const dy = e.clientY - inicio.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < ARRASTE) return;
      // Responde já no meio do gesto, sem esperar o dedo sair.
      inicio.usado = true;
      window.clearTimeout(timer);
      this.andar(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
    });
    palco.addEventListener('pointerup', (e) => {
      if (!inicio || e.pointerId !== inicio.id) return;
      const usado = inicio.usado;
      soltar();
      if (!usado) {
        const r = palco.getBoundingClientRect();
        this.tocar(this.cena.celulaEm(e.clientX - r.left, e.clientY - r.top));
      }
    });
    palco.addEventListener('pointercancel', soltar);
    window.addEventListener('keydown', (e) => {
      if (!$('tela').hidden) return;
      const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key];
      if (d !== undefined) this.andar(d as Direcao);
      else if (e.key === 'z') this.desfazer();
      else if (e.key === 'r') this.reiniciar();
      else if (e.key === ' ') this.agir({ t: 'esperar' });
      else if (e.key === 'p') this.usarPoder();
      else if (e.key === 'v') this.escolher(this.quem === 'nina' ? 'vaga' : 'nina');
    });
  }

  // ---------------- telas ----------------

  private tela(classe: string, html: string): HTMLElement {
    const el = $('tela');
    el.className = classe;
    el.innerHTML = html;
    el.hidden = false;
    el.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    return el;
  }

  private fecharTela(): void {
    $('tela').hidden = true;
  }

  private botao(el: HTMLElement, sel: string, f: () => void): void {
    el.querySelector(sel)!.addEventListener('click', () => {
      this.som.acordar();
      this.som.toque();
      f();
    });
  }

  telaTitulo(): void {
    const comecou = this.salvo.vencidas.length > 0;
    const el = this.tela(
      'titulo',
      `<div class="marca">${LOGO}</div>
       <nav><button class="principal" data-a="jogar">${t(comecou ? 'continuar' : 'jogar')}</button>
       <button data-a="andares">${t('andares')}</button>
       <button data-a="opcoes">${t('opcoes')}</button>
       <button data-a="historia">${t('historia')}</button></nav>`,
    );
    this.botao(el, '[data-a=historia]', () => this.filme('abertura', () => {}));
    this.botao(el, '[data-a=jogar]', () => {
      this.fecharTela();
      this.abrir(this.salvo.atual);
    });
    this.botao(el, '[data-a=andares]', () => this.telaAndares(() => this.telaTitulo()));
    this.botao(el, '[data-a=opcoes]', () => this.telaOpcoes(() => this.telaTitulo()));
  }

  private telaPausa(): void {
    const el = this.tela(
      'folha',
      `<h2>${t('pausa')}</h2><nav>
       <button class="principal" data-a="continuar">${t('continuar')}</button>
       <button data-a="andares">${t('andares')}</button>
       <button data-a="opcoes">${t('opcoes')}</button></nav>`,
    );
    this.botao(el, '[data-a=continuar]', () => this.fecharTela());
    this.botao(el, '[data-a=andares]', () => this.telaAndares(() => this.telaPausa()));
    this.botao(el, '[data-a=opcoes]', () => this.telaOpcoes(() => this.telaPausa()));
  }

  /** Corte vertical do farol: cada andar é uma janela, descendo. */
  private telaAndares(volta: () => void): void {
    const andares = Array.from({ length: 100 }, (_, i) => {
      const n = i + 1;
      const aberto = n <= FASES.length;
      const vencida = this.salvo.vencidas.includes(n);
      const ato = Math.ceil(n / 20);
      return `<li class="ato${ato}"><button data-n="${n}" ${aberto ? '' : 'disabled'} class="${vencida ? 'vencida' : ''} ${n === this.salvo.atual ? 'atual' : ''}"
        aria-label="${t('andar')} ${n}${aberto ? '' : `, ${t('fechado')}`}"><b>${n}</b><span>${aberto ? tx(FASES[i]!.json.nome) : ''}</span><i></i></button></li>`;
    }).join('');
    const el = this.tela('farol', `<header><button data-a="voltar">${t('voltar')}</button><h2>${t('andares')}</h2></header><ol>${andares}</ol>`);
    this.botao(el, '[data-a=voltar]', volta);
    el.querySelector('ol')!.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-n]');
      if (!b) return;
      this.som.acordar();
      this.fecharTela();
      this.abrir(Number(b.dataset.n));
    });
    el.querySelector('.atual')?.scrollIntoView({ block: 'center' });
  }

  private telaOpcoes(volta: () => void): void {
    const linha = (k: 'som' | 'vibracao' | 'movimento', v: boolean) =>
      `<button data-a="${k}" aria-pressed="${v}">${t(k)}<em>${t(v ? 'sim' : 'nao')}</em></button>`;
    const el = this.tela(
      'folha',
      `<h2>${t('opcoes')}</h2><nav>
       ${linha('som', this.salvo.som)}${linha('vibracao', this.salvo.vibracao)}${linha('movimento', this.salvo.menosMovimento)}
       <button data-a="idioma">${t('idioma')}</button>
       <button data-a="zerar">${t('zerar')}</button>
       <button class="principal" data-a="voltar">${t('voltar')}</button></nav>`,
    );
    const mudar = (f: () => void) => () => {
      f();
      gravar(this.salvo);
      this.aplicarOpcoes();
      this.atualizarCabecalho();
      this.telaOpcoes(volta);
    };
    this.botao(el, '[data-a=som]', mudar(() => this.som.definirLigado((this.salvo.som = !this.salvo.som))));
    this.botao(el, '[data-a=vibracao]', mudar(() => (this.salvo.vibracao = !this.salvo.vibracao)));
    this.botao(el, '[data-a=movimento]', mudar(() => (this.salvo.menosMovimento = !this.salvo.menosMovimento)));
    this.botao(el, '[data-a=idioma]', mudar(() => (this.salvo.idioma = this.salvo.idioma === 'pt' ? 'en' : 'pt')));
    this.botao(el, '[data-a=zerar]', () => this.telaZerar(volta));
    this.botao(el, '[data-a=voltar]', volta);
  }

  private telaZerar(volta: () => void): void {
    const el = this.tela(
      'folha',
      `<h2>${t('zerar')}</h2><p>${t('zerarAviso')}</p><nav>
       <button data-a="sim">${t('zerarSim')}</button>
       <button class="principal" data-a="voltar">${t('voltar')}</button></nav>`,
    );
    this.botao(el, '[data-a=voltar]', () => this.telaOpcoes(volta));
    this.botao(el, '[data-a=sim]', () => {
      Object.assign(this.salvo, { atual: 1, vencidas: [], avisos: [], cenas: [] });
      this.abrir(1, false);
      this.telaTitulo();
    });
  }

  private abrirDica(): void {
    this.dicas = Math.max(1, this.dicas);
    const lista = this.fase.json.dicas.slice(0, this.dicas).map((d) => `<li>${tx(d)}</li>`).join('');
    const el = this.tela(
      'folha',
      `<h2>${t('dica')}</h2><ol class="dicas">${lista}</ol><nav>
       ${this.dicas < 3 ? `<button data-a="mais">${t('outraDica')}</button>` : ''}
       <button class="principal" data-a="fechar">${t('fechar')}</button></nav>`,
    );
    if (this.dicas < 3)
      this.botao(el, '[data-a=mais]', () => {
        this.dicas++;
        this.abrirDica();
      });
    this.botao(el, '[data-a=fechar]', () => this.fecharTela());
  }

  private telaFim(): void {
    this.abrir(FASES.length, false);
    const el = this.tela(
      'folha',
      `<h2>${t('fim')}</h2><p>${t('fimSub')}</p><p>${t('creditos')}</p><nav>
       <button data-a="rever">${t('reverFim')}</button>
       <button class="principal" data-a="andares">${t('andares')}</button></nav>`,
    );
    this.botao(el, '[data-a=rever]', () => this.filme('final', () => this.telaFim()));
    this.botao(el, '[data-a=andares]', () => this.telaAndares(() => this.telaTitulo()));
  }
}

/** "BREU" em letras recortadas, com a luz mordendo metade. */
const LOGO = `<svg viewBox="0 0 338 130" role="img" aria-label="BREU">
<defs><clipPath id="corte"><path d="M0 0H338V58C270 76 240 46 190 66S100 92 60 70 10 80 0 72Z"/></clipPath>
<path id="letras" d="M14 20h36c20 0 30 9 30 23 0 9-4 15-11 18 10 3 16 11 16 22 0 17-13 27-34 27H14Zm22 18v17h11c7 0 11-3 11-9s-4-8-11-8Zm0 34v20h13c8 0 13-4 13-10s-5-10-13-10ZM94 20h36c23 0 36 11 36 30 0 12-6 21-16 26l19 34h-26l-14-29h-13v29H94Zm22 19v24h12c9 0 14-4 14-12s-5-12-14-12ZM180 20h62v19h-40v16h35v18h-35v18h41v19h-63ZM256 20h22v55c0 11 5 17 12 17s12-6 12-17V20h21v56c0 23-13 36-34 36s-33-13-33-36Z"/></defs>
<use href="#letras" fill="#14323c" stroke="#5b9aa0" stroke-width="2"/>
<g clip-path="url(#corte)"><use href="#letras" fill="#f2c078"/></g>
</svg>`;
