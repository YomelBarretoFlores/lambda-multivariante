import type { FC } from 'react';
import { aplicar, AUTO, covarianzas, desvio, direccion, NUBE, punto, varianzaEn, type Punto } from '../dominio/acp.ts';
import { PUNTO_X } from './logica.ts';
import { UNIDAD1 } from './vistas-unidad1.tsx';
import { UNIDAD2 } from './vistas-unidad2.tsx';
import { UNIDAD3 } from './vistas-unidad3.tsx';
import { UNIDAD4 } from './vistas-unidad4.tsx';
import { Etiqueta, Flecha, K, Linea, Medida, Plano, Puntos, Varilla } from './Plano.tsx';

export type Vista = FC<{ valores: readonly number[]; cambiar: (i: number, v: number) => void }>;

const S = covarianzas(NUBE);
const [L1, L2] = AUTO.valores;
const por = (a: Punto, c: number): Punto => [a[0] * c, a[1] * c];
const sinMenos = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);

const Sombras: Vista = ({ valores: [t = 0], cambiar }) => {
  const a = direccion(t);
  const s = NUBE.map((p) => punto(a, p));
  return (
    <>
      <Plano titulo="Nube de estudiantes con una varilla que gira" girar={(g) => cambiar(0, g)}>
        <Varilla grados={t} />
        {NUBE.map((p, i) => <Linea key={i} a={p} b={por(a, s[i]!)} clase="caida" />)}
        <Puntos nube={NUBE} />
        {s.map((v, i) => <circle key={i} cx={a[0] * v * K} cy={-a[1] * v * K} r="4" className="sombra" />)}
      </Plano>
      <svg className="tira" viewBox="-180 -26 360 46" role="img" aria-label="Las mismas sombras, con la varilla puesta en horizontal">
        <line x1="-172" x2="172" y1="0" y2="0" className="ejes" />
        {s.map((v, i) => <circle key={i} cx={v * K} cy="0" r="7" className="sombra traslucida" />)}
        <text x="-172" y="-14" className="eje-n">La varilla, en horizontal</text>
      </svg>
      <Medida nombre="Separación de las sombras" valor={varianzaEn(NUBE, t)} max={L1} />
    </>
  );
};

const Proyeccion: Vista = ({ valores: [t = 0], cambiar }) => {
  const a = direccion(t);
  const s = punto(PUNTO_X, a);
  return (
    <>
      <Plano titulo="Un punto y su sombra sobre la varilla" girar={(g) => cambiar(0, g)}>
        <Varilla grados={t} />
        <Linea a={PUNTO_X} b={por(a, s)} clase="caida fuerte" />
        <Linea a={[0, 0]} b={por(a, s)} clase="proyectado" />
        <Flecha v={por(a, 1.4)} clase="mano" />
        <circle cx={PUNTO_X[0] * K} cy={-PUNTO_X[1] * K} r="9" className="punto" />
        <Etiqueta en={[PUNTO_X[0] + 0.25, PUNTO_X[1] + 0.12]}>x</Etiqueta>
        <Etiqueta en={[a[0] * 1.4 + a[1] * 0.3, a[1] * 1.4 - a[0] * 0.45]}>a</Etiqueta>
      </Plano>
      <p className="cuenta"><mark>{sinMenos(a[0])}</mark> × 2.40 + <mark>{sinMenos(a[1])}</mark> × 1.30 = <b>{sinMenos(s)}</b></p>
    </>
  );
};

const Cuadrados: Vista = ({ valores: [t = 0], cambiar }) => {
  const a = direccion(t);
  const s = NUBE.map((p) => punto(a, p));
  const suma = s.reduce((x, v) => x + v * v, 0) / (NUBE.length - 1);
  return (
    <>
      <Plano titulo="El cuadrado de cada sombra, dibujado sobre la varilla" girar={(g) => cambiar(0, g)}>
        <Varilla grados={t} />
        <g transform={`rotate(${-t})`}>{s.map((v, i) => { const l = Math.abs(v) * K; return <rect key={i} x={v > 0 ? 0 : -l} y={-l} width={l} height={l} className="cuadrado" />; })}</g>
        <Puntos nube={NUBE} />
      </Plano>
      <div className="dos">
        <p className="cuenta"><small>Punto por punto</small><b>{suma.toFixed(2)}</b></p>
        <p className="cuenta"><small>Con la matriz S</small><b>{punto(a, aplicar(S, a)).toFixed(2)}</b></p>
      </div>
    </>
  );
};

