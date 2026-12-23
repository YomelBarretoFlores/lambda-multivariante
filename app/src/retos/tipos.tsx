import { useState, type CSSProperties, type FC } from 'react';
import type { Reto, RetoDe } from '../dominio/esquema.ts';
import { leerNumero, type Respuesta } from '../dominio/calificar.ts';
import { AUTO_RETO, direccion, NUBE_RETO, punto, varianzaEn } from '../dominio/acp.ts';
import { K, Linea, Medida, Plano, Puntos, Varilla } from '../escenas/Plano.tsx';
import { useBarajado } from '../ui/piezas.tsx';
import { Renglon, Texto } from '../ui/Texto.tsx';

/* Cada tipo dibuja el reto y propone una respuesta (null si está incompleta).
   Con `fin`, se bloquea y muestra la solución. */
type Props<T extends Reto['tipo']> = { r: RetoDe<T>; fin: boolean; responder: (x: Respuesta | null) => void };
const clase = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join(' ');

/** Tras comprobar se muestra la solución: aclara qué parte era del estudiante. */
const Corregido = ({ mal }: { mal: boolean }) => (mal ? <p className="nota">Esta es la solución. <b className="ok">✓</b> lo que acertaste, <b className="fix">✎</b> lo que corregimos.</p> : null);

const Opciones: FC<Props<'opcion_multiple'>> = ({ r, fin, responder }) => {
  const orden = useBarajado(r.opciones);
  const [sel, setSel] = useState('');
  return (
    <div className="lista" role="group" aria-label="Opciones">
      {orden.map((o) => (
        <button type="button" key={o.id} disabled={fin} aria-pressed={sel === o.id} className={clase('ficha', fin && o.correcta && 'bien', fin && !o.correcta && sel === o.id && 'mal')}
          onClick={() => { setSel(o.id); responder({ tipo: r.tipo, id: o.id }); }}><span><Texto>{o.texto}</Texto></span></button>
      ))}
    </div>
  );
};

const Numerico: FC<Props<'numerico'>> = ({ r, fin, responder }) => {
  const [t, setT] = useState('');
  return (
    <div className="numero">
      <label htmlFor="num">Tu respuesta</label>
      <div>
        <input id="num" inputMode="decimal" autoComplete="off" autoFocus disabled={fin} value={t}
          onChange={(e) => { setT(e.target.value); responder(leerNumero(e.target.value) ? { tipo: r.tipo, texto: e.target.value } : null); }} />
        {r.unidad && <b>{r.unidad}</b>}
      </div>
      <small>Puedes usar decimales o fracciones, como 1/2.</small>
    </div>
  );
};

const Ordenar: FC<Props<'ordenar'>> = ({ r, fin, responder }) => {
  const orden = useBarajado(r.pasos);
  const [ids, setIds] = useState<string[]>([]);
  const poner = (x: string[]) => { setIds(x); responder(x.length === r.pasos.length ? { tipo: r.tipo, ids: x } : null); };
  const de = (id: string) => r.pasos.find((p) => p.id === id)!;
  return (
    <>
      {fin && <Corregido mal={r.pasos.some((p, i) => p.id !== ids[i])} />}
      <ol className="renglones" aria-label={fin ? 'Orden correcto' : 'Tu orden'}>
        {r.pasos.map((p, i) => {
          const id = fin ? p.id : ids[i];
          return (
            <li key={i}>{id
              ? <button type="button" disabled={fin} className={clase('ficha', fin && (ids[i] === p.id ? 'bien' : 'arreglo'))} aria-label={fin ? undefined : `Quitar el paso ${i + 1}`} onClick={() => poner(ids.filter((x) => x !== id))}><Renglon>{de(id).formula}</Renglon></button>
              : <span className="vacio" />}</li>
          );
        })}
      </ol>
      {!fin && <div className="lista banco">{orden.filter((p) => !ids.includes(p.id)).map((p) => <button type="button" key={p.id} className="ficha" onClick={() => poner([...ids, p.id])}><Renglon>{p.formula}</Renglon></button>)}</div>}
    </>
  );
};

