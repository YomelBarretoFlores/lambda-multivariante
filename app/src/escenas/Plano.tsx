import { useRef, type PointerEvent, type ReactNode } from 'react';
import { direccion, type Nube, type Punto } from '../dominio/acp.ts';

/* Primitivas SVG. Escala K: una unidad de datos = K unidades de dibujo. */
export const K = 50;
export const px = ([x, y]: Punto): Punto => [x * K, -y * K];
const escalar = ([x, y]: Punto, c: number): Punto => [x * c, y * c];

export function Linea({ a, b, clase }: { a: Punto; b: Punto; clase: string }) {
  const [p, q] = [px(a), px(b)];
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} className={clase} />;
}

/** Vector desde el origen, con contorno para que se lea sobre cualquier fondo. */
export function Flecha({ v, clase }: { v: Punto; clase: string }) {
  const [x, y] = px(v);
  const l = Math.hypot(x, y);
  if (l < 6) return null;
  const [c, s] = [x / l, y / l];
  const base: Punto = [x - 13 * c, y - 13 * s];
  const d = `M0 0L${base[0]} ${base[1]}`;
  const cabeza = `M${x} ${y}L${base[0] - 8 * s} ${base[1] + 8 * c}L${base[0] + 8 * s} ${base[1] - 8 * c}Z`;
  return (
    <g className={`flecha ${clase}`}>
      <path d={d} className="borde" /><path d={cabeza} className="borde" />
      <path d={d} className="cuerpo" /><path d={cabeza} className="cabeza" />
    </g>
  );
}

export const Puntos = ({ nube, tenue = false }: { nube: Nube; tenue?: boolean }) => (
  <g className={tenue ? 'tenue' : undefined}>{nube.map((p, i) => { const [x, y] = px(p); return <circle key={i} cx={x} cy={y} r="5" className="punto" />; })}</g>
);

export function Varilla({ grados }: { grados: number }) {
  const a = direccion(grados);
  return <><Linea a={escalar(a, -4.4)} b={escalar(a, 4.4)} clase="varilla-borde" /><Linea a={escalar(a, -4.4)} b={escalar(a, 4.4)} clase="varilla" /></>;
}

export const Etiqueta = ({ en, children }: { en: Punto; children: string }) => { const [x, y] = px(en); return <text x={x} y={y} className="etiqueta">{children}</text>; };

/** Plano cartesiano. Con `girar`, arrastrar cambia el ángulo (0 a 180); con `llevar`, la posición. */
export function Plano({ titulo, girar, llevar, ejes = ['Álgebra', 'Estadística'], children }: { titulo: string; llevar?: (p: Punto) => void; girar?: ((g: number) => void) | undefined; ejes?: [string, string] | null; children: ReactNode }) {
  const activo = useRef(false);
  const mover = (e: PointerEvent<SVGSVGElement>) => {
    if (!activo.current) return;
    const b = e.currentTarget.getBoundingClientRect();
    if (llevar) {
      const s = Math.min(b.width / 360, b.height / 280) * K;
      return llevar([(e.clientX - b.left - b.width / 2) / s, -(e.clientY - b.top - b.height / 2) / s]);
    }
    if (!girar) return;
    const g = (Math.atan2(-(e.clientY - b.top - b.height / 2), e.clientX - b.left - b.width / 2) * 180) / Math.PI;
    girar(Math.round((g + 360) % 180));
  };
  return (
    <svg
      className={`plano${girar || llevar ? ' gira' : ''}`} viewBox="-180 -140 360 280" role="img" aria-label={titulo}
      onPointerDown={(e) => { activo.current = true; e.currentTarget.setPointerCapture(e.pointerId); mover(e); }}
      onPointerMove={mover} onPointerUp={() => { activo.current = false; }} onPointerCancel={() => { activo.current = false; }}
    >
      <path className="ejes" d="M-172 0H172M0-132V132" />
      {children}
      {ejes && <><text x="172" y="14" className="eje-n halo fin">{ejes[0]}</text><text x="6" y="-124" className="eje-n halo">{ejes[1]}</text></>}
    </svg>
  );
}

export function Medida({ nombre, valor, max }: { nombre: string; valor: number; max: number }) {
  return (
    <div className="medida">
      <span>{nombre}</span><b>{valor.toFixed(2)}</b>
      <div><i style={{ width: `${Math.min(100, (100 * valor) / max)}%` }} /></div>
    </div>
  );
}
