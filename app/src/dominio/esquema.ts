import { z } from 'zod';

/* Esquema del contenido. Los textos admiten fórmulas entre $...$. */

const texto = z.string().trim().min(1);
const id = z.string().regex(/^[A-Za-z0-9_-]+$/);
const NIVELES = ['concepto', 'interpretacion', 'demostracion'] as const;
export const nivelId = z.enum(NIVELES);

const base = {
  id,
  version: z.int().positive(),
  estado: z.enum(['borrador', 'revisado']),
  revisado_por: texto.optional(),
  fecha: z.iso.date().optional(),
  nivel: nivelId,
  conceptos: z.array(id).min(1),
  enunciado: texto,
  tabla: z.object({ encabezado: z.array(texto), filas: z.array(z.array(z.union([z.string(), z.number()]))) }).optional(),
  camino: z.array(texto).default([]),
  idea_clave: texto,
};

const reto = z.discriminatedUnion('tipo', [
  z.strictObject({
    ...base,
    tipo: z.literal('opcion_multiple'),
    opciones: z.array(z.strictObject({ id, texto, correcta: z.literal(true).optional(), por_que_falla: texto.optional() })).min(3),
  }),
  z.strictObject({
    ...base,
    tipo: z.literal('numerico'),
    respuesta: z.number(),
    tolerancia: z.number().positive(),
    unidad: texto.optional(),
    errores_frecuentes: z.array(z.strictObject({ valor: z.number(), por_que_falla: texto })).default([]),
  }),
  z.strictObject({
    ...base,
    tipo: z.literal('ordenar'),
    pasos: z.array(z.strictObject({ id, formula: texto, porque: texto })).min(3),
  }),
  z.strictObject({
    ...base,
    tipo: z.literal('completar'),
    lineas: z.array(texto).min(1),
    fichas: z.array(z.strictObject({ id, texto, por_que_falla: texto.optional() })).min(2),
    solucion: z.array(id).min(1),
  }),
  z.strictObject({
    ...base,
    tipo: z.literal('hallar_error'),
    lineas: z.array(z.strictObject({ id, formula: texto, porque: texto })).min(3),
    linea_error: id,
    correccion: texto,
  }),
  z.strictObject({
    ...base,
    tipo: z.literal('unir'),
    pares: z.array(z.strictObject({ id, izquierda: texto, derecha: texto })).min(3),
  }),
  z.strictObject({
    ...base,
    tipo: z.literal('codo'),
    autovalores: z.array(z.number().positive()).min(3),
    conservar: z.int().positive(),
    si_pocos: texto,
    si_muchos: texto,
  }),
  z.strictObject({ ...base, tipo: z.literal('girar_eje'), fraccion_minima: z.number().min(0.9).max(1) }),
  /* Curva p = 1/(1 + e^-(b0 + b1 x)) con x de 0 a 10. */
  z.strictObject({ ...base, tipo: z.literal('curva'), b0: z.number(), b1: z.number(), respuesta: z.number().min(0).max(10), tolerancia: z.number().positive() }),
]);

const repetidos = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);

