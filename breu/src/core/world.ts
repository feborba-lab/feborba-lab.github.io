/** Consultas sobre o mundo: o que é real em cada célula agora. */
import type { Estado, Fase, Regras, Terreno } from './types.ts';

export const DIRS: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

export const RAIO_VAGA = 2;
export const RAIO_LANTERNA = 1;

export function vizinho(fase: Fase, p: number, d: number): number {
  const [dx, dy] = DIRS[d]!;
  const x = (p % fase.w) + dx;
  const y = Math.floor(p / fase.w) + dy;
  return x < 0 || y < 0 || x >= fase.w || y >= fase.h ? -1 : y * fase.w + x;
}

export function posVaga(e: Estado): number {
  return e.vaga < 0 ? e.nina : e.vaga;
}

const em = (fase: Fase, pontos: [number, number][] | undefined, p: number): number =>
  pontos ? pontos.findIndex(([x, y]) => y * fase.w + x === p) : -1;

export function versao(fase: Fase, e: Estado, p: number, iluminada: boolean, r: Regras = {}): Terreno {
  const planta = r.semPlanta ? -1 : em(fase, fase.json.plantas, p);
  const poco = em(fase, fase.json.poco, p);
  if (poco >= 0 && e.cheia) return e.balsas.includes(p) ? '.' : '_';
  const luz = r.soCamada ? r.soCamada === 'luz' : iluminada;
  const cheio = luz ? e.cheioLuz : e.cheioBreu;
  if (cheio.includes(p)) return '.';
  const t = (luz ? fase.luz : fase.breu)[p]!;
  // Planta crescida: fecha o chão e faz ponte sobre o vão.
  if (planta >= 0 && e.plantas[planta] === 2) return t === '_' ? '.' : '#';
  if (e.quebrado.includes(p)) return t === 'p' || fase.luz[p] === 'p' ? '.' : '_';
  return t === 'p' ? '#' : t;
}

export function portaFechada(e: Estado, t: Terreno): boolean {
  return (t === 'A' && !e.portas.a) || (t === 'B' && !e.portas.b);
}

export function caixaEm(e: Estado, p: number): number {
  return e.caixas.indexOf(p);
}

export function quietoEm(e: Estado, p: number): number {
  return e.quietos.findIndex((q) => q.pos === p);
}

/** Qualquer coisa que ocupa a célula. */
/** Lampião solto, sino: coisas que também ocupam casa. */
export function sinoEm(fase: Fase, p: number): boolean {
  return em(fase, fase.json.sinos, p) >= 0;
}

export function objetoEm(e: Estado, p: number): boolean {
  return (
    caixaEm(e, p) >= 0 || quietoEm(e, p) >= 0 || e.olhos.includes(p) || e.mariposas.includes(p) || e.lanternas.includes(p) || e.espelhos.includes(p) ||
    e.eco === p || e.bois.some((b) => b.pos === p) || e.ceras.some((c) => c.pos === p)
  );
}

/** Algo que a luz e o voo de Vaga não atravessam, dada a versão `t` da célula. */
export function opaco(e: Estado, p: number, t: Terreno): boolean {
  return t === '#' || t === 'c' || portaFechada(e, t) || objetoEm(e, p);
}

/**
 * Células iluminadas. A propagação usa a versão ILUMINADA de cada célula:
 * o que a luz alcança já está, por definição, iluminado, então não há ciclo.
 */
export function calcularLuz(fase: Fase, e: Estado, r: Regras = {}): boolean[] {
  const n = fase.w * fase.h;
  const lit = new Array<boolean>(n).fill(false);
  const passa = (p: number): boolean => {
    const t = versao(fase, e, p, p !== e.giz, r);
    if (t === '#' || t === 'c' || portaFechada(e, t)) return false;
    return r.semSombra ? true : !objetoEm(e, p);
  };
  const acender = (fonte: number, raio: number): void => {
    const fx = fonte % fase.w;
    const fy = Math.floor(fonte / fase.w);
    const alcance = new Set<number>([fonte]);
    lit[fonte] = true;
    for (let d = 1; d <= raio; d++) {
      for (let dy = -d; dy <= d; dy++) {
        for (const dx of dy === -d || dy === d ? [0] : [-(d - Math.abs(dy)), d - Math.abs(dy)]) {
          const x = fx + dx;
          const y = fy + dy;
          if (x < 0 || y < 0 || x >= fase.w || y >= fase.h) continue;
          const anteriores: number[] = [];
          if (dx !== 0) anteriores.push(y * fase.w + x - Math.sign(dx));
          if (dy !== 0) anteriores.push((y - Math.sign(dy)) * fase.w + x);
          if (anteriores.some((a) => alcance.has(a) && (a === fonte || passa(a)))) {
            alcance.add(y * fase.w + x);
            lit[y * fase.w + x] = true;
          }
        }
      }
    }
  };
  // Mariposa pousada na Vaga abafa a luz.
  // Dentro de um lampião solto a Vaga ilumina um passo a mais.
  const naLanterna = e.vaga >= 0 && e.lanternas.includes(e.vaga);
  if (e.vaga !== -2 && (e.vaga < 0 || !e.mariposas.includes(e.vaga))) acender(posVaga(e), e.pavio ? 1 : RAIO_VAGA + (naLanterna ? 1 : 0));
  if (e.chama > 0) acender(e.nina, RAIO_VAGA);
  for (const l of fase.json.lampioes ?? []) acender(l.em[1] * fase.w + l.em[0], l.raio);
  for (const p of e.lanternas) if (p >= 0) acender(p, RAIO_LANTERNA);
  if (!r.semFacho) for (const f of fase.json.fachos ?? []) for (const p of facho(fase, e, f.em[1] * fase.w + f.em[0], f.d, r)) lit[p] = true;
  if (e.giz >= 0) lit[e.giz] = false;
  return lit;
}

/** Células que o facho percorre; a última é o que o barrou (ele também fica aceso). */
export function facho(fase: Fase, e: Estado, origem: number, direcao: number, r: Regras = {}): number[] {
  const caminho = [origem];
  let p = origem;
  let d = direcao;
  for (let i = 0; i < 40; i++) {
    p = vizinho(fase, p, d);
    if (p < 0) break;
    caminho.push(p);
    const m = e.espelhos.indexOf(p);
    if (m >= 0) {
      // "/" troca cima↔direita e baixo↔esquerda; "\" troca cima↔esquerda e baixo↔direita.
      d = (fase.json.espelhos![m]!.tipo === '/' ? [1, 0, 3, 2] : [3, 2, 1, 0])[d]!;
      continue;
    }
    const t = versao(fase, e, p, true, r);
    if (t === '#' || t === 'c' || portaFechada(e, t) || objetoEm(e, p)) break;
  }
  return caminho;
}

/** Terreno real de todas as células, com a luz atual. */
export function mundo(fase: Fase, e: Estado, r: Regras = {}): { lit: boolean[]; terreno: Terreno[] } {
  const lit = calcularLuz(fase, e, r);
  return { lit, terreno: lit.map((l, p) => versao(fase, e, p, l, r)) };
}
