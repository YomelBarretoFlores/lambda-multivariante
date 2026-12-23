import { direccion, type Punto } from '../dominio/acp.ts';
import * as M from '../dominio/multivariante.ts';
import { RADIO } from './logica.ts';
import { Etiqueta, Flecha, K, Linea, Medida, Plano, Puntos } from './Plano.tsx';
import type { Vista } from './vistas.tsx';

const f2 = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2).replace('-', '−');
const por = (a: Punto, c: number): Punto => [a[0] * c, a[1] * c];

/* ── Fundamentos: horas (x) y nota (y) ── */
const X = (h: number) => 40 + h * 34;
const Y = (n: number) => 236 - (n - 3) * 12;
const EjesNotas = () => (
  <>
    <path className="ejes" d="M40 20V236H346" />
    <text x="346" y="229" className="eje-n fin">Horas de estudio</text><text x="46" y="24" className="eje-n">Nota</text>
    {[2, 4, 6, 8].map((h) => <text key={h} x={X(h)} y="251" className="eje-n medio">{h}</text>)}
    {[5, 10, 15, 20].map((n) => <text key={n} x="34" y={Y(n) + 4} className="eje-n fin">{n}</text>)}
  </>
);
const Cruz = ({ x, y, clase }: { x: number; y: number; clase: string }) => <path className={clase} d={`M${X(x)} 30V236M40 ${Y(y)}H340`} />;

const Filas: Vista = ({ valores: [i = 1] }) => (
  <div className="dos lado">
    <table className="mini"><thead><tr><th>Fila</th><th>Horas</th><th>Nota</th></tr></thead>
      <tbody>{M.ESTUDIANTES.map((p, k) => <tr key={k} className={k === i - 1 ? 'elegida' : ''}><td>{k + 1}</td><td>{p[0]}</td><td>{p[1]}</td></tr>)}</tbody></table>
    <svg className="plano" viewBox="0 0 360 262" role="img" aria-label={`El estudiante ${i} como punto`}>
      <EjesNotas />
      {M.ESTUDIANTES.map((p, k) => <circle key={k} cx={X(p[0])} cy={Y(p[1])} r={k === i - 1 ? 11 : 7} className={k === i - 1 ? 'marca' : 'punto'} />)}
    </svg>
  </div>
);

const Centro: Vista = ({ valores: [cx = 0, cy = 0] }) => {
  const [sx, sy] = [M.suma(M.ESTUDIANTES.map((p) => p[0] - cx)), M.suma(M.ESTUDIANTES.map((p) => p[1] - cy))];
  return (
    <>
      <svg className="plano" viewBox="0 0 360 262" role="img" aria-label="Desviaciones desde el centro elegido">
        <EjesNotas /><Cruz x={cx} y={cy} clase="cruz-mano" />
        {M.ESTUDIANTES.map((p, k) => <path key={k} className="caida fuerte" d={`M${X(cx)} ${Y(cy)}L${X(p[0])} ${Y(p[1])}`} />)}
        {M.ESTUDIANTES.map((p, k) => <circle key={k} cx={X(p[0])} cy={Y(p[1])} r="7" className="punto" />)}
        <circle cx={X(cx)} cy={Y(cy)} r="10" className="marca" />
      </svg>
      <div className="dos">
        <p className="cuenta"><small>Suma de desviaciones, horas</small><b>{f2(sx)}</b></p>
        <p className="cuenta"><small>Suma de desviaciones, nota</small><b>{f2(sy)}</b></p>
      </div>
    </>
  );
};

const Areas: Vista = ({ valores: [nota = 8] }) => {
  const d = M.conNota(nota);
  const m = M.media(d);
  return (
    <>
      <svg className="plano" viewBox="0 0 360 262" role="img" aria-label="Rectángulos con signo entre cada punto y el centro">
        <EjesNotas /><Cruz x={m[0]} y={m[1]} clase="ejes" />
        {d.map((p, k) => {
          const mas = (p[0] - m[0]) * (p[1] - m[1]) >= 0;
          return <rect key={k} className={mas ? 'area-mas' : 'area-menos'} x={X(Math.min(p[0], m[0]))} y={Y(Math.max(p[1], m[1]))} width={Math.abs(p[0] - m[0]) * 34} height={Math.abs(p[1] - m[1]) * 12} />;
        })}
        {d.map((p, k) => <circle key={k} cx={X(p[0])} cy={Y(p[1])} r={k ? 7 : 10} className={k ? 'punto' : 'marca'} />)}
      </svg>
      <p className="cuenta">({d.map((p) => f2((p[0] - m[0]) * (p[1] - m[1]))).join('  +  ').replaceAll('+  −', '−  ')}) / 4 = <b>{f2(M.covarianza(d))}</b></p>
    </>
  );
};

