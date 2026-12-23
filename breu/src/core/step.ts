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
  sinoEm,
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
    bois: e.bois.map((b) => ({ ...b })),
    ceras: e.ceras.map((c) => ({ ...c })),
    pavio: e.pavio,
    sombra: e.sombra,
    giz: e.giz,
    eco: e.eco,
    cheioLuz: e.cheioLuz.slice(),
    cheioBreu: e.cheioBreu.slice(),
    portas: { ...e.portas },
    plantas: e.plantas.slice(),
    cheia: e.cheia,
    balsas: e.balsas.slice(),
    palitos: e.palitos,
    chama: e.chama,
    soando: e.soando,
    eco_sino: e.eco_sino,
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
  if (r.semVaga || e.vaga === -2) return false;
  const de = posVaga(e);
  if (destino === de || destino < 0 || destino >= fase.w * fase.h) return false;
  const caminho = entre(fase, de, destino);
  if (!caminho) return false;
  const { terreno } = mundo(fase, e, r);
  if (caminho.some((p) => opaco(e, p, terreno[p]!))) return false;
  if (destino === e.nina) return true;
  if (!r.semLanterna && e.lanternas.includes(destino)) return true;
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
  return objetoEm(e, p) || sinoEm(fase, p) || (fase.json.alavancas ?? []).some((l) => l.em[1] * fase.w + l.em[0] === p);
}

/** O terreno como Nina o sente: em sombra, é sempre o do breu. */
function sob(fase: Fase, e: Estado, m: { terreno: Terreno[] }, p: number, r: Regras): Terreno {
  return e.sombra ? versao(fase, e, p, false, r) : m.terreno[p]!;
}

/** Anda um objeto qualquer de `de` para `para`. */
function mover(e: Estado, de: number, para: number): void {
  let i = e.caixas.indexOf(de);
  if (i >= 0) e.caixas[i] = para;
  i = e.lanternas.indexOf(de);
  if (i >= 0) e.lanternas[i] = para;
  i = e.espelhos.indexOf(de);
  if (i >= 0) e.espelhos[i] = para;
  i = e.olhos.indexOf(de);
  if (i >= 0) e.olhos[i] = para;
  i = e.mariposas.indexOf(de);
  if (i >= 0) e.mariposas[i] = para;
  if (e.eco === de) e.eco = para;
  for (const q of e.quietos) if (q.pos === de) q.pos = para;
  for (const b of e.bois) if (b.pos === de) b.pos = para;
  for (const c of e.ceras) if (c.pos === de) c.pos = para;
}

/** Dá para um objeto entrar em `p`? */
function cabe(fase: Fase, e: Estado, p: number, t: Terreno): boolean {
  return p >= 0 && t !== '#' && t !== '>' && !portaFechada(e, t) && !ocupado(fase, e, p) && p !== e.nina && !(e.vaga >= 0 && e.vaga === p);
}

