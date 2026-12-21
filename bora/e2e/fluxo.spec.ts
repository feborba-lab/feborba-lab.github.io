import { expect, test, type Page } from '@playwright/test';

async function responder(page: Page, o: { idade?: string; saude?: RegExp } = {}) {
  await page.goto('./');
  await page.getByText('Treino e comida num lugar só.').waitFor();
  await page.getByRole('button', { name: 'Começar', exact: true }).click();
  await page.getByRole('button', { name: /Perder gordura/ }).click();
  await page.getByRole('button', { name: 'Masculino' }).click();
  await page.getByLabel('Idade em anos').fill(o.idade ?? '34'); await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByLabel('Altura em centímetros').fill('178'); await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByLabel('Peso em quilos').fill('86,5'); await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: /Leve/ }).click();
  await page.getByRole('button', { name: /Iniciante/ }).click();
  await page.getByRole('button', { name: '4', exact: true }).click();
  await page.getByRole('button', { name: 'Academia' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: /Com frequência/ }).click();
  await page.getByRole('button', { name: 'Fumo', exact: true }).click();
  if (o.saude) await page.getByRole('button', { name: o.saude }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Começar a usar' }).click();
}

const num = async (page: Page, id: string) => Number((await page.getByTestId(id).innerText()).replace(/\./g, '').replace(',', '.'));

test('primeira abertura, registrar comida, desfazer, editar e voltar ao app depois de fechar', async ({ page }) => {
  const erros: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  page.on('pageerror', (e) => erros.push(String(e)));
  await responder(page);
  await expect(page.getByTestId('kcal-restantes')).toBeVisible();
  const inicio = await num(page, 'kcal-restantes');
  expect(inicio).toBeGreaterThan(1200);

  // buscar com erro de digitação e acento faltando
  await page.getByRole('button', { name: 'Comida', exact: true }).click();
  await page.getByPlaceholder(/Buscar/).fill('arros');
  await page.getByRole('button', { name: /Arroz branco cozido/ }).first().click();
  await page.getByRole('radio', { name: /^g$/ }).click();
  await page.getByLabel('Quantidade', { exact: true }).fill('150');
  await expect(page.getByText('192', { exact: false }).first()).toBeVisible(); // 128 kcal/100 g x 1,5
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await page.getByRole('button', { name: 'Hoje', exact: true }).click();
  await expect(page.getByText('Arroz branco cozido').first()).toBeVisible();
  await expect.poll(() => num(page, 'kcal-restantes')).toBe(inicio - 192);

  // desfazer pelo aviso
  await page.getByRole('button', { name: 'Desfazer' }).click();
  await expect(page.getByText('Arroz branco cozido')).toHaveCount(0);
  await expect.poll(() => num(page, 'kcal-restantes')).toBe(inicio);

  // registro rápido só com calorias, marcado como estimativa
  await page.getByRole('button', { name: 'Registrar' }).click();
  await page.getByRole('button', { name: /Só calorias/ }).click();
  await page.getByLabel('Calorias', { exact: true }).fill('400');
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expect(page.getByText('estimativa').first()).toBeVisible();
  await expect.poll(() => num(page, 'kcal-restantes')).toBe(inicio - 400);

  // água em 1 toque
  await page.getByRole('button', { name: /Beber um copo/ }).click();
  await expect(page.getByTestId('agua-copos')).toContainText('1');

  // os dados continuam depois de recarregar
  await page.reload();
  await expect(page.getByTestId('kcal-restantes')).toBeVisible();
  await expect.poll(() => num(page, 'kcal-restantes')).toBe(inicio - 400);
  expect(erros).toEqual([]);
});

test('funciona em modo avião depois da primeira abertura', async ({ page, context }) => {
  await responder(page);
  await expect(page.getByTestId('kcal-restantes')).toBeVisible();
  // espera o service worker assumir o controle da página
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('kcal-restantes')).toBeVisible();
  await page.getByRole('button', { name: 'Comida', exact: true }).click();
  await page.getByPlaceholder(/Buscar/).fill('pizza');
  await expect(page.getByText(/Pizza de mussarela/).first()).toBeVisible();
  await page.getByRole('button', { name: /Pizza de mussarela/ }).first().click();
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await page.getByRole('button', { name: 'Hoje', exact: true }).click();
  await expect(page.getByText(/Pizza de mussarela/).first()).toBeVisible();
  await context.setOffline(false);
});

test('menor de 18 anos: modo sem calorias, sem números de meta', async ({ page }) => {
  await responder(page, { idade: '16' });
  await expect(page.getByText('Modo sem calorias')).toBeVisible();
  await expect(page.getByTestId('kcal-restantes')).toHaveCount(0);
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await expect(page.getByText(/menos de 18 anos/)).toBeVisible();
});

test('alimento sem calorias na TACO não vira zero', async ({ page }) => {
  await responder(page);
  await page.getByRole('button', { name: 'Comida', exact: true }).click();
  await page.getByPlaceholder(/Buscar/).fill('leite de vaca integral');
  await page.getByRole('button', { name: /Leite de vaca integral \(estimativa\)/ }).first().click();
  await expect(page.getByText(/estimativa/).first()).toBeVisible();
  await page.getByRole('button', { name: /Ver composição e fonte/ }).click();
  await expect(page.getByText(/em reavaliação na TACO/)).toHaveCount(0); // a receita do leite tem valores calculados
  await expect(page.getByText(/não traz as calorias do leite integral/)).toBeVisible();
});

test('exportar e importar backup mantém os dados', async ({ page }) => {
  await responder(page);
  await page.getByRole('button', { name: 'Registrar' }).click();
  await page.getByRole('button', { name: /Só calorias/ }).click();
  await page.getByLabel('Calorias', { exact: true }).fill('300');
  await page.getByLabel('Calorias', { exact: true }).press('Tab');
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await page.getByRole('button', { name: 'Ajustes' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Baixar backup' }).click()]);
  const caminho = await download.path();
  expect(download.suggestedFilename()).toMatch(/^bora-backup-\d{4}-\d{2}-\d{2}\.json$/);
  // apaga tudo
  await page.getByRole('button', { name: 'Apagar todos os meus dados' }).click();
  await page.getByLabel('Digite APAGAR').fill('apagar');
  await page.getByRole('button', { name: 'Apagar tudo agora' }).click();
  await expect(page.getByText('Treino e comida num lugar só.')).toBeVisible();
  // refaz o perfil só para entrar no app, importa e confere
  await responder(page);
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.locator('input[type=file]').setInputFiles(caminho!);
  await expect(page.getByText(/Substituir tudo/)).toBeVisible();
  await page.getByRole('button', { name: 'Sim, importar' }).click();
  await expect(page.getByText('Só calorias').first()).toBeVisible();
});
