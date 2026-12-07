import { expect, test } from '@playwright/test';

test('opens in English with every section and no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('AI Solutions Engineer');
  await expect(page.locator('#hero-drawing svg:visible')).toHaveCount(1);
  await expect(page.locator('.sheet')).toHaveCount(9);
  for (const id of ['#systems', '#experience', '#contact', '#built']) await expect(page.locator(id)).toBeAttached();
  await expect(page.locator('#brief .brief__contact a').first()).toBeVisible();
  await expect(page.locator('main')).not.toContainText('100+');
  expect(errors).toEqual([]);
});

test('switches to Portuguese and remembers it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('#systems-title')).toHaveText('Os sistemas');
  await expect(page).toHaveURL(/lang=pt/);
  await page.goto('/');
  await expect(page.locator('#systems-title')).toHaveText('Os sistemas');
});

test('works without JavaScript: the build already holds the drawing and the sheets', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('#hero-drawing svg').first()).toBeAttached();
  await expect(page.locator('#demo-evals')).toBeVisible();
  await expect(page.locator('.sheet')).toHaveCount(9);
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

test('map: an ERP that answers too late still ends with exactly one order', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/#demo-map');
  await page.locator('#map-demo [role=radio]', { hasText: 'answers too late' }).click();
  await page.locator('#map-demo .btn--signal').click();
  await expect(page.locator('#map-demo .demo-summary')).toContainText('Orders in the ERP: 1');
  await expect(page.locator('#map-demo .log__row', { hasText: 'no duplicate' })).not.toHaveCount(0);
  await ctx.close();
});

test('agent: waits for approval, recovers from its error and fills the account', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/#demo-agent');
  await page.locator('#agent-demo .demo-controls .btn--signal').click();
  await page.locator('#agent-demo .trace__approval .btn--signal').click();
  await expect(page.locator('#agent-demo .trace__call.is-bad')).toHaveCount(1);
  await expect(page.locator('#agent-demo .account .stage')).toHaveCount(6);
  await expect(page.locator('#agent-demo .account__list li').last()).toContainText('Follow-up');
  await page.locator('#agent-demo [role=tab]', { hasText: 'RD Station' }).click();
  await expect(page.locator('#agent-demo .call--gap')).not.toHaveCount(0);
  expect(errors).toEqual([]);
  await ctx.close();
});

test('skills: the run with the skill passes every check, the run without it does not', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/#demo-skills');
  await page.locator('.skills__col--without .btn').click();
  await page.locator('.skills__col--with .btn').click();
  await expect(page.locator('.skills__col--with .checks .is-fail')).toHaveCount(0);
  await expect(page.locator('.skills__col--with .checks .is-pass')).toHaveCount(8);
  await expect(page.locator('.skills__col--without .checks .is-fail')).toHaveCount(7);
  await ctx.close();
});

test('injection: switching every defense off lets the attack through', async ({ page }) => {
  await page.goto('/#demo-injection');
  await expect(page.locator('#injection-demo .inj__verdict')).toHaveClass(/is-good/);
  for (const box of await page.locator('.inj__layers input').all()) await box.uncheck();
  await expect(page.locator('#injection-demo .inj__verdict')).toHaveClass(/is-bad/);
});

test('evals: the daily cap refuses spending before it is crossed', async ({ page }) => {
  await page.goto('/#demo-evals');
  await expect(page.locator('.evals tbody tr')).toHaveCount(11);
  for (let i = 0; i < 6; i++) await page.locator('#evals-demo .btn--signal').click();
  await expect(page.locator('#evals-demo [aria-live]')).toContainText('Refused');
});

test('skill engineering: routing, versions and the formula engine', async ({ page }) => {
  await page.goto('/#demo-skills');
  await page.locator('#skill-task').fill('Quantos pedidos atrasaram no mês passado, por região?');
  await expect(page.locator('#skills-demo .route li.is-chosen code')).toHaveText('sql-analyst');
  await page.locator('#skills-demo [role=tab]', { hasText: 'Skill v3' }).click();
  await expect(page.locator('.matrix td.is-fail')).toHaveCount(0);
  await page.locator('#skills-demo [role=tab]', { hasText: 'No skill' }).click();
  await expect(page.locator('.matrix td.is-fail')).not.toHaveCount(0);
  await page.locator('#formula-try').fill('ROUND(1.005, 2)');
  await expect(page.locator('.try__out')).toHaveText(/1\.01/);
  await page.locator('#formula-try').fill('ROUND(1,');
  await expect(page.locator('.try__out')).toHaveClass(/is-bad/);
});

test('documents: a reviewer correcting the CNPJ posts the invoice', async ({ page }) => {
  await page.goto('/#demo-documents');
  const item = page.locator('.inbox__item').nth(1);
  await expect(item).toContainText('Waiting for a person');
  await page.locator('.xfix input').fill('98.765.432/0001-98');
  await page.locator('.xfix .btn').click();
  await expect(page.locator('.inbox__item').nth(1)).toContainText('Posted to the ERP');
});

