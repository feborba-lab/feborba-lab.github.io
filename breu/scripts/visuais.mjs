/** Fase 1 nos três visuais, a partir da página única de comparação. */
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const dir = '/tmp/claude-0/s/121861168938/scratchpad';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 720 }, deviceScaleFactor: 2, hasTouch: true, locale: 'pt-BR' });
page.on('pageerror', (e) => console.log(String(e)));
page.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await page.goto('file://' + resolve('dist-single/breu.html'));
await page.waitForSelector('body.pronto');
await page.evaluate((n) => {
  document.getElementById('tela').hidden = true;
  window.breu.jogo.abrir(n, false);
}, Number(process.argv[2] ?? 1));
for (const nome of ['tinta2', 'bordado', 'vitral']) {
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${dir}/v-${nome}.png` });
  // A mesma sala depois de duas jogadas, com o Olho acordado.
  await page.evaluate(() => {
    const j = window.breu.jogo;
    j.andar(0);
    j.tocar(2 * 5 + 2);
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${dir}/v-${nome}-2.png` });
  await page.evaluate(() => window.breu.jogo.reiniciar());
  await page.click('#visual');
}
await browser.close();
