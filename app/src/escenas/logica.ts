import { AUTO, desvio, direccion, NUBE, punto, varianzaEn, type Punto } from '../dominio/acp.ts';
import * as D from '../dominio/dependencia.ts';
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

  'logistica.apuesta': { controles: [c('Probabilidad de aprobar', 0.05, 0.95, 0.05, 0.8)], cumple: ([p = 0]) => cerca(p, 0.5, 0.01) },
  'logistica.logit': { controles: [c('Probabilidad', 0.05, 0.95, 0.05, 0.8)], cumple: ([p = 0]) => cerca(p, 0.2, 0.01) },
  'logistica.curva': { controles: [c('Valor de x', 0, 10, 0.5, 8)], cumple: ([x = 0]) => x === 5 },
  'logistica.paso': { controles: [c('Punto de partida', 0, 9, 0.5, 4.5)], cumple: ([x = 0]) => x >= 8.5 },

  'multinomial.reparto': { controles: [c('Atractivo del colectivo', -2, 3, 0.1, 0)], cumple: ([v = 0]) => D.reparto([0, 0.5, v])[2]! > 0.6 },
  'multinomial.referencia': { controles: [c('Distancia en km', 0, 10, 0.5, 0)], cumple: ([x]) => x === 4 },
  'multinomial.cortes': { controles: [c('Valor de x', 0, 6, 0.1, 0)], cumple: ([x = 0]) => D.ordinal(x)[2]! > 0.5 },
  'multinomial.momios': { controles: [c('Valor de x', 0, 6, 0.5, 0)], cumple: ([x = 0]) => x >= 6 },

  'discriminante.sombras': { controles: [angulo(40)], cumple: ([g = 0]) => D.fisher(g) > 0.97 * D.FISHER_MAX },
  'discriminante.empate': { controles: [c('Liquidez', -2.5, 2.5, 0.05, 1.6), c('Endeudamiento', -2, 2, 0.05, -1.2)], cumple: ([x = 0, y = 0]) => Math.abs(D.diferencia([x, y])) < 0.35 },
  'discriminante.forma': { controles: [c('Diferencia entre covarianzas', 0, 1, 0.05, 0.9)], cumple: ([t = 1]) => t < 0.01 },
  'discriminante.previa': { controles: [c('Proporción esperada de solventes', 0.1, 0.9, 0.05, 0.5)], cumple: ([p = 0]) => p >= 0.8 - 1e-9 },

  'canonica.mezclas': { controles: [c('Mezcla de hábitos', 0, 180, 1, 120, '°'), c('Mezcla de notas', 0, 180, 1, 150, '°')], cumple: ([a = 0, b = 0]) => Math.abs(D.corrUV(direccion(a), direccion(b))) > 0.985 * D.CANONICAS[0]!.rho },
  'canonica.escala': { controles: [c('Largo de a', 1, 3, 0.1, 1)], cumple: ([x = 1]) => x >= 2.95 },
  'canonica.autovector': { controles: [c('Ángulo de a', 0, 180, 1, 100, '°')], cumple: ([g = 0]) => D.desvioM(direccion(g)) < 3 && D.rho2(direccion(g)) > 0.95 * D.CANONICAS[0]!.rho ** 2 },
  'canonica.parejas': { controles: [elegir('Pareja canónica', ['Primera', 'Segunda'], 1)], cumple: ([k]) => k === 2 },

  'sem.factores': { controles: [c('Correlación entre factores φ', 0, 0.95, 0.05, 0)], cumple: ([f = 0]) => f >= 0.7 - 1e-9 },
  'sem.camino': { controles: [c('Carga λ₁', 0, 0.95, 0.05, 0.4), c('Correlación φ', 0, 0.95, 0.05, 0.2), c('Carga λ₃', 0, 0.95, 0.05, 0.4)], cumple: ([a = 0, f = 0, b = 0]) => cerca(a * f * b, 0.32, 0.012) },
  'sem.residuos': { controles: [c('Correlación φ', 0, 0.95, 0.05, 0)], cumple: ([f = 0]) => cerca(f, 0.45, 0.026) },
  'sem.grados': { controles: [c('Preguntas del factor', 2, 7, 1, 2)], cumple: ([p = 0]) => p >= 4 },

  'ajuste.flechas': { controles: [c('Flechas agregadas', 0, D.GL, 1, 0)], cumple: ([k]) => k === D.GL },
  'ajuste.exceso': { controles: [c('χ² del modelo', 0, 30, 0.5, 24)], cumple: ([x]) => x === D.GL },
  'ajuste.rmsea': { controles: [c('χ² del modelo', 8, 60, 1, 40), c('Encuestados', 100, 1000, 50, 300)], cumple: ([x = 60, n = 100]) => D.rmsea(x, D.GL, n) <= 0.06 },
  'ajuste.cfi': { controles: [c('χ² del modelo', 8, 400, 2, 200)], cumple: ([x = 400]) => D.cfi(x) >= 0.95 },

  'sendero.canales': { controles: [c('Compuerta a: estudio → comprensión', 0, 1, 0.1, 0)], cumple: ([a = 0]) => D.DIRECTO + a * D.TRAMO_B >= 0.6 - 1e-9 },
  'sendero.indirecto': { controles: [c('Tramo a', 0, 1, 0.1, 0.2), c('Tramo b', 0, 1, 0.1, 0.2)], cumple: ([a = 0, b = 0]) => cerca(a * b, 0.3, 0.005) },
  'sendero.total': { controles: [c('Tramo a', -0.9, 0.9, 0.1, 0.5), c('Tramo b', -0.9, 0.9, 0.1, 0.4), c("Directo c'", -0.9, 0.9, 0.1, 0.4)], cumple: ([a = 0, b = 0, d = 0]) => cerca(d + a * b, 0, 0.005) && Math.abs(d) > 0.05 },
  'sendero.ave': { controles: [c('Carga λ₁', 0.2, 0.95, 0.05, 0.6), c('Carga λ₂', 0.2, 0.95, 0.05, 0.5), c('Carga λ₃', 0.2, 0.95, 0.05, 0.5)], cumple: (l) => D.ave(l) >= 0.5 },
};
