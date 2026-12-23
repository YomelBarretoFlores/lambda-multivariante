import { describe, expect, it } from 'vitest';
import { aplicar, AUTO, covarianzas, desvio, direccion, NUBE, punto, varianzaEn } from '../src/dominio/acp.ts';
import { avanzar, ESTADO_INICIAL, nuevaSesion, primerIntento, type Estado, type Intento } from '../src/dominio/progreso.ts';
import * as M from '../src/dominio/multivariante.ts';
import type { Reto } from '../src/dominio/esquema.ts';

describe('ACP', () => {
  it('el autovector logra la mayor varianza y no se desvía', () => {
    for (let t = 0; t < 180; t++) expect(varianzaEn(NUBE, t)).toBeLessThanOrEqual(AUTO.valores[0] + 1e-9);
    expect(varianzaEn(NUBE, AUTO.angulo)).toBeCloseTo(AUTO.valores[0], 10);
    expect(desvio(NUBE, AUTO.angulo)).toBeLessThan(1e-4);
  });
  it('la traza es la suma de autovalores', () => {
    const S = covarianzas(NUBE);
    expect(S[0][0] + S[1][1]).toBeCloseTo(AUTO.valores[0] + AUTO.valores[1], 10);
  });
  it('punto por punto y con la matriz dan lo mismo', () => {
    const a = direccion(71);
    const suma = NUBE.reduce((s, x) => s + punto(a, x) ** 2, 0) / (NUBE.length - 1);
    expect(suma).toBeCloseTo(punto(a, aplicar(covarianzas(NUBE), a)), 10);
  });
});

describe('progreso', () => {
  const i = (acierto: boolean, contexto: Intento['contexto']): Intento => ({ id: crypto.randomUUID(), reto: 'R', version: 1, contexto, respuesta: { tipo: 'numerico', texto: '1' }, acierto, segundos: 1, hora: '' });
  it('un repaso no altera el primer intento', () => {
    const e: Estado = { ...ESTADO_INICIAL, intentos: [i(false, 'leccion'), i(true, 'repaso')] };
    expect(primerIntento(e, 'R')?.acierto).toBe(false);
  });
  it('lo fallado vuelve al final y no cuenta como acierto al primero', () => {
    let s = nuevaSesion([{ id: 'A' }, { id: 'B' }] as Reto[]);
    s = avanzar(s, false);
    expect(s.cola).toEqual(['B', 'A']);
    s = avanzar(avanzar(s, true), true);
    expect(s).toMatchObject({ cola: [], alPrimero: 1 });
  });
});

describe('unidades 1 y 2', () => {
  it('propios: reconstruye una matriz simétrica', () => {
    const A = [[4, 1, 0.5], [1, 3, -1], [0.5, -1, 2]];
    const { valores, vectores } = M.propios(A);
    A.forEach((f, i) => f.forEach((x, j) => expect(M.suma(valores.map((l, k) => l * vectores[k]![i]! * vectores[k]![j]!))).toBeCloseTo(x, 8)));
  });
  it('fundamentos: medias, covarianza y cambio de signo', () => {
    expect(M.media(M.ESTUDIANTES)).toEqual([5, 12]);
    expect(M.covarianza(M.ESTUDIANTES)).toBeCloseTo(5.75);
    expect(M.covarianza(M.conNota(18))).toBeCloseTo(-1.75);
  });
  it('supuestos: enderezar convierte Mahalanobis en euclidiana', () => {
    for (const p of [[1.5, 1.5], [1.5, -1.5], [0.3, -2]] as const) {
      const z = M.enderezar(p, 1);
      expect(z[0] ** 2 + z[1] ** 2).toBeCloseTo(M.mahalanobis2(p), 8);
    }
    expect(Math.sqrt(M.mahalanobis2([1.5, -1.5]) / M.mahalanobis2([1.5, 1.5]))).toBeCloseTo(3); // «el triple»
    expect(M.chi2de2(5.991)).toBeCloseTo(0.95, 3);
  });
  it('afe: girar los ejes no cambia la comunalidad', () => {
    for (const p of M.CARGAS) { const q = M.enEjes(p, 32); expect(q[0] ** 2 + q[1] ** 2).toBeCloseTo(p[0] ** 2 + p[1] ** 2, 10); }
  });
  it('ward: la fórmula coincide con el aumento de la suma de cuadrados', () => {
    for (const s of [0, 0.6, 1.7, 3]) { const w = M.ward(s); expect(w.junto - w.separados).toBeCloseTo(w.formula, 10); }
  });
  it('k-medias: el desorden nunca sube y la media es el mejor centro', () => {
    const w = M.PASOS.slice(1).map((p) => p.w);
    w.slice(1).forEach((x, i) => expect(x).toBeLessThanOrEqual(w[i]! + 1e-9));
    const m = M.media(M.CASAS);
    for (const c of [[0, 0], [1, -1]] as const) expect(M.sc(M.CASAS, c)).toBeCloseTo(M.sc(M.CASAS) + M.CASAS.length * M.dist2(m, c), 10);
    expect(new Set(M.PASOS.at(-1)!.grupo.map((g, i) => `${Math.floor(i / 9)}-${g}`)).size).toBe(3);
  });
  it('k-medias: el codo está en 3', () => {
    const w = M.MEJORES.map((p) => p.w);
    expect(w[1]! - w[2]!).toBeGreaterThan(4 * (w[2]! - w[3]!));
  });
  it('correspondencias: inercia = χ²/n = suma de autovalores', () => {
    const { valores, filas, columnas } = M.correspondencias(1);
    expect(M.chi2(1)).toBeCloseTo(15.75, 10);
    expect(M.suma(valores)).toBeCloseTo(M.chi2(1) / 100, 10);
    const [costa, sierra] = filas; const [radio, , internet] = columnas;
    expect(Math.sign(sierra![0])).toBe(Math.sign(radio![0]));
    expect(Math.sign(costa![0])).toBe(Math.sign(internet![0]));
    expect(Math.sign(costa![0])).toBe(-Math.sign(sierra![0]));
    const mayor = [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [M.aporte(1, i, j), i, j])).sort((a, b) => b[0]! - a[0]!)[0]!;
    expect(mayor.slice(1)).toEqual([1, 0]); // Sierra y radio
  });
});
