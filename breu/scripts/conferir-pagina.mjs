/** Abre a página única num celular simulado e joga todos os andares pela solução mais curta. */
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { lerFase } from '../src/core/level.ts';
import { resolver } from '../src/solver/solve.ts';
import { readFileSync } from 'node:fs';

const ate = Number(process.argv[2] ?? 5);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 720 }, deviceScaleFactor: 2, hasTouch: true, locale: 'pt-BR' });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
await page.addInitScript(() => localStorage.setItem('breu-2', JSON.stringify({ cenas: ['abertura', 'voz', 'cacador', 'reencontro', 'sino', 'estrela', 'raizes', 'mar', 'volta', 'final'], avisos: Array.from({ length: 101 }, (_, i) => i) })));
await page.goto('file://' + resolve('dist-single/breu.html'));
await page.waitForSelector('body.pronto');
await page.screenshot({ path: '/tmp/claude-0/s/121861168938/scratchpad/pagina-titulo.png' });
for (let n = 1; n <= ate; n++) {
  const fase = lerFase(JSON.parse(readFileSync(`src/levels/${String(n).padStart(3, '0')}.json`, 'utf8')));
  const acoes = resolver(fase).solucao;
  await page.evaluate((n) => {
    document.getElementById('tela').hidden = true;
    window.breu.jogo.abrir(n, false);
  }, n);
  await page.waitForTimeout(900);
  await page.waitForFunction(() => !window.breu.cena.raptando); // a cena do andar 16 segura a entrada
  await page.screenshot({ path: `/tmp/claude-0/s/121861168938/scratchpad/pagina-${n}.png` });
  for (const a of acoes) {
    await page.evaluate((a) => window.breu.jogo.agir(a), a);
    await page.waitForTimeout(90);
  }
  console.log(n, await page.evaluate(() => window.breu.jogo.estado.status));
}
console.log('erros:', erros.length ? erros : 'nenhum');
await browser.close();
