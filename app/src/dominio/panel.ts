/* Participantes simulados para el panel docente. Nunca se mezclan con respuestas reales. */
import { normales } from './acp.ts';
import type { Contenido, Reto } from './esquema.ts';
import type { Intento } from './progreso.ts';
import { suma } from './multivariante.ts';

export type Simulado = { id: string; aciertos: number[] };
const uniforme = (N: () => number) => { const z = N(); return 0.5 * (1 + Math.sign(z) * Math.sqrt(1 - Math.exp((-2 * z * z) / Math.PI))); }; // Φ(z), aproximada

export function simular(c: Contenido, n = 240): { retos: { r: Reto; tema: string }[]; gente: Simulado[] } {
  const N = normales(2026);
  const retos = c.curso.temas.flatMap((t) => (c.temas[t.id]?.retos ?? []).map((r) => ({ r, tema: t.id })));
  const dificultad = retos.map(({ r }) => N() * 0.7 + (r.nivel === 'demostracion' ? 0.25 : -0.45));
  const fuerza = retos.map(() => 0.8 + uniforme(N) * 0.9);
  const gente = Array.from({ length: n }, (_, i) => {
    const general = N();
    const porTema = Object.fromEntries(c.curso.temas.map((t) => [t.id, 0.8 * general + 0.6 * N()]));
    return {
      id: `SIM-${String(i + 1).padStart(3, '0')}`,
      aciertos: retos.map(({ r, tema }, j) => {
        const azar = r.tipo === 'opcion_multiple' ? 0.2 : 0;
        const p = azar + (1 - azar) / (1 + Math.exp(-fuerza[j]! * (porTema[tema]! - dificultad[j]!)));
        return uniforme(N) < p ? 1 : 0;
      }),
    };
  });
  return { retos, gente };
}

const media = (x: number[]) => suma(x) / x.length;
export function correlacion(a: number[], b: number[]): number | null {
  const [ma, mb] = [media(a), media(b)];
  const [sa, sb] = [suma(a.map((x) => (x - ma) ** 2)), suma(b.map((x) => (x - mb) ** 2))];
  return sa * sb > 1e-12 ? suma(a.map((x, i) => (x - ma) * (b[i]! - mb))) / Math.sqrt(sa * sb) : null;
}
/** Consistencia interna para respuestas 0/1 completas. */
export function kr20(m: number[][]): number | null {
  const k = m[0]?.length ?? 0;
  const t = m.map(suma);
  const v = media(t.map((x) => (x - media(t)) ** 2));
  if (k < 2 || v < 1e-12) return null;
  const pq = suma(Array.from({ length: k }, (_, j) => { const p = media(m.map((f) => f[j]!)); return p * (1 - p); }));
  return (k / (k - 1)) * (1 - pq / v);
}
/** Dificultad y correlación ítem-total corregida de cada reto. */
export function items(m: number[][]) {
  const t = m.map(suma);
  return (m[0] ?? []).map((_, j) => { const x = m.map((f) => f[j]!); return { p: media(x), r: correlacion(x, t.map((v, i) => v - x[i]!)) }; });
}

const celda = (v: unknown) => { let s = String(v ?? ''); if (/^[=+@]/.test(s)) s = `'${s}`; return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
export const aCsv = (filas: unknown[][]) => filas.map((f) => f.map(celda).join(',')).join('\n');
export const csvSimulado = (s: ReturnType<typeof simular>) => aCsv([['id', 'simulado', ...s.retos.map(({ r }) => r.id)], ...s.gente.map((g) => [g.id, 1, ...g.aciertos])]);
/** Una fila por intento. `primer_intento` se deduce del orden. */
export const csvIntentos = (xs: Intento[]) => aCsv([
  ['reto', 'version', 'contexto', 'primer_intento', 'acierto', 'segundos', 'hora', 'respuesta', 'simulado'],
  ...xs.map((x, i) => [x.reto, x.version, x.contexto, xs.findIndex((y) => y.reto === x.reto) === i ? 1 : 0, x.acierto ? 1 : 0, x.segundos, x.hora, JSON.stringify(x.respuesta), 0]),
]);
