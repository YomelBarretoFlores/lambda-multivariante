/* Cálculos de las escenas de las unidades 1 y 2. Todos los datos son inventados. */
import { normales, type Nube, type Punto } from './acp.ts';

export const suma = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);
export const dist2 = (a: Punto, b: Punto) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
export const media = (p: Nube): Punto => [suma(p.map((q) => q[0])) / p.length, suma(p.map((q) => q[1])) / p.length];
export const sc = (p: Nube, c: Punto = media(p)) => suma(p.map((q) => dist2(q, c)));

/** Autovalores y autovectores de una matriz simétrica (Jacobi), de mayor a menor. */
export function propios(M: readonly (readonly number[])[]): { valores: number[]; vectores: number[][] } {
  const n = M.length;
  const A = M.map((f) => [...f]);
  const V = A.map((_, i) => A.map((_, j): number => (i === j ? 1 : 0)));
  for (let vuelta = 0; vuelta < 60; vuelta++) {
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p]![q]!) < 1e-14) continue;
      const t = 0.5 * Math.atan2(2 * A[p]![q]!, A[p]![p]! - A[q]![q]!);
      const [c, s] = [Math.cos(t), Math.sin(t)];
      for (let k = 0; k < n; k++) { const [x, y] = [A[k]![p]!, A[k]![q]!]; A[k]![p] = c * x + s * y; A[k]![q] = c * y - s * x; }
      for (let k = 0; k < n; k++) { const [x, y] = [A[p]![k]!, A[q]![k]!]; A[p]![k] = c * x + s * y; A[q]![k] = c * y - s * x; }
      for (let k = 0; k < n; k++) { const [x, y] = [V[k]![p]!, V[k]![q]!]; V[k]![p] = c * x + s * y; V[k]![q] = c * y - s * x; }
    }
  }
  const orden = A.map((_, i) => i).sort((i, j) => A[j]![j]! - A[i]![i]!);
  return { valores: orden.map((i) => A[i]![i]!), vectores: orden.map((i) => V.map((f) => f[i]!)) };
}

/* Fundamentos: horas de estudio y nota de cinco estudiantes. */
export const ESTUDIANTES: Nube = [[2, 8], [4, 11], [5, 12], [7, 14], [7, 15]];
export const conNota = (nota: number): Nube => ESTUDIANTES.map((p, i) => (i ? p : [p[0], nota]));
export function covarianza(p: Nube): number {
  const m = media(p);
  return suma(p.map((q) => (q[0] - m[0]) * (q[1] - m[1]))) / (p.length - 1);
}

/* Supuestos: talla y peso estandarizados con correlación 0.8. */
export const RHO = 0.8;
/** Mahalanobis al cuadrado con varianzas 1 y correlación RHO. */
export const mahalanobis2 = ([x, y]: Punto) => (x * x - 2 * RHO * x * y + y * y) / (1 - RHO * RHO);
export const PERSONAS: Nube = (() => {
  const N = normales(41);
  return Array.from({ length: 140 }, () => { const [u, v] = [N(), N()]; return [u, RHO * u + Math.sqrt(1 - RHO * RHO) * v] as const; });
})();
/** Transforma hacia z = Σ^(-1/2) x. Con t = 0 no cambia nada; con t = 1 la nube queda esférica. */
export function enderezar([x, y]: Punto, t: number): Punto {
  const f = (l: number) => 1 + (1 / Math.sqrt(l) - 1) * t;
  const u = ((x + y) / Math.SQRT2) * f(1 + RHO);
  const v = ((y - x) / Math.SQRT2) * f(1 - RHO);
  return [(u - v) / Math.SQRT2, (u + v) / Math.SQRT2];
}
export const chi2de2 = (c: number) => 1 - Math.exp(-c / 2);

/* AFE: cargas de seis ítems sin rotar. */
const LIMPIAS: Nube = [[0.82, 0.08], [0.76, 0.15], [0.7, 0.05], [0.1, 0.8], [0.05, 0.72], [0.18, 0.75]];
export const enEjes = ([x, y]: Punto, g: number): Punto => { const r = (g * Math.PI) / 180; return [x * Math.cos(r) + y * Math.sin(r), y * Math.cos(r) - x * Math.sin(r)]; };
export const CARGAS: Nube = LIMPIAS.map((p) => enEjes(p, -32));
export const simplicidad = (g: number) => suma(CARGAS.map((p) => { const [a, b] = enEjes(p, g); return (a * a - b * b) ** 2; }));
export const SIMPLICIDAD_MAX = Math.max(...Array.from({ length: 181 }, (_, i) => simplicidad(i / 2)));

/* Conglomerados jerárquicos con enlace promedio. */
export const DISTRITOS: Nube = [[-2, -1], [-1.6, -0.6], [-2.1, -0.2], [1.6, 1.2], [2.1, 1.6], [1, -1.4], [1.5, -1.8], [1.4, -1.0]];
export type Rama = { hojas: number[]; altura: number; hijos?: [Rama, Rama] };
export const enlaces = (a: Nube, b: Nube) => {
  const d = a.flatMap((p) => b.map((q) => Math.sqrt(dist2(p, q))));
  return { simple: Math.min(...d), promedio: suma(d) / d.length, completo: Math.max(...d) };
};
export const ARBOL: Rama = (() => {
  let g: Rama[] = DISTRITOS.map((_, i) => ({ hojas: [i], altura: 0 }));
  const puntos = (r: Rama) => r.hojas.map((i) => DISTRITOS[i]!);
  while (g.length > 1) {
    let mejor = { d: Infinity, a: g[0]!, b: g[1]! };
    g.forEach((a, i) => g.slice(i + 1).forEach((b) => { const d = enlaces(puntos(a), puntos(b)).promedio; if (d < mejor.d) mejor = { d, a, b }; }));
    const { a, b, d } = mejor;
    g = [...g.filter((x) => x !== a && x !== b), { hojas: [...a.hojas, ...b.hojas], altura: d, hijos: [a, b] }];
  }
  return g[0]!;
})();
export const cortar = (r: Rama, h: number): Rama[] => (r.altura <= h || !r.hijos ? [r] : r.hijos.flatMap((x) => cortar(x, h)));

