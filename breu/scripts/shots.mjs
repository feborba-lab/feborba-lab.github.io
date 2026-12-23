/** Capturas em tamanho de celular. `npm run shots -- [fases...]` (precisa do `npm run dev` ligado). */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const url = process.env.URL ?? 'http://localhost:5175/';
const dir = process.env.DIR ?? 'test-results/shots';
const fases = process.argv.slice(2).map(Number);
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, locale: 'pt-BR' });
const erros = [];
page.on('console', (m) => {
  // O Chromium sem placa de vídeo reclama da própria captura de tela; não é do jogo.
  if ((m.type() === 'error' || m.type() === 'warning') && !m.text().includes('GPU stall')) erros.push(m.text());
});
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(url);
await page.waitForSelector('body.pronto');
await page.waitForTimeout(600);
if (!fases.length) await page.screenshot({ path: `${dir}/titulo.png` });
for (const n of fases.length ? fases : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
  await page.evaluate((n) => { document.getElementById('tela').hidden = true; window.breu.jogo.abrir(n, false); }, n);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${dir}/fase-${String(n).padStart(3, '0')}.png` });
}
console.log(erros.length ? 'ERROS:\n' + erros.join('\n') : 'sem erros no console');
await browser.close();
