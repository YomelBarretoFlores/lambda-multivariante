/* Cálculo de ACP en dos dimensiones. Los ángulos van en grados. */
export type Punto = readonly [number, number];
export type Nube = readonly Punto[];

/** Generador reproducible (mulberry32) con normales por Box-Muller. */
export function normales(semilla: number): () => number {
  let s = semilla;
  const u = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}

export const rad = (grados: number) => (grados * Math.PI) / 180;
export const direccion = (grados: number): Punto => [Math.cos(rad(grados)), Math.sin(rad(grados))];
export const punto = (a: Punto, b: Punto) => a[0] * b[0] + a[1] * b[1];

export function centrar(p: Nube): Nube {
  const m = [0, 1].map((k) => p.reduce((s, q) => s + q[k]!, 0) / p.length);
  return p.map((q) => [q[0] - m[0]!, q[1] - m[1]!] as const);
}

function nube(semilla: number, n: number, grados: number, largo: number, ancho: number): Nube {
  const N = normales(semilla);
  const [c, s] = direccion(grados);
  return centrar(Array.from({ length: n }, () => {
    const u = N() * largo;
    const v = N() * ancho;
    return [u * c - v * s, u * s + v * c] as const;
  }));
}

export type Matriz2 = readonly [Punto, Punto];

/** Covarianzas muestrales (divisor n − 1) de una nube centrada. */
export function covarianzas(p: Nube): Matriz2 {
  const c = (i: 0 | 1, j: 0 | 1) => p.reduce((s, q) => s + q[i] * q[j], 0) / (p.length - 1);
  return [[c(0, 0), c(0, 1)], [c(0, 1), c(1, 1)]];
}

export const aplicar = (S: Matriz2, a: Punto): Punto => [punto(S[0], a), punto(S[1], a)];

export function varianzaEn(p: Nube, grados: number): number {
  const a = direccion(grados);
  return punto(a, aplicar(covarianzas(p), a));
}

/** Autovalores de mayor a menor y ángulo del primer autovector, en [0, 180). */
export function autovalores(p: Nube): { valores: Punto; angulo: number } {
  const S = covarianzas(p);
  const media = (S[0][0] + S[1][1]) / 2;
  const r = Math.hypot((S[0][0] - S[1][1]) / 2, S[0][1]);
  const angulo = (Math.atan2(2 * S[0][1], S[0][0] - S[1][1]) * 90) / Math.PI;
  return { valores: [media + r, media - r], angulo: (angulo + 180) % 180 };
}

/** Desvío en grados entre a y Sa. Es 0 solo si a es autovector. */
export function desvio(p: Nube, grados: number): number {
  const a = direccion(grados);
  const b = aplicar(covarianzas(p), a);
  return (Math.acos(Math.min(1, punto(a, b) / Math.hypot(...b))) * 180) / Math.PI;
}

/** 32 estudiantes inventados: Álgebra y Estadística, ya centradas. */
export const NUBE = nube(23, 32, 33 /* nominal; el ángulo real sale de AUTO */, 1.45, 0.55);
export const AUTO = autovalores(NUBE);
export const NUBE_RETO = nube(11, 34, 34, 1.5, 0.5);
export const AUTO_RETO = autovalores(NUBE_RETO);
