/**
 * Bancada de ajuste: a sala e a ideia são desenhadas à mão; aqui só se testa onde
 * cada peça fica melhor. Não gera salas. `node scripts/ajustar.ts scripts/projetos/x.ts`
 *
 * Um projeto exporta `base` (FaseJSON) e `vagas`: listas de opções, cada uma com
 * uma função que aplica a escolha numa cópia da base.
 */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { lerFase } from '../src/core/level.ts';
import { estadoInicial } from '../src/core/step.ts';
import type { FaseJSON, Ponto } from '../src/core/types.ts';
import { escrever, resolver, sobras, verificar } from '../src/solver/solve.ts';

interface Projeto {
  base: FaseJSON;
  vagas: { nome: string; opcoes: unknown[]; aplicar: (f: FaseJSON, v: never) => void }[];
  min?: number;
  max?: number;
  /** Lições: nenhuma jogada pode deixar a sala sem saída. */
  semBecos?: boolean;
}

const p = (await import(pathToFileURL(process.argv[2]!).href)) as Projeto;
const achados: { nota: number; texto: string; f: FaseJSON }[] = [];
let testadas = 0;
// SALTO=n testa uma em cada n combinações; TEMPO=s para e mostra o que achou.
const salto = Number(process.env.SALTO ?? 1);
const fim = Date.now() + Number(process.env.TEMPO ?? 1e9) * 1000;

function ocupadas(f: FaseJSON): Ponto[] {
  return [
    f.nina,
    ...(typeof f.vaga === 'string' ? [] : [f.vaga]),
    ...(f.caixas ?? []),
    ...(f.quietos ?? []),
    ...(f.olhos ?? []),
    ...(f.mariposas ?? []),
    ...(f.lanternas ?? []),
    ...(f.bois ?? []),
    ...(f.ceras ?? []),
    ...(f.espelhos ?? []).map((m) => m.em),
    ...(f.alavancas ?? []).map((m) => m.em),
    ...(f.fachos ?? []).map((m) => m.em),
  ];
}

function avaliar(f: FaseJSON, escolhas: string[]): void {
  const pos = ocupadas(f);
  // Duas peças na mesma casa, ou peça em casa que não é chão em nenhuma versão.
  if (new Set(pos.map(String)).size !== pos.length) return;
  if (pos.some(([x, y]) => (f.luz[y]?.[x] ?? '#') === '#' && (f.breu[y]?.[x] ?? '#') === '#' && !(f.fachos ?? []).some((q) => q.em[0] === x && q.em[1] === y))) return;
  testadas++;
  const fase = lerFase(f);
  // Nada pode despencar antes da primeira jogada: o jogador não veria.
  const antes = estadoInicial(fase);
  if (antes.cheioLuz.length || antes.cheioBreu.length) return;
  const curta = resolver(fase, {}, false, 60_000);
  const n = curta.solucao?.length ?? 0;
  if (n < (p.min ?? 4) || n > (p.max ?? 30)) return;
  const v = verificar(fase, true);
  if (!v.ok || (p.semBecos && v.principal.becos)) return;
  const s = v.principal.solucao!;
  const sobra = sobras(fase, s);
  if (sobra.pecas.length) return;
  // Mais longa, com mais becos e poses enganosas, é mais interessante; casas à toa pesam contra.
  const nota = n + Math.min(v.principal.becos / 20, 4) + Math.min(v.principal.mortes / 30, 3) - sobra.casas.length * 0.4;
  achados.push({ nota, f, texto: `${n} passos, ${v.principal.explorados} estados, ${v.principal.becos} becos, sem função ${sobra.casas.length} | ${escolhas.join(' ')}\n    ${s.map((a) => escrever(fase, a)).join(' ')}` });
}

/** Monta a combinação de número `n` direto, sem percorrer as anteriores. */
function combinar(n: number): void {
  const f = JSON.parse(JSON.stringify(p.base)) as FaseJSON; // sem referências partilhadas entre as camadas
  const escolhas: string[] = [];
  for (const vaga of p.vagas) {
    const o = vaga.opcoes[n % vaga.opcoes.length];
    n = Math.floor(n / vaga.opcoes.length);
    vaga.aplicar(f, o as never);
    escolhas.push(`${vaga.nome}=${JSON.stringify(o)}`);
  }
  avaliar(f, escolhas);
}

const total = p.vagas.reduce((t, v) => t * v.opcoes.length, 1);
// Passo primo: com SALTO=1 percorre tudo em ordem; maior, espalha as amostras pelo espaço.
for (let k = 0; k * salto < total && Date.now() < fim; k++) combinar(k * salto);
achados.sort((a, b) => b.nota - a.nota);
console.log(`${testadas} variações, ${achados.length} válidas`);
for (const a of achados.slice(0, 6)) console.log(a.texto);
// SAIDA=caminho grava a melhor variação, para virar rascunho.
if (process.env.SAIDA && achados[0]) writeFileSync(process.env.SAIDA, JSON.stringify(achados[0].f, null, 2) + '\n');
