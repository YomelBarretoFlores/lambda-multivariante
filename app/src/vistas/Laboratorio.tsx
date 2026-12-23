import { useMemo, useState } from 'react';
import { acp, agrupar, EJEMPLO, leerCsv, LIMITE, type Tabla } from '../dominio/laboratorio.ts';
import { Marca } from '../escenas/vistas-unidad2.tsx';
import { K, Plano } from '../escenas/Plano.tsx';

const intentar = <T,>(f: () => T): { ok: T } | { error: string } => { try { return { ok: f() }; } catch (e) { return { error: e instanceof Error ? e.message : 'No se pudo leer.' }; } };

function Sedimentacion({ v }: { v: number[] }) {
  const max = Math.max(...v);
  const X = (i: number) => 44 + (i * 290) / Math.max(1, v.length - 1);
  const Y = (z: number) => 176 - (z / max) * 138;
  return (
    <svg className="plano" viewBox="0 0 360 214" role="img" aria-label={`Autovalores: ${v.map((x) => x.toFixed(2)).join(', ')}`}>
      <path className="ejes" d="M24 176H350" /><path className="corte-fijo" d={`M24 ${Y(1)}H350`} /><text x="350" y={Y(1) - 6} className="eje-n fin">Autovalor 1</text>
      <polyline className="curva" points={v.map((z, i) => `${X(i)},${Y(z)}`).join(' ')} />
      {v.map((z, i) => <g key={i}><circle cx={X(i)} cy={Y(z)} r="6" className="punto" /><text x={X(i)} y={Y(z) - 12} className="valor">{z.toFixed(2)}</text><text x={X(i)} y="195" className="eje-n medio">{i + 1}</text></g>)}
    </svg>
  );
}

function Resultado({ t }: { t: Tabla }) {
  const [vars, setVars] = useState(() => t.numericas.slice(0, LIMITE.columnas));
  const [k, setK] = useState(3);
  const a = useMemo(() => intentar(() => { if (vars.length < 2) throw new Error('Elige al menos dos variables.'); return acp(t, vars); }), [t, vars]);
  const datos = 'ok' in a ? a.ok : null;
  const kMax = datos ? Math.min(6, datos.Z.length - 1) : 2;
  const g = useMemo(() => (datos ? agrupar(datos.Z, Math.min(k, kMax)) : null), [datos, k, kMax]);
  const etiqueta = t.columnas.find((c) => !t.numericas.includes(c));
  const e = datos ? 2.35 / Math.max(...datos.puntajes.flatMap((p) => [Math.abs(p[0]!), Math.abs(p[1]!) * 1.25]), 1e-9) : 1;
  return (
    <>
      <fieldset className="variables"><legend>Variables</legend>
        {t.numericas.map((v) => <label key={v}><input type="checkbox" checked={vars.includes(v)} disabled={!vars.includes(v) && vars.length >= LIMITE.columnas} onChange={(x) => setVars(x.target.checked ? t.numericas.filter((n) => n === v || vars.includes(n)) : vars.filter((n) => n !== v))} />{v}</label>)}
      </fieldset>
      {'error' in a && <p className="aviso-error" role="alert">{a.error}</p>}
      {datos && g && (
        <div className="lab">
          <section><h2>Cuánto recoge cada componente</h2><Sedimentacion v={datos.autovalores} />
            <p>Se analizaron <b>{datos.Z.length}</b> filas con la matriz de correlaciones.{datos.omitidas > 0 && ` Se omitieron ${datos.omitidas} con datos incompletos.`} Los dos primeros componentes reúnen el <b>{(100 * (datos.proporcion[0]! + datos.proporcion[1]!)).toFixed(1)} %</b> de la varianza.</p></section>
          <section><h2>Cargas</h2>
            <div className="desliza"><table className="mini"><thead><tr><th>Variable</th><th>Componente 1</th><th>Componente 2</th></tr></thead><tbody>{vars.map((v, j) => <tr key={v}><th>{v}</th>{[0, 1].map((c) => { const x = datos.cargas[j]![c]!; return <td key={c} className={Math.abs(x) >= 0.5 ? 'alta' : ''}>{x.toFixed(2)}</td>; })}</tr>)}</tbody></table></div>
            <p>Resaltadas las de 0.50 o más. El signo de un componente completo es arbitrario.</p></section>
          <section className="ancha"><h2>Los casos en el plano, por grupo</h2>
            <Plano titulo="Casos en los dos primeros componentes" ejes={['Componente 1', 'Componente 2']}>
              {datos.puntajes.map((p, i) => <g key={i}><title>{etiqueta ? t.filas[datos.filas[i]!]![etiqueta] : `Fila ${datos.filas[i]! + 1}`}</title><Marca p={[p[0]! * e, p[1]! * e]} g={g.grupo[i]!} r={datos.Z.length > 200 ? 3.5 : 6} />{etiqueta && datos.Z.length <= 30 && <text x={p[0]! * e * K + 8} y={-p[1]! * e * K + 3} className="eje-n nombre">{t.filas[datos.filas[i]!]![etiqueta]}</text>}</g>)}
            </Plano>
            <label className="control"><span>Número de grupos (K-medias)</span><output>{Math.min(k, kMax)}</output><input type="range" min={2} max={kMax} value={Math.min(k, kMax)} style={{ '--p': `${(100 * (Math.min(k, kMax) - 2)) / Math.max(1, kMax - 2)}%` } as React.CSSProperties} onChange={(x) => setK(Number(x.target.value))} /></label>
            <p>Los grupos usan todas las variables elegidas, estandarizadas. Desorden interno: <b>{g.w.toFixed(1)}</b>.</p></section>
          <section className="ancha preguntas"><h2>Ahora te toca a ti</h2><ol><li>¿Cuántos componentes conservarías, y con qué criterio?</li><li>¿Qué nombre le pondrías al primero, mirando sus cargas más altas?</li><li>¿Qué tienen en común los casos de cada grupo? ¿Cambia tu respuesta con otro número de grupos?</li></ol></section>
        </div>
      )}
    </>
  );
}

export function Laboratorio() {
  const [texto, setTexto] = useState('');
  const [ejemplo, setEjemplo] = useState(false);
  const r = useMemo(() => (texto.trim() ? intentar(() => leerCsv(texto)) : null), [texto]);
  const poner = (t: string, ej = false) => { setTexto(t); setEjemplo(ej); };
  return (
    <main className="pagina laboratorio">
      <h1>Laboratorio</h1>
      <p>Aplica componentes principales y K-medias a tus propios datos. El archivo se analiza en tu navegador y no se envía a ninguna parte.</p>
      <div className="acciones">
        <label className="b"><input type="file" accept=".csv,.tsv,.txt" onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then((t) => poner(t)); }} />Abrir un CSV</label>
        <button type="button" className="b suave" onClick={() => poner(EJEMPLO, true)}>Usar un ejemplo</button>
      </div>
      <details open={!texto}><summary>O pega aquí los datos</summary><p className="nota">Usa punto o coma solo para los decimales: 1250, no 1,250.</p><textarea aria-label="Datos en formato CSV" spellCheck={false} value={texto} placeholder={'Distrito,Agua,Luz\nA,92,97\nB,71,84'} onChange={(e) => poner(e.target.value)} /></details>
      {ejemplo && <p className="etiqueta-sim">Datos inventados: 20 distritos ficticios</p>}
      {r && 'error' in r && <p className="aviso-error" role="alert">{r.error}</p>}
      {r && 'ok' in r && <Resultado key={texto} t={r.ok} />}
    </main>
  );
}
