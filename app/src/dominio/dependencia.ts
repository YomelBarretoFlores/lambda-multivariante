/* Cálculos de las escenas de las unidades 3 y 4. Todos los datos son inventados. */
import { direccion, normales, punto, type Nube, type Punto } from './acp.ts';
import { media, suma } from './multivariante.ts';

export const sig = (v: number) => 1 / (1 + Math.exp(-v));
export const LOGIT = { b0: -4, b1: 0.8 };
export const pLogit = (x: number) => sig(LOGIT.b0 + LOGIT.b1 * x);

/* Multinomial */
export const reparto = (etas: number[]) => { const e = etas.map(Math.exp); const s = suma(e); return e.map((v) => v / s); };
export const TRANSPORTE = ['A pie', 'Bus', 'Colectivo'];
export const porDistancia = (x: number) => reparto([0, -2 + 0.5 * x, -5 + 0.9 * x]);
export const ORDINAL = { cortes: [0, 2] as const, beta: 0.8 };
export const acumulada = (j: 0 | 1, x: number) => sig(ORDINAL.cortes[j] - ORDINAL.beta * x);
export const ordinal = (x: number) => [acumulada(0, x), acumulada(1, x) - acumulada(0, x), 1 - acumulada(1, x)];

/* Discriminante: grupo 0 solventes, grupo 1 en quiebra. */
export const MEDIAS: readonly [Punto, Punto] = [[0.7, -0.4], [-0.7, 0.6]];
const [VAR, RHO] = [0.56, 0.6];
export const EMPRESAS: readonly [Nube, Nube] = (() => {
  const N = normales(17);
  const s = Math.sqrt(VAR);
  const grupo = (m: Punto) => Array.from({ length: 28 }, () => { const [u, v] = [N(), N()]; return [m[0] + s * u, m[1] + s * (RHO * u + Math.sqrt(1 - RHO ** 2) * v)] as const; });
  return [grupo(MEDIAS[0]), grupo(MEDIAS[1])];
})();
/** Distancia de Mahalanobis al cuadrado. `escala` y `rho` permiten covarianzas distintas por grupo. */
export function d2(x: Punto, m: Punto, escala = 1, rho = RHO): number {
  const [a, b] = [x[0] - m[0], x[1] - m[1]];
  return (a * a - 2 * rho * a * b + b * b) / (VAR * escala * (1 - rho * rho));
}
const lnDet = (escala: number, rho: number) => Math.log((VAR * escala) ** 2 * (1 - rho * rho));
/** Regla de asignación: d₁² + ln|Σ₁| − (d₂² + ln|Σ₂|) + 2 ln(π₂/π₁). Negativa asigna al grupo 1. Con t = 0 las covarianzas son iguales. */
export const diferencia = (x: Punto, t = 0, previa = 0.5) => {
  const [e1, r1, e2] = [1 + 0.9 * t, RHO * (1 - 1.5 * t), 1 - 0.55 * t];
  return d2(x, MEDIAS[0], e1, r1) - d2(x, MEDIAS[1], e2) + lnDet(e1, r1) - lnDet(e2, RHO) + 2 * Math.log((1 - previa) / previa);
};
/** Separación de Fisher: distancia entre medias al cuadrado sobre dispersión interna. */
export function fisher(g: number): number {
  const a = direccion(g);
  const [p, q] = EMPRESAS.map((e) => e.map((x) => punto(a, x))) as [number[], number[]];
  const m = (v: number[]) => suma(v) / v.length;
  const s = (v: number[]) => suma(v.map((x) => (x - m(v)) ** 2));
  return (m(p) - m(q)) ** 2 / ((s(p) + s(q)) / (p.length + q.length - 2));
}
export const FISHER_MAX = Math.max(...Array.from({ length: 361 }, (_, i) => fisher(i / 2)));

