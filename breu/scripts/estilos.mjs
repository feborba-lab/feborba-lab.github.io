/** A mesma sala nos três estilos, no começo e com a Vaga afastada (precisa do `npm run dev`). */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const dir = 'test-results/estilos';
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const estilo of ['tinta', 'papel', 'nanquim']) {
  const page = await browser.newPage({ viewport: { width: 390, height: 720 }, deviceScaleFactor: 2, hasTouch: true, locale: 'pt-BR' });
  page.on('pageerror', (e) => console.log(estilo, String(e)));
  page.on('console', (m) => m.type() === 'error' && console.log(estilo, m.text()));
  await page.goto(`http://localhost:5175/?estilo=${estilo}`);
  await page.waitForSelector('body.pronto');
  await page.evaluate(() => {
    document.getElementById('tela').hidden = true;
    window.breu.jogo.abrir(10, false);
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${dir}/${estilo}-1.png` });
  // Empurra a caixa e manda a Vaga para longe.
  await page.evaluate(async () => {
    const j = window.breu.jogo;
    for (const d of [1, 0, 3]) j.andar(d);
    j.tocar(4 * 7 + 1);
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${dir}/${estilo}-2.png` });
  await page.close();
}
await browser.close();