const Completar: FC<Props<'completar'>> = ({ r, fin, responder }) => {
  const orden = useBarajado(r.fichas);
  const [ids, setIds] = useState<(string | null)[]>(() => r.solucion.map(() => null));
  const [foco, setFoco] = useState(0);
  const poner = (x: (string | null)[]) => {
    setIds(x);
    const vacio = x.indexOf(null);
    if (vacio >= 0) setFoco(vacio);
    responder(x.every((v) => v !== null) ? { tipo: r.tipo, ids: x as string[] } : null);
  };
  let n = -1;
  return (
    <>
      {fin && <Corregido mal={r.solucion.some((s, i) => s !== ids[i])} />}
      <div className="huecos">
        {r.lineas.map((l, j) => (
          <div key={j}>{l.split('▢').map((t, k) => {
            if (k > 0) n++;
            const i = n;
            const id = k > 0 ? (fin ? r.solucion[i]! : ids[i]) : null;
            return (
              <span key={k}>
                {k > 0 && <button type="button" disabled={fin} aria-label={id ? undefined : `Hueco ${i + 1}`} aria-pressed={!fin && foco === i} className={clase('hueco', fin && (ids[i] === r.solucion[i] ? 'bien' : 'arreglo'))}
                  onClick={() => { poner(ids.with(i, null)); setFoco(i); }}>{id && <Texto>{r.fichas.find((f) => f.id === id)!.texto}</Texto>}</button>}
                <Texto>{t}</Texto>
              </span>
            );
          })}</div>
        ))}
      </div>
      {!fin && <div className="fila">{orden.map((f) => <button type="button" key={f.id} className="ficha" disabled={ids.includes(f.id)} onClick={() => poner(ids.with(foco, f.id))}><Texto>{f.texto}</Texto></button>)}</div>}
    </>
  );
};

const HallarError: FC<Props<'hallar_error'>> = ({ r, fin, responder }) => {
  const [sel, setSel] = useState('');
  return (
    <ol className="renglones">
      {r.lineas.map((l) => (
        <li key={l.id}><button type="button" disabled={fin} aria-pressed={sel === l.id} className={clase('ficha', fin && l.id === r.linea_error && 'bien', fin && l.id !== r.linea_error && sel === l.id && 'mal')}
          onClick={() => { setSel(l.id); responder({ tipo: r.tipo, id: l.id }); }}><Renglon>{l.formula}</Renglon></button></li>
      ))}
    </ol>
  );
};

const Unir: FC<Props<'unir'>> = ({ r, fin, responder }) => {
  const orden = useBarajado(r.pares);
  const [pares, setPares] = useState<Record<string, string>>({});
  const [foco, setFoco] = useState<string | null>(r.pares[0]!.id);
  const poner = (x: Record<string, string>) => {
    setPares(x);
    setFoco(r.pares.find((p) => !x[p.id])?.id ?? null);
    responder(r.pares.every((p) => x[p.id]) ? { tipo: r.tipo, pares: x } : null);
  };
  const elegir = (der: string) => { if (foco) poner({ ...pares, [foco]: der }); };
  return (
    <>
      {fin && <Corregido mal={r.pares.some((p) => pares[p.id] !== p.id)} />}
      <div className="unir">
        {r.pares.map((p) => {
          const der = fin ? p.id : pares[p.id];
          return (
            <button type="button" key={p.id} disabled={fin} aria-pressed={!fin && foco === p.id} className={clase('ficha', fin && (pares[p.id] === p.id ? 'bien' : 'arreglo'))}
              onClick={() => { const { [p.id]: _, ...resto } = pares; poner(resto); setFoco(p.id); }}>
              <b><Texto>{p.izquierda}</Texto></b>
              <span className={der ? '' : 'pendiente'}>{der ? <Texto>{r.pares.find((q) => q.id === der)!.derecha}</Texto> : 'Elige su significado'}</span>
            </button>
          );
        })}
      </div>
      {!fin && <div className="fila">{orden.filter((p) => !Object.values(pares).includes(p.id)).map((p) => <button type="button" key={p.id} className="ficha" onClick={() => elegir(p.id)}><Texto>{p.derecha}</Texto></button>)}</div>}
    </>
  );
};

const Codo: FC<Props<'codo'>> = ({ r, fin, responder }) => {
  const [n, setN] = useState(0);
  const max = r.autovalores[0]!;
  const v = fin ? r.conservar : n;
  const X = (i: number) => 40 + i * (290 / (r.autovalores.length - 1));
  const Y = (z: number) => 190 - (z / max) * 132;
  return (
    <>
      <svg className="plano" viewBox="0 0 360 230" role="img" aria-label={`Gráfico de sedimentación. Autovalores: ${r.autovalores.join(', ')}`}>
        <path className="ejes" d="M20 190H348" />
        <text x="20" y="16" className="eje-n">Autovalor</text>
        <polyline className="curva" points={r.autovalores.map((z, i) => `${X(i)},${Y(z)}`).join(' ')} />
        {r.autovalores.map((z, i) => (
          <g key={i}>
            <circle cx={X(i)} cy={Y(z)} r="9" className={i < v ? 'marca' : 'punto'} />
            <text x={X(i)} y={Y(z) - 16} className="valor">{z}</text>
            <text x={X(i)} y="210" className="eje-n medio">{i + 1}</text>
          </g>
        ))}
      </svg>
      <div className="fila codo" role="group" aria-label="Último componente que conservas">
        {r.autovalores.map((_, i) => <button type="button" key={i} disabled={fin} aria-pressed={v === i + 1} aria-label={`Conservar hasta el componente ${i + 1}`} className="ficha" onClick={() => { setN(i + 1); responder({ tipo: r.tipo, valor: i + 1 }); }}>{i + 1}</button>)}
      </div>
      <p className="nota">{v ? `Conservas ${v} de ${r.autovalores.length}.` : 'Elige hasta qué componente conservas.'}</p>
    </>
  );
};

