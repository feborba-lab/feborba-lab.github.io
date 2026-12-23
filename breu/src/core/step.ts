/** `estado + ação → novo estado`. Puro e determinístico. */
import { estadoBruto } from './level.ts';
import type { Acao, Estado, Evento, Fase, Regras, Terreno } from './types.ts';
import {
  caixaEm,
  mundo,
  objetoEm,
  opaco,
  portaFechada,
  posVaga,
  quietoEm,
  versao,
  vizinho,
} from './world.ts';

export interface Resultado {
  estado: Estado;
  eventos: Evento[];
}

function clonar(e: Estado): Estado {
  return {
    nina: e.nina,
    vaga: e.vaga,
    caixas: e.caixas.slice(),
    quietos: e.quietos.map((q) => ({ ...q })),
    olhos: e.olhos.slice(),
    mariposas: e.mariposas.slice(),
    quebrado: e.quebrado.slice(),
    lanternas: e.lanternas.slice(),
    espelhos: e.espelhos.slice(),
    alavancas: e.alavancas.slice(),
    cheioLuz: e.cheioLuz.slice(),
    cheioBreu: e.cheioBreu.slice(),
    portas: { ...e.portas },
    status: e.status,
    turno: e.turno,
  };
}

/** Células entre `a` e `b` na mesma linha ou coluna; null se não estiverem alinhadas. */
function entre(fase: Fase, a: number, b: number): number[] | null {
  const ax = a % fase.w;
  const ay = Math.floor(a / fase.w);
  const bx = b % fase.w;
  const by = Math.floor(b / fase.w);
  if (ax !== bx && ay !== by) return null;
  const passo = (ax === bx ? fase.w : 1) * Math.sign(b - a);
  const r: number[] = [];
  for (let p = a + passo; p !== b; p += passo) r.push(p);
  return r;
}

export function vooValido(fase: Fase, e: Estado, destino: number, r: Regras = {}): boolean {
  if (r.semVaga) return false;
  const de = posVaga(e);
  if (destino === de || destino < 0 || destino >= fase.w * fase.h) return false;
  const caminho = entre(fase, de, destino);
  if (!caminho) return false;
  const { terreno } = mundo(fase, e, r);
  if (caminho.some((p) => opaco(e, p, terreno[p]!))) return false;
  if (destino === e.nina) return true;
  // Não pousa em objeto, parede atual nem onde a parede surgiria ao ser iluminada.
  return !opaco(e, destino, terreno[destino]!) && versao(fase, e, destino, true, r) !== '#';
}

function quebrar(e: Estado, p: number, ev: Evento[]): void {
  e.quebrado.push(p);
  e.quebrado.sort((a, b) => a - b);
  // O que havia enchido esse vão vai junto.
  e.cheioLuz = e.cheioLuz.filter((x) => x !== p);
  e.cheioBreu = e.cheioBreu.filter((x) => x !== p);
  ev.push({ t: 'quebrou', em: p });
}

function ocupado(fase: Fase, e: Estado, p: number): boolean {
  return objetoEm(e, p) || (fase.json.alavancas ?? []).some((l) => l.em[1] * fase.w + l.em[0] === p);
}

/** Ação do jogador. Devolve false se for inválida (não gasta turno). */
function agir(fase: Fase, e: Estado, a: Acao, r: Regras, ev: Evento[]): boolean {
  if (a.t === 'esperar') return true;
  if (a.t === 'chamar' || a.t === 'vaga') {
    const destino = a.t === 'chamar' ? e.nina : a.p;
    if (a.t === 'chamar' && e.vaga < 0) return false;
    if (!vooValido(fase, e, destino, r)) return false;
    ev.push({ t: 'voou', de: posVaga(e), para: destino });
    e.vaga = destino === e.nina ? -1 : destino;
    return true;
  }
  const alvo = vizinho(fase, e.nina, a.d);
  if (alvo < 0) return false;
  const { terreno } = mundo(fase, e, r);
  const t = terreno[alvo]!;
  if (t === '#' || t === '_' || portaFechada(e, t)) return false;
  const alavanca = (fase.json.alavancas ?? []).findIndex((l) => l.em[1] * fase.w + l.em[0] === alvo);
  if (alavanca >= 0) {
    if (r.semAlavanca) return false;
    e.alavancas[alavanca] = !e.alavancas[alavanca];
    ev.push({ t: 'alavanca', em: alvo });
    return true;
  }
  const c = caixaEm(e, alvo);
  const q = quietoEm(e, alvo);
  const lanterna = e.lanternas.indexOf(alvo);
  const espelho = e.espelhos.indexOf(alvo);
  if (c >= 0 || q >= 0 || lanterna >= 0 || espelho >= 0) {
    if (r.semEmpurrar || (q >= 0 && !e.quietos[q]!.estatua)) return false;
    const dest = vizinho(fase, alvo, a.d);
    if (dest < 0) return false;
    const td = terreno[dest]!;
    if (td === '#' || td === '>' || portaFechada(e, td)) return false;
    if (ocupado(fase, e, dest) || (e.vaga >= 0 && e.vaga === dest)) return false;
    if (c >= 0) e.caixas[c] = dest;
    else if (q >= 0) e.quietos[q]!.pos = dest;
    else if (lanterna >= 0) e.lanternas[lanterna] = dest;
    else e.espelhos[espelho] = dest;
    ev.push({ t: 'empurrou' });
  } else if (objetoEm(e, alvo)) return false;
  if (terreno[e.nina] === 'r') quebrar(e, e.nina, ev);
  e.nina = alvo;
  if (e.vaga === alvo) e.vaga = -1;
  ev.push({ t: 'andou' });
  return true;
}

