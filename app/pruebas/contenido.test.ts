import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cargarContenido } from '../herramientas/cargar.ts';
import { esquemaReto, type Reto } from '../src/dominio/esquema.ts';
import { calificar, leerNumero, type Respuesta } from '../src/dominio/calificar.ts';
import { AUTO_RETO } from '../src/dominio/acp.ts';
import { LOGICA } from '../src/escenas/logica.ts';

const { temas, curso } = cargarContenido(join(import.meta.dirname, '../../contenido'));
const retos = Object.values(temas).flatMap((t) => t.retos);

function correcta(r: Reto): Respuesta {
  switch (r.tipo) {
    case 'opcion_multiple': return { tipo: r.tipo, id: r.opciones.find((o) => o.correcta)!.id };
    case 'numerico': return { tipo: r.tipo, texto: String(r.respuesta) };
    case 'ordenar': return { tipo: r.tipo, ids: r.pasos.map((p) => p.id) };
    case 'completar': return { tipo: r.tipo, ids: r.solucion };
    case 'hallar_error': return { tipo: r.tipo, id: r.linea_error };
    case 'unir': return { tipo: r.tipo, pares: Object.fromEntries(r.pares.map((p) => [p.id, p.id])) };
    case 'codo': return { tipo: r.tipo, valor: r.conservar };
    case 'girar_eje': return { tipo: r.tipo, valor: AUTO_RETO.angulo };
    case 'curva': return { tipo: r.tipo, valor: r.respuesta };
  }
}

function erradas(r: Reto): Respuesta[] {
  switch (r.tipo) {
    case 'opcion_multiple': return r.opciones.filter((o) => !o.correcta).map((o) => ({ tipo: r.tipo, id: o.id }));
    case 'numerico': return [...r.errores_frecuentes.map((e) => e.valor), r.respuesta + 3 * r.tolerancia, r.respuesta - 3 * r.tolerancia].map((v) => ({ tipo: r.tipo, texto: String(v) }));
    case 'ordenar': return r.pasos.slice(1).map((_, i) => {
      const ids = r.pasos.map((p) => p.id);
      [ids[i], ids[i + 1]] = [ids[i + 1]!, ids[i]!];
      return { tipo: r.tipo, ids };
    });
    case 'completar': return r.solucion.flatMap((s, i) => r.fichas.filter((f) => f.id !== s).map((f) => ({ tipo: r.tipo, ids: r.solucion.with(i, f.id) })));
    case 'hallar_error': return r.lineas.filter((l) => l.id !== r.linea_error).map((l) => ({ tipo: r.tipo, id: l.id }));
    case 'unir': return [{ tipo: r.tipo, pares: Object.fromEntries(r.pares.map((p, i) => [p.id, r.pares[(i + 1) % r.pares.length]!.id])) }];
    case 'codo': return r.autovalores.map((_, i) => i + 1).filter((n) => n !== r.conservar).map((valor) => ({ tipo: r.tipo, valor }));
    case 'curva': return [0, 10, r.respuesta + 3 * r.tolerancia].map((valor) => ({ tipo: r.tipo, valor }));
    case 'girar_eje': return [{ tipo: r.tipo, valor: AUTO_RETO.angulo + 90 }, { tipo: r.tipo, valor: AUTO_RETO.angulo + 20 }];
  }
}

describe('curso', () => {
  it('cubre las 14 semanas de contenido del sílabo', () => {
    expect(curso.temas.map((t) => t.semana)).toEqual([1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]);
  });
});

describe.each(retos.map((r) => [r.id, r] as const))('%s', (_, r) => {
  it('acepta la respuesta correcta', () => expect(calificar(r, correcta(r))).toMatchObject({ acierto: true }));
  it('rechaza cada respuesta errada y dice por qué', () => {
    const xs = erradas(r);
    expect(xs.length).toBeGreaterThan(0);
    for (const x of xs) {
      const c = calificar(r, x);
      expect(c.acierto, JSON.stringify(x)).toBe(false);
      expect(c.motivo, JSON.stringify(x)).toBeTruthy();
    }
  });
});

describe('escenas', () => {
  const escenas = Object.values(temas).flatMap((t) => t.escenas);
  it.each(escenas.map((e) => [e.id, e] as const))('%s se logra con su solución y no de entrada', (_, e) => {
    if (e.motor === 'piezas') return expect(e.piezas.length).toBeGreaterThan(1);
    const m = LOGICA[e.motor];
    expect(m, `motor ${e.motor}`).toBeDefined();
    expect(e.solucion).toHaveLength(m!.controles.length);
    expect(m!.cumple(e.solucion)).toBe(true);
    expect(m!.cumple(m!.controles.map((c) => c.inicial))).toBe(false);
  });
});

describe('leerNumero', () => {
  it.each([['1/2', 0.5], ['0,5', 0.5], ['.5', 0.5], ['60 %', 60], ['−3', -3]])('%s', (t, v) => expect(leerNumero(t)?.valor).toBeCloseTo(v));
  it.each(['', 'abc', '0.5x', '1/0', '1,000,5'])('rechaza "%s"', (t) => expect(leerNumero(t)).toBeNull());
});

describe('esquema', () => {
  const mc = retos.find((r) => r.tipo === 'opcion_multiple')!;
  const fill = retos.find((r) => r.tipo === 'completar')!;
  it.each([
    ['sin opción correcta', { ...mc, opciones: mc.tipo === 'opcion_multiple' ? mc.opciones.map(({ correcta: _c, ...o }) => ({ ...o, por_que_falla: 'x' })) : [] }],
    ['con huecos de más', { ...fill, lineas: ['▢ ▢ ▢ ▢'] }],
    ['sin camino', { ...mc, camino: [] }],
    ['revisado sin firma', { ...mc, estado: 'revisado' }],
  ])('rechaza un reto %s', (_, r) => expect(esquemaReto.safeParse(r).success).toBe(false));
});
