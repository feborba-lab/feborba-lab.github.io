/** Jogo em texto para o crítico de puzzle: mostra a sala sem nome, ideia, dicas ou solução. */
import { readFileSync } from 'node:fs';
import { lerFase } from '../src/core/level.ts';
import { estadoInicial, passo } from '../src/core/step.ts';
import type { Acao, Estado, Fase } from '../src/core/types.ts';
import { mundo, posVaga, versao } from '../src/core/world.ts';

const [num, ...jogadas] = process.argv.slice(2);
// `r11` abre um rascunho, que ainda não está no jogo.
const n = String(num);
const pasta = n.startsWith('r') ? '../rascunhos' : '../src/levels';
const arquivo = new URL(`${pasta}/${n.replace('r', '').padStart(3, '0')}.json`, import.meta.url);
const fase = lerFase(JSON.parse(readFileSync(arquivo, 'utf8')));

function lerJogada(j: string): Acao {
  const d = 'URDL'.indexOf(j.toUpperCase());
  if (d >= 0) return { t: 'andar', d: d as 0 | 1 | 2 | 3 };
  if (j.toUpperCase() === 'C') return { t: 'chamar' };
  if (j.toUpperCase() === 'W') return { t: 'esperar' };
  const k = /^P([URDL])?(?:(\d+),(\d+))?$/i.exec(j);
  if (k) {
    if (k[1]) return { t: 'poder', d: 'URDL'.indexOf(k[1].toUpperCase()) as 0 | 1 | 2 | 3 };
    return k[2] ? { t: 'poder', p: Number(k[3]) * fase.w + Number(k[2]) } : { t: 'poder' };
  }
  const m = /^V(\d+),(\d+)$/i.exec(j);
  if (!m) throw new Error(`jogada desconhecida: ${j}`);
  return { t: 'vaga', p: Number(m[2]) * fase.w + Number(m[1]) };
}

function desenhar(f: Fase, e: Estado): string {
  const { lit, terreno } = mundo(f, e);
  const lampioes = (f.json.lampioes ?? []).map((l) => l.em[1] * f.w + l.em[0]);
  const linha = (y: number, celula: (p: number) => string): string =>
    Array.from({ length: f.w }, (_, x) => celula(y * f.w + x)).join(' ');
  const agora = (p: number): string => {
    if (p === e.nina) return 'N';
    if (e.vaga >= 0 && p === posVaga(e)) return 'V';
    const q = e.quietos.find((x) => x.pos === p);
    if (q) return q.estatua ? 'E' : 'Q';
    if (e.olhos.includes(p)) return 'O';
    if (e.mariposas.includes(p)) return 'M';
    if (e.lanternas.includes(p)) return 'I';
    if (e.eco === p) return 'n';
    if (e.bois.some((b) => b.pos === p)) return 'K';
    if (e.ceras.some((c) => c.pos === p)) return 'X';
    const m = e.espelhos.indexOf(p);
    if (m >= 0) return f.json.espelhos![m]!.tipo;
    if ((f.json.alavancas ?? []).some((l, i) => l.em[1] * f.w + l.em[0] === p && !e.alavancas[i])) return 'i';
    if ((f.json.alavancas ?? []).some((l) => l.em[1] * f.w + l.em[0] === p)) return 'j';
    const fa = (f.json.fachos ?? []).find((l) => l.em[1] * f.w + l.em[0] === p);
    if (fa) return '^}v{'[fa.d]!;
    if ((f.json.passagens ?? []).flat().some((x) => x[1] * f.w + x[0] === p)) return 'H';
    if (e.caixas.includes(p)) return terreno[p] === '#' ? 'x' : 'B';
    if (lampioes.includes(p)) return 'L';
    if ((terreno[p] === 'A' && e.portas.a) || (terreno[p] === 'B' && e.portas.b)) return '=';
    return terreno[p]!;
  };
  const outra = (p: number): string => {
    const o = versao(f, e, p, !lit[p]);
    return o === terreno[p] ? ' ' : o;
  };
  const cab = Array.from({ length: f.w }, (_, x) => x).join(' ');
  const larg = Math.max(cab.length, 9) + 3;
  return [
    `     ${'AGORA'.padEnd(larg)}${'ACESO(*)'.padEnd(larg)}OUTRA VERSÃO (só onde difere)`,
    `     ${cab.padEnd(larg)}${cab.padEnd(larg)}${cab}`,
    ...Array.from({ length: f.h }, (_, y) =>
      `y=${y}  ${linha(y, agora).padEnd(larg)}${linha(y, (p) => (lit[p] ? '*' : '-')).padEnd(larg)}${linha(y, outra)}`),
    e.vaga === -2 ? 'Vaga não está aqui.' : e.vaga < 0 ? 'Vaga está junto de Nina.' : 'Vaga está separada (V).',
  ].join('\n');
}

let e = estadoInicial(fase);
const notas: string[] = [];
jogadas.forEach((j, i) => {
  const r = passo(fase, e, lerJogada(j));
  if (r.estado === e) notas.push(`jogada ${i + 1} (${j}): não é possível`);
  for (const ev of r.eventos)
    if (['caiu', 'morreu', 'porta', 'venceu', 'quebrou', 'alavanca'].includes(ev.t)) notas.push(`jogada ${i + 1} (${j}): ${JSON.stringify(ev)}`);
  e = r.estado;
});
console.log('Legenda: # parede, . chão, _ vazio, > escada, a placa, A porta (= aberta), N Nina, V Vaga, B caixa, x caixa guardada, L lampião, r chão rachado, Q/E/O/M criaturas e figuras (descubra o que fazem). I, / \\, i/j, ^ } v { são objetos (descubra o que fazem). K, X, n criaturas (descubra). c cortina, s/z furos no chão, p pilar. H escada entre andares (pisar leva à outra ponta). A escada > só vale com a Vaga junto. P, P U/R/D/L ou P2,3 = usar o poder da sala, se houver. W = esperar; andar contra um objeto é uma forma de usá-lo.');
console.log(desenhar(fase, e));
if (fase.json.poder)
  console.log(`Há um botão de poder nesta sala: ${['fio', 'cantiga', 'eco'].includes(fase.json.poder) ? 'PU, PR, PD ou PL (precisa de direção)' : fase.json.poder === 'giz' ? 'Px,y (precisa de casa)' : 'P'}. Ele só funciona quando há o que fazer.`);
if (e.bois.some((b) => b.rumo >= 0)) console.log(`O K abaixou a cabeça, virado para ${['cima', 'a direita', 'baixo', 'a esquerda'][e.bois.find((b) => b.rumo >= 0)!.rumo]}.`);
console.log(notas.join('\n') || 'sem acontecimentos');
console.log(`estado: ${e.status}`);
