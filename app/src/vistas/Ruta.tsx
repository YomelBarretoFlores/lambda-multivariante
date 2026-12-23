import type { CSSProperties } from 'react';
import contenido from 'virtual:contenido';
import { useEstado } from '../dominio/almacen.ts';
import { temaCompleto } from '../dominio/progreso.ts';
import { Llama } from '../ui/piezas.tsx';
import { Texto } from '../ui/Texto.tsx';

const { curso, temas } = contenido;
type XY = readonly [number, number];
const SEMANAS = Array.from({ length: 16 }, (_, i) => i + 1);

/** Curva suave que pasa por todos los puntos (Catmull-Rom). */
function suave(p: XY[]): string {
  let d = `M${p[0]![0]} ${p[0]![1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[Math.max(0, i - 1)]!, p[i]!, p[i + 1]!, p[Math.min(p.length - 1, i + 2)]!];
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return d;
}

/* Perfil ancho: x es la semana, y la altura. */
const ANCHO = 1280;
const ALTO = 700;
const perfil = (s: number): XY => [74 + (s - 1) * 75, 566 - 436 * ((s - 1) / 15) ** 1.5 + 9 * Math.sin(s * 1.9)];
/* Subida en celular: x en porcentaje, y en filas desde la cumbre. */
const FILA = 100;
const CIMA = 190;
const ALTO_M = CIMA + 16 * FILA + 100;
const subida = (s: number): XY => [50 + 32 * Math.sin(s * 0.95), CIMA + (16 - s) * FILA + 40];

function Montana() {
  const p = SEMANAS.map(perfil);
  const cresta = suave([[-20, 600], [30, 590], ...p, [ANCHO + 30, 205]]);
  const masa = `${cresta}L${ANCHO + 30} ${ALTO}L-20 ${ALTO}Z`;
  return (
    <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
      <defs><clipPath id="masa"><path d={masa} /></clipPath></defs>
      <path className="m-lejos" d="M300 700 470 470 560 520 700 350 780 420 930 210 1010 290 1100 150 1280 330V700Z" />
      <path className="m-lejos-nieve" d="M930 210 885 273 920 262 945 290 965 262 990 268ZM1100 150 1052 230 1084 214 1112 246 1140 214 1172 226ZM700 350 664 395 694 388 716 404 738 389Z" />
      <path className="m-masa" d={masa} />
      <g clipPath="url(#masa)">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <path key={k} className="m-anden" d={cresta} transform={`translate(0 ${k * 40})`} />)}
        <path className="m-nieve" d="M1000 0H1310V350L1272 276 1240 330 1208 262 1174 318 1146 270 1116 312 1090 274 1064 290 1036 252 1004 236Z" />
        <path className="m-agua" d="M-20 560H48Q62 604 40 660H-20Z" />
      </g>
      {[4.5, 8.5, 12.5].map((s) => <line key={s} className="m-limite" x1={perfil(s)[0]} x2={perfil(s)[0]} y1={perfil(s)[1] + 26} y2={ALTO} />)}
      <path className="m-senda" d={suave(p)} />
    </svg>
  );
}

function MontanaMovil() {
  return (
    <svg viewBox={`0 0 100 ${ALTO_M}`} preserveAspectRatio="none" aria-hidden="true">
      <path className="m-lejos" d={`M0 230 18 120 34 190 100 90V400H0Z`} />
      <path className="m-masa" d={`M0 300 26 170 40 120 58 22 72 96 84 150 100 250V${ALTO_M}H0Z`} />
      <path className="m-nieve" d="M58 22 40 120 33 145 42 168 49 150 57 192 65 156 73 180 80 135 72 96Z" />
      <path className="m-agua" d={`M0 ${ALTO_M - 46}Q30 ${ALTO_M - 62} 60 ${ALTO_M - 42}T100 ${ALTO_M - 50}V${ALTO_M}H0Z`} />
      <path className="m-senda" vectorEffect="non-scaling-stroke" d={suave(SEMANAS.map(subida))} />
    </svg>
  );
}

const lugar = (s: number) => {
  const [x, y] = perfil(s);
  const [mx, my] = subida(s);
  return { '--x': `${(100 * x) / ANCHO}%`, '--y': `${(100 * y) / ALTO}%`, '--mx': `${mx}%`, '--my': `${my}px` } as CSSProperties;
};

export function Ruta() {
  const e = useEstado();
  const listos = curso.temas.filter((t) => temas[t.id]);
  const sigue = listos.find((t) => !temaCompleto(e, temas[t.id]!)) ?? listos[0]!;
  return (
    <main className="ruta">
      <section className="portada">
        <h1>Sube el curso, una demostración a la vez</h1>
        <p className="sigue"><b>{sigue.titulo}</b>{sigue.pregunta}</p>
        <a className="b" href={`#/tema/${sigue.id}`}>Entrar al tema</a>
      </section>
      <nav className="mapa" aria-label="Temas del curso por semana" style={{ '--alto-m': `${ALTO_M}px` } as CSSProperties}>
        <div className="ancho"><Montana /></div>
        <div className="angosto"><MontanaMovil /></div>
        {curso.unidades.map((u, i) => <p key={u.id} className="unidad" style={{ ...lugar([1, 5, 9, 13][i]!), '--u': i } as CSSProperties}><b>Unidad {i + 1}</b><span>{u.titulo}</span></p>)}
        <ol>
          {SEMANAS.map((s) => {
            const t = curso.temas.find((x) => x.semana === s);
            const alto = (s % 2 ? ' alta' : '') + (t === sigue ? ' sigue-aqui' : '');
            const lado = subida(s)[0] > 50 ? ' izq' : '';
            if (!t) return <li key={s} className={`hito${s === 8 ? ' bajo' : ''}${lado}`} style={lugar(s)}><span className="nodo" /><span className="rotulo">{curso.hitos.find((h) => h.semana === s)?.titulo}</span></li>;
            const tema = temas[t.id];
            const estado = !tema ? 'pronto' : temaCompleto(e, tema) ? 'hecho' : 'listo';
            return (
              <li key={s} className={`${estado}${alto}${lado}`} style={lugar(s)}>
                <a href={`#/tema/${t.id}`} aria-label={`Semana ${s}: ${t.titulo}${tema ? '' : ', en preparación'}`}>
                  <span className="nodo">{estado === 'hecho' ? '✓' : s}</span><span className="rotulo">{t.corto}</span>
                </a>
                {t === sigue && <Llama />}
              </li>
            );
          })}
        </ol>
      </nav>
      <p className="leyenda"><Texto>{`El número es la semana del sílabo. Los temas con borde punteado están en preparación.`}</Texto></p>
    </main>
  );
}
