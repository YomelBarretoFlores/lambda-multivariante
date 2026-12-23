import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import contenido from 'virtual:contenido';
import { useEstado } from '../dominio/almacen.ts';
import type { FichaTema } from '../dominio/esquema.ts';
import { escenasVistas, resuelto, temaCompleto, type Estado } from '../dominio/progreso.ts';
import { Llama } from '../ui/piezas.tsx';
import mapa from './mapa.json';

const { curso, temas } = contenido;

/** Fracción del tema ya hecha: escenas vistas y retos resueltos. */
function avanceTema(e: Estado, f: FichaTema): number {
  const t = temas[f.id];
  if (!t) return 0;
  return (escenasVistas(e, t) + t.retos.filter((r) => resuelto(e, r.id)).length) / (t.escenas.length + t.retos.length);
}

/* Las coordenadas salen del render (blender/mapa.py): x desde el centro, y desde arriba, en unidades del mapa. */
const parada = (semana: number) => mapa.paradas[semana - 1] as [number, number];
const lugar = ([x, y]: [number, number]) => ({ '--x': x, '--y': y }) as CSSProperties;

/** Puntos blancos entre dos paradas, como huellas en el sendero. */
const HUELLAS = mapa.paradas.slice(1).flatMap((b, i) => {
  const a = mapa.paradas[i]!;
  return [0.38, 0.5, 0.62, 0.74].map((t) => {
    const s = t * t * (3 - 2 * t) * 0.35 + t * 0.65;
    return { semana: i + 1, en: [a[0]! + (b[0]! - a[0]!) * s, a[1]! + (b[1]! - a[1]!) * t] as [number, number] };
  });
});

const Objeto = ({ disco, icono }: { disco: string; icono: string }) => (
  <span className="objeto"><img className="disco" src={`./img/ruta/d_${disco}.webp`} alt="" /><img src={`./img/ruta/${icono}.webp`} alt="" /></span>
);

export function Ruta() {
  const e = useEstado();
  const aqui = useRef<HTMLLIElement>(null);
  const listos = curso.temas.filter((t) => temas[t.id]);
  const sigue = listos.find((t) => !temaCompleto(e, temas[t.id]!)) ?? listos[0]!;
  const avance = avanceTema(e, sigue);
  const hayPendientes = listos.length < curso.temas.length;

  // La ruta sube: se abre en la parada actual, no en la cumbre.
  useLayoutEffect(() => {
    scrollTo({ top: aqui.current!.getBoundingClientRect().top + scrollY - innerHeight * 0.55, behavior: 'instant' });
  }, []);

  return (
    <main className="ruta">
      <header className="cielo"><h1>{curso.titulo}</h1>{[0, 1, 2, 3].map((i) => <img key={i} className="nube" src="./img/ruta/nube.webp" alt="" />)}</header>
      <div className="mapa" style={{ '--alto': mapa.alto, '--ancho': mapa.ancho } as CSSProperties}>
        <picture>
          <source media="(max-width: 520px)" srcSet="./img/ruta/mapa-angosto.webp" />
          <img className="paisaje" src="./img/ruta/mapa-ancho.webp" alt="" />
        </picture>
        {HUELLAS.map((h, i) => <i key={i} className={`huella${h.semana < sigue.semana ? ' pisada' : ''}`} style={lugar(h.en)} />)}
        {curso.unidades.map((u, i) => {
          const [x, y] = parada(4 * i + 1);
          return <p key={u.id} className={`cartel c-${u.color} ${x > 0 ? 'al-oeste' : 'al-este'}`} style={lugar([x, y - 0.75])}><b>Unidad {i + 1}</b><span>{u.titulo}</span></p>;
        })}
        <ol>
          {mapa.paradas.map((_, i) => {
            const s = i + 1;
            const p = parada(s);
            const t = curso.temas.find((c) => c.semana === s);
            const unidad = curso.unidades[Math.floor(i / 4)]!;
            if (!t) {
              const h = curso.hitos.find((x) => x.semana === s)!;
              return <li key={s} className="hito" style={lugar(p)}><Objeto disco={unidad.color} icono={h.titulo.toLowerCase()} /><b>{h.titulo}</b></li>;
            }
            const tema = temas[t.id];
            const estado = !tema ? 'pronto' : temaCompleto(e, tema) ? 'hecho' : 'listo';
            const actual = t === sigue;
            return (
              <li key={s} ref={actual ? aqui : undefined} className={`c-${unidad.color} ${estado}${actual ? ' actual' : ''}`} style={lugar(p)}>
                <a href={`#/tema/${t.id}`} aria-label={`Semana ${s}: ${t.titulo}${tema ? '' : ', en preparación'}`}>
                  {actual && <span className="globo">{avance > 0 ? 'Continuar' : 'Empezar'}</span>}
                  <Objeto disco={tema ? unidad.color : 'gris'} icono={t.id} />
                  <b>{estado === 'hecho' && '✓ '}{t.corto}</b>
                </a>
                {actual && <Llama className={parada(s + 1)[0] < p[0] ? 'al-este' : 'al-oeste'} />}
              </li>
            );
          })}
        </ol>
      </div>
      <aside className="panel">
        <section className={`c-${curso.unidades.find((u) => u.id === sigue.unidad)!.color}`}>
          <p className="paso">Semana {sigue.semana}</p>
          <h2>{sigue.titulo}</h2>
          <p>{sigue.pregunta}</p>
          <div className="barra" role="progressbar" aria-label="Avance del tema" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100 * avance)}><i style={{ width: `${Math.max(5, 100 * avance)}%` }} /></div>
          <a className="b" href={`#/tema/${sigue.id}`}>{avance > 0 ? 'Continuar' : 'Empezar'}</a>
        </section>
        {hayPendientes && <p>Las paradas grises están en preparación. Puedes abrirlas para ver qué se va a demostrar.</p>}
      </aside>
    </main>
  );
}
