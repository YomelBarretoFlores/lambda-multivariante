import type { CSSProperties } from 'react';
import * as D from '../dominio/dependencia.ts';
import { Medida } from './Plano.tsx';
import type { Vista } from './vistas.tsx';

const f2 = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2).replace('-', '−');
const Calor = ({ m, nombre, clase, max = 1 }: { m: number[][]; nombre: string; clase: string; max?: number }) => (
  <div className={`matriz m4 ${clase}`}>{m.flat().map((v, i) => <b key={i} style={{ '--v': `${Math.min(85, Math.round((Math.abs(v) / max) * 85))}%` } as CSSProperties} className={Math.abs(v) / max > 0.6 ? 'fuerte' : ''}>{f2(v)}</b>)}<span>{nombre}</span></div>
);

/* ── Diagramas de senderos ── */
const Defs = () => <defs><marker id="punta" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="17" markerHeight="17" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" className="punta" /></marker></defs>;
const Rel = ({ d, v, clase = '', doble = false }: { d: string; v: number; clase?: string; doble?: boolean }) => <path d={d} className={`relacion ${v < 0 ? 'negativa' : ''} ${clase}`} style={{ strokeWidth: 1.5 + Math.abs(v) * 7 }} markerEnd="url(#punta)" markerStart={doble ? 'url(#punta)' : undefined} />;
const Latente = ({ x, y, t }: { x: number; y: number; t: string }) => <g><ellipse cx={x} cy={y} rx="56" ry="28" className="latente" /><text x={x} y={y + 5} className="valor">{t}</text></g>;
const Caja = ({ x, y, t, w = 58 }: { x: number; y: number; t: string; w?: number }) => <g><rect x={x - w / 2} y={y - 18} width={w} height="36" rx="7" className="observada" /><text x={x} y={y + 5} className="valor">{t}</text></g>;
const Numero = ({ x, y, v }: { x: number; y: number; v: string }) => <g><rect x={x - 25} y={y - 13} width="50" height="25" rx="7" className="etiqueta-mano" /><text x={x} y={y + 5} className="valor oscura">{v}</text></g>;

const XS = [48, 122, 238, 312];
const Factores: Vista = ({ valores: [phi = 0] }) => (
  <>
    <svg className="plano" viewBox="0 0 360 210" role="img" aria-label="Dos factores y cuatro preguntas">
      <Defs /><Rel d="M112 50C150 14 210 14 248 50" v={phi} doble clase="mano" />
      {XS.map((x, i) => <Rel key={i} d={`M${i < 2 ? 85 : 275} 98L${x} 150`} v={D.CARGAS_SEM[i]!} />)}
      <Latente x={85} y={74} t="Ansiedad" /><Latente x={275} y={74} t="Depresión" />{XS.map((x, i) => <Caja key={i} x={x} y={174} t={`P${i + 1}`} />)}<Numero x={180} y={24} v={`φ ${phi.toFixed(2)}`} />
    </svg>
    <Calor m={D.implicada(phi)} nombre="Correlación entre las preguntas P1 a P4" clase="azul" />
  </>
);

const Camino: Vista = ({ valores: [a = 0, phi = 0, b = 0] }) => (
  <>
    <svg className="plano" viewBox="0 0 360 200" role="img" aria-label="Camino de la pregunta 1 a la pregunta 3">
      <Defs /><Rel d="M112 52C150 18 210 18 248 52" v={phi} doble clase="mano" /><Rel d="M85 102V140" v={a} clase="mano" /><Rel d="M275 102V140" v={b} clase="mano" />
      <Latente x={85} y={76} t="Ansiedad" /><Latente x={275} y={76} t="Depresión" /><Caja x={85} y={166} t="P1" /><Caja x={275} y={166} t="P3" />
      <Numero x={128} y={123} v={a.toFixed(2)} /><Numero x={180} y={27} v={phi.toFixed(2)} /><Numero x={232} y={123} v={b.toFixed(2)} />
    </svg>
    <p className="cuenta"><mark>{a.toFixed(2)}</mark> × <mark>{phi.toFixed(2)}</mark> × <mark>{b.toFixed(2)}</mark> = <b>{f2(a * phi * b)}</b></p>
    <Medida nombre="Predicha (la observada es 0.32)" valor={a * phi * b} max={0.9} />
  </>
);