/* Ward: dos grupos separados en horizontal. */
const GA: Nube = [[-0.5, 0.4], [0.5, 0.5], [-0.4, -0.5], [0.4, -0.4]];
const GB: Nube = [[-0.4, 0.3], [0.4, 0.3], [0, -0.6]];
export function ward(sep: number) {
  const A = GA.map(([x, y]) => [x - sep / 2, y] as const);
  const B = GB.map(([x, y]) => [x + sep / 2, y] as const);
  const [a, b] = [media(A), media(B)];
  return { A, B, a, b, junto: sc([...A, ...B]), separados: sc(A) + sc(B), formula: ((A.length * B.length) / (A.length + B.length)) * dist2(a, b) };
}

/* K-medias */
export const CASAS: Nube = [[-2, 1.2], [-1.6, 0.4], [-1.8, 1.9], [-0.4, -0.6], [0.3, -1.5], [0.9, 0.1], [1.5, 0.9], [1.5, -0.8]];
export const VALORES = [2, 4, 4, 10];
export const COMUNIDADES: Nube = (() => {
  const N = normales(9);
  return ([[-1.7, 1.1], [1.6, 1.2], [0.2, -1.4]] as Punto[]).flatMap((c) => Array.from({ length: 9 }, () => [c[0] + N() * 0.42, c[1] + N() * 0.36] as const));
})();
export type Paso = { centros: Nube; grupo: number[]; w: number; que: 'inicio' | 'repartir' | 'mover' };
const cercano = (p: Punto, cs: Nube) => cs.reduce((m, c, k) => (dist2(p, c) < dist2(p, cs[m]!) ? k : m), 0);
export function kmedias(datos: Nube, inicio: Nube): Paso[] {
  const costo = (g: number[], cs: Nube) => suma(datos.map((p, i) => dist2(p, cs[g[i]!]!)));
  let centros = inicio;
  let grupo = datos.map(() => -1);
  const pasos: Paso[] = [{ centros, grupo, w: NaN, que: 'inicio' }];
  for (let i = 0; i < 50; i++) {
    const nuevo = datos.map((p) => cercano(p, centros));
    if (nuevo.every((g, j) => g === grupo[j])) break;
    grupo = nuevo;
    pasos.push({ centros, grupo, w: costo(grupo, centros), que: 'repartir' });
    centros = centros.map((c, k) => { const m = datos.filter((_, j) => grupo[j] === k); return m.length ? media(m) : c; });
    pasos.push({ centros, grupo, w: costo(grupo, centros), que: 'mover' });
  }
  return pasos;
}
export const PASOS = kmedias(COMUNIDADES, [[-2.4, 0.6], [-1.6, 0.2], [0, 1]]);
/** Mejor reparto para cada K, con varios inicios. */
export const MEJORES: Paso[] = Array.from({ length: 6 }, (_, i) => {
  const n = COMUNIDADES.length;
  const intentos = Array.from({ length: 60 }, (_, s) => kmedias(COMUNIDADES, Array.from({ length: i + 1 }, (_, k) => COMUNIDADES[(s * 7 + k * (5 + (s % 11))) % n]!)).at(-1)!);
  return intentos.reduce((m, x) => (x.w < m.w ? x : m));
});

/* Correspondencias: región por medio de información, n = 100. */
export const REGIONES = ['Costa', 'Sierra', 'Selva'];
export const MEDIOS = ['Radio', 'TV', 'Internet'];
const FILAS = [40, 40, 20];
const COLUMNAS = [30, 40, 30];
const APARTE = [[-6, 0, 6], [8, -2, -6], [-2, 2, 0]];
export const esperado = (i: number, j: number) => (FILAS[i]! * COLUMNAS[j]!) / 100;
/** Tabla con asociación `t`: 0 es independencia y 1 es la tabla completa. */
export const tabla = (t: number) => FILAS.map((_, i) => COLUMNAS.map((_, j) => esperado(i, j) + t * APARTE[i]![j]!));
export const aporte = (t: number, i: number, j: number) => (tabla(t)[i]![j]! - esperado(i, j)) ** 2 / esperado(i, j);
export const chi2 = (t: number) => suma(FILAS.flatMap((_, i) => COLUMNAS.map((_, j) => aporte(t, i, j))));
/** Coordenadas principales de filas y columnas en dos ejes. */
export function correspondencias(t: number) {
  const S = tabla(t).map((f, i) => f.map((x, j) => (x - esperado(i, j)) / 100 / Math.sqrt(esperado(i, j) / 100)));
  const { valores, vectores } = propios(COLUMNAS.map((_, a) => COLUMNAS.map((_, b) => suma(S.map((f) => f[a]! * f[b]!)))));
  const v = vectores.slice(0, 2).map((x) => (x[0]! > 0 ? x : x.map((y) => -y)));
  const eje = (k: number) => Math.sqrt(Math.max(0, valores[k]!));
  const par = (f: (k: number) => number): Punto => [f(0), f(1)];
  return {
    valores: valores.slice(0, 2),
    filas: S.map((f, i) => par((k) => suma(f.map((s, j) => s * v[k]![j]!)) / Math.sqrt(FILAS[i]! / 100))),
    columnas: COLUMNAS.map((c, j) => par((k) => (v[k]![j]! * eje(k)) / Math.sqrt(c / 100))),
  };
}
