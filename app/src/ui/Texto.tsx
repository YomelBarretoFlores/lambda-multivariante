import katex from 'katex';
import { memo, useLayoutEffect, useRef } from 'react';

/* Marcas de color compartidas por fórmulas y gráficos. */
const macros = {
  '\\mano': '{\\htmlClass{f-mano}{#1}}',
  '\\dato': '\\htmlClass{f-dato}{#1}',
  '\\clave': '\\htmlClass{f-clave}{#1}',
};
const pintar = (tex: string, grande: boolean) =>
  katex.renderToString(tex, { displayMode: grande, throwOnError: false, strict: false, macros: { ...macros }, trust: (c) => c.command === '\\htmlClass' });

/** Las cifras no se separan de su % ni de sus miles. */
const unir = (t: string) => t.replace(/(\d) (?=%|\d{3}\b)/g, '$1\u00a0');

/** Texto con fórmulas entre $...$. */
export const Texto = memo(function Texto({ children, grande = false }: { children: string; grande?: boolean }) {
  return children.split(/([(¿«]*\$[^$]+\$[.,;:?)»]*)/g).map((t, i) => {
    const m = /^([(¿«]*)\$([^$]+)\$(.*)$/.exec(t);
    if (!m) return unir(t);
    // Las fórmulas cortas no se parten; las largas pueden saltar de línea para no ensanchar la página.
    return <span key={i} className={m[2]!.length <= 24 ? 'junto' : undefined}>{m[1]}<span dangerouslySetInnerHTML={{ __html: pintar(m[2]!, grande) }} />{m[3]}</span>;
  });
});

/** Mide el ancho real de las fórmulas; el del contenedor no incluye su margen derecho. */
const anchoDe = (e: HTMLElement) => {
  const cajas = [...e.querySelectorAll('.katex-base')].map((b) => b.getBoundingClientRect());
  return cajas.length ? Math.max(...cajas.map((c) => c.right)) - Math.min(...cajas.map((c) => c.left)) : 0;
};

function useAjuste<T extends HTMLElement>(ajustar: (e: T) => void, texto: string) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const e = ref.current;
    if (!e) return;
    const f = () => ajustar(e);
    f();
    void document.fonts?.ready.then(f);
    const o = new ResizeObserver(f);
    o.observe(e.parentElement!);
    return () => o.disconnect();
  }, [ajustar, texto]);
  return ref;
}

const encoger = (e: HTMLElement) => {
  e.style.fontSize = '';
  const libre = e.clientWidth - 40;
  const ancho = anchoDe(e);
  if (ancho > libre) e.style.fontSize = `${Math.max(11.5, Math.floor(parseFloat(getComputedStyle(e).fontSize) * (libre / ancho) * 9.9) / 10)}px`;
};

/** Fórmula destacada. Si no cabe, reduce la letra hasta un mínimo legible; después, se desliza. */
export function Formula({ children }: { children: string }) {
  const ref = useAjuste<HTMLDivElement>(encoger, children);
  return <div className="formula" ref={ref}><Texto grande>{children}</Texto></div>;
}

/** Primero intenta una sola línea; si no cabe, corta solo después de un signo de relación. */
const acomodar = (e: HTMLElement) => {
  if (!e.querySelector('wbr')) for (const b of e.querySelectorAll('.katex-base')) if (b.querySelector(':scope > .mrel') && b.nextElementSibling) b.after(document.createElement('wbr'));
  const libre = e.clientWidth;
  for (const [modo, minimo] of [['una', 0.8], ['relacion', 0.75]] as const) {
    e.dataset.modo = modo;
    e.style.fontSize = '';
    const k = libre / anchoDe(e);
    if (k >= 1) return;
    if (k >= minimo) { e.style.fontSize = `${Math.floor(k * 98) / 100}em`; return; }
  }
  e.dataset.modo = 'libre';
};

/** Línea de una demostración. */
export function Renglon({ children }: { children: string }) {
  const ref = useAjuste<HTMLSpanElement>(acomodar, children);
  return /^\$[^$]+\$$/.test(children) ? <span className="renglon" ref={ref}><span dangerouslySetInnerHTML={{ __html: pintar(children.slice(1, -1), false) }} /></span> : <Texto>{children}</Texto>;
}