/** Passos 2–4: recalcula a luz e derruba o que ficou sobre o vazio, até estabilizar. */
function assentar(fase: Fase, e: Estado, r: Regras, ev: Evento[]): { lit: boolean[]; terreno: Terreno[] } {
  for (;;) {
    const m = mundo(fase, e, r);
    let caiu = false;
    const derrubar = (p: number): boolean => {
      if (p < 0 || m.terreno[p] !== '_') return false;
      const versaoLuz = r.soCamada ? r.soCamada === 'luz' : m.lit[p]!;
      const lista = versaoLuz ? e.cheioLuz : e.cheioBreu;
      lista.push(p);
      lista.sort((x, y) => x - y);
      ev.push({ t: 'caiu', em: p });
      return true;
    };
    // Um objeto por vez: a queda muda as sombras.
    for (let i = 0; i < e.caixas.length && !caiu; i++) {
      if (derrubar(e.caixas[i]!)) {
        e.caixas[i] = -1;
        caiu = true;
      }
    }
    for (let i = 0; i < e.quietos.length && !caiu; i++) {
      if (derrubar(e.quietos[i]!.pos)) {
        e.quietos[i]!.pos = -1;
        caiu = true;
      }
    }
    for (let i = 0; i < e.olhos.length && !caiu; i++) {
      if (derrubar(e.olhos[i]!)) {
        e.olhos[i] = -1;
        caiu = true;
      }
    }
    for (const lista of [e.lanternas, e.espelhos]) {
      for (let i = 0; i < lista.length && !caiu; i++) {
        if (derrubar(lista[i]!)) {
          lista[i] = -1;
          caiu = true;
        }
      }
    }
    if (!caiu) return m;
  }
}

/** Quietos iluminados viram estátua; os que caem no breu começam a acordar. */
function petrificar(e: Estado, m: { lit: boolean[]; terreno: Terreno[] }, ev: Evento[]): void {
  for (const q of e.quietos) {
    if (q.pos < 0 || m.terreno[q.pos] === '#') continue;
    if (m.lit[q.pos]) {
      q.estatua = true;
      q.acordando = false;
    } else if (q.estatua) {
      q.estatua = false;
      q.acordando = true;
      ev.push({ t: 'acordou', em: q.pos });
    }
  }
}

function andarQuietos(fase: Fase, e: Estado, r: Regras, m: { lit: boolean[]; terreno: Terreno[] }): void {
  if (r.semQuieto) return;
  const ordem = e.quietos.filter((q) => q.pos >= 0).sort((a, b) => a.pos - b.pos);
  for (const q of ordem) {
    if (q.estatua || m.terreno[q.pos] === '#') continue;
    if (q.acordando) {
      q.acordando = false;
      continue;
    }
    if (q.pos === e.nina) continue;
    const dx = (e.nina % fase.w) - (q.pos % fase.w);
    const dy = Math.floor(e.nina / fase.w) - Math.floor(q.pos / fase.w);
    // Eixo de maior distância primeiro; empate: vertical.
    const dirs = [dy === 0 ? -1 : dy > 0 ? 2 : 0, dx === 0 ? -1 : dx > 0 ? 1 : 3];
    if (Math.abs(dx) > Math.abs(dy)) dirs.reverse();
    for (const d of dirs) {
      if (d < 0) continue;
      const p = vizinho(fase, q.pos, d);
      if (p < 0 || m.lit[p] || ocupado(fase, e, p)) continue;
      const t = m.terreno[p]!;
      if (t === '#' || t === '_' || t === '>' || portaFechada(e, t)) continue;
      q.pos = p;
      break;
    }
  }
}

/** Direções na ordem: eixo de maior distância primeiro; empate, vertical. */
function rumo(fase: Fase, de: number, ate: number): number[] {
  const dx = (ate % fase.w) - (de % fase.w);
  const dy = Math.floor(ate / fase.w) - Math.floor(de / fase.w);
  const dirs = [dy === 0 ? -1 : dy > 0 ? 2 : 0, dx === 0 ? -1 : dx > 0 ? 1 : 3];
  if (Math.abs(dx) > Math.abs(dy)) dirs.reverse();
  return dirs.filter((d) => d >= 0);
}

