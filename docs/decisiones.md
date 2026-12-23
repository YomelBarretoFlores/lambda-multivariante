# Decisiones

Fecha: 2026-12-23. Estado: aprobadas.

| Decisión | Razón | Descartado |
|---|---|---|
| Es una demostración para el docente | Aún no hay fecha ni grupo de uso | Instrumento de medición con prueba previa y posterior |
| Sin servidor, cuentas ni base de datos | No se recogen datos personales | Next.js, Prisma y Neon |
| El avance queda en el navegador, tras la interfaz `Almacen` | Permite conectar un servidor sin tocar las vistas | Leer `localStorage` desde los componentes |
| Requiere conexión | Decisión del equipo | PWA |
| Vite, React y TypeScript 6.0 | Lo más simple para un sitio estático | TypeScript 7: el linter aún no lo admite |
| Contenido en YAML validado con Zod | Se revisa en Git y admite LaTeX sin escapes | Base de datos o CMS |
| SVG propio y KaTeX | Cada gráfico es una demostración a medida | Librerías de gráficos, Three.js |
| 14 temas, uno por semana de contenido del sílabo 2026-2 | Las semanas 8 y 16 son evaluaciones | Solo los tres temas del MVP |
| Todos los temas abiertos | El docente debe poder ver cualquiera | Bloqueo secuencial del MVP |
| Paleta tomada del render de la llama (lana, turquesa, dorado, rosa, azul nevado) y botones en relieve | Identidad de juego, clara y cálida, como Duolingo | Azul noche y cobalto: se veía oscuro y saturado |
| Tema claro por defecto | La primera impresión debe ser luminosa | Seguir el modo oscuro del sistema |
| Mapa y objetos renderizados con `bpy` (`blender/`) | Textura y profundidad sin costo en el celular (280 KB) | Fondo plano en SVG, 3D en tiempo real |
| Ruta vertical que sube y se abre en la parada actual | Es el patrón conocido de Duolingo | Perfil horizontal de montaña |

## Si algún día se usa con estudiantes
- Hacen falta cuentas, consentimiento informado y revisar la Ley 29733 con su reglamento (DS 016-2024-JUS).
- Los retos de práctica no sirven como prueba: unos enseñan la respuesta de otros.
- Se necesitan ítems nuevos, sin retroalimentación y validados por un docente.
