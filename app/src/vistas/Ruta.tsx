import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import contenido from 'virtual:contenido';
import { useEstado } from '../dominio/almacen.ts';
import type { FichaTema } from '../dominio/esquema.ts';
import { escenasVistas, resuelto, temaCompleto, type Estado } from '../dominio/progreso.ts';
import { Llama } from '../ui/piezas.tsx';

const { curso, temas } = contenido;

export const IconoTema = ({ d }: { d: string }) => <svg className="icono-tema" viewBox="0 0 32 32" aria-hidden="true"><path d={d} /></svg>;

/** Fracción del tema ya hecha: escenas vistas y retos resueltos. */
function avanceTema(e: Estado, f: FichaTema): number {
  const t = temas[f.id];
  if (!t) return 0;
  return (escenasVistas(e, t) + t.retos.filter((r) => resuelto(e, r.id)).length) / (t.escenas.length + t.retos.length);
}

/* Plantas y piedras a los lados del camino. */
const PLANTAS = {
  laguna: 'M10 60C9 40 6 28 2 18M16 60C16 36 17 22 18 6M22 60C24 42 28 30 34 20',
  quinua: 'M18 60V22M18 44 8 36M18 38l10-8',
  flor: 'M18 60V26M18 48 9 40M18 42l9-7',
  nevado: 'M4 60 8 44M12 60V38M20 60l3-20M28 60l6-14',
} as Record<string, string>;
function Planta({ tipo, estilo }: { tipo: string; estilo: CSSProperties }) {
  return (
    <svg className="planta" viewBox="0 0 36 60" style={estilo} aria-hidden="true">
      <path d={PLANTAS[tipo]} />
      {tipo === 'quinua' && [[18, 8], [14, 16], [22, 16], [18, 23], [8, 33], [28, 27]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" />)}
      {tipo === 'flor' && [0, 72, 144, 216, 288].map((g) => <circle key={g} cx="18" cy="8" r="6" transform={`rotate(${g} 18 16)`} />)}
      {tipo === 'flor' && <circle className="centro" cx="18" cy="16" r="5" />}
    </svg>
  );
}

const Nevado = () => (
  <svg className="cumbre" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path className="lejos" d="M0 420V300Q130 170 220 250T420 210Q470 150 520 230L700 420ZM640 420Q800 190 880 200T1040 250 1200 230V420Z" />
    <path className="cerro" d="M250 420 520 96Q600 8 680 96L960 420Z" />
    <path className="nieve" d="M425 210 520 96Q600 8 680 96L778 210Q752 246 722 214 690 178 662 222 632 270 600 224 572 184 540 226 508 262 482 222 452 184 425 210Z" />
  </svg>
);

export function Ruta() {
  const e = useEstado();
  const aqui = useRef<HTMLLIElement>(null);
  const listos = curso.temas.filter((t) => temas[t.id]);
  const sigue = listos.find((t) => !temaCompleto(e, temas[t.id]!)) ?? listos[0]!;
  const avance = avanceTema(e, sigue);

  // La ruta sube: se abre en la parada actual, no en la cumbre.
  useLayoutEffect(() => {
    const y = aqui.current!.getBoundingClientRect().top + scrollY - innerHeight * 0.45;
    scrollTo({ top: y, behavior: 'instant' });
  }, []);

  const lado = (s: number) => Math.round(74 * Math.sin((s - 1) * 0.95 + 0.4));
  return (
    <main className="ruta">
      <div className="camino-ruta">
        <header className="cielo"><Nevado /><h1>{curso.titulo}</h1></header>
        <div className="tramos">
          {curso.unidades.map((u, i) => {
            const desde = i * 4 + 1;
            const semanas = Array.from({ length: 4 }, (_, k) => desde + k);
            return (
              <section key={u.id} className={`tramo c-${u.color}`} style={{ zIndex: 4 - i }} aria-label={`Unidad ${i + 1}: ${u.titulo}`}>
                <svg className="loma" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d={i % 2 ? 'M0 90V46Q180-14 420 34T860 40Q1040 72 1200 14V90Z' : 'M0 90V20Q240 74 480 36T900 30Q1060-8 1200 48V90Z'} /></svg>
                <Planta tipo={u.color} estilo={{ left: '7%', bottom: '32%' }} />
                <Planta tipo={u.color} estilo={{ right: '9%', bottom: '58%', width: 58 }} />
                <Planta tipo={u.color} estilo={{ left: '15%', bottom: '78%', width: 48 }} />
                <Planta tipo={u.color} estilo={{ right: '17%', bottom: '18%', width: 46 }} />
                <div className="cartel"><b>Unidad {i + 1}</b><span>{u.titulo}</span></div>
                <ol>
                  {semanas.map((s) => {
                    const x = lado(s);
                    const estilo = { '--x': `${x}px` } as CSSProperties;
                    const t = curso.temas.find((c) => c.semana === s);
                    if (!t) return <li key={s} className="hito" style={estilo}><span className="boton-ruta"><svg className="icono-tema" viewBox="0 0 32 32" aria-hidden="true"><path d="M9 28V5M9 6h15l-4 5 4 5H9" /></svg></span><b>{curso.hitos.find((h) => h.semana === s)?.titulo}</b></li>;
                    const tema = temas[t.id];
                    const estado = !tema ? 'pronto' : temaCompleto(e, tema) ? 'hecho' : 'listo';
                    const actual = t === sigue;
                    return (
                      <li key={s} ref={actual ? aqui : undefined} className={`${estado}${actual ? ' actual' : ''}`} style={estilo}>
                        <a href={`#/tema/${t.id}`} aria-label={`Semana ${s}: ${t.titulo}${tema ? '' : ', en preparación'}`}>
                          {actual && <span className="globo">{avance > 0 ? 'Continuar' : 'Empezar'}</span>}
                          <span className="boton-ruta"><IconoTema d={estado === 'hecho' ? 'M7 17l6 6L25 9' : t.icono} /></span>
                          <b>{t.corto}</b>
                        </a>
                        {actual && <Llama className={lado(s + 1) > x ? 'izquierda' : 'derecha'} />}
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      </div>
      <aside className="panel">
        <section className={`c-${curso.unidades.find((u) => u.id === sigue.unidad)!.color}`}>
          <p className="paso">Semana {sigue.semana}</p>
          <h2>{sigue.titulo}</h2>
          <p>{sigue.pregunta}</p>
          <div className="barra" role="progressbar" aria-label="Avance del tema" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100 * avance)}><i style={{ width: `${Math.max(5, 100 * avance)}%` }} /></div>
          <a className="b" href={`#/tema/${sigue.id}`}>{avance > 0 ? 'Continuar' : 'Empezar'}</a>
        </section>
        <p>Las paradas grises están en preparación. Puedes abrirlas para ver qué se va a demostrar.</p>
      </aside>
    </main>
  );
}