const Residuos: Vista = ({ valores: [phi = 0] }) => (
  <>
    <div className="igualdad"><Calor m={D.OBSERVADA} nombre="S observada" clase="azul" /><i>−</i><Calor m={D.implicada(phi)} nombre="Σ(θ)" clase="rosa" /><i>=</i><Calor m={D.residuos(phi)} nombre="Residuos" clase="gris" max={0.27} /></div>
    <Medida nombre="Tamaño medio de los residuos (SRMR)" valor={D.srmr(phi)} max={D.srmr(0)} />
  </>
);

const Grados: Vista = ({ valores: [p = 2] }) => {
  const [datos, par] = [(p * (p + 1)) / 2, 2 * p];
  const paso = 320 / p;
  return (
    <>
      <svg className="plano" viewBox="0 0 360 170" role="img" aria-label={`Un factor con ${p} preguntas`}>
        <Defs />{Array.from({ length: p }, (_, i) => { const x = 20 + paso * (i + 0.5); return <g key={i}><Rel d={`M180 60L${x} 112`} v={0.3} /><Caja x={x} y={136} t={`P${i + 1}`} w={Math.min(50, paso - 6)} /></g>; })}<Latente x={180} y={38} t="Factor" />
      </svg>
      <div className="fichas-cuenta">
        <p><small>Datos: varianzas y covarianzas</small><span>{Array.from({ length: datos }, (_, i) => <i key={i} className="f0" />)}</span><b>{datos}</b></p>
        <p><small>Parámetros: cargas y errores</small><span>{Array.from({ length: par }, (_, i) => <i key={i} className="f1" />)}</span><b>{par}</b></p>
      </div>
      <p className="cuenta">{datos} − {par} = <b>{f2(datos - par).replace('.00', '')}</b> {datos < par ? 'Faltan datos' : datos === par ? 'Alcanzan justo' : 'Sobran datos: se puede poner a prueba'}</p>
    </>
  );
};

/* ── Ajuste ── */
const Flechas: Vista = ({ valores: [k = 0] }) => {
  const Y = (v: number, m: number) => 176 - (v / m) * 146;
  const X = (i: number) => 44 + i * 37;
  return (
    <>
      <svg className="plano" viewBox="0 0 360 224" role="img" aria-label="Desajuste según las flechas agregadas">
        <path className="ejes" d="M26 176H350" /><polyline className="curva" points={D.FLECHAS.map((v, i) => `${X(i)},${Y(v, 34)}`).join(' ')} />
        {D.FLECHAS.map((v, i) => <g key={i}><circle cx={X(i)} cy={Y(v, 34)} r={i === k ? 10 : 5} className={i === k ? 'marca' : 'punto'} /><text x={X(i)} y="202" className="eje-n medio">{i}</text></g>)}
        <text x="92" y="24" className="eje-n">Desajuste (χ²)</text><text x="350" y="219" className="eje-n fin">Flechas agregadas</text>
      </svg>
      <Medida nombre="Desajuste (χ²)" valor={D.FLECHAS[k]!} max={34} /><Medida nombre="Grados de libertad que quedan" valor={D.GL - k} max={D.GL} />
    </>
  );
};

