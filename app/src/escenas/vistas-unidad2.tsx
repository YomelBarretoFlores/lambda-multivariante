import type { Nube, Punto } from '../dominio/acp.ts';
import * as M from '../dominio/multivariante.ts';
import { Etiqueta, K, Linea, Medida, Plano } from './Plano.tsx';
import type { Vista } from './vistas.tsx';

const f2 = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);

/** Punto de un grupo: cada grupo tiene color y forma propios. */
export function Marca({ p, g, r = 7 }: { p: Punto; g: number; r?: number }) {
  const [x, y] = [p[0] * K, -p[1] * K];
  const k = ((g % 6) + 6) % 6;
  const c = g < 0 ? 'sin-grupo' : `g${k}`;
  if (g < 0 || k % 3 === 0) return <circle cx={x} cy={y} r={r} className={c} />;
  if (k % 3 === 1) return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx="2.5" className={c} />;
  return <path d={`M${x} ${y - r * 1.25}L${x + r * 1.2} ${y + r}H${x - r * 1.2}Z`} className={c} />;
}
const Centro = ({ p, g = -1 }: { p: Punto; g?: number }) => <g className="centro">{g >= 0 && <Marca p={p} g={g} r={13} />}<path d={`M${p[0] * K - 7} ${-p[1] * K}h14M${p[0] * K} ${-p[1] * K - 7}v14`} /></g>;

/* ── Jerárquico ── */
const HOJAS = M.ARBOL.hojas;
const ALTO = 4.6;
const Corte: Vista = ({ valores: [h = 0] }) => {
  const grupos = M.cortar(M.ARBOL, h).sort((a, b) => HOJAS.indexOf(a.hojas[0]!) - HOJAS.indexOf(b.hojas[0]!));
  const de = (i: number) => grupos.findIndex((g) => g.hojas.includes(i));
  const X = (i: number) => 40 + HOJAS.indexOf(i) * 41;
  const Y = (a: number) => 196 - (a / ALTO) * 176;
  const ramas: { d: string; g: number }[] = [];
  const x = (r: M.Rama): number => {
    if (!r.hijos) return X(r.hojas[0]!);
    const [a, b] = r.hijos;
    const [xa, xb] = [x(a), x(b)];
    ramas.push({ d: `M${xa} ${Y(a.altura)}V${Y(r.altura)}H${xb}V${Y(b.altura)}`, g: r.altura <= h ? de(r.hojas[0]!) : -1 });
    return (xa + xb) / 2;
  };
  x(M.ARBOL);
  return (
    <>
      <div className="dos figuras">
        <Plano titulo="Ocho distritos, con forma y color según su grupo" ejes={null}>{M.DISTRITOS.map((p, i) => <g key={i}><Marca p={p} g={de(i)} r={9} /><Etiqueta en={[p[0] + 0.24, p[1] - 0.1]}>{String(i + 1)}</Etiqueta></g>)}</Plano>
        <svg className="plano" viewBox="0 0 360 226" role="img" aria-label="Dendrograma con línea de corte">
          {ramas.map((r, i) => <path key={i} d={r.d} className={`rama ${r.g < 0 ? '' : `b${r.g % 6}`}`} />)}
          {HOJAS.map((i) => <text key={i} x={X(i)} y="215" className="valor">{i + 1}</text>)}
          <path className="cruz-mano" d={`M12 ${Y(h)}H348`} />
        </svg>
      </div>
      <p className="cuenta">Grupos: <b>{grupos.length}</b></p>
    </>
  );
};

const GA: Nube = [[-2.3, 0.6], [-1.5, 1.1], [-1.7, -0.3]];
const GB: Nube = [[0.9, -0.9], [2, -0.2], [1.8, -1.6]];
const Enlace: Vista = ({ valores: [k = 1] }) => {
  const pares = GA.flatMap((a) => GB.map((b) => ({ a, b, d: Math.sqrt(M.dist2(a, b)) }))).sort((p, q) => p.d - q.d);
  const e = M.enlaces(GA, GB);
  const usados = k === 1 ? pares.slice(0, 1) : k === 3 ? pares.slice(-1) : pares;
  return (
    <>
      <Plano titulo="Dos grupos y la distancia según el enlace" ejes={null}>
        {usados.map((p, i) => <Linea key={i} a={p.a} b={p.b} clase={k === 2 ? 'enlace varios' : 'enlace'} />)}
        {GA.map((p, i) => <Marca key={i} p={p} g={0} r={10} />)}{GB.map((p, i) => <Marca key={i} p={p} g={1} r={10} />)}
        <Etiqueta en={[-2.5, 1.5]}>A</Etiqueta><Etiqueta en={[2.4, 0.3]}>B</Etiqueta>
      </Plano>
      <Medida nombre="Distancia entre A y B" valor={[e.simple, e.promedio, e.completo][k - 1]!} max={5} />
    </>
  );
};

