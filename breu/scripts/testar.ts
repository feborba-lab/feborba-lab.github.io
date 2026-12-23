/** Bancada de projeto: `node scripts/testar.ts 3 6 9` mostra solução, atalhos e sobras. */
import { readFileSync } from 'node:fs';
import { lerFase } from '../src/core/level.ts';
import { escrever, sobras, verificar } from '../src/solver/solve.ts';

for (const n of process.argv.slice(2)) {
  const fase = lerFase(JSON.parse(readFileSync(new URL(n.startsWith('r') ? `../rascunhos/${n.slice(1).padStart(3, '0')}.json` : `../src/levels/${n.padStart(3, '0')}.json`, import.meta.url), 'utf8')));
  const v = verificar(fase, true);
  const s = v.principal.solucao;
  console.log(`== ${n} ${fase.json.nome.pt}: ${v.ok ? 'ok' : 'ERRO'} | ${s?.length ?? '-'} passos | ${v.principal.explorados} estados, ${v.principal.becos} becos`);
  if (s) {
    console.log('   ' + s.map((a) => escrever(fase, a)).join(' '));
    const x = sobras(fase, s);
    if (x.pecas.length) console.log('   peças sem função: ' + x.pecas.join(' '));
    if (x.casas.length) console.log('   casas sem função na solução: ' + x.casas.join('  '));
  }
  for (const p of v.problemas) console.log('   ' + p);
}
