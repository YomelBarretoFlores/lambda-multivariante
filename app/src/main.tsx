import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/baloo-2';
import '@fontsource-variable/nunito-sans';
import 'katex/dist/katex.min.css';
import './estilos.css';
import { App } from './App.tsx';

createRoot(document.getElementById('raiz')!).render(<StrictMode><App /></StrictMode>);
