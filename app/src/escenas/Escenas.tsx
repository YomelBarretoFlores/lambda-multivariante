import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Escena, Tema } from '../dominio/esquema.ts';
import { almacen } from '../dominio/almacen.ts';
import { Llama, Marco } from '../ui/piezas.tsx';
import { sonar } from '../ui/sonido.ts';
import { Formula, Texto } from '../ui/Texto.tsx';
import { LOGICA } from './logica.ts';
import { VISTAS } from './vistas.tsx';

type PropsFigura = { escena: Escena; demo: number; lograr: () => void };

/** Figura con controles. Se da por lograda solo si la condición se mantiene al soltar. */
function Movil({ escena, demo, lograr }: PropsFigura) {
  const m = LOGICA[escena.motor];
  const V = VISTAS[escena.motor];
  const [valores, setValores] = useState(() => m?.controles.map((c) => c.inicial) ?? []);
  const tocado = useRef(false);
  const actual = useRef(valores);
  actual.current = valores;

  useEffect(() => {
    if (!m || !tocado.current || !m.cumple(valores)) return;
    const t = setTimeout(lograr, 650);
    return () => clearTimeout(t);
  }, [m, valores, lograr]);

  useEffect(() => {
    if (!demo) return;
    tocado.current = true;
    const desde = actual.current;
    const inicio = performance.now();
    const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1600;
    let r = 0;
    const paso = (ahora: number) => {
      const k = Math.min(1, (ahora - inicio) / ms);
      const s = k * k * (3 - 2 * k);
      setValores(desde.map((v, i) => { // respeta el paso de cada control: nada de fracciones de fila o de grupo
        const { paso, min } = m!.controles[i]!;
        return k === 1 ? escena.solucion[i]! : Number((min + Math.round((v + (escena.solucion[i]! - v) * s - min) / paso) * paso).toFixed(4));
      }));
      if (k < 1) r = requestAnimationFrame(paso);
    };
    r = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(r);
  }, [demo, escena, m]);

  if (!m || !V) return <p role="alert">Falta el motor «{escena.motor}».</p>;
  const cambiar = (i: number, v: number) => { tocado.current = true; setValores((xs) => xs.with(i, v)); };
  return (
    <div className="figura">
      <V valores={valores} cambiar={cambiar} />
      {m.controles.map((c, i) => c.opciones ? (
        <div key={c.nombre} className="control opciones" role="group" aria-label={c.nombre}><span>{c.nombre}</span>{c.opciones.map((o, k) => <button key={o} type="button" className="ficha" aria-pressed={Math.round(valores[i]!) === k + 1} onClick={() => cambiar(i, k + 1)}>{o}</button>)}</div>
      ) : (
        <label key={c.nombre} className="control">
          <span>{c.nombre}</span><output>{valores[i]!.toFixed(c.paso >= 1 ? 0 : c.paso >= 0.1 ? 1 : 2).replace('-', '−')}{c.unidad}</output>
          <input type="range" min={c.min} max={c.max} step={c.paso} value={valores[i]} style={{ '--p': `${(100 * (valores[i]! - c.min)) / (c.max - c.min)}%` } as CSSProperties} onChange={(e) => cambiar(i, Number(e.target.value))} />
        </label>
      ))}
    </div>
  );
}

function Piezas({ escena, demo, lograr }: PropsFigura) {
  const [sel, setSel] = useState<number | null>(null);
  const [vistas, setVistas] = useState<ReadonlySet<number>>(new Set());
  const tocar = (i: number) => { sonar('toque'); setSel(i); setVistas((s) => new Set(s).add(i)); };
  useEffect(() => {
    if (vistas.size < escena.piezas.length) return;
    const t = setTimeout(lograr, 1200);
    return () => clearTimeout(t);
  }, [vistas, escena, lograr]);
  useEffect(() => {
    if (!demo) return;
    const ts = escena.piezas.map((_, i) => setTimeout(() => tocar(i), i * 1800));
    return () => ts.forEach(clearTimeout);
  }, [demo, escena]);
  return (
    <div className="figura piezas">
      <div>{escena.piezas.map((p, i) => <button type="button" key={i} className={vistas.has(i) ? 'vista' : ''} aria-pressed={sel === i} onClick={() => tocar(i)}><Texto>{p.formula}</Texto></button>)}</div>
      <p role="status">{sel === null ? 'Toca una pieza para ver qué hace.' : <Texto>{escena.piezas[sel]!.texto}</Texto>}</p>
    </div>
  );
}

export function Escenas({ tema, salir }: { tema: Tema; salir: () => void }) {
  const [n, setN] = useState(0);
  const [logrado, setLogrado] = useState(false);
  const [demo, setDemo] = useState(0);
  const x = tema.escenas[n]!;
  const lograr = useRef(() => {});
  lograr.current = () => {
    if (logrado) return;
    setLogrado(true);
    sonar(n === tema.escenas.length - 1 ? 'nivel' : 'hallazgo');
    almacen.cambiar((e) => (e.escenas.includes(x.id) ? e : { ...e, escenas: [...e.escenas, x.id] }));
  };
  const [avisar] = useState(() => () => lograr.current());
  const ir = (k: number) => { if (k >= tema.escenas.length) return salir(); setN(k); setLogrado(false); setDemo(0); document.querySelector('.marco main')?.scrollTo(0, 0); };
  const verDemo = () => { // en celular la figura puede quedar bajo el pliegue: la acerca antes de moverla
    setDemo((d) => d + 1);
    document.querySelector('.figura')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const Figura = x.motor === 'piezas' ? Piezas : Movil;
  const ultima = n === tema.escenas.length - 1;
  return (
    <Marco
      avance={(n + (logrado ? 1 : 0)) / tema.escenas.length} salir={salir} tono={logrado ? 'bien' : undefined}
      pie={logrado ? (
        <>
          <div className="aviso" role="status"><Llama pose="feliz" /><p><Texto>{x.hallazgo}</Texto></p></div>
          <div className="acciones"><button type="button" className="b" autoFocus onClick={() => ir(n + 1)}>{ultima ? 'Terminar' : 'Siguiente escena'}</button></div>
        </>
      ) : (
        <div className="acciones">
          {n > 0 && <button type="button" className="b suave" onClick={() => ir(n - 1)}>Escena anterior</button>}
          <button type="button" className="b suave" disabled={demo > 0} onClick={verDemo}>Muéstrame cómo</button>
        </div>
      )}
    >
      <article className="escena">
        <div className="dicho">
          <p className="paso">Escena {n + 1} de {tema.escenas.length}{x.motor !== 'piezas' && ' · Datos inventados'}</p>
          <h1>{x.titulo}</h1>
          <p><Texto>{x.texto}</Texto></p>
          {x.formula && <Formula>{x.formula}</Formula>}
          <p className="tarea"><Texto>{x.tarea}</Texto></p>
        </div>
        <Figura key={x.id} escena={x} demo={demo} lograr={avisar} />
      </article>
    </Marco>
  );
}