function usarPoder(fase: Fase, e: Estado, a: { d?: number; p?: number }, r: Regras, ev: Evento[]): boolean {
  const poder = fase.json.poder;
  if (!poder || r.semPoder) return false;
  const m = mundo(fase, e, r);
  if (poder === 'fosforo') {
    if (e.palitos <= 0 || e.chama > 0) return false;
    e.palitos--;
    // Arde três turnos além deste.
    e.chama = 4;
  } else if (poder === 'pavio') e.pavio = !e.pavio;
  else if (poder === 'sombra') {
    if (!e.sombra && e.vaga < 0) return false;
    e.sombra = !e.sombra;
  } else if (poder === 'troca') {
    if (e.vaga < 0 || m.terreno[e.vaga] === '#') return false;
    const para = e.vaga;
    ev.push({ t: 'voou', de: para, para: e.nina });
    e.vaga = e.nina;
    e.nina = para;
  } else if (poder === 'giz') {
    const p = a.p;
    if (p === undefined || p === e.giz) return false;
    const d = Math.abs((p % fase.w) - (e.nina % fase.w)) + Math.abs(Math.floor(p / fase.w) - Math.floor(e.nina / fase.w));
    if (d > 2 || p < 0 || (fase.luz[p] === '#' && fase.breu[p] === '#')) return false;
    e.giz = p;
  } else if (poder === 'fio') {
    if (a.d === undefined) return false;
    let p = e.nina;
    for (let i = 0; i < 3; i++) {
      p = vizinho(fase, p, a.d);
      if (p < 0 || m.terreno[p] === '#') return false;
      if (objetoEm(e, p)) break;
    }
    if (!objetoEm(e, p)) return false;
    const para = vizinho(fase, p, (a.d + 2) % 4);
    if (!cabe(fase, e, para, m.terreno[para]!)) return false;
    mover(e, p, para);
  } else if (poder === 'cantiga') {
    if (a.d === undefined) return false;
    let algum = false;
    // Quem está mais à frente anda primeiro, para a fila não travar.
    const ordem = e.quietos.filter((q) => q.pos >= 0).sort((x, y) => (a.d === 0 || a.d === 3 ? x.pos - y.pos : y.pos - x.pos));
    for (const q of ordem) {
      const para = vizinho(fase, q.pos, a.d);
      if (para < 0 || !cabe(fase, e, para, m.terreno[para]!)) continue;
      q.pos = para;
      algum = true;
    }
    if (!algum) return false;
  } else {
    if (a.d === undefined || e.eco !== -1) return false;
    const para = vizinho(fase, e.nina, a.d);
    if (para < 0 || m.terreno[para] === '_' || !cabe(fase, e, para, m.terreno[para]!)) return false;
    e.eco = para;
  }
  ev.push({ t: 'poder', poder });
  return true;
}

/** Ação do jogador. Devolve false se for inválida (não gasta turno). */
function agir(fase: Fase, e: Estado, a: Acao, r: Regras, ev: Evento[]): boolean {
  if (a.t === 'esperar') return true;
  if (a.t === 'poder') return usarPoder(fase, e, a, r, ev);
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
  const m = mundo(fase, e, r);
  const terreno = m.terreno;
  const t = sob(fase, e, m, alvo, r);
  if (t === '#' || t === '_' || portaFechada(e, t)) return false;
  const alavanca = (fase.json.alavancas ?? []).findIndex((l) => l.em[1] * fase.w + l.em[0] === alvo);
  if (alavanca >= 0) {
    if (r.semAlavanca) return false;
    if (fase.json.alavancas![alavanca]!.porta === 'mare') {
      // A água não desce com Nina em cima de uma caixa que boia.
      if (r.semMare || (e.cheia && e.balsas.includes(e.nina))) return false;
      e.cheia = !e.cheia;
      if (!e.cheia) {
        e.caixas.push(...e.balsas);
        e.balsas = [];
        const livre = e.caixas.filter((p) => p >= 0);
        e.caixas = [...livre, ...e.caixas.filter((p) => p < 0)];
      }
      ev.push({ t: 'mare', cheia: e.cheia });
    }
    e.alavancas[alavanca] = !e.alavancas[alavanca];
    ev.push({ t: 'alavanca', em: alvo });
    return true;
  }
  if (sinoEm(fase, alvo)) {
    if (r.semSino) return false;
    e.soando = alvo;
    e.eco_sino = 4;
    ev.push({ t: 'sino', em: alvo });
    return true;
  }
  const c = caixaEm(e, alvo);
  const q = quietoEm(e, alvo);
  const lanterna = e.lanternas.indexOf(alvo);
  const espelho = e.espelhos.indexOf(alvo);
  if (!e.sombra && (c >= 0 || q >= 0 || lanterna >= 0 || espelho >= 0)) {
    if (r.semEmpurrar || (q >= 0 && !e.quietos[q]!.estatua)) return false;
    const dest = vizinho(fase, alvo, a.d);
    if (dest < 0) return false;
    const td = terreno[dest]!;
    if (td === '#' || td === '>' || portaFechada(e, td)) return false;
    if (ocupado(fase, e, dest) || (e.vaga >= 0 && e.vaga === dest)) return false;
    if (c >= 0) e.caixas[c] = dest;
    else if (q >= 0) e.quietos[q]!.pos = dest;
    else if (lanterna >= 0) {
      e.lanternas[lanterna] = dest;
      if (e.vaga === alvo) e.vaga = dest;
    }
    else e.espelhos[espelho] = dest;
    ev.push({ t: 'empurrou' });
  } else if (objetoEm(e, alvo)) return false;
  if (terreno[e.nina] === 'r') quebrar(e, e.nina, ev);
  e.nina = alvo;
  if (e.vaga === alvo && !e.lanternas.includes(alvo)) {
    e.vaga = -1;
    e.sombra = false;
  }
  for (const par of fase.json.passagens ?? []) {
    const [x, y] = par.map((p) => p[1] * fase.w + p[0]) as [number, number];
    const outra = alvo === x ? y : alvo === y ? x : -1;
    if (outra < 0 || ocupado(fase, e, outra)) continue;
    e.nina = outra;
    ev.push({ t: 'passou', de: alvo, para: outra });
    if (e.vaga === outra) e.vaga = -1;
    break;
  }
  // O eco repete o passo, se couber.
  if (e.eco >= 0) {
    const para = vizinho(fase, e.eco, a.d);
    if (para >= 0 && cabe(fase, e, para, terreno[para]!)) e.eco = para;
  }
  ev.push({ t: 'andou' });
  return true;
}

