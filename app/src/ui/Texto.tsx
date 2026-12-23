import katex from 'katex';
import { memo } from 'react';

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

export const Formula = ({ children }: { children: string }) => <div className="formula"><Texto grande>{children}</Texto></div>;