const NOMBRES = ['Horas', 'Nota'];
const menos = (v: number) => String(v).replace('-', '−');
const Producto: Vista = ({ valores: [a = 1, b = 1] }) => {
  const m = M.media(M.ESTUDIANTES);
  const C = M.ESTUDIANTES.map((p) => [p[0] - m[0], p[1] - m[1]]);
  const s = (i: number, j: number) => M.suma(C.map((c) => c[i]! * c[j]!)) / 4;
  return (
    <div className="producto">
      <table className="mini"><thead><tr><th>{NOMBRES[a - 1]}</th><th /><th>{NOMBRES[b - 1]}</th><th /><th>Producto</th></tr></thead>
        <tbody>{C.map((c, k) => <tr key={k}><td>{menos(c[a - 1]!)}</td><td>×</td><td>{menos(c[b - 1]!)}</td><td>=</td><td><b>{menos(c[a - 1]! * c[b - 1]!)}</b></td></tr>)}
          <tr className="total"><td colSpan={4}>Suma entre n − 1</td><td><b>{M.suma(C.map((c) => c[a - 1]! * c[b - 1]!))} / 4</b></td></tr></tbody></table>
      <div className="matriz m2" role="img" aria-label="Matriz S">
        {[0, 1].flatMap((i) => [0, 1].map((j) => <b key={`${i}${j}`} className={i === a - 1 && j === b - 1 ? 'mano' : i === b - 1 && j === a - 1 ? 'gemela' : ''}>{f2(s(i, j))}</b>))}
        <span>Matriz S</span>
      </div>
    </div>
  );
};

/* ── Supuestos ── */
const RAIZ = [Math.sqrt(1 + M.RHO), Math.sqrt(1 - M.RHO)] as const;
const Elipse = ({ d, clase, t = 0 }: { d: number; clase: string; t?: number }) => {
  const [a, b] = RAIZ.map((r) => d * r * (1 + (1 / r - 1) * t)) as [number, number];
  return <ellipse rx={a * K} ry={b * K} transform="rotate(-45)" className={clase} />;
};
const EJES: [string, string] = ['Talla', 'Peso'];

const Raro: Vista = ({ valores: [g = 0], cambiar }) => {
  const p = por(direccion(g), RADIO);
  const d2 = M.mahalanobis2(p);
  return (
    <>
      <Plano titulo="Nube de personas y un punto a distancia fija" ejes={EJES} girar={(x) => cambiar(0, x)}>
        <Puntos nube={M.PERSONAS} tenue /><circle r={RADIO * K} className="circulo-uno" />
        <Linea a={[0, 0]} b={p} clase="caida fuerte" /><circle cx={p[0] * K} cy={-p[1] * K} r="11" className="marca" />
      </Plano>
      <Medida nombre="Distancia común" valor={RADIO} max={5} />
      <Medida nombre="Rareza para esta nube" valor={Math.sqrt(d2)} max={5} />
    </>
  );
};

const Regla: Vista = ({ valores: [s = 1] }) => {
  const x = (v: number) => 90 + v * 50;
  const y = (v: number) => 170 - 130 * Math.exp((-v * v) / (2 * s * s)) * Math.min(1, 1.1 / Math.sqrt(s));
  const d = Array.from({ length: 101 }, (_, i) => { const v = -1.8 + i * 0.07; return `${i ? 'L' : 'M'}${x(v).toFixed(1)} ${y(v).toFixed(1)}`; }).join('');
  return (
    <>
      <svg className="plano" viewBox="0 0 360 215" role="img" aria-label="Campana con un valor a 3 unidades de la media">
        <path className="ejes" d="M6 170H354" /><path className="relleno" d={`${d}L${x(5.2)} 170L${x(-1.8)} 170Z`} /><path className="curva" d={d} />
        {[1, 2, 3, 4, 5, 6].filter((k) => k * s <= 5.2).map((k) => <g key={k}><path className="regla" d={`M${x(k * s)} 170V158`} />{(s >= 0.8 || k % 2 === 0) && <text x={x(k * s)} y="188" className="eje-n medio">{k}σ</text>}</g>)}
        <text x={x(0)} y="188" className="eje-n medio">μ</text><path className="tramo-dato" d={`M${x(0)} 204H${x(3)}`} /><text x={x(3) + 8} y="208" className="eje-n">3 unidades</text>
        <circle cx={x(3)} cy="170" r="9" className="punto" />
      </svg>
      <p className="cuenta">z = 3 / <mark>{s.toFixed(1)}</mark> = <b>{f2(3 / s)}</b></p>
    </>
  );
};

