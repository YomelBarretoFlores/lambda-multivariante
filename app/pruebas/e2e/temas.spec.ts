import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { cargarContenido } from '../../herramientas/cargar.ts';
import type { Reto } from '../../src/dominio/esquema.ts';

const { temas, curso } = cargarContenido(join(import.meta.dirname, '../../../contenido'));
const RUTAS = ['/', '/cuaderno', ...curso.temas.map((t) => `/tema/${t.id}`)];

const sinDesborde = async (p: Page, donde: string) =>
  expect(await p.evaluate(() => { // la página y también el panel interior de lecciones y escenas
    const m = document.querySelector('.marco > main');
    return Math.max(document.documentElement.scrollWidth - innerWidth, m ? m.scrollWidth - m.clientWidth : 0);
  }), donde).toBeLessThanOrEqual(0);

test('todas las páginas abren sin errores ni desborde', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  await page.goto('/');
  for (const r of RUTAS) {
    await page.goto(`/#${r}`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.katex-error')).toHaveCount(0);
    await sinDesborde(page, r);
  }
  expect(errores).toEqual([]);
});

for (const f of curso.temas.filter((t) => temas[t.id])) {
  const tema = temas[f.id]!;
  test(`${f.id}: las escenas se completan y quedan guardadas`, async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/tema/${f.id}/escenas`);
    for (const [i, e] of tema.escenas.entries()) {
      await expect(page.getByRole('heading', { name: e.titulo })).toBeVisible();
      await expect(page.locator('.katex-error')).toHaveCount(0);
      await sinDesborde(page, e.id);
      if (e.motor === 'piezas') for (const b of await page.locator('.piezas button').all()) await b.click();
      else await page.getByRole('button', { name: 'Muéstrame cómo' }).click();
      await page.getByRole('button', { name: i === tema.escenas.length - 1 ? 'Terminar' : 'Siguiente escena' }).click();
    }
    await page.reload();
    await expect(page.getByText(`${tema.escenas.length} de ${tema.escenas.length}`).first()).toBeVisible();
    expect(errores).toEqual([]);
  });
}

test('una escena se logra arrastrando la varilla', async ({ page }) => {
  await page.goto('/#/tema/acp/escenas');
  const b = (await page.locator('svg.plano').boundingBox())!;
  const [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2];
  await page.mouse.move(cx, cy - 60);
  await page.mouse.down();
  await page.mouse.move(cx + 100 * Math.cos(0.44), cy - 100 * Math.sin(0.44), { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole('button', { name: 'Siguiente escena' })).toBeVisible();
});

/** Ubica una ficha por su fuente LaTeX o su texto, tal como la ve la interfaz. */
async function tocar(page: Page, zona: string, texto: string) {
  const formulas = [...texto.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]!);
  const plano = texto.replace(/\$[^$]+\$/g, '').trim();
  const botones = page.locator(`${zona} button.ficha:enabled`);
  for (let i = 0; i < await botones.count(); i++) {
    const ok = await botones.nth(i).evaluate((n, [fs, pl]) => {
      const tex = [...n.querySelectorAll('annotation')].map((a) => a.textContent);
      const c = n.cloneNode(true) as HTMLElement;
      c.querySelectorAll('.katex').forEach((k) => k.remove());
      return tex.length === fs.length && fs.every((f, j) => tex[j] === f) && c.textContent!.replaceAll('\u00a0', ' ').trim() === pl;
    }, [formulas, plano] as const);
    if (ok) return botones.nth(i).click();
  }
  throw new Error(`No encontré la ficha: ${texto}`);
}

async function responder(page: Page, r: Reto, bien: boolean) {
  switch (r.tipo) {
    case 'opcion_multiple': return tocar(page, '.lista', r.opciones.find((o) => !!o.correcta === bien)!.texto);
    case 'numerico': return page.getByLabel('Tu respuesta').fill(String(r.respuesta + (bien ? 0 : 7)));
    case 'ordenar': for (const p of bien ? r.pasos : [...r.pasos].reverse()) await tocar(page, '.banco', p.formula); return;
    case 'completar': for (const id of bien ? r.solucion : [...r.solucion].reverse()) await tocar(page, '.fila', r.fichas.find((f) => f.id === id)!.texto); return;
    case 'hallar_error': return tocar(page, '.renglones', (bien ? r.lineas.find((l) => l.id === r.linea_error)! : r.lineas[0]!).formula);
    case 'unir': for (const p of bien ? r.pares : [...r.pares].reverse()) await tocar(page, '.fila', p.derecha); return;
    case 'codo': return page.getByRole('button', { name: `Conservar hasta el componente ${bien ? r.conservar : r.conservar + 1}` }).click();
    case 'curva': return page.getByRole('slider').fill(bien ? String(r.respuesta) : '9');
    case 'girar_eje': return page.getByRole('slider').fill(bien ? '38' : '100');
  }
}

for (const [id, tema] of Object.entries(temas)) for (const n of tema.niveles) {
  test(`${id}, nivel ${n.id}: fallar muestra la solución y el reto vuelve`, async ({ page }) => {
    const retos = tema.retos.filter((r) => r.nivel === n.id);
    await page.goto(`/#/tema/${id}/retos/${n.id}`);
    await page.getByRole('button', { name: 'Empezar' }).click();
    for (const bien of [false, true]) {
      for (const r of retos) {
        await responder(page, r, bien);
        await page.getByRole('button', { name: 'Comprobar' }).click();
        await expect(page.getByRole('heading', { name: bien ? 'Correcto' : 'Todavía no' }), r.id).toBeVisible();
        if (!bien) {
          await expect(page.getByRole('heading', { name: 'El camino' })).toBeVisible();
          await expect(page.locator('.tuya'), r.id).toBeVisible();
          await expect(page.locator('.katex-error')).toHaveCount(0);
        }
        await sinDesborde(page, r.id);
        await page.getByRole('button', { name: 'Continuar' }).click();
      }
    }
    await expect(page.getByText(`0 de ${retos.length} al primer intento`)).toBeVisible();
    const guardado = await page.evaluate(() => JSON.parse(localStorage.getItem('lambda-v2')!).intentos as { acierto: boolean; contexto: string }[]);
    expect(guardado).toHaveLength(2 * retos.length);
    expect(guardado.filter((i) => i.contexto === 'leccion').every((i) => !i.acierto)).toBe(true);
  });
}

test('el cuaderno se abre en modo docente y avanza con el teclado', async ({ page }) => {
  await page.goto('/#/cuaderno');
  const p = temas.acp!.cuaderno[1]!;
  await expect(page.getByRole('link', { name: p.titulo })).toHaveCount(0);
  await page.getByLabel(/Modo docente/).check();
  await page.getByRole('link', { name: p.titulo }).click();
  await expect(page.locator('.pizarra li')).toHaveCount(1);
  for (let i = 0; i < p.pasos!.length; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('.pizarra li')).toHaveCount(p.pasos!.length);
  await expect(page.locator('.conclusion')).toBeVisible();
});