function voarMariposas(fase: Fase, e: Estado, terreno: Terreno[]): void {
  const alvo = posVaga(e);
  e.mariposas.forEach((de, i) => {
    if (de === alvo) return;
    for (const d of rumo(fase, de, alvo)) {
      const p = vizinho(fase, de, d);
      if (p < 0 || p === e.nina || ocupado(fase, e, p)) continue;
      const t = terreno[p]!;
      if (t === '#' || portaFechada(e, t)) continue;
      e.mariposas[i] = p;
      break;
    }
  });
}

/** Há um Olho iluminado vendo Nina em linha reta? */
export function olhar(fase: Fase, e: Estado, m: { lit: boolean[]; terreno: Terreno[] }): number {
  return e.olhos.findIndex((o) => {
    if (o < 0 || !m.lit[o] || m.terreno[o] === '#') return false;
    const caminho = entre(fase, o, e.nina);
    return !!caminho && caminho.every((p) => !opaco(e, p, m.terreno[p]!));
  });
}

function atualizarPlacas(fase: Fase, e: Estado, terreno: Terreno[], r: Regras, ev: Evento[]): boolean {
  let mudou = false;
  for (const letra of ['a', 'b'] as const) {
    const porta = letra.toUpperCase() as Terreno;
    const pesa = (p: number): boolean => p === e.nina || objetoEm(e, p);
    const ligada = (fase.json.alavancas ?? []).some((l, i) => l.porta === letra && e.alavancas[i]);
    const placas = terreno.flatMap((t, p) => (t === letra ? [p] : []));
    let aberta = ligada || (!r.semPlaca && placas.length > 0 && placas.every(pesa));
    // A porta não fecha em cima de quem está no vão.
    if (!aberta && e.portas[letra] && terreno.some((t, p) => t === porta && pesa(p))) aberta = true;
    if (aberta !== e.portas[letra]) {
      e.portas[letra] = aberta;
      ev.push({ t: 'porta', aberta });
      mudou = true;
    }
  }
  return mudou;
}

function julgar(fase: Fase, e: Estado, m: { lit: boolean[]; terreno: Terreno[] }, ev: Evento[]): void {
  const t = m.terreno[e.nina]!;
  const q = quietoEm(e, e.nina);
  const causa = t === '#' ? 'parede' : t === '_' ? 'vazio' : q >= 0 ? 'quieto' : null;
  if (causa) {
    e.status = 'morreu';
    ev.push({ t: 'morreu', causa });
  } else if (t === '>') {
    e.status = 'venceu';
    ev.push({ t: 'venceu' });
  } else if (olhar(fase, e, m) >= 0) {
    e.status = 'morreu';
    ev.push({ t: 'morreu', causa: 'olho' });
  }
}

/**
 * Ordem do turno: ação → luz → células trocam → objetos caem → criaturas agem →
 * placas e portas → morte ou vitória.
 */
export function passo(fase: Fase, anterior: Estado, acao: Acao, r: Regras = {}): Resultado {
  if (anterior.status !== 'jogando') return { estado: anterior, eventos: [] };
  const e = clonar(anterior);
  const ev: Evento[] = [];
  if (!agir(fase, e, acao, r, ev)) return { estado: anterior, eventos: [] };
  e.turno++;
  let m = assentar(fase, e, r, ev);
  petrificar(e, m, ev);
  if (e.quietos.length || e.mariposas.length) {
    andarQuietos(fase, e, r, m);
    voarMariposas(fase, e, m.terreno);
    m = assentar(fase, e, r, ev); // quietos que andaram mudam as sombras
    petrificar(e, m, ev);
  }
  if (atualizarPlacas(fase, e, m.terreno, r, ev)) {
    m = assentar(fase, e, r, ev);
    petrificar(e, m, ev);
  }
  julgar(fase, e, m, ev);
  return { estado: e, eventos: ev };
}

export function estadoInicial(fase: Fase, r: Regras = {}): Estado {
  const e = estadoBruto(fase);
  const ev: Evento[] = [];
  let m = assentar(fase, e, r, ev);
  for (const q of e.quietos) q.estatua = q.pos >= 0 && m.lit[q.pos]!;
  if (atualizarPlacas(fase, e, m.terreno, r, ev)) m = assentar(fase, e, r, ev);
  julgar(fase, e, m, ev);
  return e;
}

/** Todas as ações que podem mudar o estado. */
export function acoes(fase: Fase, e: Estado, r: Regras = {}): Acao[] {
  const l: Acao[] = [
    { t: 'andar', d: 0 },
    { t: 'andar', d: 1 },
    { t: 'andar', d: 2 },
    { t: 'andar', d: 3 },
  ];
  if (e.quietos.length || e.mariposas.length) l.push({ t: 'esperar' });
  if (!r.semVaga) {
    if (e.vaga >= 0) l.push({ t: 'chamar' });
    const de = posVaga(e);
    const x = de % fase.w;
    const y = Math.floor(de / fase.w);
    for (let i = 0; i < fase.w; i++) if (i !== x) l.push({ t: 'vaga', p: y * fase.w + i });
    for (let j = 0; j < fase.h; j++) if (j !== y) l.push({ t: 'vaga', p: j * fase.w + x });
  }
  return l;
}