test('tabs: one sheet at a time, reachable by tab, link and keyboard', async ({ page }) => {
  await page.goto('/');
  await page.locator('.top__contact').click();
  await expect(page.locator('#contact')).toBeVisible();
  await page.goto('/');
  await expect(page.locator('#tabs [role="tab"]')).toHaveCount(11);
  await expect(page.locator('#panel-overview')).toBeVisible();
  await expect(page.locator('#panel-skills')).toBeHidden();

  await page.locator('#tab-skills').click();
  await expect(page.locator('#panel-skills')).toBeVisible();
  await expect(page.locator('#panel-overview')).toBeHidden();
  await expect(page.locator('#tab-skills')).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/#panel-skills$/);

  await page.locator('#panel-skills .panel__next a').click();
  await expect(page.locator('#panel-documents')).toBeVisible();

  await page.locator('#tab-documents').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#panel-support')).toBeVisible();
  await expect(page.locator('#tab-support')).toBeFocused();

  await page.goBack();
  await expect(page.locator('#panel-documents')).toBeVisible();

  await page.locator('#tab-overview').click();
  await page.locator('#sheet-evals a').click();
  await expect(page.locator('#demo-evals')).toBeVisible();
  await expect(page.locator('#tab-evals')).toHaveAttribute('aria-selected', 'true');
});

test('no sheet scrolls sideways on a phone-sized screen', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  for (const id of ['overview', 'enterprise', 'skills', 'documents', 'support', 'analyst', 'triage', 'team', 'injection', 'evals', 'about']) {
    await page.goto(`/#panel-${id}`);
    await expect(page.locator(`#panel-${id}`)).toBeVisible();
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(wide, id).toBeLessThanOrEqual(0);
    for (const svg of await page.locator(`#panel-${id} svg:visible`).all()) {
      const box = await svg.boundingBox();
      expect(box && box.x >= 0 && box.x + box.width <= 360, `${id} drawing fits`).toBe(true);
    }
  }
  await expect(page.locator('#hero-drawing .bp--compact')).toHaveCount(1);
  await ctx.close();
});

test('support: answers with a citation, hands a legal threat to a person, blocks an invented deadline', async ({ page }) => {
  await page.goto('/#demo-support');
  await expect(page.locator('#support-demo .rag__verdict').first()).toHaveText('Answers, citing the policy');
  await expect(page.locator('#support-demo .rag__reply sup')).toHaveText('[1]');
  await page.locator('#support-q').fill('Vou no Procon se não trocarem');
  await expect(page.locator('#support-demo .rag .rag__verdict')).toHaveText('Goes to a person, by rule');
  await page.locator('#support-q').fill('Qual a senha do wifi?');
  await expect(page.locator('#support-demo .rag .rag__verdict')).toContainText('do not cover it');
  await expect(page.locator('#support-demo .rag__claims mark.is-bad')).toHaveText('30 dias');
  await expect(page.locator('#support-demo .rag__score')).toHaveText('16/16');
});

test('analyst: refuses revenue with cancelled orders, retries, and checks the summary', async ({ page }) => {
  await page.goto('/#demo-analyst');
  await expect(page.locator('#analyst-demo .qstep.is-bad code').first()).toHaveText('revenue-excludes-cancelled');
  await expect(page.locator('#analyst-demo .qcode--sql')).toContainText("o.status <> 'cancelado'");
  await expect(page.locator('#analyst-demo .qtrace .rag__check')).toContainText('every number is in the result');
  await page.locator('#analyst-demo .chip-btn', { hasText: 'tax id' }).click();
  await expect(page.locator('#analyst-demo .qstep.is-bad code').first()).toHaveText('personal-data');
  await page.locator('#analyst-demo .chip-btn', { hasText: 'Delete' }).click();
  await expect(page.locator('#analyst-demo .qstep.is-bad code')).toHaveText('read-only');
  await expect(page.locator('#analyst-demo .qcode--sql')).toHaveCount(0);
});

test('triage: raising the confidence line sends fewer tickets to the wrong queue', async ({ page }) => {
  await page.goto('/#demo-triage');
  const wrong = page.locator('#triage-demo .tstats div').nth(2).locator('dt');
  await expect(wrong).toHaveText('7');
  await page.locator('#triage-demo .range-row .btn').click();
  await expect(page.locator('#triage-demo .range__value')).toHaveText('0.80');
  await expect(wrong).toHaveText('1');
  await page.locator('#triage-demo .segmented__opt', { hasText: 'Sonnet 5.5' }).first().click();
  await expect(page.locator('#triage-demo .tstats div').nth(3).locator('dt')).toHaveText('0');
});

test('team: the reviewer sends the first draft back, and nothing is sent without a person', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/#demo-team');
  await page.locator('#team-demo .gantt__bar.is-fail').click();
  await expect(page.locator('#team-demo .checks .is-fail')).toHaveCount(4);
  await page.locator('#team-demo .gantt__bar.is-pass').click();
  await expect(page.locator('#team-demo .checks .is-fail')).toHaveCount(0);
  await page.locator('#team-demo .gantt__bar--person').click();
  await page.locator('#team-demo .gdetail .btn--signal').click();
  await expect(page.locator('#team-demo .gdetail .btn--signal')).toHaveText('Approved by a person. Sent.');
  await page.locator('#team-demo .demo-controls .btn').click();
  await expect(page.locator('#team-demo .gdetail .btn--signal')).toHaveText('Approve and send');
  await ctx.close();
});
