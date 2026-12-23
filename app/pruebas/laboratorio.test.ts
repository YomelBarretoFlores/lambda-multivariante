import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cargarContenido } from '../herramientas/cargar.ts';
import { acp, agrupar, EJEMPLO, leerCsv } from '../src/dominio/laboratorio.ts';
import { suma } from '../src/dominio/multivariante.ts';
import { csvIntentos, csvSimulado, items, kr20, simular } from '../src/dominio/panel.ts';

describe('laboratorio', () => {
  const t = leerCsv(EJEMPLO);
  const a = acp(t, t.numericas);
  it('reconoce las columnas numéricas', () => expect(t.numericas).toEqual(['Agua', 'Luz', 'Internet', 'Escolaridad', 'Pobreza', 'Altitud', 'Visitantes']));
  it('los autovalores suman p y las cargas reproducen la varianza', () => {
    expect(suma(a.autovalores)).toBeCloseTo(7, 8);
    expect(a.autovalores[1]).toBeGreaterThan(1);
    a.cargas.forEach((f) => expect(suma(f.map((c) => c * c))).toBeCloseTo(1, 6));
    const p = a.puntajes.map((x) => x[0]!);
    expect(suma(p.map((x) => x * x)) / (p.length - 1)).toBeCloseTo(a.autovalores[0]!, 6);
  });
  it('separa los tres grupos evidentes del ejemplo', () => {
    const { grupo } = agrupar(acp(t, ['Agua', 'Luz', 'Internet', 'Escolaridad', 'Pobreza']).Z, 3);
    for (const [i, j] of [[0, 6], [6, 13], [13, 20]] as const) expect(new Set(grupo.slice(i, j)).size).toBe(1);
    expect(new Set(grupo).size).toBe(3);
  });
  it('K-medias no se queda en un reparto claramente peor', () => { // mínimo hallado aparte con 600 inicios al azar
    expect(agrupar(a.Z, 4).w).toBeLessThan(31.53);
    expect(agrupar(a.Z, 4)).toEqual(agrupar(a.Z, 4));
  });
  it('lee punto y coma con coma decimal, comillas, y omite filas incompletas', () => {
    const x = leerCsv('"Lugar; raro";a;b\nx;1,5;2\ny;2,5;\nz;3;4\nw;4;7,5');
    expect(x.columnas[0]).toBe('Lugar; raro');
    const r = acp(x, ['a', 'b']);
    expect([r.Z.length, r.omitidas]).toEqual([3, 1]);
  });
  it.each([['', 'fila de nombres'], ['a,b\nx,y\nz,w\nq,r', 'dos columnas numéricas'], ['a,a\n1,2\n3,4\n5,6', 'dos columnas llamadas']])('explica el problema de %j', (c, m) => expect(() => leerCsv(c)).toThrow(m));
});

describe('panel', () => {
  const s = simular(cargarContenido(join(import.meta.dirname, '../../contenido')));
  const m = s.gente.map((g) => g.aciertos);
  it('KR-20 coincide con un caso calculado a mano', () => {
    // p = .75, .5, .25; Σpq = .625; totales 3, 2, 1, 0 con varianza 1.25
    expect(kr20([[1, 1, 1], [1, 1, 0], [1, 0, 0], [0, 0, 0]])).toBeCloseTo(1.5 * (1 - 0.625 / 1.25), 10);
  });
  it('la simulación es plausible y reproducible', () => {
    expect(simular(cargarContenido(join(import.meta.dirname, '../../contenido'))).gente[7]).toEqual(s.gente[7]);
    const it = items(m);
    expect(suma(it.map((x) => x.p)) / it.length).toBeGreaterThan(0.4);
    expect(suma(it.map((x) => x.p)) / it.length).toBeLessThan(0.8);
  });
  it('los simulados siempre salen marcados y los reales no', () => {
    const f = csvSimulado(s).split('\n').slice(1);
    expect(f).toHaveLength(240);
    expect(f.every((l) => /^SIM-\d{3},1,/.test(l))).toBe(true);
    const x = { id: '1', reto: 'ACP_C1', version: 1, contexto: 'leccion', respuesta: { tipo: 'numerico', texto: '1,5' }, acierto: false, segundos: 3, hora: 'h' } as const;
    const [, uno, dos] = csvIntentos([x, { ...x, id: '2', contexto: 'repaso', acierto: true }]).split('\n');
    expect(uno).toMatch(/^ACP_C1,1,leccion,1,0,3,h,.*,0$/);
    expect(dos).toMatch(/^ACP_C1,1,repaso,0,1,3,h,.*,0$/);
  });
});
