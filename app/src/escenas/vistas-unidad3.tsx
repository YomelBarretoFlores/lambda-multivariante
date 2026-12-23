import type { ReactNode } from 'react';
import { direccion, punto, type Punto } from '../dominio/acp.ts';
import * as D from '../dominio/dependencia.ts';
import { Etiqueta, Flecha, K, Linea, Medida, Plano, Varilla } from './Plano.tsx';
import type { Vista } from './vistas.tsx';
import { Marca } from './vistas-unidad2.tsx';

const f2 = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2).replace('-', '−');
const por = (a: Punto, c: number): Punto => [a[0] * c, a[1] * c];
const trazo = (f: (t: number) => number, X: (t: number) => number, Y: (v: number) => number, max = 10) =>
  Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${X((i * max) / 100).toFixed(1)} ${Y(f((i * max) / 100)).toFixed(1)}`).join('');

/** Gráfico de probabilidad (0 a 1) contra x. */
const PX = (max: number) => (x: number) => 36 + (x * 310) / max;
const PY = (p: number) => 196 - p * 170;
const Probabilidad = ({ titulo, max = 10, marcas, nombre = 'x', children }: { titulo: string; max?: number; marcas: number[]; nombre?: string; children: ReactNode }) => (
  <svg className="plano" viewBox="0 0 360 232" role="img" aria-label={titulo}>
    <path className="ejes" d="M36 26H346M36 196H346M36 111H346" />
    <text x="30" y="30" className="eje-n fin">1</text><text x="30" y="115" className="eje-n fin">0.5</text><text x="30" y="200" className="eje-n fin">0</text>
    {marcas.map((m) => <text key={m} x={PX(max)(m)} y="213" className="eje-n medio">{m}</text>)}
    <text x="346" y="228" className="eje-n fin">{nombre}</text>
    {children}
  </svg>
);

/* ── Logística ── */
const Apuesta: Vista = ({ valores: [p = 0.5] }) => {
  const si = Math.round(p * 20);
  return (
    <>
      <div className="gente" role="img" aria-label={`${si} de 20 aprueban`}>{Array.from({ length: 20 }, (_, i) => <i key={i} className={i < si ? 'si' : ''}>{i < si ? '✓' : ''}</i>)}</div>
      <p className="cuenta"><mark>{si}</mark> aprueban / {20 - si} no aprueban = <b>{f2(p / (1 - p))}</b></p>
      <p className="nota">Por cada estudiante que no aprueba, aprueban {f2(p / (1 - p))}.</p>
    </>
  );
};

const Logit: Vista = ({ valores: [p = 0.5] }) => {
  const [o, l] = [p / (1 - p), Math.log(p / (1 - p))];
  const eje = (y: number, nombre: string, v: number, a: number, b: number, marcas: number[]) => {
    const x = (t: number) => 34 + ((t - a) / (b - a)) * 292;
    return <g><text x="180" y={y - 26} className="valor">{nombre}</text><path className="ejes" d={`M34 ${y}H326`} />{marcas.map((m) => <g key={m}><path className="ejes" d={`M${x(m)} ${y - 6}v12`} /><text x={x(m)} y={y + 24} className="eje-n medio">{m}</text></g>)}<circle cx={x(v)} cy={y} r="10" className="marca" /></g>;
  };
  return (
    <>
      <svg className="plano" viewBox="0 0 360 200" role="img" aria-label="La misma probabilidad en escala de odds y de logit">{eje(56, 'Odds', o, 0, 19, [0, 1, 5, 10, 15, 19])}{eje(146, 'Logit', l, -3, 3, [-3, -2, -1, 0, 1, 2, 3])}</svg>
      <div className="dos"><p className="cuenta"><small>Odds</small><b>{f2(o)}</b></p><p className="cuenta"><small>Logit</small><b>{f2(l)}</b></p></div>
    </>
  );
};

const X10 = PX(10);
const Curva: Vista = ({ valores: [x = 0] }) => {
  const [eta, p] = [D.LOGIT.b0 + D.LOGIT.b1 * x, D.pLogit(x)];
  return (
    <>
      <Probabilidad titulo="Curva logística" marcas={[0, 2, 4, 6, 8, 10]}>
        <path className="curva" d={trazo(D.pLogit, X10, PY)} /><path className="caida fuerte" d={`M${X10(x)} 196V${PY(p)}`} /><circle cx={X10(x)} cy={PY(p)} r="10" className="marca" />
      </Probabilidad>
      <div className="dos"><p className="cuenta"><small>La recta: η = −4 + 0.8 × {x}</small><b>{f2(eta)}</b></p><p className="cuenta"><small>La curva: p</small><b>{f2(p)}</b></p></div>
    </>
  );
};

const Paso: Vista = ({ valores: [x = 0] }) => {
  const [p, q] = [D.pLogit(x), D.pLogit(x + 1)];
  return (
    <>
      <Probabilidad titulo="Dos puntos de la curva separados una unidad" marcas={[0, 2, 4, 6, 8, 10]}>
        <path className="curva" d={trazo(D.pLogit, X10, PY)} /><rect className="area-mas" x={X10(x)} y={PY(q)} width="31" height={PY(p) - PY(q)} />
        <circle cx={X10(x)} cy={PY(p)} r="9" className="marca" /><circle cx={X10(x + 1)} cy={PY(q)} r="9" className="marca" />
      </Probabilidad>
      <div className="dos"><p className="cuenta"><small>La probabilidad sube</small><b>{(q - p).toFixed(3)}</b></p><p className="cuenta"><small>Los odds se multiplican por</small><b>{f2(q / (1 - q) / (p / (1 - p)))}</b></p></div>
    </>
  );
};

/* ── Multinomial y ordinal ── */
const Barra = ({ ps, nombres }: { ps: number[]; nombres: string[] }) => (
  <>
    <div className="perfiles unica"><span>{ps.map((p, j) => <i key={j} className={`f${j}`} style={{ width: `${100 * p}%` }}>{p > 0.08 ? `${Math.round(100 * p)} %` : ''}</i>)}</span></div>
    <p className="leyenda-medios">{nombres.map((n, j) => <span key={n}><i className={`f${j}`} />{n}: <b>{(100 * ps[j]!).toFixed(0)} %</b></span>)}</p>
  </>
);
const Reparto: Vista = ({ valores: [v = 0] }) => {
  const ps = D.reparto([0, 0.5, v]);
  return (
    <>
      <svg className="plano" viewBox="0 0 360 220" role="img" aria-label="Probabilidad de cada transporte">
        <path className="ejes" d="M20 190H340" />
        {ps.map((p, j) => <g key={j}><rect x={48 + j * 100} y={190 - p * 165} width="64" height={p * 165} rx="7" className={`g${j}`} /><text x={80 + j * 100} y={182 - p * 165} className="valor">{Math.round(p * 100)} %</text><text x={80 + j * 100} y="210" className="valor">{D.TRANSPORTE[j]}</text></g>)}
      </svg>
      <Barra ps={ps} nombres={D.TRANSPORTE} />
    </>
  );
};

const Referencia: Vista = ({ valores: [x = 0] }) => {
  const ps = D.porDistancia(x);
  return (
    <>
      <Probabilidad titulo="Probabilidad de cada transporte según la distancia" marcas={[0, 2, 4, 6, 8, 10]} nombre="Distancia (km)">
        {[0, 1, 2].map((j) => <path key={j} className={`linea b${j}`} d={trazo((t) => D.porDistancia(t)[j]!, X10, PY)} />)}
        <path className="cruz-mano" d={`M${X10(x)} 26V196`} />{ps.map((p, j) => <g key={j} transform={`translate(${X10(x)} ${PY(p)})`}><Marca p={[0, 0]} g={j} /></g>)}
      </Probabilidad>
      <Barra ps={ps} nombres={D.TRANSPORTE} />
      <p className="cuenta">ln({f2(ps[1]!)} / {f2(ps[0]!)}) = −2 + 0.5 × <mark>{x}</mark> = <b>{f2(-2 + 0.5 * x)}</b></p>
    </>
  );
};

const NIVELES = ['Baja', 'Media', 'Alta'];
const Cortes: Vista = ({ valores: [x = 0] }) => {
  const m = D.ORDINAL.beta * x;
  const X = (v: number) => 14 + ((v + 5) / 14) * 332;
  const f = (v: number) => { const s = D.sig(v - m); return s * (1 - s); };
  const Y = (y: number) => 172 - y * 560;
  const tramo = (a: number, b: number) => `M${X(a)} 172${Array.from({ length: 41 }, (_, i) => { const v = a + ((b - a) * i) / 40; return `L${X(v).toFixed(1)} ${Y(f(v)).toFixed(1)}`; }).join('')}L${X(b)} 172Z`;
  const [a, b] = D.ORDINAL.cortes;
  return (
    <>
      <svg className="plano" viewBox="0 0 360 212" role="img" aria-label="Satisfacción continua partida por dos cortes">
        {([[-5, a], [a, b], [b, 9]] as const).map(([p, q], j) => <path key={j} className={`g${j}`} d={tramo(p, q)} />)}
        <path className="ejes" d="M14 172H346" />{[a, b].map((c, i) => <g key={i}><path className="corte-fijo" d={`M${X(c)} 20V178`} /><text x={X(c)} y="194" className="valor">α{i ? '₂' : '₁'}</text></g>)}
        <text x="346" y="207" className="eje-n fin">Satisfacción que no se observa</text>
      </svg>
      <Barra ps={D.ordinal(x)} nombres={NIVELES} />
    </>
  );
};

const Momios: Vista = ({ valores: [x = 0] }) => {
  const o = (j: 0 | 1, t: number) => { const p = D.acumulada(j, t); return p / (1 - p); };
  const n = (v: number) => (v >= 0.01 ? v.toFixed(3) : v.toFixed(4));
  return (
    <>
      <Probabilidad titulo="Probabilidades acumuladas" max={7} marcas={[0, 1, 2, 3, 4, 5, 6, 7]}>
        {([0, 1] as const).map((j) => <path key={j} className={`linea b${j}`} d={trazo((t) => D.acumulada(j, t), PX(7), PY, 7)} />)}
        <path className="cruz-mano" d={`M${PX(7)(x)} 26V196`} /><path className="cruz-mano fina" d={`M${PX(7)(x + 1)} 26V196`} />
      </Probabilidad>
      <p className="leyenda-medios"><span><i className="f0" />P(baja)</span><span><i className="f1" />P(baja o media)</span></p>
      <table className="mini"><thead><tr><th>Corte</th><th>Odds en x = {x}</th><th>Odds en x = {x + 1}</th><th>Cociente</th></tr></thead><tbody>
        {([0, 1] as const).map((j) => <tr key={j}><td>{['Baja | resto', 'Resto | alta'][j]}</td><td>{n(o(j, x))}</td><td>{n(o(j, x + 1))}</td><td className="alta">{n(o(j, x + 1) / o(j, x))}</td></tr>)}</tbody></table>
    </>
  );
};

/* ── Discriminante ── */
const EJES: [string, string] = ['Liquidez', 'Endeudamiento'];
const Empresas = () => <>{D.EMPRESAS.map((e, g) => e.map((p, i) => <Marca key={`${g}${i}`} p={p} g={g} r={5} />))}</>;
const LeyendaEmpresas = () => <p className="leyenda-medios"><span><i className="f0" />Solventes</span><span><i className="f1" />En quiebra</span></p>;

const Sombras: Vista = ({ valores: [g = 0], cambiar }) => {
  const a = direccion(g);
  return (
    <>
      <Plano titulo="Dos grupos de empresas y una varilla" ejes={EJES} girar={(x) => cambiar(0, x)}><Varilla grados={g} /><Empresas /></Plano>
      <svg className="tira" viewBox="-180 -34 360 58" role="img" aria-label="Sombras de los dos grupos sobre la varilla">
        <line x1="-172" x2="172" y1="12" y2="12" className="ejes" /><text x="-172" y="-22" className="eje-n">Las sombras, con la varilla en horizontal</text>
        {D.EMPRESAS.map((e, k) => e.map((p, i) => <g key={`${k}${i}`} opacity=".75" transform={`translate(0 ${k ? 2 : -2})`}><Marca p={[punto(a, p), 0]} g={k} r={6} /></g>))}
      </svg>
      <LeyendaEmpresas /><Medida nombre="Separación entre grupos" valor={D.fisher(g)} max={D.FISHER_MAX} />
    </>
  );
};

const Empate: Vista = ({ valores: [x = 0, y = 0], cambiar }) => {
  const p: Punto = [x, y];
  const [d1, d2] = [D.d2(p, D.MEDIAS[0]), D.d2(p, D.MEDIAS[1])];
  const lim = (v: number, m: number) => Math.round(Math.max(-m, Math.min(m, v)) * 20) / 20;
  return (
    <>
      <Plano titulo="Un caso nuevo que puedes arrastrar" ejes={EJES} llevar={(q) => { cambiar(0, lim(q[0], 2.5)); cambiar(1, lim(q[1], 2)); }}>
        <g className="tenue"><Empresas /></g>{D.MEDIAS.map((m, g) => <g key={g}><Linea a={p} b={m} clase="caida fuerte" /><Marca p={m} g={g} r={11} /></g>)}
        <circle cx={x * K} cy={-y * K} r="11" className="marca" />
      </Plano>
      <LeyendaEmpresas />
      <Medida nombre="d₁²: distancia a solventes" valor={d1} max={16} /><Medida nombre="d₂²: distancia a quiebra" valor={d2} max={16} />
    </>
  );
};

/** Zonas de decisión y su frontera, interpolada dentro de cada cuadro para que la recta se vea recta. */
const Zonas = ({ t = 0, previa = 0.5 }: { t?: number; previa?: number }) => {
  const L = 10;
  const zonas = ['', ''];
  let frontera = '';
  const camino = (ps: Punto[]) => ps.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  for (let x = -320; x < 320; x += L) for (let y = -140; y < 140; y += L) {
    const c: Punto[] = [[x, y], [x + L, y], [x + L, y + L], [x, y + L]];
    const v = c.map(([u, w]) => D.diferencia([u / K, -w / K], t, previa));
    for (const g of [0, 1] as const) {
      const [area, cruces]: [Punto[], Punto[]] = [[], []];
      c.forEach((p, k) => {
        const [q, a, b] = [c[(k + 1) % 4]!, v[k]!, v[(k + 1) % 4]!];
        if ((a < 0) === (g === 0)) area.push(p);
        if ((a < 0) !== (b < 0)) { const r = a / (a - b); const m: Punto = [p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r]; area.push(m); cruces.push(m); }
      });
      if (area.length > 2) zonas[g] += `${camino(area)}Z`;
      if (g === 0 && cruces.length === 2) frontera += camino(cruces);
    }
  }
  return <g className="zonas"><path d={zonas[0]} className="z0" /><path d={zonas[1]} className="z1" /><path d={frontera} className="frontera" /></g>;
};
const Elipse = ({ g, escala, rho }: { g: 0 | 1; escala: number; rho: number }) => {
  const [m, s] = [D.MEDIAS[g], Math.sqrt(0.56 * escala) * 1.6 * K];
  return <ellipse cx={m[0] * K} cy={-m[1] * K} rx={s * Math.sqrt(1 + rho)} ry={s * Math.sqrt(1 - rho)} transform={`rotate(-45 ${m[0] * K} ${-m[1] * K})`} className={`contorno b${g}`} />;
};
const Forma: Vista = ({ valores: [t = 0] }) => (
  <>
    <Plano titulo="Zonas de decisión" ejes={EJES}><Zonas t={t} /><Elipse g={0} escala={1 + 0.9 * t} rho={0.6 * (1 - 1.5 * t)} /><Elipse g={1} escala={1 - 0.55 * t} rho={0.6} />{D.MEDIAS.map((m, g) => <Marca key={g} p={m} g={g} r={9} />)}</Plano>
    <LeyendaEmpresas /><p className="tarea">{t < 0.01 ? 'Covarianzas iguales: frontera recta.' : 'Covarianzas distintas: frontera curva.'}</p>
  </>
);
const Previa: Vista = ({ valores: [p = 0.5] }) => {
  const mal = (g: 0 | 1) => D.EMPRESAS[g].filter((x) => (D.diferencia(x, 0, p) < 0) !== (g === 0)).length;
  return (
    <>
      <Plano titulo="La frontera se traslada con la proporción esperada" ejes={EJES}><Zonas previa={p} /><Empresas /></Plano>
      <LeyendaEmpresas />
      <div className="dos"><p className="cuenta"><small>Solventes mal clasificadas</small><b>{mal(0)} de 28</b></p><p className="cuenta"><small>Quiebras no detectadas</small><b>{mal(1)} de 28</b></p></div>
    </>
  );
};

/* ── Canónica ── */
const Mezcla = ({ a, b, titulo }: { a: Punto; b: Punto; titulo: string }) => {
  const s = Math.sign(D.corrUV(a, b)) || 1;
  return <Plano titulo={titulo} ejes={['Mezcla de hábitos', 'Mezcla de notas']}>{D.puntajes(a, b).map(([u, v], i) => <circle key={i} cx={u * 42} cy={-v * s * 42} r="5" className="punto" />)}</Plano>;
};
const Pesos = ({ a, b }: { a: Punto; b: Punto }) => <div className="dos"><p className="cuenta"><small>Horas de estudio y asistencia</small><mark>{f2(a[0])}</mark> <mark>{f2(a[1])}</mark></p><p className="cuenta"><small>Nota de Álgebra y de Estadística</small><mark>{f2(b[0])}</mark> <mark>{f2(b[1])}</mark></p></div>;
const Mezclas: Vista = ({ valores: [ga = 0, gb = 0] }) => {
  const [a, b] = [direccion(ga), direccion(gb)];
  return <><Mezcla a={a} b={b} titulo="Las dos mezclas, una contra otra" /><Pesos a={a} b={b} /><Medida nombre="Correlación entre las mezclas" valor={Math.abs(D.corrUV(a, b))} max={1} /></>;
};
const Escala: Vista = ({ valores: [c = 1] }) => {
  const { a, b } = D.CANONICAS[0]!;
  const largo = por(a, c);
  return (
    <>
      <Plano titulo="Los pesos a se alargan" ejes={['Peso de horas', 'Peso de asistencia']}><circle r={K} className="circulo-uno" /><Flecha v={por(largo, 0.85)} clase="mano" /><Etiqueta en={[a[0] * c * 0.85 + 0.2, a[1] * c * 0.85 - 0.15]}>a</Etiqueta></Plano>
      <Medida nombre="Covarianza entre las mezclas" valor={Math.abs(D.covUV(largo, b))} max={3 * Math.abs(D.covUV(a, b))} />
      <Medida nombre="Correlación entre las mezclas" valor={Math.abs(D.corrUV(largo, b))} max={1} />
    </>
  );
};
const Autovector: Vista = ({ valores: [g = 0], cambiar }) => {
  const a = direccion(g);
  const m = D.Ma(a);
  const Y = (v: number) => 150 - (v / D.CANONICAS[0]!.rho ** 2) * 116;
  const X = (t: number) => 30 + t * 1.75;
  const v = D.rho2(a);
  return (
    <>
      <div className="dos figuras">
        <Plano titulo="El vector a y su imagen Ma" ejes={null} girar={(x) => cambiar(0, x)}><Flecha v={por(m, 5)} clase="imagen" /><Flecha v={por(a, 1.3)} clase="mano" /><Etiqueta en={[m[0] * 5 + 0.15, m[1] * 5 + 0.2]}>Ma</Etiqueta><Etiqueta en={[a[0] * 1.3 + a[1] * 0.35, a[1] * 1.3 - a[0] * 0.45]}>a</Etiqueta></Plano>
        <svg className="plano" viewBox="0 0 360 180" role="img" aria-label="Correlación al cuadrado según el ángulo de a">
          <path className="ejes" d="M30 150H346M30 20V150" /><text x="36" y="18" className="eje-n">Mejor ρ² posible con esa a</text>{[0, 45, 90, 135, 180].map((t) => <text key={t} x={X(t)} y="168" className="eje-n medio">{t}°</text>)}
          <path className="curva" d={trazo((t) => D.rho2(direccion(t)), X, Y, 180)} /><circle cx={X(g)} cy={Y(v)} r="9" className="marca" />
        </svg>
      </div>
      <div className="dos"><p className="cuenta"><small>Desvío entre a y Ma</small><b>{D.desvioM(a).toFixed(0)}°</b></p><p className="cuenta"><small>ρ²</small><b>{f2(v)}</b></p></div>
      <p className="nota">Ma se dibuja ampliado 5 veces para que se vea.</p>
    </>
  );
};
const Parejas: Vista = ({ valores: [k = 1] }) => {
  const c = D.CANONICAS[k - 1]!;
  return <><Mezcla a={c.a} b={c.b} titulo={`Pareja canónica ${k}`} /><Medida nombre={`Correlación canónica ρ${k === 1 ? '₁' : '₂'}`} valor={c.rho} max={1} /></>;
};

export const UNIDAD3: Record<string, Vista> = {
  'logistica.apuesta': Apuesta, 'logistica.logit': Logit, 'logistica.curva': Curva, 'logistica.paso': Paso,
  'multinomial.reparto': Reparto, 'multinomial.referencia': Referencia, 'multinomial.cortes': Cortes, 'multinomial.momios': Momios,
  'discriminante.sombras': Sombras, 'discriminante.empate': Empate, 'discriminante.forma': Forma, 'discriminante.previa': Previa,
  'canonica.mezclas': Mezclas, 'canonica.escala': Escala, 'canonica.autovector': Autovector, 'canonica.parejas': Parejas,
};
