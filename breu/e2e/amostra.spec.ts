/** Joga a amostra inteira com gestos de verdade: deslizar para andar, tocar para mandar a Vaga. */
import { expect, test, type Page } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { lerFase } from '../src/core/level.ts';
import { resolver } from '../src/solver/solve.ts';

const FASES = readdirSync('src/levels')
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => lerFase(JSON.parse(readFileSync(`src/levels/${f}`, 'utf8'))));

interface Breu {
  jogo: { fase: { json: { id: number } }; estado: { turno: number; status: string; nina: number; vaga: number; caixas: number[] } };
  cena: { raptando: boolean; pontoNaTela(p: number): { x: number; y: number } };
}
declare global {
  interface Window {
    breu: Breu;
  }
}

const turno = (page: Page) => page.evaluate(() => window.breu.jogo.estado.turno);

async function arrastar(page: Page, d: number): Promise<void> {
  const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][d]!;
  await page.mouse.move(195, 420);
  await page.mouse.down();
  await page.mouse.move(195 + dx! * 60, 420 + dy! * 60, { steps: 3 });
  await page.mouse.up();
}

/** Fecha o cartão de aviso, se a sala abriu um. */
async function entendi(page: Page): Promise<void> {
  const ok = page.getByRole('button', { name: /Entendi|Got it/ });
  if (await ok.isVisible()) await ok.tap();
}

const VISTAS = { cenas: ['abertura', 'voz', 'cacador', 'reencontro', 'sino', 'estrela', 'raizes', 'mar', 'volta', 'final'] };
test.beforeEach(async ({ page }, info) => {
  if (info.title.startsWith('cena')) return;
  await page.addInitScript((v) => localStorage.getItem('breu-2') ?? localStorage.setItem('breu-2', v), JSON.stringify(VISTAS));
});

test('cena de abertura: tocar adianta, pular sai, e não repete', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Descer' }).tap();
  await expect(page.locator('#cena')).toHaveAttribute('data-plano', '1');
  await page.locator('#cena canvas').tap();
  await expect(page.locator('#cena')).toHaveAttribute('data-plano', '2');
  await page.getByRole('button', { name: 'Pular' }).tap();
  await expect(page.locator('#cena')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Entendi' })).toBeVisible();
});

async function tocar(page: Page, p: number): Promise<void> {
  const c = await page.evaluate((p) => window.breu.cena.pontoNaTela(p), p);
  await page.touchscreen.tap(c.x, c.y);
}

// Aqui com gestos de verdade; as 100 salas inteiras são jogadas por scripts/conferir-pagina.mjs.
test('joga as primeiras salas e a última com gestos, do título ao fim', async ({ page }) => {
  test.setTimeout(420_000);
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(String(e)));
  page.on('console', (m) => {
    if ((m.type() === 'error' || m.type() === 'warning') && !m.text().includes('GPU stall')) erros.push(m.text());
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Descer' }).tap();
  for (const fase of [...FASES.slice(0, 10), FASES[FASES.length - 1]!]) {
    if (fase.json.id === FASES.length) await page.evaluate((n) => (window.breu.jogo as unknown as { abrir(n: number): void }).abrir(n), fase.json.id);
    await page.waitForFunction((id) => window.breu.jogo.fase.json.id === id && window.breu.jogo.estado.turno === 0 && !window.breu.cena.raptando, fase.json.id);
    await entendi(page);
    for (const [i, a] of resolver(fase).solucao!.entries()) {
      if (a.t === 'andar') await arrastar(page, a.d);
      else if (a.t === 'vaga') {
        await page.locator('#quem-vaga').tap();
        await tocar(page, a.p);
      }
      else if (a.t === 'chamar') await tocar(page, await page.evaluate(() => window.breu.jogo.estado.nina));
      else if (a.t === 'poder') {
        await page.locator('#poder').tap();
        if (a.d !== undefined) await arrastar(page, a.d);
        else if (a.p !== undefined) await tocar(page, a.p);
      } else {
        await page.mouse.down();
        await page.waitForTimeout(700);
        await page.mouse.up();
      }
      await expect.poll(() => turno(page), { message: `fase ${fase.json.id}, ação ${i + 1}` }).toBe(i + 1);
      await page.waitForTimeout(40);
    }
  }
  await expect(page.getByRole('heading', { name: 'Fim' })).toBeVisible();
  expect(erros).toEqual([]);
});

test('desfazer, reiniciar, dica, pausa e andares funcionam', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Andares' }).tap();
  await page.getByRole('button', { name: 'Andar 7', exact: true }).tap();
  await entendi(page);
  await arrastar(page, 0);
  await expect.poll(() => turno(page)).toBe(1);
  await page.getByRole('button', { name: 'Desfazer' }).tap();
  await expect.poll(() => turno(page)).toBe(0);
  await arrastar(page, 0);
  await expect.poll(() => turno(page)).toBe(1);
  await page.getByRole('button', { name: 'Reiniciar' }).tap();
  await expect.poll(() => turno(page)).toBe(0);

  await page.getByRole('button', { name: 'Dica' }).tap();
  await expect(page.locator('.dicas li')).toHaveCount(1);
  await page.getByRole('button', { name: 'Mais uma dica' }).tap();
  await page.getByRole('button', { name: 'Mais uma dica' }).tap();
  await expect(page.locator('.dicas li')).toHaveCount(3);
  await page.getByRole('button', { name: 'Fechar' }).tap();

  await page.getByRole('button', { name: 'Pausa' }).tap();
  await page.getByRole('button', { name: 'Opções' }).tap();
  await page.getByRole('button', { name: /Idioma/ }).tap();
  await expect(page.getByRole('heading', { name: 'Options' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Floors' })).toBeVisible();
});

test('começar do zero apaga o progresso e volta à história', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Andares' }).tap();
  await page.getByRole('button', { name: 'Andar 7', exact: true }).tap();
  await entendi(page);
  await page.getByRole('button', { name: 'Pausa' }).tap();
  await page.getByRole('button', { name: 'Opções' }).tap();
  await page.getByRole('button', { name: 'Começar do zero' }).tap();
  await page.getByRole('button', { name: 'Apagar e recomeçar' }).tap();
  await page.getByRole('button', { name: 'Descer' }).tap();
  await expect(page.locator('#cena')).toHaveAttribute('data-plano', '1');
});

test('morrer recomeça a sala', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Andares' }).tap();
  await page.getByRole('button', { name: 'Andar 7', exact: true }).tap();
  await entendi(page);
  await arrastar(page, 0);
  await expect.poll(() => turno(page)).toBe(1);
  await arrastar(page, 0);
  await expect.poll(() => page.evaluate(() => window.breu.jogo.estado.status)).toBe('morreu');
  await expect.poll(() => page.evaluate(() => `${window.breu.jogo.estado.status}:${window.breu.jogo.estado.turno}`)).toBe('jogando:0');
});

test('os alvos de toque têm pelo menos 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  await page.waitForSelector('body.pronto');
  for (const b of await page.locator('button:visible').all()) {
    const r = (await b.boundingBox())!;
    expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole('button', { name: 'Descer' }).tap();
  await entendi(page);
  const [a, b] = await page.evaluate(() => [window.breu.cena.pontoNaTela(0), window.breu.cena.pontoNaTela(1)]);
  expect(b!.x - a!.x).toBeGreaterThanOrEqual(44);
});
