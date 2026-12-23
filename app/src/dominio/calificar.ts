import type { Reto, RetoDe } from './esquema.ts';
import { AUTO_RETO, varianzaEn, NUBE_RETO } from './acp.ts';

/** Respuesta tal como se guarda: siempre con ID, nunca con posiciones en pantalla. */
export type Respuesta =
  | { tipo: 'opcion_multiple' | 'hallar_error'; id: string }
  | { tipo: 'numerico'; texto: string }
  | { tipo: 'ordenar' | 'completar'; ids: string[] }
  | { tipo: 'unir'; pares: Record<string, string> }
  | { tipo: 'codo' | 'girar_eje' | 'curva'; valor: number };

export type Calificacion = {
  acierto: boolean;
  tuya: string;
  correcta: string;
  /** Por qué falló esta respuesta. Solo existe si falló. */
  motivo?: string;
};

/** Acepta "0,5", "1/2", "60 %" y "60". Devuelve null si no es un número. */
export function leerNumero(crudo: string): { valor: number; porcentaje: boolean } | null {
  const t = crudo.trim().replace(/−/g, '-').replace(/,/g, '.');
  const porcentaje = t.endsWith('%');
  const m = /^(-?(?:\d+\.?\d*|\.\d+))(?:\s*\/\s*(\d+\.?\d*|\.\d+))?$/.exec(porcentaje ? t.slice(0, -1).trim() : t);
  if (!m) return null;
  const valor = Number(m[1]) / (m[2] === undefined ? 1 : Number(m[2]));
  return Number.isFinite(valor) ? { valor, porcentaje } : null;
}

function numerico(r: RetoDe<'numerico'>, crudo: string): Calificacion {
  const n = leerNumero(crudo);
  const u = r.unidad ? ` ${r.unidad}` : '';
  const correcta = `${r.respuesta}${u}`;
  if (!n) return { acierto: false, tuya: crudo, correcta, motivo: 'No pude leer un número en tu respuesta.' };
  let v = n.valor;
  if (r.unidad === '%') {
    if (!n.porcentaje && Math.abs(v) <= 1 && r.respuesta > 1) v *= 100; // 0.60 en lugar de 60 %
  } else if (n.porcentaje) v /= 100;
  const cerca = (x: number) => Math.abs(v - x) <= r.tolerancia + 1e-9;
  const acierto = cerca(r.respuesta);
  const comun = r.errores_frecuentes.find((e) => cerca(e.valor));
  return {
    acierto,
    tuya: crudo.includes('%') ? crudo : crudo + u,
    correcta,
    ...(!acierto && { motivo: comun?.por_que_falla ?? `Tu valor queda ${v > r.respuesta ? 'por encima' : 'por debajo'} del correcto. Compara tu cuenta con el camino.` }),
  };
}

export function calificar(r: Reto, x: Respuesta): Calificacion {
  if (r.tipo !== x.tipo) throw new Error(`Respuesta de tipo ${x.tipo} para un reto ${r.tipo}`);
  switch (r.tipo) {
    case 'opcion_multiple': {
      const { id } = x as { id: string };
      const mia = r.opciones.find((o) => o.id === id);
      if (!mia) throw new Error(`Opción inexistente: ${id}`);
      const buena = r.opciones.find((o) => o.correcta)!;
      return { acierto: mia === buena, tuya: mia.texto, correcta: buena.texto, ...(mia.por_que_falla && { motivo: mia.por_que_falla }) };
    }
    case 'numerico':
      return numerico(r, (x as { texto: string }).texto);
    case 'ordenar': {
      const { ids } = x as { ids: string[] };
      const n = r.pasos.findIndex((p, i) => p.id !== ids[i]);
      const acierto = n < 0 && ids.length === r.pasos.length;
      const p = r.pasos[n];
      return { acierto, tuya: '', correcta: '', ...(!acierto && p && { motivo: `Tu orden se rompe en el paso ${n + 1}. Ahí va ${p.formula}. ${p.porque}` }) };
    }
    case 'completar': {
      const { ids } = x as { ids: string[] };
      const n = r.solucion.findIndex((s, i) => s !== ids[i]);
      const acierto = n < 0 && ids.length === r.solucion.length;
      const f = r.fichas.find((k) => k.id === ids[n]);
      return { acierto, tuya: '', correcta: '', ...(!acierto && { motivo: f?.por_que_falla ?? `La ficha del hueco ${n + 1} pertenece a otro hueco.` }) };
    }
    case 'hallar_error': {
      const { id } = x as { id: string };
      const mia = r.lineas.find((l) => l.id === id);
      if (!mia) throw new Error(`Línea inexistente: ${id}`);
      const mala = r.lineas.findIndex((l) => l.id === r.linea_error);
      const acierto = id === r.linea_error;
      const despues = r.lineas.indexOf(mia) > mala;
      return {
        acierto,
        tuya: mia.formula,
        correcta: r.correccion,
        ...(!acierto && { motivo: despues ? `El fallo aparece antes, en la línea ${mala + 1}. ${mia.porque}` : `Esa línea ${mia.porque.startsWith('Es correcta: ') ? `es correcta: ${mia.porque.slice(13)}` : `es correcta. ${mia.porque}`}` }),
      };
    }
    case 'unir': {
      const { pares } = x as { pares: Record<string, string> };
      const mal = r.pares.filter((p) => pares[p.id] !== p.id);
      return {
        acierto: mal.length === 0,
        tuya: `${r.pares.length - mal.length} de ${r.pares.length} pares correctos`,
        correcta: '',
        ...(mal.length > 0 && { motivo: `Revisa ${mal.map((p) => p.izquierda).join(', ')}. Arriba quedó cada término con su significado.` }),
      };
    }
    case 'codo': {
      const { valor } = x as { valor: number };
      return {
        acierto: valor === r.conservar,
        tuya: `Conservar ${valor}`,
        correcta: `Conservar ${r.conservar}`,
        ...(valor !== r.conservar && { motivo: valor < r.conservar ? r.si_pocos : r.si_muchos }),
      };
    }
    case 'curva': {
      const { valor } = x as { valor: number };
      const p = 1 / (1 + Math.exp(-(r.b0 + r.b1 * valor)));
      const acierto = Math.abs(valor - r.respuesta) <= r.tolerancia + 1e-9;
      return {
        acierto,
        tuya: `x = ${valor.toFixed(1)}`,
        correcta: `x = ${r.respuesta}`,
        ...(!acierto && { motivo: `Ahí el logit vale ${(r.b0 + r.b1 * valor).toFixed(2)} y la probabilidad es ${p.toFixed(2)}, no 0.50.` }),
      };
    }
    case 'girar_eje': {
      const { valor } = x as { valor: number };
      const v = varianzaEn(NUBE_RETO, valor);
      const max = AUTO_RETO.valores[0];
      const acierto = v >= r.fraccion_minima * max;
      return {
        acierto,
        tuya: `Varianza ${v.toFixed(2)}`,
        correcta: `Varianza máxima ${max.toFixed(2)}`,
        ...(!acierto && { motivo: `Tu eje recogió el ${Math.round((100 * v) / max)} % de la varianza máxima. Aún se puede girar hacia donde la nube se estira.` }),
      };
    }
  }
}
