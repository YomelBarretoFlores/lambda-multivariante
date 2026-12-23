import katex from 'katex';
import { memo, useLayoutEffect, useRef } from 'react';

/* Marcas de color compartidas por fórmulas y gráficos. */
const macros = {
  '\\mano': '\\htmlClass{f-mano}{#1}',
  '\\dato': '\\htmlClass{f-dato}{#1}',
  '\\clave': '\\htmlClass{f-clave}{#1}',
};
const pintar = (tex: string, grande: boolean) =>
  katex.renderToString(tex, { displayMode: grande, throwOnError: false, strict: false, macros: { ...macros }, trust: (c) => c.command === '\\htmlClass' });

/** Texto con fórmulas entre $...$. */
export const Texto = memo(function Texto({ children, grande = false }: { children: string; grande?: boolean }) {
  return children.split(/(\$[^$]+\$[.,;:?)]*)/g).map((t, i) => {
    const m = /^\$([^$]+)\$(.*)$/.exec(t);
    if (!m) return t;
    const f = <span dangerouslySetInnerHTML={{ __html: pintar(m[1]!, grande) }} />;
    return m[2] ? <span key={i} className="junto">{f}{m[2]}</span> : <span key={i}>{f}</span>; // la puntuación no salta de línea sola
  });
});

/** Fórmula destacada. Si no cabe, reduce la letra hasta un mínimo legible; después, se desliza. */
export function Formula({ children }: { children: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const e = ref.current!;
    const ajustar = () => {
      e.style.fontSize = '';
      const libre = e.clientWidth - 40;
      const ancho = e.scrollWidth - 40;
      if (ancho > libre) e.style.fontSize = `${Math.max(11.5, Math.floor(parseFloat(getComputedStyle(e).fontSize) * (libre / ancho) * 9.7) / 10)}px`;
    };
    ajustar();
    void document.fonts?.ready.then(ajustar);
    const o = new ResizeObserver(ajustar);
    o.observe(e.parentElement!);
    return () => o.disconnect();
  }, [children]);
  return <div className="formula" ref={ref}><Texto grande>{children}</Texto></div>;
}
