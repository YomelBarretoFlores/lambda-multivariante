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
| ACP_D3 | La línea marcada como error, (Σv)ᵀu = λvᵀu, sí se deduce de las dos anteriores | El error pasa a la línea 4: se suma en vez de restar |
| ACP_D4 | Llamaba "cargas" a los pesos y decía que los signos "suelen salir negativos" | Dice "pesos" y explica que a y −a cumplen la condición |
| Respuestas numéricas | "1/2" se leía como 1 | Se aceptan fracciones, coma decimal y porcentaje |

## Segunda revisión (2026-12-23)
Tres revisiones independientes, con cálculo propio, de los 120 retos, las escenas y el cuaderno. Ninguna respuesta numérica ni opción correcta cambió.

| Dónde | Antes | Ahora |
|---|---|---|
| SUP_E1 | El hallazgo hablaba de alguien alto y liviano; el punto muestra lo contrario | "Ser bajo y pesar mucho, no" |
| DIS_E3 | La frontera cuadrática omitía ln\|Σₖ\| | La incluye, en el gráfico y en el texto |
| AJU_E2 | "Hasta ahí llega lo que explica el azar" | En promedio el azar aporta gl; el valor p decide si el exceso puede ser azar |
| AJU_E3 | Sugería que más muestra mejora el RMSEA | Agregar casos no arregla un modelo malo |
| AJU_D1 | El error típico 0.12 no se detectaba por la tolerancia | 0.1225 |
| KME_D3 | La línea 3 no excluía ciclos con empates | Un punto solo cambia si baja el desorden |
| MUL_E4 | "Alta contra el resto", pero se calculan los odds contrarios | "Baja o media contra alta" |
| Laboratorio, K-medias | Podía quedarse en un reparto peor | Suma inicios k-means++ con semilla fija |

También se matizaron afirmaciones demasiado absolutas en SUP_E4, SEM_E4, SEN_E4, CAN_C3, COR_E3, DIS_E2 y DIS_D3.
