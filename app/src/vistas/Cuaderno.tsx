import { useEffect, useState } from 'react';
import contenido from 'virtual:contenido';
import { almacen, useEstado } from '../dominio/almacen.ts';
import type { Tema } from '../dominio/esquema.ts';
import { primerIntento } from '../dominio/progreso.ts';
import { Marco } from '../ui/piezas.tsx';
import { Texto } from '../ui/Texto.tsx';

const { curso, temas } = contenido;
type Prueba = Tema['cuaderno'][number];

const pasosDe = (t: Tema, p: Prueba) => {
  if (p.pasos) return p.pasos;
  const r = t.retos.find((x) => x.id === p.reto);
  return r?.tipo === 'ordenar' ? r.pasos : [];
};

export function Cuaderno() {
  const e = useEstado();
  return (
    <main className="pagina cuaderno">
      <h1>Cuaderno</h1>
      <p>Cada demostración se revela línea por línea, con la razón de cada paso. Se abre cuando intentas su reto.</p>
      <label className="interruptor"><input type="checkbox" checked={e.docente} onChange={(x) => { const docente = x.target.checked; almacen.cambiar((s) => ({ ...s, docente })); }} /><span>Modo docente: abrir todas</span></label>
      {curso.temas.filter((f) => temas[f.id]).map((f) => {
        const t = temas[f.id]!;
        return (
          <section key={f.id}>
            <h2>{f.titulo}</h2>
            <ul>{t.cuaderno.map((p) => {
              const abierta = e.docente || primerIntento(e, p.reto);
              return <li key={p.id}>{abierta
                ? <a href={`#/cuaderno/${p.id}`}><b>{p.titulo}</b><small>{pasosDe(t, p).length} pasos</small></a>
                : <span><b>{p.titulo}</b><small>Intenta antes su reto</small></span>}</li>;
            })}</ul>
          </section>
        );
      })}
    </main>
  );
}

/** Demostración a pantalla completa. Avanza con las flechas del teclado. */
export function Pizarra({ id, salir }: { id: string; salir: () => void }) {
  const t = Object.values(temas).find((x) => x.cuaderno.some((p) => p.id === id));
  const p = t?.cuaderno.find((x) => x.id === id);
  const pasos = t && p ? pasosDe(t, p) : [];
  const [n, setN] = useState(1);
  const total = pasos.length + 1;
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') setN((x) => Math.min(total, x + 1));
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') setN((x) => Math.max(1, x - 1));
      if (e.key === 'Escape' && !document.fullscreenElement) salir();
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [total, salir]);
  useEffect(() => { document.querySelector('.pizarra li:last-child, .pizarra .conclusion')?.scrollIntoView({ block: 'nearest' }); }, [n]);
  if (!p) return null;
  return (
    <Marco avance={n / total} salir={salir} pie={
      <div className="acciones">
        <button type="button" className="b suave" disabled={n === 1} onClick={() => setN(n - 1)}>Volver un paso</button>
        {n < total ? <button type="button" className="b" autoFocus onClick={() => setN(n + 1)}>Siguiente paso</button> : <button type="button" className="b" onClick={salir}>Cerrar</button>}
        <button type="button" className="b suave solo-ancho" onClick={() => { void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); }}>Pantalla completa</button>
      </div>
    }>
      <article className="pizarra">
        <h1>{p.titulo}</h1>
        <ol>{pasos.slice(0, n).map((s, i) => <li key={i} className={i === n - 1 ? 'nuevo' : ''}><div><Texto>{s.formula}</Texto></div><p><Texto>{s.porque}</Texto></p></li>)}</ol>
        {n === total && <p className="conclusion"><Texto>{p.conclusion}</Texto></p>}
      </article>
    </Marco>
  );
}