export const esquemaReto = reto.superRefine((r, ctx) => {
  const falla = (message: string) => ctx.addIssue({ code: 'custom', message: `${r.id}: ${message}` });
  const unicos = (xs: string[], que: string) => {
    const d = repetidos(xs);
    if (d.length) falla(`${que} repetidos: ${d.join(', ')}`);
  };
  if (r.estado === 'revisado' && (!r.revisado_por || !r.fecha)) falla('un reto revisado necesita revisado_por y fecha');
  if (r.tipo !== 'ordenar' && r.camino.length === 0) falla('falta el camino de solución');
  switch (r.tipo) {
    case 'opcion_multiple':
      unicos(r.opciones.map((o) => o.id), 'ID de opciones');
      if (r.opciones.filter((o) => o.correcta).length !== 1) falla('debe haber exactamente una opción correcta');
      if (r.opciones.some((o) => !o.correcta && !o.por_que_falla)) falla('cada distractor necesita por_que_falla');
      break;
    case 'numerico':
      if (r.errores_frecuentes.some((e) => Math.abs(e.valor - r.respuesta) <= r.tolerancia)) falla('un error frecuente coincide con la respuesta');
      break;
    case 'ordenar':
      unicos(r.pasos.map((p) => p.id), 'ID de pasos');
      unicos(r.pasos.map((p) => p.formula), 'pasos');
      break;
    case 'completar': {
      const ids = r.fichas.map((f) => f.id);
      unicos(ids, 'ID de fichas');
      unicos(r.solucion, 'fichas en la solución');
      if (r.lineas.join('').split('▢').length - 1 !== r.solucion.length) falla('los huecos no coinciden con la solución');
      if (r.solucion.some((s) => !ids.includes(s))) falla('la solución usa una ficha inexistente');
      if (r.fichas.some((f) => !r.solucion.includes(f.id) && !f.por_que_falla)) falla('cada ficha sobrante necesita por_que_falla');
      break;
    }
    case 'hallar_error':
      unicos(r.lineas.map((l) => l.id), 'ID de líneas');
      if (!r.lineas.some((l) => l.id === r.linea_error)) falla('linea_error no existe');
      break;
    case 'unir':
      unicos(r.pares.map((p) => p.id), 'ID de pares');
      unicos(r.pares.map((p) => p.derecha), 'significados');
      break;
    case 'codo':
      if (r.conservar >= r.autovalores.length) falla('conservar debe ser menor que el número de autovalores');
      if (r.autovalores.some((v, i) => i > 0 && v > r.autovalores[i - 1]!)) falla('los autovalores deben ir de mayor a menor');
      break;
  }
});

const escena = z.strictObject({
  id,
  titulo: texto,
  texto,
  /* La escena de intuición va sin fórmula. */
  formula: texto.optional(),
  tarea: texto,
  hallazgo: texto,
  motor: texto,
  solucion: z.array(z.number()).default([]),
  piezas: z.array(z.strictObject({ formula: texto, texto })).default([]),
});

export const esquemaTema = z.strictObject({
  id,
  escenas: z.array(escena).min(3),
  niveles: z.array(z.strictObject({ id: nivelId, titulo: texto, entrada: z.strictObject({ titulo: texto, texto, formula: texto }) })).min(1),
  cuaderno: z.array(z.strictObject({
    id,
    titulo: texto,
    reto: id,
    conclusion: texto,
    /* Si se omite, los pasos salen del reto de ordenar. */
    pasos: z.array(z.strictObject({ formula: texto, porque: texto })).optional(),
  })).min(1),
});

export const esquemaCurso = z.strictObject({
  titulo: texto,
  unidades: z.array(z.strictObject({ id, titulo: texto, color: z.enum(['laguna', 'quinua', 'flor', 'nevado']) })).min(1),
  temas: z.array(z.strictObject({
    id,
    semana: z.int().positive(),
    unidad: id,
    titulo: texto,
    corto: texto,
    pregunta: texto,
    formula: texto,
    demostracion: texto,
  })).min(1),
  hitos: z.array(z.strictObject({ semana: z.int().positive(), titulo: texto })),
  conceptos: z.record(id, texto),
});

export type NivelId = z.infer<typeof nivelId>;
export type Reto = z.infer<typeof esquemaReto>;
export type RetoDe<T extends Reto['tipo']> = Extract<Reto, { tipo: T }>;
export type Escena = z.infer<typeof escena>;
export type Curso = z.infer<typeof esquemaCurso>;
export type FichaTema = Curso['temas'][number];
export type Tema = z.infer<typeof esquemaTema> & { retos: Reto[] };
export type Contenido = { curso: Curso; temas: Record<string, Tema> };

export const NOMBRE_NIVEL: Record<NivelId, string> = {
  concepto: 'Concepto',
  interpretacion: 'Interpretación',
  demostracion: 'Demostración',
};