/** Passos 2–4: recalcula a luz e derruba o que ficou sobre o vazio, até estabilizar. */
function assentar(fase: Fase, e: Estado, r: Regras, ev: Evento[]): { lit: boolean[]; terreno: Terreno[] } {
  for (;;) {
    if (e.cheia && fase.json.poco) {
      const poco = fase.json.poco.map(([x, y]) => y * fase.w + x);
      for (let i = e.caixas.length - 1; i >= 0; i--) {
        const p = e.caixas[i]!;
        if (p < 0 || !poco.includes(p) || e.balsas.includes(p)) continue;
        e.balsas.push(p);
        e.balsas.sort((a, b) => a - b);
        e.caixas.splice(i, 1);
      }
    }
    if (e.vaga >= 0 && e.lanternas.length && !e.lanternas.includes(e.vaga) && versao(fase, e, e.vaga, true, r) === '_') e.vaga = -1;
    const m = mundo(fase, e, r);
    let caiu = false;
    // No andar de cima, o que cai aparece na mesma casa do de baixo, se houver onde.
    const abaixo = (p: number): number => {
      if (fase.json.andares !== 2 || p < 0 || p >= (fase.w * fase.h) / 2 || m.terreno[p] !== '_') return -1;
      const q = p + (fase.w * fase.h) / 2;
      const t = m.terreno[q]!;
      return t === '#' || t === '>' || portaFechada(e, t) || ocupado(fase, e, q) || q === e.nina ? -1 : q;
    };
    for (const lista of [e.caixas, e.olhos, e.lanternas, e.espelhos]) {
      for (let i = 0; i < lista.length && !caiu; i++) {
        const q = abaixo(lista[i]!);
        if (q < 0) continue;
        ev.push({ t: 'desceu', de: lista[i]!, para: q });
        lista[i] = q;
        caiu = true;
      }
    }
    for (const x of e.quietos) {
      const q = caiu ? -1 : abaixo(x.pos);
      if (q < 0) continue;
      ev.push({ t: 'desceu', de: x.pos, para: q });
      x.pos = q;
      caiu = true;
    }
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
    if (e.eco >= 0 && !caiu && derrubar(e.eco)) {
      e.eco = -2;
      caiu = true;
    }
    for (const b of [...e.bois, ...e.ceras]) {
      if (!caiu && derrubar(b.pos)) {
        b.pos = -1;
        caiu = true;
      }
    }
    for (const lista of [e.lanternas, e.espelhos]) {
      for (let i = 0; i < lista.length && !caiu; i++) {
        if (derrubar(lista[i]!)) {
          if (lista === e.lanternas && e.vaga === lista[i]) e.vaga = -1;
          lista[i] = -1;
          caiu = true;
        }
      }
    }
    if (!caiu) return m;
  }
}

