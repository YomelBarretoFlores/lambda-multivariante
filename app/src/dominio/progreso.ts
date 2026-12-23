import type { Reto, Tema, NivelId } from './esquema.ts';
import type { Respuesta } from './calificar.ts';

export type Intento = {
  id: string;
  reto: string;
  version: number;
  contexto: 'leccion' | 'repaso';
  respuesta: Respuesta;
  acierto: boolean;
  segundos: number;
  hora: string;
};

export type Estado = { intentos: Intento[]; escenas: string[]; docente: boolean; sonido: boolean; tono: 'claro' | 'oscuro' };
export const ESTADO_INICIAL: Estado = { intentos: [], escenas: [], docente: false, sonido: true, tono: 'claro' };

/** El primer intento se deduce del historial: ningún repaso puede alterarlo. */
export const primerIntento = (e: Estado, reto: string): Intento | undefined => e.intentos.find((i) => i.reto === reto);
export const resuelto = (e: Estado, reto: string) => e.intentos.some((i) => i.reto === reto && i.acierto);

export function avanceNivel(e: Estado, t: Tema, nivel: NivelId) {
  const retos = t.retos.filter((r) => r.nivel === nivel);
  return {
    total: retos.length,
    resueltos: retos.filter((r) => resuelto(e, r.id)).length,
    alPrimero: retos.filter((r) => primerIntento(e, r.id)?.acierto).length,
  };
}

export const escenasVistas = (e: Estado, t: Tema) => t.escenas.filter((x) => e.escenas.includes(x.id)).length;
export const temaCompleto = (e: Estado, t: Tema) => escenasVistas(e, t) === t.escenas.length && t.retos.every((r) => resuelto(e, r.id));

/* Sesión de retos: lo fallado vuelve al final de la cola. */
export type Sesion = { cola: string[]; total: number; vistos: string[]; alPrimero: number };
export const nuevaSesion = (retos: Reto[]): Sesion => ({ cola: retos.map((r) => r.id), total: retos.length, vistos: [], alPrimero: 0 });

export function avanzar(s: Sesion, acierto: boolean): Sesion {
  const [id, ...resto] = s.cola;
  if (id === undefined) return s;
  const primera = !s.vistos.includes(id);
  return {
    ...s,
    cola: acierto ? resto : [...resto, id],
    vistos: primera ? [...s.vistos, id] : s.vistos,
    alPrimero: s.alPrimero + (primera && acierto ? 1 : 0),
  };
}
