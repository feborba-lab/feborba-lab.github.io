// Gera os ícones PNG do app a partir dos SVG (usa o Chromium do Playwright). Uso: npm run icons
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = join(import.meta.dirname, '..', 'public', 'icons');
const alvos = [
  ['icon.svg', 'icon-192.png', 192],
  ['icon.svg', 'icon-512.png', 512],
  ['icon.svg', 'apple-touch-icon.png', 180],
  ['maskable.svg', 'icon-maskable-512.png', 512],
];
const browser = await chromium.launch();
for (const [svg, png, tam] of alvos) {
  const page = await browser.newPage({ viewport: { width: tam, height: tam } });
  const conteudo = readFileSync(join(raiz, svg), 'utf8');
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${tam}px;height:${tam}px}</style>${conteudo}`);
  await page.screenshot({ path: join(raiz, png), omitBackground: true });
  await page.close();
}
await browser.close();
console.log('ícones gerados');