const Ward: Vista = ({ valores: [s = 0] }) => {
  const w = M.ward(s);
  const todo = M.media([...w.A, ...w.B]);
  return (
    <>
      <Plano titulo="Dos grupos, sus centros y el centro común" ejes={null}>
        {[...w.A, ...w.B].map((p, i) => <Linea key={i} a={p} b={todo} clase="caida" />)}
        <Linea a={w.a} b={w.b} clase="enlace" />
        {w.A.map((p, i) => <Marca key={i} p={p} g={0} />)}{w.B.map((p, i) => <Marca key={i} p={p} g={1} />)}
        <Centro p={w.a} g={0} /><Centro p={w.b} g={1} />
      </Plano>
      <div className="dos">
        <p className="cuenta"><small>Punto por punto</small>{f2(w.junto)} − {f2(w.separados)} = <b>{f2(w.junto - w.separados)}</b></p>
        <p className="cuenta"><small>Con los centros</small>12/7 × {f2(M.dist2(w.a, w.b))} = <b>{f2(w.formula)}</b></p>
      </div>
    </>
  );
};

const Tamano: Vista = ({ valores: [a = 1, b = 1] }) => {
  const lluvia = (n: number, cx: number): Nube => Array.from({ length: n }, (_, i) => [cx + 0.2 * Math.sqrt(i) * Math.cos(i * 2.4), 0.2 * Math.sqrt(i) * Math.sin(i * 2.4)] as const);
  return (
    <>
      <Plano titulo="Dos grupos con distinto número de casos" ejes={null}>
        <Linea a={[-1.6, 0]} b={[1.6, 0]} clase="enlace" />
        {lluvia(a, -1.6).map((p, i) => <Marca key={i} p={p} g={0} />)}{lluvia(b, 1.6).map((p, i) => <Marca key={i} p={p} g={1} />)}
        <Etiqueta en={[-1.75, 1.05]}>A</Etiqueta><Etiqueta en={[1.45, 1.05]}>B</Etiqueta>
      </Plano>
      <p className="cuenta"><mark>{a}</mark> × <mark>{b}</mark> / {a + b} = <b>{f2((a * b) / (a + b))}</b></p>
      <Medida nombre="Costo de unir, por cada unidad de distancia²" valor={(a * b) / (a + b)} max={5} />
    </>
  );
};

/* ── K-medias ── */
const Bandera: Vista = ({ valores: [x = 0, y = 0], cambiar }) => {
  const c: Punto = [x, y];
  const lim = (v: number, m: number) => Math.round(Math.max(-m, Math.min(m, v)) * 20) / 20;
  return (
    <>
      <Plano titulo="Ocho casas y una bandera que puedes arrastrar" ejes={null} llevar={(p) => { cambiar(0, lim(p[0], 2.5)); cambiar(1, lim(p[1], 2)); }}>
        {M.CASAS.map((p, i) => <Linea key={i} a={p} b={c} clase="caida fuerte" />)}
        {M.CASAS.map(([a, b], i) => <path key={i} className="casa" d={`M${a * K - 9} ${-b * K + 9}v-11l9 -8 9 8v11z`} />)}
        <path className="bandera" d={`M${x * K} ${-y * K}v-34l23 9 -23 9`} /><circle cx={x * K} cy={-y * K} r="6" className="marca" />
      </Plano>
      <Medida nombre="Esfuerzo total" valor={M.sc(M.CASAS, c)} max={110} />
    </>
  );
};

