import { AUTO, desvio, direccion, NUBE, punto, varianzaEn, type Punto } from '../dominio/acp.ts';
import * as M from '../dominio/multivariante.ts';

/* Parte comprobable de cada motor: controles y condición de logro. El dibujo está en vistas/. */
export type Control = { nombre: string; min: number; max: number; paso: number; inicial: number; unidad?: string; opciones?: string[] };
export type Logica = { controles: Control[]; cumple(v: readonly number[]): boolean };

const c = (nombre: string, min: number, max: number, paso: number, inicial: number, unidad?: string): Control => ({ nombre, min, max, paso, inicial, ...(unidad && { unidad }) });
const elegir = (nombre: string, opciones: string[], inicial: number): Control => ({ nombre, min: 1, max: opciones.length, paso: 1, inicial, opciones });
const angulo = (inicial: number) => c('Ángulo de la varilla', 0, 180, 1, inicial, '°');
const cerca = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol + 1e-9;
export const PUNTO_X: Punto = [2.4, 1.3];
export const RADIO = 2.1;

export const LOGICA: Record<string, Logica> = {
  'fundamentos.filas': { controles: [c('Fila de la tabla', 1, 5, 1, 1)], cumple: ([i]) => i === 3 },
  'fundamentos.centro': { controles: [c('Centro en horas', 1, 9, 0.5, 2), c('Centro en nota', 6, 18, 0.5, 16)], cumple: ([x = 0, y = 0]) => cerca(x, 5, 0) && cerca(y, 12, 0) },
  'fundamentos.areas': { controles: [c('Nota del primer estudiante', 4, 20, 1, 8)], cumple: ([n = 8]) => M.covarianza(M.conNota(n)) < 0 },
  'fundamentos.producto': { controles: [elegir('Primera columna', ['Horas', 'Nota'], 1), elegir('Segunda columna', ['Horas', 'Nota'], 1)], cumple: ([i, j]) => i !== j },

  'supuestos.raro': { controles: [c('Posición en el círculo', 0, 180, 1, 45, '°')], cumple: ([g = 0]) => { const a = direccion(g); return M.mahalanobis2([a[0] * RADIO, a[1] * RADIO]) > 0.97 * (RADIO ** 2 / (1 - M.RHO)); } },
  'supuestos.regla': { controles: [c('Desviación estándar', 0.5, 4, 0.1, 0.5)], cumple: ([s = 1]) => cerca(3 / s, 1, 0.02) },
  'supuestos.enderezar': { controles: [c('Transformación', 0, 1, 0.02, 0)], cumple: ([t = 0]) => t >= 0.99 },
  'supuestos.corte': { controles: [c('Corte de d²', 0.5, 12, 0.1, 1)], cumple: ([x = 0]) => cerca(x, 5.99, 0.15) },

  'acp.sombras': { controles: [angulo(130)], cumple: ([t = 0]) => varianzaEn(NUBE, t) > 0.97 * AUTO.valores[0] },
  'acp.proyeccion': { controles: [angulo(12)], cumple: ([t = 0]) => Math.abs(punto(PUNTO_X, direccion(t))) < 0.12 },
  'acp.cuadrados': { controles: [angulo(30)], cumple: ([t = 0]) => varianzaEn(NUBE, t) < 1.08 * AUTO.valores[1] },
  'acp.largo': { controles: [c('Largo de a', 1, 3, 0.1, 1)], cumple: ([x = 1]) => x >= 2.95 },
  'acp.autovector': { controles: [angulo(77)], cumple: ([t = 0]) => desvio(NUBE, t) < 2.2 && varianzaEn(NUBE, t) > 0.95 * AUTO.valores[0] },

  'afe.titiritero': { controles: [c('Factor oculto: razonamiento matemático', -2, 2, 0.1, -1.5)], cumple: ([f = 0]) => f >= 1.85 },
  'afe.correlacion': { controles: [c('Carga de X₁', 0, 0.95, 0.05, 0.3), c('Carga de X₂', 0, 0.95, 0.05, 0.3)], cumple: ([a = 0, b = 0]) => a * b > 0.7 },
  'afe.matriz': { controles: [c('Carga de X₁', 0, 0.95, 0.05, 0.9), c('Carga de X₂', 0, 0.95, 0.05, 0.8), c('Carga de X₃', 0, 0.95, 0.05, 0.6)], cumple: ([a = 1]) => a <= 0.2 + 1e-9 },
  'afe.rotacion': { controles: [c('Giro de los ejes', 0, 90, 1, 0, '°')], cumple: ([g = 0]) => M.simplicidad(g) > 0.985 * M.SIMPLICIDAD_MAX },

  'jerarquico.corte': { controles: [c('Altura del corte', 0, 4.4, 0.1, 0)], cumple: ([h = 0]) => M.cortar(M.ARBOL, h).length === 3 },
  'jerarquico.enlace': { controles: [elegir('Enlace', ['Simple', 'Promedio', 'Completo'], 1)], cumple: ([k]) => k === 3 },
  'jerarquico.ward': { controles: [c('Separación entre los grupos', 0, 3, 0.1, 2.6)], cumple: ([s = 3]) => M.ward(s).formula < 1 },
  'jerarquico.tamano': { controles: [c('Casos en A', 1, 10, 1, 1), c('Casos en B', 1, 10, 1, 1)], cumple: ([a, b]) => a === 10 && b === 10 },

  'kmedias.bandera': { controles: [c('Este a oeste', -2.5, 2.5, 0.05, 2), c('Sur a norte', -2, 2, 0.05, 1.6)], cumple: ([x = 0, y = 0]) => M.sc(M.CASAS, [x, y]) <= 1.02 * M.sc(M.CASAS) },
  'kmedias.parabola': { controles: [c('Centro c', 0, 10, 0.1, 9)], cumple: ([x = 0]) => cerca(x, 5, 0.1) },
  'kmedias.pasos': { controles: [c('Paso', 0, M.PASOS.length - 1, 1, 0)], cumple: ([p]) => p === M.PASOS.length - 1 },
  'kmedias.codo': { controles: [c('Número de grupos K', 1, 6, 1, 1)], cumple: ([k]) => k === 3 },

  'correspondencias.perfiles': { controles: [c('Asociación', 0, 1, 0.05, 1)], cumple: ([t = 1]) => t < 0.01 },
  'correspondencias.celda': { controles: [elegir('Región', M.REGIONES, 3), elegir('Medio', M.MEDIOS, 3)], cumple: ([i, j]) => i === 2 && j === 1 },
  'correspondencias.inercia': { controles: [c('Personas encuestadas', 100, 1000, 50, 100)], cumple: ([n = 0]) => n >= 1000 },
  'correspondencias.mapa': { controles: [c('Asociación', 0, 1, 0.05, 0.1)], cumple: ([t = 0]) => t >= 0.99 },
};
