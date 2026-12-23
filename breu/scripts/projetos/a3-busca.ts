/**
 * Ajuste por vizinhança para o ato 3: parte de sorteios e muda uma peça por vez.
 * `TEMPO=60 SAIDA=x.json node scripts/projetos/a3-busca.ts scripts/projetos/a3-41.ts`
 */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { lerFase } from '../../src/core/level.ts';
import { acoes, estadoInicial, passo } from '../../src/core/step.ts';
import type { Fase, FaseJSON, Regras } from '../../src/core/types.ts';
import { chave, DESLIGAR, escrever, resolver, sobras } from '../../src/solver/solve.ts';

const p = await import(pathToFileURL(process.argv[2]!).href);
const fim = Date.now() + Number(process.env.TEMPO ?? 60) * 1000;
const LIMITE = Number(process.env.LIMITE ?? 6_000);
const vagas: { nome: string; opcoes: unknown[]; aplicar: (f: FaseJSON, v: never) => void }[] = p.vagas;

function montar(g: number[]): Fase | null {
  const f = JSON.parse(JSON.stringify(p.base)) as FaseJSON;
  vagas.forEach((v, i) => v.aplicar(f, v.opcoes[g[i]!] as never));
  const pos = [
    f.nina, ...(typeof f.vaga === 'string' ? [] : [f.vaga]), ...(f.caixas ?? []), ...(f.quietos ?? []), ...(f.olhos ?? []),
    ...(f.mariposas ?? []), ...(f.bois ?? []), ...(f.espelhos ?? []).map((m) => m.em), ...(f.alavancas ?? []).map((m) => m.em),
  ];
  if (new Set(pos.map(String)).size !== pos.length) return null;
  if (pos.some(([x, y]) => (f.luz[y]![x] ?? '#') === '#' && (f.breu[y]![x] ?? '#') === '#')) return null;
  if ((f.poco ?? []).length !== new Set((f.poco ?? []).map(String)).size) return null;
  for (const q of f.fachos ?? []) if (f.luz[q.em[1]]?.[q.em[0]] !== '#' || f.breu[q.em[1]]?.[q.em[0]] !== '#') return null;
  const molhado = [...(f.poco ?? []), ...(f.alavancas ?? []).map((m) => m.em)];
  if ((f.poco ?? []).some(([x, y]) => f.luz[y]![x] === '#' || f.breu[y]![x] === '#')) return null;
  if (new Set(molhado.map(String)).size !== molhado.length) return null;
  const fase = lerFase(f);
  const e = estadoInicial(fase);
  if (e.cheioLuz.length || e.cheioBreu.length || e.status !== 'jogando') return null;
  return fase;
}

/** Sem solução, a nota diz o quanto se chegou perto (porta aberta, altura alcançada). */
function explorar(fase: Fase): { n: number; perto: number } {
  const ini = estadoInicial(fase);
  const fila = [{ e: ini, d: 0 }];
  const visto = new Set([chave(ini)]);
  let topo = fase.h;
  let porta = 0;
  for (let i = 0; i < fila.length && fila.length < LIMITE; i++) {
    const { e, d } = fila[i]!;
    for (const a of acoes(fase, e)) {
      const { estado } = passo(fase, e, a);
      if (estado === e || estado.status === 'morreu') continue;
      if (estado.status === 'venceu') return { n: d + 1, perto: 0 };
      const k = chave(estado);
      if (visto.has(k)) continue;
      visto.add(k);
      topo = Math.min(topo, Math.floor(estado.nina / fase.w));
      if (estado.portas.a) porta = 1;
      fila.push({ e: estado, d: d + 1 });
    }
  }
  return { n: 0, perto: porta * 3 + (fase.h - topo) };
}

interface Nota { nota: number; fase?: Fase; info?: string }
const memo = new Map<string, Nota>();
function avaliar(g: number[]): Nota {
  const k = g.join();
  let r = memo.get(k);
  if (r) return r;
  r = { nota: -1 };
  memo.set(k, r);
  const fase = montar(g);
  if (!fase) return r;
  const { n, perto } = explorar(fase);
  if (!n) return (r.nota = perto), r;
  const min = p.min ?? 4;
  const max = p.max ?? 30;
  let falhas = 0;
  let atalho = 0;
  if (!fase.json.respiro)
    for (const m of fase.json.principal)
      for (const regras of DESLIGAR[m] as Regras[]) {
        const s = resolver(fase, regras, false, LIMITE);
        if (s.solucao || s.estourou) (falhas++, (atalho += s.solucao?.length ?? 0));
      }
  if (falhas) return (r.nota = 100 - falhas * 10 + Math.min(atalho, 9) / 10), r;
  if (n < min || n > max) return (r.nota = 150 - Math.abs(n - (n < min ? min : max))), r;
  const v = resolver(fase, {}, true, 90_000);
  if (v.estourou || !v.solucao || (p.semBecos && !process.env.BECOS && v.becos)) return (r.nota = 160), r;
  const s = v.solucao;
  const sobra = sobras(fase, s);
  if (sobra.pecas.length) return (r.nota = 170 - sobra.pecas.length), r;
  const nota = 200 + n + Math.min(v.becos / 40, 3) + Math.min(v.mortes / 40, 2) - sobra.casas.length * 0.7;
  return Object.assign(r, { nota, fase, info: `${n} passos, ${v.explorados} estados, ${v.becos} becos, sem função ${sobra.casas.length}\n    ${s.map((a) => escrever(fase, a)).join(' ')}` });
}

const sorteio = (n: number) => Math.floor(Math.random() * n);
let melhor: Nota = { nota: -2 };
while (Date.now() < fim) {
  let g = vagas.map((v) => sorteio(v.opcoes.length));
  let atual = avaliar(g);
  for (let parado = 0; parado < 300 && Date.now() < fim; parado++) {
    const h = g.slice();
    for (let k = 1 + (Math.random() < 0.35 ? 1 : 0); k > 0; k--) {
      const i = sorteio(vagas.length);
      h[i] = sorteio(vagas[i]!.opcoes.length);
    }
    const novo = avaliar(h);
    if (novo.nota >= atual.nota) {
      if (novo.nota > atual.nota) parado = 0;
      g = h;
      atual = novo;
    }
    if (atual.nota > melhor.nota) {
      melhor = atual;
      if (melhor.fase && process.env.SAIDA) writeFileSync(process.env.SAIDA, JSON.stringify(melhor.fase.json) + '\n');
    }
  }
}
console.log(`${memo.size} avaliadas, melhor nota ${melhor.nota.toFixed(1)}`);
console.log(melhor.info ?? '-');
