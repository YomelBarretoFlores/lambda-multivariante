/* Análisis de un CSV propio. Todo ocurre en el navegador: los datos no se envían a ninguna parte. */
import { propios, suma } from './multivariante.ts';

export type Tabla = { columnas: string[]; numericas: string[]; filas: Record<string, string>[] };
export const LIMITE = { filas: 3000, columnas: 12 };

/** Separa una línea respetando comillas. */
function campos(linea: string, sep: string): string[] {
  const r: string[] = [];
  let actual = '';
  let dentro = false;
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i]!;
    if (c === '"') { if (dentro && linea[i + 1] === '"') { actual += '"'; i++; } else dentro = !dentro; }
    else if (c === sep && !dentro) { r.push(actual.trim()); actual = ''; }
    else actual += c;
  }
  return [...r, actual.trim()];
}

/** Acepta coma decimal. Vacío o texto devuelve NaN. */
export const aNumero = (t: string | undefined) => (t && /^[-+]?(\d+([.,]\d*)?|[.,]\d+)(e[-+]?\d+)?$/i.test(t) ? Number(t.replace(',', '.')) : NaN);

export function leerCsv(texto: string): Tabla {
  const lineas = texto.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lineas.length < 4) throw new Error('Hacen falta una fila de nombres y al menos tres de datos.');
  if (lineas.length - 1 > LIMITE.filas) throw new Error(`El laboratorio acepta hasta ${LIMITE.filas} filas. Tu archivo tiene ${lineas.length - 1}.`);
  const sep = ['\t', ';', ','].map((s) => [s, campos(lineas[0]!, s).length] as const).sort((a, b) => b[1] - a[1])[0]![0];
  const columnas = campos(lineas[0]!, sep).map((c, i) => c || `Columna ${i + 1}`);
  const repetida = columnas.find((c, i) => columnas.indexOf(c) !== i);
  if (repetida) throw new Error(`Hay dos columnas llamadas «${repetida}». Cambia el nombre de una.`);
  const filas = lineas.slice(1).map((l) => { const x = campos(l, sep); return Object.fromEntries(columnas.map((c, i) => [c, x[i] ?? ''])); });
  // Numérica: al menos 90 % de sus valores no vacíos son números, y varía.
  const numericas = columnas.filter((c) => {
    const v = filas.map((f) => f[c]!).filter(Boolean);
    const n = v.map(aNumero).filter((x) => !Number.isNaN(x));
    return v.length > 2 && n.length >= 0.9 * v.length && new Set(n).size > 1;
  });
  if (numericas.length < 2) throw new Error('Se necesitan al menos dos columnas numéricas que varíen.');
  return { columnas, numericas, filas };
}

/** ACP sobre la matriz de correlaciones, con las filas completas. */
export function acp(t: Tabla, variables: string[]) {
  const crudas = t.filas.map((f, i) => ({ i, x: variables.map((v) => aNumero(f[v])) }));
  const completas = crudas.filter((f) => f.x.every((v) => !Number.isNaN(v)));
  const n = completas.length;
  if (n < 3) throw new Error('Quedan menos de tres filas completas con esas variables.');
  const medias = variables.map((_, j) => suma(completas.map((f) => f.x[j]!)) / n);
  const desvios = variables.map((_, j) => Math.sqrt(suma(completas.map((f) => (f.x[j]! - medias[j]!) ** 2)) / (n - 1)));
  const fija = desvios.findIndex((s) => s < 1e-12);
  if (fija >= 0) throw new Error(`«${variables[fija]}» no varía en las filas completas. Quítala.`);
  const Z = completas.map((f) => f.x.map((v, j) => (v - medias[j]!) / desvios[j]!));
  const R = variables.map((_, a) => variables.map((_, b) => suma(Z.map((z) => z[a]! * z[b]!)) / (n - 1)));
  const { valores, vectores } = propios(R);
  const autovalores = valores.map((v) => Math.max(0, v));
  const ejes = vectores.map((v) => (suma(v) < 0 ? v.map((x) => -x) : v)); // el signo es arbitrario: se fija para que no salte
  return {
    filas: completas.map((f) => f.i), omitidas: crudas.length - n, Z, autovalores,
    proporcion: autovalores.map((v) => v / variables.length),
    cargas: variables.map((_, j) => ejes.map((e, k) => e[j]! * Math.sqrt(autovalores[k]!))),
    puntajes: Z.map((z) => ejes.map((e) => suma(e.map((w, j) => w * z[j]!)))),
  };
}

