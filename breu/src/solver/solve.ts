/** Busca em largura sobre o núcleo. */
import { acoes, estadoInicial, passo } from '../core/step.ts';
import type { Acao, Estado, Fase, Mecanica, Regras } from '../core/types.ts';

export function chave(e: Estado, ritmo = false): string {
  const q = e.quietos.map((x) => `${x.pos}${x.estatua ? 'e' : x.acordando ? 'a' : 'v'}`).sort();
  return `${e.nina},${e.vaga},${e.caixas.slice().sort((a, b) => a - b)},${q},${e.olhos},${e.mariposas.slice().sort((a, b) => a - b)},${e.quebrado},${e.lanternas},${e.espelhos},${e.alavancas.map(Number)},${e.cheioLuz},${e.cheioBreu},${+e.portas.a}${+e.portas.b},${e.bois.map((b) => `${b.pos}.${b.rumo}.${b.tonto}`)},${e.ceras.map((c) => `${c.pos}.${c.gotas}`)},${+e.pavio}${+e.sombra},${e.giz},${e.eco},${e.plantas},${+e.cheia},${e.balsas},${e.palitos}.${e.chama},${e.soando}.${e.eco_sino},${ritmo ? e.turno % 2 : 0}`;
}

export interface Solucao {
  solucao: Acao[] | null;
  explorados: number;
  /** Estados vivos de onde não há mais como vencer (só com `completo`). */
  becos: number;
  /** Ações que levam à morte. */
  mortes: number;
  estourou: boolean;
}

interface No {
  e: Estado;
  pai: number;
  acao: Acao | null;
  prof: number;
}

export function resolver(fase: Fase, r: Regras = {}, completo = false, limite = 1_000_000): Solucao {
  const inicio = estadoInicial(fase, r);
  const ritmo = [...fase.luz, ...fase.breu].some((t) => t === 's' || t === 'z');
  const nos: No[] = [{ e: inicio, pai: -1, acao: null, prof: 0 }];
  const visto = new Map<string, number>([[chave(inicio, ritmo), 0]]);
  const antes: number[][] = [[]];
  const vitorias: number[] = [];
  let mortes = 0;
  let melhor = inicio.status === 'venceu' ? 0 : -1;
  for (let i = 0; i < nos.length; i++) {
    const no = nos[i]!;
    if (no.e.status !== 'jogando') continue;
    if (nos.length > limite) return { solucao: null, explorados: nos.length, becos: 0, mortes, estourou: true };
    for (const a of acoes(fase, no.e, r)) {
      const { estado } = passo(fase, no.e, a, r);
      if (estado === no.e) continue;
      if (estado.status === 'morreu') {
        mortes++;
        continue;
      }
      const k = chave(estado, ritmo);
      let j = visto.get(k);
      if (j === undefined) {
        j = nos.length;
        visto.set(k, j);
        nos.push({ e: estado, pai: i, acao: a, prof: no.prof + 1 });
        antes.push([]);
        if (estado.status === 'venceu') {
          vitorias.push(j);
          if (melhor < 0) melhor = j;
        }
      }
      antes[j]!.push(i);
    }
    if (!completo && melhor >= 0) break;
  }
  let solucao: Acao[] | null = null;
  if (melhor >= 0) {
    solucao = [];
    for (let i = melhor; nos[i]!.acao; i = nos[i]!.pai) solucao.unshift(nos[i]!.acao!);
  }
  let becos = 0;
  if (completo) {
    const vivos = new Set<number>(vitorias);
    const fila = [...vitorias];
    while (fila.length) for (const p of antes[fila.pop()!]!) if (!vivos.has(p)) (vivos.add(p), fila.push(p));
    becos = nos.length - vivos.size;
  }
  return { solucao, explorados: nos.length, becos, mortes, estourou: false };
}

