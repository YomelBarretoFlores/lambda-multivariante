import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { configDefaults, defineConfig } from 'vitest/config';
import { cargarContenido } from './herramientas/cargar.ts';

const RAIZ = join(import.meta.dirname, '..', 'contenido');

/** Expone el contenido ya validado como `virtual:contenido`. Si es inválido, el build falla. */
function contenido(): Plugin {
  const id = '\0virtual:contenido';
  return {
    name: 'lambda-contenido',
    resolveId: (s) => (s === 'virtual:contenido' ? id : undefined),
    load: (s) => (s === id ? `export default ${JSON.stringify(cargarContenido(RAIZ))}` : undefined),
    configureServer(server) {
      server.watcher.add(RAIZ);
      server.watcher.on('change', (f) => {
        if (!f.startsWith(RAIZ)) return;
        const m = server.moduleGraph.getModuleById(id);
        if (m) server.moduleGraph.invalidateModule(m);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), contenido()],
  build: { chunkSizeWarningLimit: 900 },
  test: { exclude: [...configDefaults.exclude, 'pruebas/e2e/**'] },
});
