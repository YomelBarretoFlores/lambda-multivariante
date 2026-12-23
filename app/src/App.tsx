import { useEffect, useState, type FC } from 'react';
import contenido from 'virtual:contenido';
import { useEstado } from './dominio/almacen.ts';
import { nivelId } from './dominio/esquema.ts';
import { Escenas } from './escenas/Escenas.tsx';
import { Leccion, Practica } from './retos/Leccion.tsx';
import { Navegacion } from './ui/Navegacion.tsx';
import { almacen } from './dominio/almacen.ts';
import { Cuaderno, Pizarra } from './vistas/Cuaderno.tsx';
import { Laboratorio } from './vistas/Laboratorio.tsx';
import { Panel } from './vistas/Panel.tsx';
import { Repaso, retosDeRepaso } from './vistas/Repaso.tsx';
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
const PAGINAS: Record<string, FC> = { cuaderno: Cuaderno, repaso: Repaso, laboratorio: Laboratorio, panel: Panel };

/** Los retos se fijan al entrar: acertar uno no debe sacarlo de la sesión en curso. */
function SesionRepaso({ cual }: { cual: string }) {
  const [s] = useState(() => retosDeRepaso(almacen.leer(), cual));
  useEffect(() => { if (!s?.retos.length) ir('/repaso'); }, [s]);
  return s?.retos.length ? <Practica titulo={s.titulo} retos={s.retos} salir={() => ir('/repaso')} /> : null;
}

export function App() {
  const [a = '', b = '', c = '', d = ''] = useRuta();
  const { tono } = useEstado();
  useEffect(() => { document.documentElement.dataset.tono = tono === 'oscuro' ? 'oscuro' : 'claro'; }, [tono]);

  const ficha = a === 'tema' ? contenido.curso.temas.find((t) => t.id === b) : undefined;
  const tema = ficha && contenido.temas[ficha.id];
  const color = ficha && contenido.curso.unidades.find((u) => u.id === ficha.unidad)?.color;
  useEffect(() => { document.body.className = color ? `c-${color}` : ''; }, [color]);
  const Pagina = PAGINAS[a];
  const alTema = () => ir(`/tema/${b}`);
  if (tema && c === 'escenas') return <Escenas tema={tema} salir={alTema} />;
  const nivel = nivelId.safeParse(d);
  if (tema && c === 'retos' && nivel.success && tema.niveles.some((n) => n.id === nivel.data)) return <Leccion key={d} tema={tema} nivel={nivel.data} salir={alTema} />;
  if (a === 'repaso' && b) return <SesionRepaso key={b} cual={b} />;
  if (a === 'cuaderno' && b) return <Pizarra key={b} id={b} salir={alCuaderno} />;
  return (
    <div className="app">
      <Navegacion en={PAGINAS[a] ? a : 'ruta'} />
      {Pagina ? <Pagina /> : ficha ? <TemaVista ficha={ficha} tema={tema} /> : <Ruta />}
    </div>
  );
}