const Girar: FC<Props<'girar_eje'>> = ({ r, fin, responder }) => {
  const [g, setG] = useState(126);
  const t = fin ? AUTO_RETO.angulo : g;
  const poner = (x: number) => { if (!fin) { setG(x); responder({ tipo: r.tipo, valor: x }); } };
  const a = direccion(t);
  return (
    <div className="figura">
      <Plano titulo="Nube de puntos con un eje que gira" girar={fin ? undefined : poner} ejes={null}>
        <Varilla grados={t} />
        {NUBE_RETO.map((p, i) => { const s = punto(a, p); return <Linea key={i} a={p} b={[a[0] * s, a[1] * s]} clase="caida" />; })}
        <Puntos nube={NUBE_RETO} />
        {NUBE_RETO.map((p, i) => { const s = punto(a, p); return <circle key={i} cx={a[0] * s * K} cy={-a[1] * s * K} r="4" className="sombra" />; })}
      </Plano>
      <Medida nombre="Varianza sobre el eje" valor={varianzaEn(NUBE_RETO, t)} max={4} />
      <label className="control"><span>Ángulo del eje</span><output>{t.toFixed(0)}°</output><input type="range" min={0} max={180} disabled={fin} value={t} style={{ '--p': `${t / 1.8}%` } as CSSProperties} onChange={(e) => poner(Number(e.target.value))} /></label>
    </div>
  );
};

const Curva: FC<Props<'curva'>> = ({ r, fin, responder }) => {
  const [v, setV] = useState(1.5);
  const x = fin ? r.respuesta : v;
  const p = (t: number) => 1 / (1 + Math.exp(-(r.b0 + r.b1 * t)));
  const [X, Y] = [(t: number) => 34 + t * 31, (q: number) => 200 - q * 176];
  return (
    <div className="figura">
      <svg className="plano" viewBox="0 0 360 236" role="img" aria-label="Curva logística con un punto móvil">
        <path className="ejes" d="M34 24H346M34 200H346" />
        <text x="26" y="29" className="eje-n fin">1</text><text x="26" y="205" className="eje-n fin">0</text>
        {[0, 2, 4, 6, 8, 10].map((t) => <text key={t} x={X(t)} y="222" className="eje-n medio">{t}</text>)}
        <path className="curva" d={Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 10).toFixed(1)} ${Y(p(i / 10)).toFixed(1)}`).join('')} />
        <path className="caida fuerte" d={`M${X(x)} 200V${Y(p(x))}`} /><circle cx={X(x)} cy={Y(p(x))} r="10" className="marca" />
      </svg>
      <label className="control"><span>Valor de x</span><output>{x.toFixed(1)}</output><input type="range" min={0} max={10} step={0.1} disabled={fin} value={x} style={{ '--p': `${x * 10}%` } as CSSProperties} onChange={(e) => { const t = Number(e.target.value); setV(t); responder({ tipo: r.tipo, valor: t }); }} /></label>
    </div>
  );
};

export function Cuerpo({ r, fin, responder }: { r: Reto; fin: boolean; responder: (x: Respuesta | null) => void }) {
  const p = { fin, responder };
  switch (r.tipo) {
    case 'opcion_multiple': return <Opciones r={r} {...p} />;
    case 'numerico': return <Numerico r={r} {...p} />;
    case 'ordenar': return <Ordenar r={r} {...p} />;
    case 'completar': return <Completar r={r} {...p} />;
    case 'hallar_error': return <HallarError r={r} {...p} />;
    case 'unir': return <Unir r={r} {...p} />;
    case 'codo': return <Codo r={r} {...p} />;
    case 'girar_eje': return <Girar r={r} {...p} />;
    case 'curva': return <Curva r={r} {...p} />;
  }
}