/* Correlación canónica: hábitos (X) y notas (Y) de 90 estudiantes simulados. */
type M2 = readonly [Punto, Punto];
const por = (A: M2, v: Punto): Punto => [punto(A[0], v), punto(A[1], v)];
const inv = (A: M2): M2 => { const d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; return [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]; };
const tr = (A: M2): M2 => [[A[0][0], A[1][0]], [A[0][1], A[1][1]]];
export const [HABITOS, NOTAS]: readonly [Nube, Nube] = (() => {
  const N = normales(5);
  const filas = Array.from({ length: 90 }, () => {
    const [f, g] = [N(), N()];
    return [[0.75 * f + 0.65 * N(), 0.6 * f + 0.35 * g + 0.7 * N()], [0.6 * f + 0.6 * N(), 0.8 * f + 0.3 * g + 0.45 * N()]] as const;
  });
  const estandar = (p: Nube): Nube => {
    const m = media(p);
    const s = [0, 1].map((k) => Math.sqrt(suma(p.map((q) => (q[k]! - m[k]!) ** 2)) / (p.length - 1)));
    return p.map((q) => [(q[0] - m[0]) / s[0]!, (q[1] - m[1]) / s[1]!] as const);
  };
  return [estandar(filas.map((r) => r[0])), estandar(filas.map((r) => r[1]))];
})();
const cruz = (A: Nube, B: Nube): M2 => { const c = (i: 0 | 1, j: 0 | 1) => suma(A.map((p, k) => p[i] * B[k]![j])) / (A.length - 1); return [[c(0, 0), c(0, 1)], [c(1, 0), c(1, 1)]]; };
export const SXX = cruz(HABITOS, HABITOS);
export const SYY = cruz(NOTAS, NOTAS);
export const SXY = cruz(HABITOS, NOTAS);
export const covUV = (a: Punto, b: Punto) => punto(a, por(SXY, b));
export const corrUV = (a: Punto, b: Punto) => covUV(a, b) / Math.sqrt(punto(a, por(SXX, a)) * punto(b, por(SYY, b)));
export const Ma = (a: Punto): Punto => por(inv(SXX), por(SXY, por(inv(SYY), por(tr(SXY), a))));
export const mejorB = (a: Punto): Punto => por(inv(SYY), por(tr(SXY), a));
/** Mayor correlación al cuadrado que se logra con la dirección a. */
export const rho2 = (a: Punto) => punto(por(tr(SXY), a), mejorB(a)) / punto(a, por(SXX, a));
/** Desvío entre a y Ma en grados, como rectas. */
export const desvioM = (a: Punto) => { const m = Ma(a); return (Math.acos(Math.min(1, Math.abs(punto(a, m)) / (Math.hypot(...a) * Math.hypot(...m)))) * 180) / Math.PI; };
export const CANONICAS = (() => {
  const I: Punto[] = [Ma([1, 0]), Ma([0, 1])];
  const [p, q, r, s] = [I[0]![0], I[1]![0], I[0]![1], I[1]![1]];
  const h = Math.sqrt(((p - s) / 2) ** 2 + q * r);
  return [(p + s) / 2 + h, (p + s) / 2 - h].map((l) => {
    const v: Punto = [q, l - p];
    const n = Math.hypot(...v) * Math.sign(v[0] || 1);
    const a: Punto = [v[0] / n, v[1] / n];
    const b0 = mejorB(a);
    const nb = Math.hypot(...b0);
    return { rho: Math.sqrt(l), a, b: [b0[0] / nb, b0[1] / nb] as Punto };
  });
})();
export const angulo = (v: Punto) => (((Math.atan2(v[1], v[0]) * 180) / Math.PI) + 180) % 180;
export const puntajes = (a: Punto, b: Punto): Nube => {
  const [su, sv] = [Math.sqrt(punto(a, por(SXX, a))), Math.sqrt(punto(b, por(SYY, b)))];
  return HABITOS.map((x, i) => [punto(a, x) / su, punto(b, NOTAS[i]!) / sv] as const);
};

/* SEM: dos factores con dos preguntas cada uno. */
export const CARGAS_SEM = [0.8, 0.7, 0.75, 0.7];
export const implicada = (phi: number, l = CARGAS_SEM) => l.map((a, i) => l.map((b, j) => (i === j ? 1 : a * b * (i < 2 === j < 2 ? 1 : phi))));
const RUIDO = [[0, 0.02, 0.01, -0.015], [0.02, 0, -0.01, 0.012], [0.01, -0.01, 0, -0.02], [-0.015, 0.012, -0.02, 0]];
export const OBSERVADA = implicada(0.45).map((f, i) => f.map((v, j) => v + RUIDO[i]![j]!));
export const residuos = (phi: number) => { const S = implicada(phi); return OBSERVADA.map((f, i) => f.map((v, j) => v - S[i]![j]!)); };
export const srmr = (phi: number) => { const r = residuos(phi).flatMap((f, i) => f.slice(0, i + 1)); return Math.sqrt(suma(r.map((v) => v * v)) / r.length); };

/* Ajuste */
export const FLECHAS = [34, 22, 15, 11, 8, 5.5, 3.2, 1.4, 0];
export const GL = 8;
export const rmsea = (chi: number, gl: number, n: number) => Math.sqrt(Math.max(chi - gl, 0) / (gl * (n - 1)));
export const BASE = { chi: 400, gl: 15 };
export const cfi = (chi: number) => 1 - Math.max(chi - GL, 0) / Math.max(BASE.chi - BASE.gl, chi - GL);
/** Densidad de la χ² con grados de libertad pares. */
export const densidadChi2 = (x: number, gl: number) => { let f = 1; for (let k = 2; k < gl / 2; k++) f *= k; return (x ** (gl / 2 - 1) * Math.exp(-x / 2)) / (2 ** (gl / 2) * f); };

/* Sendero */
export const DIRECTO = 0.2;
export const TRAMO_B = 0.5;
export const ave = (l: readonly number[]) => suma(l.map((x) => x * x)) / l.length;