/** Azar reproducible (mulberry32): mismos datos, mismos grupos. */
const azar = (semilla: number) => () => { let t = (semilla = (semilla + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** K-medias en cualquier dimensión, con varios inicios reproducibles: punto más lejano y k-means++. Devuelve el mejor que encuentra. */
export function agrupar(Z: number[][], k: number): { grupo: number[]; w: number } {
  const d = (a: number[], b: number[]) => suma(a.map((x, i) => (x - b[i]!) ** 2));
  let mejor = { grupo: Z.map(() => 0), w: Infinity };
  const al = azar(7);
  /** Cada punto sale elegido con probabilidad proporcional a su distancia al centro más cercano. */
  const sorteo = (centros: number[][]) => {
    const p = Z.map((z) => Math.min(...centros.map((c) => d(z, c))));
    let r = al() * suma(p);
    return Z[Math.max(0, p.findIndex((v) => (r -= v) < 0))]!;
  };
  const inicios = 12 + Math.min(80, Math.ceil(20000 / Z.length));
  for (let s = 0; s < inicios; s++) {
    let centros = [Z[s < 12 ? (s * 13) % Z.length : Math.floor(al() * Z.length)]!];
    while (centros.length < k) centros.push(s >= 12 ? sorteo(centros) : Z.reduce((m, z) => (Math.min(...centros.map((c) => d(z, c))) > Math.min(...centros.map((c) => d(m, c))) ? z : m))); // el punto más lejano
    let grupo = Z.map(() => -1);
    for (let it = 0; it < 60; it++) {
      const nuevo = Z.map((z) => centros.reduce((m, c, i) => (d(z, c) < d(z, centros[m]!) ? i : m), 0));
      if (nuevo.every((g, i) => g === grupo[i])) break;
      grupo = nuevo;
      centros = centros.map((c, i) => { const m = Z.filter((_, j) => grupo[j] === i); return m.length ? c.map((_, q) => suma(m.map((z) => z[q]!)) / m.length) : c; });
    }
    const w = suma(Z.map((z, i) => d(z, centros[grupo[i]!]!)));
    if (w < mejor.w - 1e-9) mejor = { grupo, w };
  }
  return mejor;
}

export const EJEMPLO = `Distrito,Agua,Luz,Internet,Escolaridad,Pobreza,Altitud,Visitantes
D01,92,94,61,10.8,18,3050,42
D02,85,96,49,10.1,22,1850,12
D03,95,97,70,11.9,11,3420,55
D04,87,98,58,9.6,19,1200,9
D05,88,90,44,10.4,24,2900,38
D06,93,99,63,11.1,14,2150,20
D07,74,82,30,7.6,33,3300,47
D08,63,83,24,8.3,40,1500,8
D09,76,88,27,8.1,29,2600,31
D10,66,79,25,7.0,38,3650,52
D11,68,75,18,7.7,39,1750,15
D12,70,86,29,7.5,36,2200,18
D13,79,85,33,9.0,27,3500,60
D14,47,58,9,5.9,56,1300,5
D15,39,59,6,4.8,64,2800,29
D16,52,63,12,6.2,51,3600,44
D17,40,49,4,5.2,67,1950,11
D18,44,66,10,5.4,59,3150,36
D19,55,57,8,6.0,53,2400,17
D20,42,61,7,5.0,62,3700,49`;
