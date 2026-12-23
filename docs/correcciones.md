# Correcciones respecto al MVP

Ninguna reemplaza la validación de un docente.

## Análisis factorial
| Dónde | Antes | Ahora |
|---|---|---|
| Guía de interpretación, AF_C2 y AF_D4 | h² = Σλ² sin condiciones | Se aclara que exige factores ortogonales |
| AF_C2 | "La rotación no cambia esas sumas" | "La rotación no cambia la comunalidad" |
| AF_D3 | "Toca la línea con el error" | Pide la primera línea que no se deduce de lo anterior |
| Escena nueva | No había demostración de la rotación | Seis ítems con ejes que giran y comunalidad constante |

## Regresión logística
| Dónde | Antes | Ahora |
|---|---|---|
| LOG_I6 | "1/2" se marcaba como error | Se aceptan fracciones |
| LOG_D4 | "Toca la línea con el error" | Pide la primera línea que no se deduce de lo anterior |

## Contenido nuevo (sin validar)
Solo ACP, análisis factorial y logística venían del MVP. Los otros 11 temas son nuevos.
Sus cálculos se comprueban en `app/pruebas/dominio.test.ts`, pero la redacción y el enfoque necesitan la revisión de un docente.

## ACP
| Dónde | Antes | Ahora |
|---|---|---|
| Escena 1 | Pedía la sombra más larga (rango), pero medía varianza | Pide las sombras más separadas entre sí |
| Escena 3 | "Promedia", aunque dividía entre n − 1 | Dice "divide entre n − 1" |
| ACP_I3 | "Cargas" sin definir; sus valores no pueden ser pesos de norma 1 | Aclara que son correlaciones variable-componente |
| ACP_D3 | "Toca la línea con el error"; la línea siguiente tampoco se deducía | Pide la primera línea que no se deduce de las anteriores |
| ACP_D4 | Llamaba "cargas" a los pesos y decía que los signos "suelen salir negativos" | Dice "pesos" y explica que a y −a cumplen la condición |
| Respuestas numéricas | "1/2" se leía como 1 | Se aceptan fracciones, coma decimal y porcentaje |
