import { expect, test } from '@playwright/test';

test('opens in English with every section and no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('AI Solutions Engineer');
  await expect(page.locator('#hero-drawing svg')).toBeVisible();
  await expect(page.locator('.sheet')).toHaveCount(8);
  for (const id of ['#systems', '#experience', '#contact']) await expect(page.locator(id)).toBeAttached();
  expect(errors).toEqual([]);
});

test('switches to Portuguese and remembers it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('#systems-title')).toHaveText('O conjunto de pranchas');
  await expect(page).toHaveURL(/lang=pt/);
  await page.goto('/');
  await expect(page.locator('#systems-title')).toHaveText('O conjunto de pranchas');
});

test('works without JavaScript: the build already holds the drawing and the sheets', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('#hero-drawing svg')).toBeAttached();
  await expect(page.locator('.sheet')).toHaveCount(8);
  await ctx.close();
});

test('holds still for visitors who ask for reduced motion', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await page.waitForTimeout(1500);
  await expect(page.locator('#bp-status')).toHaveText('');
  await ctx.close();
});
