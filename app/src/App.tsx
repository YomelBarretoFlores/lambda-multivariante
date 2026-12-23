import { useEffect, useState } from 'react';
import contenido from 'virtual:contenido';
import { almacen, useEstado } from './dominio/almacen.ts';
import { nivelId } from './dominio/esquema.ts';
import { Escenas } from './escenas/Escenas.tsx';
import { Leccion } from './retos/Leccion.tsx';
import { Tejido } from './ui/piezas.tsx';
import { Cuaderno, Pizarra } from './vistas/Cuaderno.tsx';
import { Ruta } from './vistas/Ruta.tsx';
import { TemaVista } from './vistas/TemaVista.tsx';

function useRuta() {
  const leer = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [r, setR] = useState(leer);
  useEffect(() => {
    const f = () => { setR(leer()); scrollTo(0, 0); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return r;
}

const ir = (h: string) => { location.hash = h; };
const alCuaderno = () => ir('/cuaderno');
const TONOS = { auto: ['claro', 'Tema automático'], claro: ['oscuro', 'Tema claro'], oscuro: ['auto', 'Tema oscuro'] } as const;

function Cabecera({ en }: { en: string }) {
  const { tono } = useEstado();
  const [siguiente, nombre] = TONOS[tono];
  return (
    <header className="cabecera">
      <div>
        <a className="marca-app" href="#/"><b>λ</b>Lambda</a>
        <nav aria-label="Secciones">
          <a href="#/" aria-current={en === 'ruta' ? 'page' : undefined}>Ruta</a>
          <a href="#/cuaderno" aria-current={en === 'cuaderno' ? 'page' : undefined}>Cuaderno</a>
        </nav>
        <button className="icono" aria-label={`${nombre}. Cambiar`} title={nombre} onClick={() => almacen.cambiar((e) => ({ ...e, tono: siguiente }))}>
          <svg viewBox="0 0 24 24">{tono === 'oscuro' ? <path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10Z" /> : <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />{tono === 'auto' && <path className="lleno" d="M12 7.5a4.5 4.5 0 0 1 0 9Z" />}</>}</svg>
        </button>
      </div>
      <Tejido />
    </header>
  );
}

export function App() {
  const [a = '', b = '', c = '', d = ''] = useRuta();
  const { tono } = useEstado();
  useEffect(() => { document.documentElement.dataset.tono = tono; }, [tono]);

  const ficha = a === 'tema' ? contenido.curso.temas.find((t) => t.id === b) : undefined;
  const tema = ficha && contenido.temas[ficha.id];
  const alTema = () => ir(`/tema/${b}`);
  if (tema && c === 'escenas') return <Escenas tema={tema} salir={alTema} />;
  const nivel = nivelId.safeParse(d);
  if (tema && c === 'retos' && nivel.success && tema.niveles.some((n) => n.id === nivel.data)) return <Leccion key={d} tema={tema} nivel={nivel.data} salir={alTema} />;
  if (a === 'cuaderno' && b) return <Pizarra key={b} id={b} salir={alCuaderno} />;
  return (
    <>
      <Cabecera en={a === 'cuaderno' ? 'cuaderno' : 'ruta'} />
      {a === 'cuaderno' ? <Cuaderno /> : ficha ? <TemaVista ficha={ficha} tema={tema} /> : <Ruta />}
    </>
  );
}
