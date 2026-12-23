import { useEffect, useState } from 'react';
import contenido from 'virtual:contenido';
import { useEstado } from './dominio/almacen.ts';
import { nivelId } from './dominio/esquema.ts';
import { Escenas } from './escenas/Escenas.tsx';
import { Leccion } from './retos/Leccion.tsx';
import { Navegacion } from './ui/Navegacion.tsx';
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
export function App() {
  const [a = '', b = '', c = '', d = ''] = useRuta();
  const { tono } = useEstado();
  useEffect(() => { document.documentElement.dataset.tono = tono === 'oscuro' ? 'oscuro' : 'claro'; }, [tono]);

  const ficha = a === 'tema' ? contenido.curso.temas.find((t) => t.id === b) : undefined;
  const tema = ficha && contenido.temas[ficha.id];
  const color = ficha && contenido.curso.unidades.find((u) => u.id === ficha.unidad)?.color;
  useEffect(() => { document.body.className = color ? `c-${color}` : ''; }, [color]);
  const alTema = () => ir(`/tema/${b}`);
  if (tema && c === 'escenas') return <Escenas tema={tema} salir={alTema} />;
  const nivel = nivelId.safeParse(d);
  if (tema && c === 'retos' && nivel.success && tema.niveles.some((n) => n.id === nivel.data)) return <Leccion key={d} tema={tema} nivel={nivel.data} salir={alTema} />;
  if (a === 'cuaderno' && b) return <Pizarra key={b} id={b} salir={alCuaderno} />;
  return (
    <div className="app">
      <Navegacion en={a === 'cuaderno' ? 'cuaderno' : 'ruta'} />
      {a === 'cuaderno' ? <Cuaderno /> : ficha ? <TemaVista ficha={ficha} tema={tema} /> : <Ruta />}
    </div>
  );
}
