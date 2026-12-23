import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import { esquemaCurso, esquemaReto, esquemaTema, type Contenido } from '../src/dominio/esquema.ts';

function leer<T>(ruta: string, esquema: z.ZodType<T>): T {
  const r = esquema.safeParse(parse(readFileSync(ruta, 'utf8')));
  if (!r.success) throw new Error(`Contenido inválido en ${ruta}\n${z.prettifyError(r.error)}`);
  return r.data;
}

/** Lee y valida toda la carpeta de contenido. Lanza un error si algo no cuadra. */
export function cargarContenido(raiz: string): Contenido {
  const curso = leer(join(raiz, 'curso.yaml'), esquemaCurso);
  const temas: Contenido['temas'] = {};
  const errores: string[] = [];
  for (const ficha of curso.temas) {
    if (!curso.unidades.some((u) => u.id === ficha.unidad)) errores.push(`${ficha.id}: unidad inexistente`);
    const dir = join(raiz, 'temas', ficha.id);
    if (!existsSync(dir)) continue;
    const tema = leer(join(dir, 'tema.yaml'), esquemaTema);
    const retos = leer(join(dir, 'retos.yaml'), z.array(esquemaReto));
    if (tema.id !== ficha.id) errores.push(`${ficha.id}: tema.yaml declara otro id (${tema.id})`);
    for (const r of retos) {
      for (const c of r.conceptos) if (!curso.conceptos[c]) errores.push(`${r.id}: concepto inexistente (${c})`);
      if (!tema.niveles.some((n) => n.id === r.nivel)) errores.push(`${r.id}: nivel no declarado (${r.nivel})`);
    }
    for (const n of tema.niveles) if (!retos.some((r) => r.nivel === n.id)) errores.push(`${ficha.id}: el nivel ${n.id} no tiene retos`);
    for (const c of tema.cuaderno) {
      const r = retos.find((x) => x.id === c.reto);
      if (!r) errores.push(`${c.id}: su reto no existe (${c.reto})`);
      else if (!c.pasos && r.tipo !== 'ordenar') errores.push(`${c.id}: necesita pasos propios`);
    }
    temas[ficha.id] = { ...tema, retos };
  }
  const usados = Object.values(temas).flatMap((t) => [...t.retos, ...t.escenas, ...t.cuaderno].map((x) => x.id));
  const registro = z.array(z.string()).parse(JSON.parse(readFileSync(join(raiz, 'ids.json'), 'utf8')));
  for (const x of new Set(usados.filter((u, i) => usados.indexOf(u) !== i))) errores.push(`ID repetido: ${x}`);
  for (const x of usados) if (!registro.includes(x)) errores.push(`ID nuevo sin registrar en ids.json: ${x}`);
  for (const x of registro) if (!usados.includes(x)) errores.push(`ID registrado que desapareció: ${x}`);
  if (errores.length) throw new Error(`Contenido inconsistente:\n- ${errores.join('\n- ')}`);
  return { curso, temas };
}
