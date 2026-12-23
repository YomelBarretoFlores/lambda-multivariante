import contenido from 'virtual:contenido';
import { useEstado } from '../dominio/almacen.ts';
import type { Reto } from '../dominio/esquema.ts';
import { primerIntento, type Estado } from '../dominio/progreso.ts';

const { curso, temas } = contenido;
const TODOS = curso.temas.flatMap((t) => temas[t.id]?.retos ?? []);
/** Pendientes: retos cuyo último intento falló. */
const errados = (e: Estado) => TODOS.filter((r) => e.intentos.findLast((i) => i.reto === r.id)?.acierto === false);

/** Retos de un repaso. Solo incluye los ya intentados: repasar nunca crea un primer intento. */
export function retosDeRepaso(e: Estado, cual: string): { titulo: string; retos: Reto[] } | null {
  if (cual === 'errores') return { titulo: 'Repaso de errores', retos: errados(e).slice(0, 8) };
  const nombre = curso.conceptos[cual];
  return nombre ? { titulo: nombre, retos: TODOS.filter((r) => r.conceptos.includes(cual) && primerIntento(e, r.id)).slice(0, 8) } : null;
}

export function Repaso() {
  const e = useEstado();
  const n = errados(e).length;
  return (
    <main className="pagina repaso">
      <h1>Repaso</h1>
      <p>Cada barra muestra cuántos retos de ese concepto acertaste al primer intento. Repasar no cambia ese registro.</p>
      {n > 0 ? <a className="b" href="#/repaso/errores">Repasar errores ({n})</a> : <p className="nota">No tienes errores pendientes.</p>}
      {curso.unidades.map((u, i) => {
        const deUnidad = curso.temas.filter((t) => t.unidad === u.id).flatMap((t) => temas[t.id]?.retos ?? []);
        const ids = Object.keys(curso.conceptos).filter((c) => deUnidad.some((r) => r.conceptos[0] === c) );
        return (
          <section key={u.id} className={`c-${u.color}`}>
            <h2>Unidad {i + 1}. {u.titulo}</h2>
            <ul>{ids.map((c) => {
              const retos = TODOS.filter((r) => r.conceptos.includes(c));
              const vistos = retos.filter((r) => primerIntento(e, r.id));
              const bien = vistos.filter((r) => primerIntento(e, r.id)!.acierto).length;
              const cuerpo = <><b>{curso.conceptos[c]}</b><small>{vistos.length ? `${bien} de ${retos.length}` : 'Sin empezar'}</small><span className="barra"><i style={{ width: `${(100 * bien) / retos.length}%` }} /></span></>;
              return <li key={c}>{vistos.length ? <a href={`#/repaso/${c}`}>{cuerpo}</a> : <div>{cuerpo}</div>}</li>;
            })}</ul>
          </section>
        );
      })}
    </main>
  );
}
