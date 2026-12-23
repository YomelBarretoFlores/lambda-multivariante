import { AUTO, desvio, direccion, NUBE, punto, varianzaEn, type Punto } from '../dominio/acp.ts';

/* Parte comprobable de cada motor: controles y condición de logro. El dibujo está en vistas.tsx. */
export type Control = { nombre: string; min: number; max: number; paso: number; inicial: number; unidad?: string };
export type Logica = { controles: Control[]; cumple(v: readonly number[]): boolean };

const angulo = (inicial: number): Control => ({ nombre: 'Ángulo de la varilla', min: 0, max: 180, paso: 1, inicial, unidad: '°' });
export const PUNTO_X: Punto = [2.4, 1.3];

export const LOGICA: Record<string, Logica> = {
  'acp.sombras': { controles: [angulo(130)], cumple: ([t = 0]) => varianzaEn(NUBE, t) > 0.97 * AUTO.valores[0] },
  'acp.proyeccion': { controles: [angulo(12)], cumple: ([t = 0]) => Math.abs(punto(PUNTO_X, direccion(t))) < 0.12 },
  'acp.cuadrados': { controles: [angulo(30)], cumple: ([t = 0]) => varianzaEn(NUBE, t) < 1.08 * AUTO.valores[1] },
  'acp.largo': { controles: [{ nombre: 'Largo de a', min: 1, max: 3, paso: 0.1, inicial: 1 }], cumple: ([c = 1]) => c >= 2.95 },
  'acp.autovector': { controles: [angulo(77)], cumple: ([t = 0]) => desvio(NUBE, t) < 2.2 && varianzaEn(NUBE, t) > 0.95 * AUTO.valores[0] },
};
