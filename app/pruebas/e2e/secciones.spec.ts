import { expect, test } from '@playwright/test';

test('laboratorio: ejemplo, variables, grupos y error comprensible', async ({ page }) => {
  await page.goto('/#/laboratorio');
  await page.getByRole('button', { name: 'Usar un ejemplo' }).click();
  await expect(page.getByText('Datos inventados')).toBeVisible();
  await expect(page.getByText('Se analizaron 20 filas')).toBeVisible();
  await page.getByLabel('Luz').uncheck();
  await expect(page.getByRole('row', { name: /^Luz/ })).toHaveCount(0);
  await page.getByRole('slider').fill('4');
  await page.locator('input[type=file]').setInputFiles({ name: 'x.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b\nx,y\nz,w\nq,r') });
  await expect(page.getByRole('alert')).toContainText('dos columnas numéricas');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('panel: rotulado como simulado y con descargas separadas', async ({ page }) => {
  await page.goto('/#/panel');
  await expect(page.getByText('Datos simulados: 240 participantes ficticios')).toBeVisible();
  await expect(page.getByRole('button', { name: /mis intentos/ })).toBeDisabled();
  const d = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar los simulados' }).click();
  expect((await d).suggestedFilename()).toBe('lambda_SIMULADO.csv');
  await page.getByRole('button', { name: /^K-medias/ }).click();
  await expect(page.getByRole('cell', { name: 'KME_C1' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('repaso: un error se puede repasar y no cambia el primer intento', async ({ page }) => {
  await page.goto('/#/tema/kmedias/retos/concepto');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await page.locator('.ficha', { hasText: 'El número de grupos' }).click();
  await page.getByRole('button', { name: 'Comprobar' }).click();
  await page.goto('/#/repaso');
  await page.getByRole('link', { name: 'Repasar errores (1)' }).click();
  await page.locator('.ficha', { hasText: 'La suma de cuadrados dentro' }).click();
  await page.getByRole('button', { name: 'Comprobar' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByText('¡Completado!')).toBeVisible();
  await page.getByRole('button', { name: 'Volver' }).click();
  await expect(page.getByText('No tienes errores pendientes.')).toBeVisible();
  const xs = await page.evaluate(() => JSON.parse(localStorage.getItem('lambda-v2')!).intentos.map((i: { acierto: boolean; contexto: string }) => [i.contexto, i.acierto]));
  expect(xs).toEqual([['leccion', false], ['repaso', true]]);
});