/** Plantas crescem no breu, um estágio por turno, e secam na luz. */
function crescer(fase: Fase, e: Estado, m: { lit: boolean[] }, r: Regras): boolean {
  if (r.semPlanta) return false;
  let mudou = false;
  (fase.json.plantas ?? []).forEach(([x, y], i) => {
    const p = y * fase.w + x;
    const antes = e.plantas[i]!;
    // Não cresce atravessando quem está ali.
    const ocupada = p === e.nina || p === e.vaga || objetoEm(e, p);
    const agora = m.lit[p] ? 0 : ocupada ? antes : Math.min(2, antes + 1);
    if (agora !== antes) mudou = true;
    e.plantas[i] = agora;
  });
  return mudou;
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
    const alvo = e.soando >= 0 ? e.soando : e.nina;
    const dx = (alvo % fase.w) - (q.pos % fase.w);
    const dy = Math.floor(alvo / fase.w) - Math.floor(q.pos / fase.w);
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
  if (e.vaga === -2) return;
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

/** Primeira direção em que `de` enxerga Nina em linha reta, ou -1. */
function mira(fase: Fase, e: Estado, terreno: Terreno[], de: number): number {
  const caminho = entre(fase, de, e.nina);
  if (!caminho || !caminho.every((p) => !opaco(e, p, terreno[p]!))) return -1;
  const dx = (e.nina % fase.w) - (de % fase.w);
  const dy = e.nina - de;
  return dx === 0 ? (dy < 0 ? 0 : 2) : dx > 0 ? 1 : 3;
}

/** O boi prepara, investe e fica tonto. Devolve verdadeiro se atropelou Nina. */
function andarBois(fase: Fase, e: Estado, r: Regras, ev: Evento[]): boolean {
  let pegou = false;
  for (const b of e.bois) {
    if (b.pos < 0 || r.semBoi) continue;
    const { terreno } = mundo(fase, e, r);
    if (b.tonto > 0) {
      b.tonto--;
      continue;
    }
    if (b.rumo < 0) {
      // Só enxerga o que está aceso: apagar-se é a defesa.
      if (mundo(fase, e, r).lit[e.nina]) b.rumo = mira(fase, e, terreno, b.pos);
      continue;
    }
    const de = b.pos;
    for (;;) {
      const p = vizinho(fase, b.pos, b.rumo);
      if (p < 0) break;
      if (p === e.nina) {
        pegou = true;
        b.pos = p;
        break;
      }
      const t = terreno[p]!;
      if (t === '_') {
        // Não freia: cai no vazio e o tapa.
        b.pos = p;
        break;
      }
      if (fase.luz[p] === 'p' && !e.quebrado.includes(p)) {
        e.quebrado.push(p);
        e.quebrado.sort((x, y) => x - y);
        ev.push({ t: 'quebrou', em: p });
        break;
      }
      if (objetoEm(e, p)) {
        const alem = vizinho(fase, p, b.rumo);
        if (alem >= 0 && cabe(fase, e, alem, terreno[alem]!)) mover(e, p, alem);
        break;
      }
      if (t === '#' || t === '>' || portaFechada(e, t)) break;
      b.pos = p;
    }
    ev.push({ t: 'investiu', de, para: b.pos });
    b.rumo = -1;
    b.tonto = 2;
  }
  return pegou;
}

/** A boneca de cera anda iluminada até a Vaga. Devolve verdadeiro se tocou Nina. */
function andarCeras(fase: Fase, e: Estado, r: Regras, ev: Evento[]): boolean {
  let pegou = false;
  for (const c of e.ceras) {
    if (c.pos < 0 || r.semCera || e.vaga === -2) continue;
    const m = mundo(fase, e, r);
    if (!m.lit[c.pos]) continue;
    const alvo = posVaga(e);
    if (c.pos === alvo) continue;
    for (const d of rumo(fase, c.pos, alvo)) {
      const p = vizinho(fase, c.pos, d);
      if (p < 0 || ocupado(fase, e, p)) continue;
      const t = m.terreno[p]!;
      // Só com a última gota ela se atreve sobre o vazio.
      if (t === '#' || t === '>' || portaFechada(e, t) || (t === '_' && c.gotas > 1)) continue;
      c.pos = p;
      c.gotas--;
      if (p === e.nina) pegou = true;
      else if (c.gotas === 0) {
        if (t === '_') {
          const lista = m.lit[p] ? e.cheioLuz : e.cheioBreu;
          lista.push(p);
          lista.sort((x, y) => x - y);
        }
        ev.push({ t: 'derreteu', em: p });
        c.pos = -1;
      }
      break;
    }
  }
  return pegou;
}

/** Há um Olho iluminado vendo Nina em linha reta? */
export function olhar(fase: Fase, e: Estado, m: { lit: boolean[]; terreno: Terreno[] }): number {
  return e.olhos.findIndex((o) => {
    if (e.sombra || o < 0 || !m.lit[o] || m.terreno[o] === '#') return false;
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

function julgar(
  fase: Fase,
  e: Estado,
  m: { lit: boolean[]; terreno: Terreno[] },
  r: Regras,
  ev: Evento[],
  atropelo: 'boi' | 'cera' | null = null,
): void {
  const t = sob(fase, e, m, e.nina, r);
  const q = quietoEm(e, e.nina);
  const espinho = (t === 's' && e.turno % 2 === 0) || (t === 'z' && e.turno % 2 === 1);
  const causa = atropelo ?? (t === '#' ? 'parede' : t === '_' ? 'vazio' : q >= 0 ? 'quieto' : espinho ? 'espinho' : null);
  if (causa) {
    e.status = 'morreu';
    ev.push({ t: 'morreu', causa });
  } else if (t === '>' && (e.vaga === -1 || e.vaga === -2)) {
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
  let atropelo: 'boi' | 'cera' | null = null;
  if (e.quietos.length || e.mariposas.length || e.bois.length || e.ceras.length) {
    andarQuietos(fase, e, r, m);
    voarMariposas(fase, e, m.terreno);
    if (andarCeras(fase, e, r, ev)) atropelo = 'cera';
    if (andarBois(fase, e, r, ev)) atropelo = 'boi';
    m = assentar(fase, e, r, ev); // quietos que andaram mudam as sombras
    petrificar(e, m, ev);
  }
  if (atualizarPlacas(fase, e, m.terreno, r, ev)) {
    m = assentar(fase, e, r, ev);
    petrificar(e, m, ev);
  }
  if (e.eco_sino > 0 && --e.eco_sino === 0) e.soando = -1;
  let mudou = e.chama > 0 && --e.chama === 0;
  if (crescer(fase, e, m, r)) mudou = true;
  if (mudou) {
    m = assentar(fase, e, r, ev);
    petrificar(e, m, ev);
  }
  julgar(fase, e, m, r, ev, atropelo);
  return { estado: e, eventos: ev };
}

export function estadoInicial(fase: Fase, r: Regras = {}): Estado {
  const e = estadoBruto(fase);
  const ev: Evento[] = [];
  let m = assentar(fase, e, r, ev);
  for (const q of e.quietos) q.estatua = q.pos >= 0 && m.lit[q.pos]!;
  if (atualizarPlacas(fase, e, m.terreno, r, ev)) m = assentar(fase, e, r, ev);
  julgar(fase, e, m, r, ev);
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
  if (e.quietos.length || e.mariposas.length || e.bois.length || e.ceras.length || fase.json.plantas || fase.json.palitos || fase.json.sinos || fase.luz.some((t) => t === 's' || t === 'z')) l.push({ t: 'esperar' });
  const poder = fase.json.poder;
  if (poder && !r.semPoder) {
    if (poder === 'fio' || poder === 'cantiga' || poder === 'eco') for (const d of [0, 1, 2, 3] as const) l.push({ t: 'poder', d });
    else if (poder === 'giz') for (let p = 0; p < fase.w * fase.h; p++) l.push({ t: 'poder', p });
    else l.push({ t: 'poder' });
  }
  if (!r.semVaga && e.vaga !== -2) {
    if (e.vaga >= 0) l.push({ t: 'chamar' });
    const de = posVaga(e);
    const x = de % fase.w;
    const y = Math.floor(de / fase.w);
    for (let i = 0; i < fase.w; i++) if (i !== x) l.push({ t: 'vaga', p: y * fase.w + i });
    for (let j = 0; j < fase.h; j++) if (j !== y) l.push({ t: 'vaga', p: j * fase.w + x });
  }
  return l;
}
