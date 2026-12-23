/** `npm run solve [n]`: prova as fases, mostra a solução e, sem argumento, escreve o relatório. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { lerFase } from '../core/level.ts';
import { escrever, verificar } from './solve.ts';

const dir = new URL('../levels/', import.meta.url);
const so = Number(process.argv[2] ?? 0);
const linhas: string[] = [];
let falhas = 0;
for (const nome of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const fase = lerFase(JSON.parse(readFileSync(new URL(nome, dir), 'utf8')));
  if (so && fase.json.id !== so) continue;
  const v = verificar(fase, true);
  const s = v.principal;
  const passos = s.solucao?.length ?? 0;
  if (!v.ok) falhas++;
  console.log(
    `${v.ok ? 'ok  ' : 'ERRO'} ${String(fase.json.id).padStart(3)} ${fase.json.nome.pt} — ${passos} passos, ${s.explorados} estados, ${s.becos} becos, ${s.mortes} mortes`,
  );
  if (s.solucao) console.log('     ' + s.solucao.map((a) => escrever(fase, a)).join(' '));
  for (const p of v.problemas) console.log('     ' + p);
  linhas.push(
    `| ${fase.json.id} | ${fase.json.nome.pt} | ${passos} | ${s.explorados} | ${s.becos} | ${s.mortes} | ${fase.json.respiro ? 'respiro' : fase.json.principal.join(', ')} | ${v.ok ? 'ok' : v.problemas.join('; ')} |`,
  );
}
if (!so) {
  writeFileSync(
    new URL('../../docs/RELATORIO-SOLVER.md', import.meta.url),
    [
      '# Relatório do solucionador',
      '',
      'Gerado por `npm run solve`. "Becos": posições vivas de onde não dá mais para vencer (o jogador precisa desfazer).',
      '',
      '| Fase | Nome | Passos mínimos | Estados | Becos | Ações mortais | Sem isto é impossível | Situação |',
      '|---:|---|---:|---:|---:|---:|---|---|',
      ...linhas,
      '',
    ].join('\n'),
  );
}
if (falhas) process.exit(1);