const [PA, PB]: [Punto, Punto] = [[1.5, 1.5], [1.5, -1.5]];
const Enderezar: Vista = ({ valores: [t = 0] }) => {
  const [a, b] = [M.enderezar(PA, t), M.enderezar(PB, t * 0.999)];
  const e = 0.52; // escala: B termina a 4.7 unidades
  const z = (p: Punto) => por(p, e);
  return (
    <>
      <Plano titulo="La nube se transforma de elipse a círculo" ejes={null}>
        <Puntos nube={M.PERSONAS.map((p) => z(M.enderezar(p, t)))} tenue /><g transform={`scale(${e})`}><Elipse d={2} t={t} clase="elipse" /></g>
        {([['A', a, 'punto'], ['B', b, 'marca']] as const).map(([n, p, k]) => <g key={n}><Linea a={[0, 0]} b={z(p)} clase="caida fuerte" /><circle cx={z(p)[0] * K} cy={-z(p)[1] * K} r="9" className={k} /><Etiqueta en={[z(p)[0] + 0.22, z(p)[1] - 0.08]}>{n}</Etiqueta></g>)}
      </Plano>
      <div className="dos">
        <p className="cuenta"><small>Distancia de A al centro</small><b>{f2(Math.hypot(...a))}</b></p>
        <p className="cuenta"><small>Distancia de B al centro</small><b>{f2(Math.hypot(...b))}</b></p>
      </div>
    </>
  );
};

const Corte: Vista = ({ valores: [c = 1] }) => {
  const dentro = M.PERSONAS.filter((p) => M.mahalanobis2(p) <= c).length;
  const x = (v: number) => 30 + v * 25;
  const y = (v: number) => 150 - 230 * 0.5 * Math.exp(-v / 2);
  const linea = (hasta: number) => Array.from({ length: 49 }, (_, i) => `L${x((i * hasta) / 48).toFixed(1)} ${y((i * hasta) / 48).toFixed(1)}`).join('');
  return (
    <>
      <div className="dos figuras">
        <Plano titulo="Elipse que encierra a las personas por debajo del corte" ejes={EJES}>
          {M.PERSONAS.map((p, i) => <circle key={i} cx={p[0] * K * 0.85} cy={-p[1] * K * 0.85} r="4.5" className={M.mahalanobis2(p) <= c ? 'punto' : 'fuera'} />)}
          <g transform="scale(.85)"><Elipse d={Math.sqrt(c)} clase="elipse mano" /></g>
        </Plano>
        <svg className="plano" viewBox="0 0 360 180" role="img" aria-label="Densidad de la χ² con dos grados de libertad">
          <path className="relleno" d={`M${x(0)} 150${linea(c)}L${x(c)} 150Z`} /><path className="curva" d={`M${x(0)} ${y(0)}${linea(12.6)}`} /><path className="ejes" d="M30 150H350" />
          {[0, 2, 4, 6, 8, 10, 12].map((k) => <text key={k} x={x(k)} y="168" className="eje-n medio">{k}</text>)}
          <path className="cruz-mano" d={`M${x(c)} 40V150`} /><text x="346" y="24" className="eje-n fin">χ² con 2 grados de libertad</text>
        </svg>
      </div>
      <div className="dos">
        <p className="cuenta"><small>Debería encerrar</small><b>{(100 * M.chi2de2(c)).toFixed(1)} %</b></p>
        <p className="cuenta"><small>Encierra en esta muestra simulada</small><b>{((100 * dentro) / M.PERSONAS.length).toFixed(1)} %</b></p>
      </div>
    </>
  );
};

/* ── Análisis factorial ── */
const CURSOS = [['Álgebra', 0.9, 0.1], ['Cálculo', 0.75, -0.25], ['Estadística', 0.5, 0.3]] as const;
const Titiritero: Vista = ({ valores: [F = 0] }) => (
  <>
    <svg className="plano" viewBox="0 0 360 250" role="img" aria-label="Un factor oculto mueve tres notas">
      {CURSOS.map(([n, l, e], i) => {
        const x = 70 + i * 110;
        const h = 76 + (l * F + e) * 27;
        return <g key={n}><path className="hilo" d={`M${180 + F * 28} 46L${x} ${220 - h}`} /><rect x={x - 30} y={220 - h} width="60" height={h} rx="8" className="barra-dato" /><text x={x} y="240" className="valor">{n}</text></g>;
      })}
      <circle cx={180 + F * 28} cy="34" r="22" className="marca" /><text x={180 + F * 28} y="40" className="letra">F</text>
    </svg>
    <p className="nota">Datos inventados. El factor F no se observa: solo ves las notas.</p>
  </>
);