const Parabola: Vista = ({ valores: [c = 0] }) => {
  const m = M.suma(M.VALORES) / 4;
  const base = M.suma(M.VALORES.map((v) => (v - m) ** 2));
  const extra = 4 * (m - c) ** 2;
  const X = (v: number) => 34 + v * 31;
  const Y = (w: number) => 176 - (w / 140) * 158;
  const d = Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 10).toFixed(1)} ${Y(base + 4 * (m - i / 10) ** 2).toFixed(1)}`).join('');
  return (
    <>
      <svg className="plano" viewBox="0 0 360 230" role="img" aria-label="Desorden según la posición del centro">
        <rect x={X(0)} y={Y(base)} width="310" height={176 - Y(base)} className="zona-base" /><text x={X(10) - 4} y={Y(base) + 16} className="eje-n fin">Lo inevitable: {base}</text>
        <path className="ejes" d="M34 14V176H350" /><path className="curva" d={d} />
        <path className="castigo" d={`M${X(c)} ${Y(base)}V${Y(base + extra)}`} /><circle cx={X(c)} cy={Y(base + extra)} r="9" className="marca" />
        {[0, 2, 4, 6, 8, 10].map((v) => <text key={v} x={X(v)} y="222" className="eje-n medio">{v}</text>)}
        <path className="ejes" d="M34 198H350" />{M.VALORES.map((v, i) => <circle key={i} cx={X(v)} cy={198 - (i === 2 ? 11 : 0)} r="6" className="punto" />)}
        <text x="42" y="20" className="eje-n">Desorden</text>
      </svg>
      <p className="cuenta">{base} + 4 × (5 − <mark>{c.toFixed(1)}</mark>)² = <b>{f2(base + extra)}</b></p>
    </>
  );
};

const QUE = { inicio: 'Tres centros puestos al azar. Ningún punto tiene grupo todavía.', repartir: 'Repartir: cada punto se une al centro más cercano.', mover: 'Mover: cada centro se muda a la media de su grupo.' };
const Pasos: Vista = ({ valores: [n = 0] }) => {
  const p = M.PASOS[Math.round(n)]!;
  const max = M.PASOS[1]!.w;
  return (
    <>
      <Plano titulo="K-medias paso a paso" ejes={null}>
        {M.COMUNIDADES.map((q, i) => p.grupo[i]! >= 0 && <Linea key={i} a={q} b={p.centros[p.grupo[i]!]!} clase="caida" />)}
        {M.COMUNIDADES.map((q, i) => <Marca key={i} p={q} g={p.grupo[i]!} r={6} />)}
        {p.centros.map((c, g) => <Centro key={g} p={c} g={g} />)}
      </Plano>
      <p className="tarea">{QUE[p.que]}</p>
      {!Number.isNaN(p.w) && <Medida nombre="Desorden interno" valor={p.w} max={max} />}
    </>
  );
};

const Codo: Vista = ({ valores: [k = 1] }) => {
  const p = M.MEJORES[k - 1]!;
  const X = (i: number) => 44 + i * 58;
  const Y = (w: number) => 156 - (w / M.MEJORES[0]!.w) * 128;
  return (
    <>
      <div className="dos figuras">
        <Plano titulo={`Mejor reparto en ${k} grupos`} ejes={null}>{M.COMUNIDADES.map((q, i) => <Marca key={i} p={q} g={p.grupo[i]!} r={6} />)}{p.centros.map((c, g) => <Centro key={g} p={c} g={g} />)}</Plano>
        <svg className="plano" viewBox="0 0 360 188" role="img" aria-label="Desorden interno según el número de grupos">
          <path className="ejes" d="M24 156H352" /><text x="70" y="18" className="eje-n">Desorden interno W(K)</text>
          <polyline className="curva" points={M.MEJORES.map((m, i) => `${X(i)},${Y(m.w)}`).join(' ')} />
          {M.MEJORES.map((m, i) => <g key={i}><circle cx={X(i)} cy={Y(m.w)} r={i === k - 1 ? 10 : 6} className={i === k - 1 ? 'marca' : 'punto'} /><text x={X(i)} y="176" className="eje-n medio">{i + 1}</text></g>)}
        </svg>
      </div>
      <p className="cuenta">W({k}) = <b>{f2(p.w)}</b></p>
    </>
  );
};

/* ── Correspondencias ── */
const Perfiles: Vista = ({ valores: [t = 0] }) => (
  <>
    <div className="perfiles">{M.tabla(t).map((f, i) => {
      const n = M.suma(f);
      return <div key={i}><b>{M.REGIONES[i]}</b><span>{f.map((v, j) => <i key={j} className={`f${j}`} style={{ width: `${(100 * v) / n}%` }}>{Math.round((100 * v) / n)} %</i>)}</span></div>;
    })}</div>
    <p className="leyenda-medios">{M.MEDIOS.map((m, j) => <span key={m}><i className={`f${j}`} />{m}</span>)}</p>
    <Medida nombre="Diferencia entre perfiles (χ²)" valor={M.chi2(t)} max={M.chi2(1)} />
  </>
);

const Celda: Vista = ({ valores: [i = 1, j = 1], cambiar }) => {
  const [o, e] = [M.tabla(1)[i - 1]![j - 1]!, M.esperado(i - 1, j - 1)];
  return (
    <>
      <table className="mini celdas"><thead><tr><th />{M.MEDIOS.map((m) => <th key={m}>{m}</th>)}<th>Total</th></tr></thead><tbody>
        {M.tabla(1).map((f, a) => <tr key={a}><th>{M.REGIONES[a]}</th>{f.map((v, b) => <td key={b}><button type="button" aria-pressed={a === i - 1 && b === j - 1} onClick={() => { cambiar(0, a + 1); cambiar(1, b + 1); }}>{v}<small>se esperaban {M.esperado(a, b)}</small></button></td>)}<td>{M.suma(f)}</td></tr>)}
      </tbody></table>
      <p className="cuenta">({o} − {e})² / {e} = <b>{f2(M.aporte(1, i - 1, j - 1))}</b></p>
      <Medida nombre="Aporte de esta celda a la χ²" valor={M.aporte(1, i - 1, j - 1)} max={M.aporte(1, 1, 0)} />
    </>
  );
};

const Inercia: Vista = ({ valores: [n = 100] }) => {
  const x = M.chi2(1) / 100;
  return (
    <>
      <div className="perfiles">{M.tabla(1).map((f, i) => <div key={i}><b>{M.REGIONES[i]}</b><span>{f.map((v, j) => <i key={j} className={`f${j}`} style={{ width: `${(100 * v) / M.suma(f)}%` }}>{Math.round((v * n) / 100)}</i>)}</span></div>)}</div>
      <p className="leyenda-medios">{M.MEDIOS.map((m, j) => <span key={m}><i className={`f${j}`} />{m}</span>)}</p>
      <Medida nombre="χ²" valor={x * n} max={x * 1000} />
      <p className="cuenta">{f2(x * n)} / <mark>{n}</mark> = <b>{x.toFixed(4)}</b></p>
    </>
  );
};

const Mapa: Vista = ({ valores: [t = 0] }) => {
  const m = M.correspondencias(t);
  const e = 4.1;
  const p = ([a, b]: Punto): Punto => [a * e, b * e];
  return (
    <>
      <Plano titulo="Mapa de correspondencias" ejes={['Eje 1', 'Eje 2']}>
        {m.filas.map((q, i) => <g key={i}><circle cx={p(q)[0] * K} cy={-p(q)[1] * K} r="9" className="punto" /><Etiqueta en={[p(q)[0] + [-0.4, -0.4, -1.15][i]!, p(q)[1] + [0.3, 0.3, -0.12][i]!]}>{M.REGIONES[i]!}</Etiqueta></g>)}
        {m.columnas.map((q, i) => <g key={i}><rect x={p(q)[0] * K - 8} y={-p(q)[1] * K - 8} width="16" height="16" rx="3" className="g1" /><Etiqueta en={[p(q)[0] + [0.25, 0.25, -0.6][i]!, p(q)[1] + [-0.22, -0.05, -0.5][i]!]}>{M.MEDIOS[i]!}</Etiqueta></g>)}
      </Plano>
      <p className="leyenda-medios"><span><i className="f0" />Regiones</span><span><i className="f1" />Medios</span></p>
      <p className="cuenta">Inercia: {m.valores[0]!.toFixed(3)} + {m.valores[1]!.toFixed(3)} = <b>{M.suma(m.valores).toFixed(3)}</b></p>
    </>
  );
};

export const UNIDAD2: Record<string, Vista> = {
  'jerarquico.corte': Corte, 'jerarquico.enlace': Enlace, 'jerarquico.ward': Ward, 'jerarquico.tamano': Tamano,
  'kmedias.bandera': Bandera, 'kmedias.parabola': Parabola, 'kmedias.pasos': Pasos, 'kmedias.codo': Codo,
  'correspondencias.perfiles': Perfiles, 'correspondencias.celda': Celda, 'correspondencias.inercia': Inercia, 'correspondencias.mapa': Mapa,
};
