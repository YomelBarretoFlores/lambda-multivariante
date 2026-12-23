import { alternarSonido } from './sonido.ts';
import { almacen, useEstado } from '../dominio/almacen.ts';

export const TRAZO_SONIDO = { si: 'M4 9.500v5h4l5 4v-13l-5 4zM16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', no: 'M4 9.500v5h4l5 4v-13l-5 4zM17 9.500l5 5M22 9.500l-5 5' };

const Icono = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

/** Barra lateral en pantallas anchas, barra inferior en celular. */
export function Navegacion({ en }: { en: string }) {
  const { tono, sonido } = useEstado();
  const oscuro = tono === 'oscuro';
  return (
    <nav className="navegacion" aria-label="Secciones">
      <a className="logo" href="#/" aria-label="Lambda, inicio"><b>λ</b><span>lambda</span></a>
      <a href="#/" aria-current={en === 'ruta' ? 'page' : undefined}><Icono d="M3 20 9.500 8l4 6.500L16 11l5 9z" /><span>Ruta</span></a>
      <a href="#/cuaderno" aria-current={en === 'cuaderno' ? 'page' : undefined}><Icono d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h6" /><span>Cuaderno</span></a>
      <a href="#/repaso" aria-current={en === 'repaso' ? 'page' : undefined}><Icono d="M4 12a8 8 0 1 1 2.500 5.800M4 19v-5h5M12 8v4.500l3 2" /><span>Repaso</span></a>
      <a href="#/laboratorio" aria-current={en === 'laboratorio' ? 'page' : undefined}><Icono d="M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9" /><span>Laboratorio</span></a>
      <a href="#/panel" aria-current={en === 'panel' ? 'page' : undefined}><Icono d="M4 20V10M10 20V4M16 20v-7M21 20H3" /><span>Panel</span></a>
      <div className="ajustes"><button type="button" aria-pressed={sonido} aria-label="Sonido" onClick={alternarSonido}><Icono d={TRAZO_SONIDO[sonido ? 'si' : 'no']} /><span>{sonido ? 'Sonido' : 'Silencio'}</span></button>
      <button type="button" aria-label={oscuro ? 'Modo claro' : 'Modo oscuro'} onClick={() => almacen.cambiar((e) => ({ ...e, tono: oscuro ? 'claro' : 'oscuro' }))}>
        <Icono d={oscuro ? 'M12 7.500a4.500 4.500 0 1 0 .01 0M12 2v1.500M12 20.500V22M2 12h1.500M20.500 12H22M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1' : 'M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10Z'} />
        <span>{oscuro ? 'Claro' : 'Oscuro'}</span>
      </button></div>
    </nav>
  );
}
