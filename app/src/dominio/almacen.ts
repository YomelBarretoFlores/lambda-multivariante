import { useSyncExternalStore } from 'react';
import { ESTADO_INICIAL, type Estado } from './progreso.ts';

/** Única puerta al guardado. Para usar un servidor basta otra implementación. */
export interface Almacen {
  leer(): Estado;
  cambiar(f: (e: Estado) => Estado): void;
  suscribir(f: () => void): () => void;
}

const CLAVE = 'lambda-v2';

function almacenLocal(): Almacen {
  const oyentes = new Set<() => void>();
  let estado = ESTADO_INICIAL;
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Partial<Estado>;
    estado = { ...ESTADO_INICIAL, ...crudo };
    if (!Array.isArray(estado.intentos) || !Array.isArray(estado.escenas)) estado = ESTADO_INICIAL;
  } catch { /* Sin almacenamiento o dañado: se sigue solo en memoria. */ }
  return {
    leer: () => estado,
    cambiar(f) {
      estado = f(estado);
      try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* Sigue en memoria. */ }
      oyentes.forEach((o) => o());
    },
    suscribir(f) {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
  };
}

export const almacen: Almacen = almacenLocal();
export const useEstado = () => useSyncExternalStore(almacen.suscribir, almacen.leer);