const Largo: Vista = ({ valores: [c = 1] }) => {
  const a = direccion(AUTO.angulo);
  return (
    <>
      <Plano titulo="El vector a se alarga sin cambiar de dirección">
        <Puntos nube={NUBE} tenue />
        <circle r={K} className="circulo-uno" />
        <Flecha v={por(a, c)} clase="mano" />
        <Etiqueta en={[-0.95, -1.2]}>largo 1</Etiqueta>
      </Plano>
      <Medida nombre="Varianza aparente" valor={c * c * L1} max={9 * L1} />
      <p className="cuenta"><mark>{c.toFixed(1)}</mark>² × {L1.toFixed(2)} = <b>{(c * c * L1).toFixed(2)}</b></p>
    </>
  );
};

const Autovector: Vista = ({ valores: [t = 0], cambiar }) => {
  const a = direccion(t);
  const Sa = aplicar(S, a);
  const v = varianzaEn(NUBE, t);
  const d = desvio(NUBE, t);
  const X = (g: number) => 34 + (g / 180) * 312;
  const Y = (z: number) => 150 - (z / L1) * 118;
  const curva = Array.from({ length: 91 }, (_, i) => `${i ? 'L' : 'M'}${X(2 * i).toFixed(1)} ${Y(varianzaEn(NUBE, 2 * i)).toFixed(1)}`).join('');
  const pendiente = (Y(varianzaEn(NUBE, t + 0.5)) - Y(varianzaEn(NUBE, t - 0.5))) / (X(1) - X(0));
  const h = 46 / Math.hypot(1, pendiente);
  return (
    <>
      <div className="dos figuras">
        <Plano titulo="El vector a y su imagen Sa" girar={(g) => cambiar(0, g)}>
          <Puntos nube={NUBE} tenue />
          <Flecha v={por(Sa, 1.25)} clase="imagen" />
          <Flecha v={por(a, 1.25)} clase="mano" />
          <Etiqueta en={[Sa[0] * 1.25 + 0.15, Sa[1] * 1.25 + 0.2]}>Sa</Etiqueta>
          <Etiqueta en={[a[0] * 1.25 + a[1] * 0.35, a[1] * 1.25 - a[0] * 0.45]}>a</Etiqueta>
        </Plano>
        <svg className="plano" viewBox="0 0 360 180" role="img" aria-label="Varianza según el ángulo de a, con su tangente">
          <path className="ejes" d="M34 150H346M34 20V150" />
          <text x="34" y="14" className="eje-n">Varianza</text>
          {[0, 45, 90, 135, 180].map((g) => <text key={g} x={X(g)} y="168" className="eje-n medio">{g}°</text>)}
          <path d={curva} className="curva" />
          <line x1={X(t) - h} x2={X(t) + h} y1={Y(v) - h * pendiente} y2={Y(v) + h * pendiente} className="tangente" />
          <circle cx={X(t)} cy={Y(v)} r="8" className="marca" />
        </svg>
      </div>
      <div className="dos">
        <p className="cuenta"><small>Desvío entre a y Sa</small><b>{d.toFixed(0)}°</b></p>
        <p className="cuenta"><small>Varianza</small><b>{v.toFixed(2)}</b></p>
      </div>
      {d < 2.2 && v < 1.2 * L2 && <p className="nota">Aquí tampoco hay desvío, pero es el valle: la menor varianza. Es el otro autovector.</p>}
    </>
  );
};

export const VISTAS: Record<string, Vista> = {
  ...UNIDAD1,
  ...UNIDAD2,
  ...UNIDAD3,
  ...UNIDAD4,
  'acp.sombras': Sombras,
  'acp.proyeccion': Proyeccion,
  'acp.cuadrados': Cuadrados,
  'acp.largo': Largo,
  'acp.autovector': Autovector,
};