const Correlacion: Vista = ({ valores: [a = 0, b = 0] }) => {
  const nube = M.PERSONAS.map(([u, v], i) => { // F, ε₁ y ε₂ independientes a partir de la nube base
    const e1 = (v - M.RHO * u) / Math.sqrt(1 - M.RHO ** 2);
    const w = M.PERSONAS[(i * 37 + 11) % M.PERSONAS.length]!;
    const e2 = (w[1] - M.RHO * w[0]) / Math.sqrt(1 - M.RHO ** 2);
    return por([a * u + Math.sqrt(1 - a * a) * e1, b * u + Math.sqrt(1 - b * b) * e2], 0.85);
  });
  return (
    <>
      <Plano titulo="Dos variables que dependen del mismo factor" ejes={['X₁', 'X₂']}><Puntos nube={nube} /></Plano>
      <p className="cuenta"><mark>{a.toFixed(2)}</mark> × <mark>{b.toFixed(2)}</mark> = <b>{f2(a * b)}</b></p>
    </>
  );
};

const Calor = ({ m, nombre, clase }: { m: number[][]; nombre: string; clase: string }) => (
  <div className={`matriz m3 ${clase}`}>{m.flat().map((v, i) => <b key={i} style={{ '--v': `${Math.round(Math.abs(v) * 85)}%` } as React.CSSProperties} className={v > 0.6 ? 'fuerte' : ''}>{f2(v)}</b>)}<span>{nombre}</span></div>
);
const Matriz: Vista = ({ valores: l }) => {
  const c = l.map((a) => l.map((b) => a * b));
  const psi = l.map((a, i) => l.map((_, j) => (i === j ? 1 - a * a : 0)));
  return <div className="igualdad"><Calor m={c.map((f, i) => f.map((v, j) => (i === j ? 1 : v)))} nombre="Σ" clase="azul" /><i>=</i><Calor m={c} nombre="ΛΛᵀ" clase="rosa" /><i>+</i><Calor m={psi} nombre="Ψ" clase="gris" /></div>;
};

const Rotacion: Vista = ({ valores: [g = 0], cambiar }) => {
  const [e1, e2] = [direccion(g), direccion(g + 90)];
  const s = 2.35;
  return (
    <>
      <Plano titulo="Cargas de seis ítems y ejes que giran" ejes={null} girar={(x) => cambiar(0, x > 90 ? x - 90 : x)}>
        <circle r={s * K} className="circulo-uno" />
        {[e1, e2].map((e, i) => <g key={i}><Linea a={por(e, -2.6)} b={por(e, 2.6)} clase="varilla-borde fina" /><Linea a={por(e, -2.6)} b={por(e, 2.6)} clase="varilla fina" /><Etiqueta en={[e[0] * 2.45 + (i ? 0.12 : 0.1), e[1] * 2.45 + (i ? -0.12 : 0.18)]}>{`F${i + 1}`}</Etiqueta></g>)}
        {M.CARGAS.map((p, i) => <g key={i}><Flecha v={por(p, s)} clase="dato" /></g>)}
      </Plano>
      <table className="mini cargas"><thead><tr><th>Ítem</th>{M.CARGAS.map((_, i) => <th key={i}>X{i + 1}</th>)}</tr></thead><tbody>
        {[0, 1].map((k) => <tr key={k}><th>F{k + 1}</th>{M.CARGAS.map((p, i) => { const v = M.enEjes(p, g)[k as 0 | 1]; return <td key={i} className={Math.abs(v) > 0.5 ? 'alta' : ''}>{f2(v)}</td>; })}</tr>)}
        <tr className="total"><th>h²</th>{M.CARGAS.map((p, i) => <td key={i}>{f2(p[0] ** 2 + p[1] ** 2)}</td>)}</tr></tbody></table>
    </>
  );
};

export const UNIDAD1: Record<string, Vista> = {
  'fundamentos.filas': Filas, 'fundamentos.centro': Centro, 'fundamentos.areas': Areas, 'fundamentos.producto': Producto,
  'supuestos.raro': Raro, 'supuestos.regla': Regla, 'supuestos.enderezar': Enderezar, 'supuestos.corte': Corte,
  'afe.titiritero': Titiritero, 'afe.correlacion': Correlacion, 'afe.matriz': Matriz, 'afe.rotacion': Rotacion,
};
