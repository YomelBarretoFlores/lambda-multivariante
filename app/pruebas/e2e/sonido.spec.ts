import { expect, test, type Page } from '@playwright/test';

const notas = (p: Page) => p.evaluate(() => (window as unknown as { notas: number }).notas);

test('suena al tocar y al calificar, y el silencio se respeta y se recuerda', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.addInitScript(() => {
    const w = window as unknown as { notas: number };
    w.notas = 0;
    const crear = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () { w.notas++; return crear.call(this); };
  });
  await page.goto('/#/tema/acp/retos/concepto');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await page.locator('.ficha').first().click();
  expect(await notas(page)).toBe(1);
  await page.getByRole('button', { name: 'Comprobar' }).click();
  await expect(page.locator('.aviso')).toBeVisible();
  const antes = await notas(page);
  expect(antes).toBeGreaterThan(1);

  await page.getByRole('button', { name: 'Sonido' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Sonido' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await page.locator('.ficha').first().click();
  expect(await notas(page)).toBe(0);
  expect(errores).toEqual([]);
});