const Exceso: Vista = ({ valores: [x = 0] }) => {
  const X = (v: number) => 20 + v * 11;
  const Y = (v: number) => 160 - v * 1180;
  const d = Array.from({ length: 121 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 4).toFixed(1)} ${Y(D.densidadChi2(i / 4, D.GL)).toFixed(1)}`).join('');
  return (
    <>
      <svg className="plano" viewBox="0 0 360 200" role="img" aria-label="Valores esperados de la χ² con 8 grados de libertad">
        <path className="relleno" d={`${d}L${X(30)} 160Z`} /><path className="curva" d={d} /><path className="ejes" d="M20 160H352" />{[0, 8, 16, 24].map((v) => <text key={v} x={X(v)} y="178" className="eje-n medio">{v}</text>)}
        <path className="corte-fijo" d={`M${X(D.GL)} 20V160`} /><text x={X(D.GL)} y="194" className="valor">gl = 8</text>
        <path className="castigo" d={`M${X(D.GL)} 160H${X(x)}`} /><path className="cruz-mano" d={`M${X(x)} 44V160`} /><text x="350" y="24" className="eje-n fin">Si el modelo fuera correcto</text>
      </svg>
      <p className="cuenta"><mark>{x}</mark> − 8 = <b>{f2(x - D.GL)}</b></p>
    </>
  );
};

/** Escala horizontal con zonas de referencia. */
const Escala = ({ v, max, corte, bueno, titulo }: { v: number; max: number; corte: number; bueno: 'bajo' | 'alto'; titulo: string }) => {
  const X = (t: number) => 20 + (Math.min(t, max) / max) * 320;
  return (
    <svg className="plano" viewBox="0 0 360 116" role="img" aria-label={`${titulo}: ${v.toFixed(3)}`}>
      <rect x="20" y="48" width={X(corte) - 20} height="26" rx="6" className={bueno === 'bajo' ? 'zona-bien' : 'zona-mal'} /><rect x={X(corte) + 2} y="48" width={338 - X(corte)} height="26" rx="6" className={bueno === 'alto' ? 'zona-bien' : 'zona-mal'} />
      <text x="20" y="94" className="eje-n">0</text><text x={X(corte)} y="94" className="valor">{corte}</text>{corte / max < 0.9 && <text x="340" y="94" className="eje-n fin">{max}</text>}
      <path className="cruz-mano" d={`M${X(v)} 40V82`} /><text x={Math.max(46, Math.min(314, X(v)))} y="30" className="valor">{titulo} {v.toFixed(3)}</text>
    </svg>
  );
};
const Rmsea: Vista = ({ valores: [x = 8, n = 100] }) => {
  const r = D.rmsea(x, D.GL, n);
  return <><Escala v={r} max={0.2} corte={0.06} bueno="bajo" titulo="RMSEA" /><p className="cuenta">√( ({x} − 8) / (8 × {n - 1}) ) = <b>{r.toFixed(3)}</b></p><p className="nota">Modelo inventado con 8 grados de libertad. El corte de 0.06 es una guía.</p></>;
};
const Cfi: Vista = ({ valores: [x = 8] }) => (
  <>
    <Escala v={D.cfi(x)} max={1} corte={0.95} bueno="alto" titulo="CFI" />
    <Medida nombre="Desajuste del peor modelo (χ² − gl)" valor={D.BASE.chi - D.BASE.gl} max={400} /><Medida nombre="Desajuste de tu modelo (χ² − gl)" valor={x - D.GL} max={400} />
    <p className="cuenta">1 − {x - D.GL} / {D.BASE.chi - D.BASE.gl} = <b>{D.cfi(x).toFixed(3)}</b></p>
  </>
);

/* ── Sendero ── */
const Triangulo = ({ a, b, c, movil }: { a: number; b: number; c: number; movil: 'a' | 'ab' | 'abc' }) => (
  <svg className="plano" viewBox="0 0 360 214" role="img" aria-label="Estudio, comprensión y nota, unidos por flechas">
    <Defs /><Rel d="M88 146L146 78" v={a} clase="mano" /><Rel d="M214 78L272 146" v={b} clase={movil === 'a' ? '' : 'mano'} /><Rel d="M112 172H246" v={c} clase={movil === 'abc' ? 'mano' : ''} />
    <Caja x={64} y={172} t="Estudio" w={92} /><Caja x={180} y={52} t="Comprensión" w={122} /><Caja x={294} y={172} t="Nota" w={92} />
    {([[88, 104, a, 'a'], [272, 104, b, 'b'], [180, 196, c, 'c′']] as const).map(([x, y, v, n]) => (movil.includes(n[0]!) ? <Numero key={n} x={x} y={y} v={`${n} ${f2(v)}`.replace(/0$/, '')} /> : <text key={n} x={x} y={y + 5} className="valor">{n} {f2(v).replace(/0$/, '')}</text>))}
  </svg>
);
const Canales: Vista = ({ valores: [a = 0] }) => (
  <><Triangulo a={a} b={D.TRAMO_B} c={D.DIRECTO} movil="a" /><Medida nombre="Llega por el canal directo" valor={D.DIRECTO} max={0.8} /><Medida nombre="Llega pasando por la comprensión" valor={a * D.TRAMO_B} max={0.8} /><Medida nombre="Total que llega a la nota" valor={D.DIRECTO + a * D.TRAMO_B} max={0.8} /></>
);
const Indirecto: Vista = ({ valores: [a = 0, b = 0] }) => (
  <><Triangulo a={a} b={b} c={D.DIRECTO} movil="ab" /><p className="cuenta"><mark>{a.toFixed(1)}</mark> × <mark>{b.toFixed(1)}</mark> = <b>{f2(a * b)}</b></p><Medida nombre="Efecto indirecto" valor={a * b} max={1} /></>
);
const Total: Vista = ({ valores: [a = 0, b = 0, c = 0] }) => {
  const [ind, tot] = [a * b, c + a * b];
  const X = (v: number) => 180 + v * 88;
  return (
    <>
      <Triangulo a={a} b={b} c={c} movil="abc" />
      <svg className="plano" viewBox="0 0 360 112" role="img" aria-label="Efectos directo, indirecto y total">
        {([['Directo', c, 'g0'], ['Indirecto', ind, 'g1'], ['Total', tot, 'g2']] as const).map(([n, v, k], i) => <g key={n}><rect x={Math.min(X(0), X(v))} y={12 + i * 32} width={Math.max(1.5, Math.abs(v) * 88)} height="22" rx="4" className={k} /><text x="10" y={28 + i * 32} className="eje-n fuerte">{n}</text><text x="350" y={28 + i * 32} className="eje-n fuerte fin">{f2(v)}</text></g>)}
        <path className="ejes" d="M180 4V108" />
      </svg>
    </>
  );
};
const Ave: Vista = ({ valores: l }) => (
  <>
    <div className="perfiles">{l.map((x, i) => <div key={i}><b>P{i + 1}</b><span><i className="f0" style={{ width: `${100 * x * x}%` }}>{x * x > 0.1 ? `${Math.round(100 * x * x)} %` : ''}</i><i className="f-gris" style={{ width: `${100 * (1 - x * x)}%` }}>{Math.round(100 * (1 - x * x))} %</i></span></div>)}</div>
    <p className="leyenda-medios"><span><i className="f0" />Varianza que viene del factor</span><span><i className="f-gris" />Error</span></p>
    <p className="cuenta">({l.map((x) => f2(x * x)).join(' + ')}) / 3 = <b>{f2(D.ave(l))}</b></p><Medida nombre="AVE" valor={D.ave(l)} max={1} />
  </>
);

export const UNIDAD4: Record<string, Vista> = {
  'sem.factores': Factores, 'sem.camino': Camino, 'sem.residuos': Residuos, 'sem.grados': Grados,
  'ajuste.flechas': Flechas, 'ajuste.exceso': Exceso, 'ajuste.rmsea': Rmsea, 'ajuste.cfi': Cfi,
  'sendero.canales': Canales, 'sendero.indirecto': Indirecto, 'sendero.total': Total, 'sendero.ave': Ave,
};
