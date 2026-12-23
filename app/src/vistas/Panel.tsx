import { useMemo, useState } from 'react';
import contenido from 'virtual:contenido';
import { useEstado } from '../dominio/almacen.ts';
import { csvIntentos, csvSimulado, items, kr20, simular } from '../dominio/panel.ts';
import { suma } from '../dominio/multivariante.ts';

const { curso } = contenido;
function bajar(nombre: string, texto: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([`\uFEFF${texto}`], { type: 'text/csv;charset=utf-8' }));
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function Panel() {
  const e = useEstado();
  const [tema, setTema] = useState(curso.temas[0]!.id);
  const d = useMemo(() => {
    const s = simular(contenido);
    const m = s.gente.map((g) => g.aciertos);
    return { s, it: items(m), kr: kr20(m) };
  }, []);
  const media = (id: string) => { const p = d.it.filter((_, j) => d.s.retos[j]!.tema === id).map((x) => x.p); return suma(p) / p.length; };
  const orden = [...curso.temas].sort((a, b) => media(a.id) - media(b.id));
  const total = suma(d.it.map((x) => x.p)) / d.it.length;
  return (
    <main className="pagina panel-docente">
      <p className="etiqueta-sim">Datos simulados: 240 participantes ficticios</p>
      <h1>Panel docente</h1>
      <p>Así se vería el avance de un grupo. Estos números no describen a ningún estudiante real: sirven para mostrar qué información daría la app.</p>
      <dl className="cifras">
        {[['240', 'participantes simulados'], [String(d.it.length), 'retos'], [`${Math.round(100 * total)} %`, 'acierto medio al primer intento'], [d.kr?.toFixed(2) ?? '–', 'KR-20, consistencia interna']].map(([v, n]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}
      </dl>
      <section><h2>Dónde se atasca el grupo</h2><p>De menor a mayor acierto. Toca un tema para ver sus retos.</p>
        <ul className="barras">{orden.map((t) => { const u = curso.unidades.find((x) => x.id === t.unidad)!; const v = media(t.id); return <li key={t.id} className={`c-${u.color}`}><button type="button" aria-pressed={t.id === tema} onClick={() => setTema(t.id)}><b>{t.corto}</b><span><i style={{ width: `${100 * v}%` }} /></span><em>{Math.round(100 * v)} %</em></button></li>; })}</ul></section>
      <section><h2>Retos de {curso.temas.find((t) => t.id === tema)!.titulo}</h2>
        <div className="desliza"><table className="mini"><thead><tr><th>Reto</th><th>Nivel</th><th>Acierto</th><th>r ítem-total</th></tr></thead><tbody>
          {d.s.retos.map(({ r, tema: t }, j) => t === tema && <tr key={r.id}><td>{r.id}</td><td>{r.nivel === 'interpretacion' ? 'interpretación' : r.nivel === 'demostracion' ? 'demostración' : r.nivel}</td><td>{Math.round(100 * d.it[j]!.p)} %</td><td className={(d.it[j]!.r ?? 0) < 0.2 ? 'revisar' : ''}>{d.it[j]!.r?.toFixed(2) ?? '–'}</td></tr>)}</tbody></table></div>
        <p className="nota">Una correlación menor que 0.20 sugiere revisar el reto. KR-20 supone que cada respuesta es independiente de las demás.</p></section>
      <section><h2>Llevar los datos a Python</h2>
        <div className="acciones"><button type="button" className="b suave" onClick={() => bajar('lambda_SIMULADO.csv', csvSimulado(d.s))}>Descargar los simulados</button>
          <button type="button" className="b suave" disabled={!e.intentos.length} onClick={() => bajar('lambda_mis_intentos.csv', csvIntentos(e.intentos))}>Descargar mis intentos ({e.intentos.length})</button></div>
        <p className="nota">Van en archivos separados, y cada fila lleva la columna «simulado». Tus intentos están guardados solo en este navegador.</p></section>
    </main>
  );
}
