import { useEffect, useRef, useState, type FormEvent } from 'react';
import { almacen } from '../dominio/almacen.ts';
import { calificar, type Calificacion, type Respuesta } from '../dominio/calificar.ts';
import { NOMBRE_NIVEL, type NivelId, type Reto, type Tema } from '../dominio/esquema.ts';
import { avanzar, nuevaSesion, primerIntento } from '../dominio/progreso.ts';
import { Confeti, Llama, Marco, useCronometro } from '../ui/piezas.tsx';
import { sonar } from '../ui/sonido.ts';
import { Formula, Renglon, Texto } from '../ui/Texto.tsx';
import { Cuerpo } from './tipos.tsx';

const Tabla = ({ t }: { t: NonNullable<Reto['tabla']> }) => (
  <table className="datos">
    <thead><tr>{t.encabezado.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{t.filas.map((f, i) => <tr key={i}>{f.map((v, j) => typeof v === 'number'
      ? <td key={j}><i style={{ width: `${Math.abs(v) * 60}%` }} /><span>{v.toFixed(2)}</span></td>
      : <th key={j} scope="row">{v}</th>)}</tr>)}</tbody>
  </table>
);

/** Respuesta correcta, por qué falló la propia y el camino paso a paso. */
function Solucion({ r, c }: { r: Reto; c: Calificacion }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, []);
  const camino = r.tipo === 'ordenar' ? r.pasos.map((p) => [p.formula, p.porque] as const) : r.camino.map((p) => ['', p] as const);
  return (
    <section className="solucion" ref={ref}>
      {!c.acierto && (
        <div className="contraste">
          {(c.tuya || c.motivo) && <div className="tuya"><h2>{c.tuya ? 'Tu respuesta' : 'Dónde se rompió'}</h2>{c.tuya && <p><b><Texto>{c.tuya}</Texto></b></p>}{c.motivo && <p><Texto>{c.motivo}</Texto></p>}</div>}
          {c.correcta && <div className="buena"><h2>{r.tipo === 'hallar_error' ? 'La línea corregida' : 'La correcta'}</h2><p><b><Texto>{c.correcta}</Texto></b></p></div>}
        </div>
      )}
      <h2>El camino</h2>
      <ol className="camino">{camino.map(([f, p], i) => <li key={i}>{f && <div><Renglon>{f}</Renglon></div>}<p><Texto>{p}</Texto></p></li>)}</ol>
      <p className="clave"><b>Quédate con esto.</b> <Texto>{r.idea_clave}</Texto></p>
    </section>
  );
}

function Pregunta({ r, repetida, avance, salir, seguir }: { r: Reto; repetida: boolean; avance: number; salir: () => void; seguir: (acierto: boolean) => void }) {
  const [x, setX] = useState<Respuesta | null>(null);
  const [c, setC] = useState<Calificacion | null>(null);
  const [ver, setVer] = useState(false);
  const segundos = useCronometro();
  const revisar = (e: FormEvent) => {
    e.preventDefault();
    if (c) return seguir(c.acierto);
    if (!x) return;
    const nota = calificar(r, x);
    setC(nota);
    sonar(nota.acierto ? 'acierto' : 'fallo');
    setVer(!nota.acierto);
    almacen.cambiar((s) => ({
      ...s,
      intentos: [...s.intentos, {
        id: crypto.randomUUID(), reto: r.id, version: r.version, contexto: primerIntento(s, r.id) ? 'repaso' : 'leccion',
        respuesta: x, acierto: nota.acierto, segundos: segundos(), hora: new Date().toISOString(),
      }],
    }));
  };
  return (
    <form onSubmit={revisar}>
      <Marco avance={avance} salir={salir} tono={c ? (c.acierto ? 'bien' : 'mal') : undefined} pie={
        <>
          {c && <div className="aviso" role="status"><Llama pose={c.acierto ? 'feliz' : 'triste'} /><div><h2>{c.acierto ? 'Correcto' : 'Todavía no'}</h2><p>{c.acierto ? <Texto>{r.idea_clave}</Texto> : 'Arriba tienes la respuesta y cómo se llega. Este reto volverá al final.'}</p></div></div>}
          <div className="acciones">
            {c && !ver && <button type="button" className="b suave" onClick={() => setVer(true)}>Ver el camino</button>}
            <button className="b" key={c ? 'seguir' : 'revisar'} autoFocus={!!c} disabled={!x}>{c ? 'Continuar' : 'Comprobar'}</button>
          </div>
        </>
      }>
        <article className="reto" onClick={(e) => { if ((e.target as Element).closest('.ficha')) sonar('toque'); }}>
          <p className="paso">{NOMBRE_NIVEL[r.nivel]}{repetida && ' · otra oportunidad'}</p>
          <h1><Texto>{r.enunciado}</Texto></h1>
          {r.tabla && <Tabla t={r.tabla} />}
          <Cuerpo r={r} fin={!!c} responder={setX} />
          {c && ver && <Solucion r={r} c={c} />}
        </article>
      </Marco>
    </form>
  );
}

/** Recorre una lista de retos. Lo fallado vuelve al final. */
export function Practica({ titulo, retos, salir, volver = 'Volver' }: { titulo: string; retos: Reto[]; salir: () => void; volver?: string }) {
  const [s, setS] = useState(() => nuevaSesion(retos));
  const r = retos.find((x) => x.id === s.cola[0]);
  if (!r) return (
    <Marco avance={1} salir={salir} pie={<div className="acciones"><button className="b" autoFocus onClick={salir}>{volver}</button></div>}>
      <article className="entrada"><Confeti /><Llama pose="feliz" className="salta" /><h1>¡Completado!</h1><p>{titulo}</p><p className="marcador"><b>{s.alPrimero}</b> de {s.total} al primer intento</p></article>
    </Marco>
  );
  return <Pregunta key={`${r.id}-${s.vistos.length}-${s.cola.length}`} r={r} repetida={s.vistos.includes(r.id)} avance={1 - s.cola.length / s.total} salir={salir} seguir={(ok) => { const sig = avanzar(s, ok); setS(sig); if (!sig.cola.length) sonar('nivel'); }} />;
}

export function Leccion({ tema, nivel, salir }: { tema: Tema; nivel: NivelId; salir: () => void }) {
  const n = tema.niveles.find((x) => x.id === nivel)!;
  const [entrada, setEntrada] = useState(true);
  if (!entrada) return <Practica titulo={n.titulo} retos={tema.retos.filter((r) => r.nivel === nivel)} salir={salir} volver="Volver al tema" />;
  return (
    <Marco avance={0} salir={salir} pie={<div className="acciones"><button className="b" autoFocus onClick={() => setEntrada(false)}>Empezar</button></div>}>
      <article className="entrada"><Llama pose="piensa" /><h1>{n.entrada.titulo}</h1><p><Texto>{n.entrada.texto}</Texto></p><Formula>{n.entrada.formula}</Formula></article>
    </Marco>
  );
}
