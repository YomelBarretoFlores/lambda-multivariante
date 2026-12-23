import { describe, expect, it } from 'vitest';
import { aplicar, AUTO, covarianzas, desvio, direccion, NUBE, punto, varianzaEn } from '../src/dominio/acp.ts';
import { avanzar, ESTADO_INICIAL, nuevaSesion, primerIntento, type Estado, type Intento } from '../src/dominio/progreso.ts';
import * as D from '../src/dominio/dependencia.ts';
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

describe('unidades 3 y 4', () => {
  it('logística: el odds ratio es e^β en toda la curva', () => {
    const odds = (x: number) => D.pLogit(x) / (1 - D.pLogit(x));
    for (const x of [0, 3.5, 9]) expect(odds(x + 1) / odds(x)).toBeCloseTo(Math.exp(0.8), 8);
    expect(Math.exp(0.8).toFixed(2)).toBe('2.23');
  });
  it('multinomial: bus y a pie empatan a 4 km; los momios son proporcionales', () => {
    const p = D.porDistancia(4);
    expect(p[1]! / p[0]!).toBeCloseTo(1);
    const o = (j: 0 | 1, x: number) => D.acumulada(j, x) / (1 - D.acumulada(j, x));
    for (const j of [0, 1] as const) expect(o(j, 3) / o(j, 2)).toBeCloseTo(Math.exp(-0.8), 8);
  });
  it('discriminante: con covarianzas iguales la frontera es lineal', () => {
    const f = (x: number, y: number) => D.diferencia([x, y]);
    expect(f(0, 0.1)).toBeCloseTo(0, 10);
    expect(f(2, 1) + f(0, 0)).toBeCloseTo(f(1, 1) + f(1, 0), 8); // afín en x e y
    const g = (x: number, y: number) => D.diferencia([x, y], 0.9);
    expect(Math.abs(g(2, 0) - 2 * g(1, 0) + g(0, 0))).toBeGreaterThan(0.1); // curva
  });
  it('discriminante: la regla cuadrática compara densidades normales', () => {
    const ln = (x: readonly [number, number], m: readonly [number, number], e: number, r: number) => {
      const [u, v, s] = [x[0] - m[0], x[1] - m[1], 0.56 * e]; // ln f(x) sin la constante común
      return -0.5 * Math.log(s * s - (r * s) ** 2) - (s * u * u - 2 * r * s * u * v + s * v * v) / (2 * (s * s - (r * s) ** 2));
    };
    for (const t of [0, 0.5, 0.9]) for (const x of [[0, 0], [1.2, -0.7], [-2, 1]] as const) {
      const esperado = -2 * (ln(x, D.MEDIAS[0], 1 + 0.9 * t, 0.6 * (1 - 1.5 * t)) - ln(x, D.MEDIAS[1], 1 - 0.55 * t, 0.6)) - 2 * Math.log(0.7 / 0.3);
      expect(D.diferencia(x, t, 0.7)).toBeCloseTo(esperado, 8);
    }
  });
  it('canónica: el autovalor es la mayor correlación al cuadrado', () => {
    const [c1, c2] = D.CANONICAS;
    expect(Math.abs(D.corrUV(c1!.a, c1!.b))).toBeCloseTo(c1!.rho, 8);
    let max = 0;
    for (let a = 0; a < 180; a += 2) for (let b = 0; b < 180; b += 2) max = Math.max(max, Math.abs(D.corrUV(direccion(a), direccion(b))));
    expect(max).toBeLessThanOrEqual(c1!.rho + 1e-9);
    expect(max).toBeGreaterThan(c1!.rho - 0.005);
    expect(D.desvioM(c1!.a)).toBeLessThan(1e-3);
    expect(c1!.rho).toBeGreaterThan(2 * c2!.rho); // «mucho más débil»
    for (const v of [[1, 0], [0, 1]] as const) for (const w of [[1, 0], [0, 1]] as const) expect(Math.abs(D.corrUV(v, w))).toBeLessThan(c1!.rho); // «ninguna variable sola»
  });
  it('sem: los residuos son mínimos cerca de φ = 0.45', () => {
    const mejor = Array.from({ length: 20 }, (_, i) => i / 20).sort((a, b) => D.srmr(a) - D.srmr(b))[0];
    expect(mejor).toBeCloseTo(0.45);
  });
  it('ajuste y sendero: valores citados en los textos', () => {
    expect(D.rmsea(30, 10, 201)).toBeCloseTo(0.1);
    expect(D.rmsea(16, 8, 300)).toBeLessThan(0.06);
    expect(D.cfi(20)).toBeGreaterThan(0.95);
    expect(D.ave([0.8, 0.7, 0.6])).toBeCloseTo(0.497, 3);
    let area = 0;
    for (let x = 0.005; x < 80; x += 0.01) area += 0.01 * D.densidadChi2(x, 8);
    expect(area).toBeCloseTo(1, 3);
  });
});
