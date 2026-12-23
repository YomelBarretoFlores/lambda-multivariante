import { useRef, useState, useEffect, type ReactNode } from 'react';

import { useEstado } from '../dominio/almacen.ts';
import { TRAZO_SONIDO } from './Navegacion.tsx';
import { alternarSonido } from './sonido.ts';

export type Pose = 'idle' | 'feliz' | 'triste' | 'piensa';
export const Llama = ({ pose = 'idle', className = '' }: { pose?: Pose; className?: string }) => (
  <img className={`llama ${className}`} src={`./img/llama-${pose}.webp`} alt="" />
);

/** Pantalla completa de lección: barra, contenido y pie fijo. */
export function Marco({ avance, salir, pie, tono, children }: { avance: number; salir: () => void; pie: ReactNode; tono?: 'bien' | 'mal' | undefined; children: ReactNode }) {
  const { sonido } = useEstado();
  return (
    <div className="marco">
      <header>
        <button type="button" className="icono" onClick={salir} aria-label="Salir"><svg viewBox="0 0 24 24"><path d="M5 5 19 19M19 5 5 19" /></svg></button>
        <div className="barra" role="progressbar" aria-label="Avance" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(avance * 100)}><i style={{ width: `${Math.max(3, avance * 100)}%` }} /></div>
        <button type="button" className="icono" aria-label="Sonido" aria-pressed={sonido} onClick={alternarSonido}><svg viewBox="0 0 24 24"><path d={TRAZO_SONIDO[sonido ? 'si' : 'no']} /></svg></button>
      </header>
      <main>{children}</main>
      <footer className={tono}><div>{pie}</div></footer>
    </div>
  );
}

const COLORES = ['#1b8d91', '#f4b932', '#d64f7b', '#e07356', '#70a8b9'];
/** Papelitos con los colores de la llama. Es decorativo y se omite con movimiento reducido. */
export const Confeti = () => (
  <div className="confeti" aria-hidden="true">
    {Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORES[i % 5], animationDelay: `${((i * 7) % 12) / 14}s`, animationDuration: `${2.1 + (i % 5) / 4}s` }} />)}
  </div>
);

/** Segundos con la pestaña a la vista desde que se montó. */
export function useCronometro() {
  const r = useRef({ suma: 0, desde: 0 });
  useEffect(() => {
    const c = r.current;
    c.suma = 0;
    c.desde = document.hidden ? 0 : Date.now();
    const f = () => {
      if (document.hidden) { if (c.desde) c.suma += Date.now() - c.desde; c.desde = 0; } else c.desde = Date.now();
    };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);
  return () => Math.max(1, Math.round((r.current.suma + (r.current.desde ? Date.now() - r.current.desde : 0)) / 1000));
}

/** Mezcla una vez por montaje, evitando devolver el orden original. */
export function useBarajado<T>(xs: readonly T[]): T[] {
  return useState(() => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a.every((x, i) => x === xs[i]) ? a.reverse() : a;
  })[0];
}
