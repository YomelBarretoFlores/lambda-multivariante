# Lambda: demostración para el docente
Objetivo: app pulida que cubra el sílabo de Análisis Multivariante 2026-2. Rama: `feat/muestra-acp`.
Entrega: `ask-on-risk`, solo si se pide publicar. Pruebas: `pnpm test` y `pnpm e2e` desde `app/`.

## Specs
- S1 "solo es para mostrar al profesor como idea, de lo que se puede lograr". "tampoco irá el login". Con conexión: "no nos compliquemos haciéndolo offline".
- S2 "Lo ideal es cubrir todos los temas, de la mejor manera": 14 temas del sílabo, cada uno con demostración viva, 6 retos y cuaderno. ACP, AFE y logística conservan tres niveles.
- S3 "puedes corregir, mejorar, diseño, colores, etc." "no me gustar para nada la paleta de colores". "se ve oscuro y muy saturado el color. No se parece a duolingo". "podría ser una paleta de los colores de la llama".
- S4 Método: "Intuición con un ejercicio mental, antes de cualquier fórmula"; piezas; conjunto; preguntas; "Aplicación con datos propios".
- S5 "Al fallar, el estudiante siempre ve la respuesta correcta, por qué falló la suya y el camino paso a paso."
- S6 "agregar un tema no debe exigir tocar componentes"; "validación del contenido en cada build: respuesta correcta presente, huecos completos, solución existente e identificadores únicos y estables".
- S7 "Pruebas que resuelvan y también fallen cada pregunta."
- S8 "Todo ítem lleva estado: borrador, revisado por y fecha."
- S9 Panel docente con datos simulados, siempre marcados.
- S10 "No borres archivos, no publiques, no despliegues y no crees servicios ni cuentas sin pedírmelo antes."

## Tasks
- [x] T1 Muestra: base, contenido validado, diseño, ruta de 14 paradas y ACP completo. S1-S8. Directo. Commits f541c74, 59e7de7. 62 pruebas unitarias y 14 e2e en verde.
- [x] T2 Unidades 1 y 2: fundamentos, supuestos, AFE, jerárquico, K-medias, correspondencias. S2-S8.
- [x] T3 Unidades 3 y 4: logística, multinomial y ordinal, discriminante, canónica, SEM/AFC, ajuste, sendero. S2-S8.
- [x] T4 Laboratorio con CSV, panel simulado, repaso por conceptos y revisión final. S4, S9.

- [x] T1b Sonido, vibración y celebración, con silencio. S3, S5. Directo.
- [x] T1c Ruta con mapa 3D renderizado (16 paradas) y objeto por tema. S3. Directo.

## Log
- L1 (2026-12-23) Petición original: convertir el MVP de `referencia/` "en un producto mantenible, no empezar de cero". Sus fragmentos vigentes están citados en Specs.
- L2 (2026-12-23) Cambio de alcance: "solo es para mostrar al profesor como idea, de lo que se puede lograr". "tipo un MVP pero más elaborado". "Lo ideal es cubrir todos los temas, de la mejor manera." "Y sobre la referencia, no es que esté todo correcto, puedes corregir, mejorar, diseño, colores, etc. Porque no me gustar para nada la paleta de colores, etc."
- L3 (2026-12-23) Aprobación: "Bien, me gusta, entonces también ni irá el login, etc. Dicho esto, comienza con el plan."
- L4 (2026-12-23) T1 lista y pendiente de la revisión visual del usuario antes de T2. Falta el tipo de reto «curva logística» (entra con T3) y la nube 3D giratoria del MVP (T4).
- L5 (2026-12-23) "No me gusta para nada, se ve oscuro y muy saturado el color. No se parece a duolingo, por ejemplo duolingo tiene buena identidad. Por ejemplo podría ser una paleta de los colores de la llama." Rediseño hecho; T2 sigue pendiente de su visto bueno.
- L6 (2026-12-23) "bien, mejoró mucho. pero además se agregará sonido?" y pregunta si es para celular o también desktop: ambos.
- L7 (2026-12-23) "Bien, continúa pero date cuenta que incluso en el artefacto inicial el fondo, las texturas eran mucho más elboradas." Mapa rehecho con bpy en `blender/`; autoriza T2.
- L8 (2026-12-23) T2, T3 y T4 completas: 14 temas, 120 retos, 71 escenas. 355 pruebas unitarias y 104 e2e. El grafo de conceptos del MVP se reemplazó por barras agrupadas por unidad. No se portó la nube 3D giratoria.
