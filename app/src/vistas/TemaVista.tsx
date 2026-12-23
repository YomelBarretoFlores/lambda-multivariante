import type { FichaTema, Tema } from '../dominio/esquema.ts';
import { NOMBRE_NIVEL } from '../dominio/esquema.ts';
import { useEstado } from '../dominio/almacen.ts';
import { avanceNivel, escenasVistas } from '../dominio/progreso.ts';
import { Llama } from '../ui/piezas.tsx';
import { Formula } from '../ui/Texto.tsx';
import { IconoTema } from './Ruta.tsx';

function Paso({ n, titulo, detalle, hecho, total, href }: { n: number; titulo: string; detalle: string; hecho: number; total: number; href: string }) {
  const listo = hecho === total;
  return (
    <li className={listo ? 'listo' : ''}>
      <a href={href}>
        <span className="nodo">{listo ? '✓' : n}</span>
        <span><b>{titulo}</b><small>{detalle}</small></span>
        <span className="cuantos">{hecho} de {total}</span>
      </a>
    </li>
  );
}

export function TemaVista({ ficha, tema }: { ficha: FichaTema; tema: Tema | undefined }) {
  const e = useEstado();
  const base = `#/tema/${ficha.id}`;
  return (
    <main className="pagina tema">
      <div>
        <header className="cartel"><IconoTema d={ficha.icono} /><div><b>Semana {ficha.semana}</b><h1>{ficha.titulo}</h1></div></header>
        <p className="pregunta">{ficha.pregunta}</p>
        <Formula>{ficha.formula}</Formula>
        <p className="pie-formula">{ficha.demostracion}.</p>
        {tema?.retos.some((r) => r.estado === 'borrador') && <p className="borrador">Contenido en borrador: falta la revisión de un docente.</p>}
      </div>
      {tema ? (
        <ol className="pasos">
          <Paso n={1} titulo="Demostración viva" detalle="Arma la fórmula moviendo el gráfico" hecho={escenasVistas(e, tema)} total={tema.escenas.length} href={`${base}/escenas`} />
          {tema.niveles.map((n, i) => {
            const a = avanceNivel(e, tema, n.id);
            return <Paso key={n.id} n={i + 2} titulo={NOMBRE_NIVEL[n.id]} detalle={n.titulo} hecho={a.resueltos} total={a.total} href={`${base}/retos/${n.id}`} />;
          })}
          <li><a href="#/cuaderno"><span className="nodo">{tema.niveles.length + 2}</span><span><b>Cuaderno</b><small>{tema.cuaderno.length} demostraciones para repasar o proyectar</small></span></a></li>
        </ol>
      ) : (
        <div className="pronto-aviso"><Llama pose="piensa" /><h2>En preparación</h2><p>Esta parada todavía no tiene escenas ni retos. La fórmula de al lado es la que se va a demostrar.</p><a className="b suave" href="#/">Volver a la ruta</a></div>
      )}
    </main>
  );
}