/** Variações do mundo com a mecânica desligada: em todas a fase deve ficar impossível. */
export const DESLIGAR: Record<Mecanica, Regras[]> = {
  vaga: [{ semVaga: true }],
  duplas: [{ soCamada: 'luz' }, { soCamada: 'breu' }],
  caixa: [{ semEmpurrar: true }],
  placa: [{ semPlaca: true }],
  sombra: [{ semSombra: true }],
  quieto: [{ semQuieto: true }],
  alavanca: [{ semAlavanca: true }],
  facho: [{ semFacho: true }],
  poder: [{ semPoder: true }],
  boi: [{ semBoi: true }],
  cera: [{ semCera: true }],
  planta: [{ semPlanta: true }],
  mare: [{ semMare: true }],
  sino: [{ semSino: true }],
  lanterna: [{ semLanterna: true }],
};

export interface Veredito {
  ok: boolean;
  problemas: string[];
  principal: Solucao;
}

export function verificar(fase: Fase, completo = false): Veredito {
  const principal = resolver(fase, {}, completo);
  const problemas: string[] = [];
  if (principal.estourou) problemas.push('limite de estados estourado');
  else if (!principal.solucao) problemas.push('sem solução');
  else if (principal.solucao.length === 0) problemas.push('já começa vencida');
  if (!fase.json.respiro) {
    for (const m of fase.json.principal) {
      for (const regras of DESLIGAR[m]) {
        const s = resolver(fase, regras);
        if (s.solucao) problemas.push(`atalho: vence sem "${m}" (${JSON.stringify(regras)}) em ${s.solucao.length} passos`);
        if (s.estourou) problemas.push(`atalho não provado para "${m}"`);
      }
    }
  }
  return { ok: problemas.length === 0, problemas, principal };
}

export function escrever(fase: Fase, a: Acao): string {
  if (a.t === 'andar') return '↑→↓←'[a.d]!;
  if (a.t === 'vaga') return `V(${a.p % fase.w},${Math.floor(a.p / fase.w)})`;
  if (a.t === 'poder') return a.d !== undefined ? `P${'↑→↓←'[a.d]}` : a.p !== undefined ? `P(${a.p % fase.w},${Math.floor(a.p / fase.w)})` : 'P';
  return a.t === 'chamar' ? 'C' : '.';
}

/**
 * O que não faz falta: peças e casas cuja remoção deixa a solução mais curta
 * funcionando igual. Serve para enxugar salas; não reprova a fase.
 */
export function sobras(fase: Fase, solucao: Acao[]): { pecas: string[]; casas: string[] } {
  const vence = (f: Fase): boolean => {
    let e = estadoInicial(f);
    for (const a of solucao) {
      const r = passo(f, e, a);
      if (r.estado === e) return false;
      e = r.estado;
    }
    return e.status === 'venceu';
  };
  const pecas: string[] = [];
  for (const tipo of ['caixas', 'lampioes', 'quietos', 'olhos', 'mariposas', 'lanternas', 'espelhos', 'bois', 'ceras'] as const) {
    (fase.json[tipo] ?? []).forEach((_, i) => {
      const json = { ...fase.json, [tipo]: fase.json[tipo]!.filter((__, j) => j !== i) };
      const sem = { ...fase, json };
      // Um obstáculo tem função se, sem ele, existe caminho mais curto.
      if (vence(sem) && resolver(sem).solucao?.length === solucao.length) pecas.push(`${tipo}[${i}]`);
    });
  }
  const casas: string[] = [];
  const ocupadas = new Set(
    [fase.json.nina, ...(typeof fase.json.vaga === 'string' ? [] : [fase.json.vaga]), ...(fase.json.caixas ?? [])].map(([x, y]) => y * fase.w + x),
  );
  for (let p = 0; p < fase.w * fase.h; p++) {
    if (ocupadas.has(p) || (fase.luz[p] === '#' && fase.breu[p] === '#')) continue;
    const luz = fase.luz.slice();
    const breu = fase.breu.slice();
    luz[p] = breu[p] = '#';
    if (vence({ ...fase, luz, breu })) casas.push(`${p % fase.w},${Math.floor(p / fase.w)}`);
  }
  return { pecas, casas };
}
