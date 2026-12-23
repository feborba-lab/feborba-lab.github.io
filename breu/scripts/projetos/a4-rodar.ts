/** Como o ajustar, mas exige também que certas variações fiquem impossíveis (`exige`). */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { lerFase } from '../../src/core/level.ts';
import { estadoInicial } from '../../src/core/step.ts';
import type { FaseJSON, Ponto } from '../../src/core/types.ts';
import { escrever, resolver, sobras, verificar } from '../../src/solver/solve.ts';

const p = (await import(pathToFileURL(resolve(process.argv[2]!)).href)) as any;
const achados: { nota: number; texto: string; f: FaseJSON }[] = [];
const total: number = p.vagas.reduce((t: number, v: any) => t * v.opcoes.length, 1);
const salto = Number(process.env.SALTO ?? 1);
const fim = Date.now() + Number(process.env.TEMPO ?? 90) * 1000;
let testadas = 0;
for (let k = 0; k * salto < total && Date.now() < fim; k++) {
  let n = k * salto;
  const f = JSON.parse(JSON.stringify(p.base)) as FaseJSON;
  const escolhas: string[] = [];
  for (const v of p.vagas) {
    const o = v.opcoes[n % v.opcoes.length];
    n = Math.floor(n / v.opcoes.length);
    v.aplicar(f, o);
    escolhas.push(`${v.nome}=${JSON.stringify(o)}`);
  }
  const pos: Ponto[] = [f.nina, ...(f.caixas ?? []), ...(f.quietos ?? []), ...(f.olhos ?? []), ...(f.lanternas ?? []), ...(f.bois ?? []), ...(f.sinos ?? []), ...(f.plantas ?? []), ...(f.espelhos ?? []).map((m) => m.em)];
  if (new Set(pos.map(String)).size !== pos.length) continue;
  if (pos.some(([x, y]) => (f.luz[y]?.[x] ?? '#') === '#' && (f.breu[y]?.[x] ?? '#') === '#')) continue;
  testadas++;
  const fase = lerFase(f);
  const antes = estadoInicial(fase);
  if (antes.status !== 'jogando' || antes.cheioLuz.length || antes.cheioBreu.length) continue;
  const s0 = resolver(fase, {}, false, 60_000).solucao;
  if (!s0 || s0.length < (p.min ?? 4) || s0.length > (p.max ?? 30)) continue;
  const v = verificar(fase, true);
  if (!v.ok || (p.semBecos && v.principal.becos)) continue;
  if ((p.exige ?? []).some((muda: (x: FaseJSON) => void) => { const g = JSON.parse(JSON.stringify(f)); muda(g); return resolver(lerFase(g)).solucao !== null; })) continue;
  const s = v.principal.solucao!;
  if (p.quer && !p.quer(fase, s)) continue;
  const sobra = sobras(fase, s);
  if (sobra.pecas.length) continue;
  const poderes = s.filter((a) => a.t === 'poder').length;
  const esperas = s.filter((a) => a.t === 'esperar').length;
  const nota = s.length + Math.min(v.principal.becos / 20, 4) + Math.min(v.principal.mortes / 8, 3) - sobra.casas.length * 0.6 - esperas * 0.5 + poderes * 0.5;
  achados.push({ nota, f, texto: `${s.length} passos, ${v.principal.explorados} est, ${v.principal.becos} becos, ${v.principal.mortes} mortes, sobra ${sobra.casas.length} | ${escolhas.join(' ')}\n    ${s.map((a) => escrever(fase, a)).join(' ')}` });
}
achados.sort((a, b) => b.nota - a.nota);
console.log(`${process.argv[2]}: ${testadas}/${total} variações, ${achados.length} válidas`);
for (const a of achados.slice(0, Number(process.env.TOP ?? 2))) console.log(a.texto);
if (process.env.SAIDA && achados[0]) writeFileSync(process.env.SAIDA, JSON.stringify(achados[0].f, null, 2) + '\n');
