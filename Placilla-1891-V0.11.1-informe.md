# Placilla 1891 · V0.11.1
## Dictamen de continuidad humana

Recomiendo iniciar V0.12 con historias emergentes limitadas a secuencias verificables. El simulador sostiene responsabilidades entre jornadas, recuerda encuentros y mantiene inventarios durante las dos semanas ensayadas. La calidad de una historia aún requiere revisión humana. La población máxima sigue en 96 personas. La base 0.11 conserva sus dos huellas originales.

**Para observarlo** abra el HTML local en Chrome o Edge, seleccione Campamento Vivo 8.1 y Semana de ejemplo. En el Atlas siga a Rosa Araya en Agenda y contraste las jornadas 1 y 2. Revise la red del día 7 y los enlaces de Causas. El archivo de demostración es una partida autónoma. El calendario, personajes y escenas emergentes pertenecen a la ficción.

## Resultados principales

La tabla muestra actividad de cada día de la rama adaptativa, semilla 0. Vínculos y raciones son saldos al cierre. Reencuentros y vínculos se cuentan por dirección. Observar es una media de minutos por persona.

| Población | Día | Completadas | Llegadas | Entregas | Fallos | Intentos | Reencuentros | Grados 5–6 | Raciones libres | Observar |
|---|---|---|---|---|---|---|---|---|---|---|
| 24 | 1 | 1639 | 137 | 14 | 0 | 1781 | 0 | 5 | 78 | 280.4 |
| 24 | 3 | 1663 | 144 | 2 | 0 | 1773 | 20 | 25 | 83 | 308.1 |
| 24 | 7 | 1652 | 143 | 1 | 0 | 1768 | 52 | 51 | 74 | 293.7 |
| 24 | 14 | 1635 | 141 | 0 | 0 | 1748 | 54 | 50 | 77 | 291.7 |
| 96 | 1 | 6502 | 565 | 111 | 21 | 7124 | 0 | 6 | 138 | 277.5 |
| 96 | 3 | 6587 | 532 | 78 | 35 | 7122 | 146 | 91 | 143 | 303.4 |
| 96 | 7 | 6578 | 551 | 95 | 55 | 7143 | 276 | 165 | 144 | 293.3 |
| 96 | 14 | 6675 | 624 | 128 | 37 | 7228 | 348 | 220 | 131 | 287.5 |

En 14 días con 96 habitantes hubo 93 264 actividades completadas, 8 386 llegadas, 1 818 entregas y 583 fallos en 101 160 intentos (0,58 %). Los 120 960 controles de inventario y los balances diarios pasaron. Hubo 109 altas de agenda, 108 cumplimientos y un vencimiento. Se contaron 83 reanudaciones, 12 338 consultas de antecedentes y 3 526 reencuentros dirigidos. Se registraron 8 512 entradas a interiores y 2 860 tareas de orden. La cifra de actividades incluye las categorías del motor, no equivale a proyectos o historias.

Los 96 registraron sueño cada día en esa quincena. La disponibilidad de comida no garantiza que una persona coma inmediatamente. Hubo 7 859 segundos-persona con hambre alta fuera de Comer y 76 138 con sed alta fuera de Agua. Las existencias libres de raciones nunca llegaron a cero en el muestreo por segundo de la corrida cotidiana. Los depósitos tienen límite.

## Comparación con el control 0.11

Primeras 24 horas, 96 personas y semilla 0. El control lógico procede de data11/m-96-0-adaptive.jsonl y data11/dialog.json de la entrega precedente. Se volvió a medir el control gráfico en esta sesión.

| Indicador | 0.11 | 0.11.1 |
|---|---|---|
| Completadas | 6329 | 6502 |
| Llegadas | 601 | 565 |
| Entregas | 81 | 111 |
| Fallos | 9 | 21 |
| Raciones libres | 0 | 138 |
| Observar en minutos por persona | 295.6 | 277.5 |
| Líneas | 1104 | 1038 |
| Textos distintos | 78 | 78 |
| Repeticiones por hablante | 566 | 183 |
| Repeticiones por pareja dirigida | 47 | 21 |
| Ecos en un intercambio | 31 | 53 |

El aumento de fallos merece seguimiento. Cambiaron la demanda de insumos, los horarios y la competencia por puestos. La comparación no aísla una causa única. En la semana de 96 con semilla 17 hubo siete bloqueos registrados frente a cero en la quincena de semilla 0. No se deben generalizar los resultados de una sola semilla. El piloto mostró además una descarga nocturna que impedía dormir. Se corrigió conservando el envío en custodia y se repitió el caso. Véase RoutineContinuitySystem.md.

La auditoría encontró 28 minutos y 45 segundos omitidos del desglose previo y un presupuesto laboral que podía agotarse para jornadas futuras. Ahora se contabiliza todo el tiempo y se renueva el presupuesto sin reiniciar la persona. La observación volvió a 293,3 minutos en J7 y a 287,5 en J14. Las etiquetas de pausa permiten investigar, pero no bastan para afirmar que toda esa duración tenga justificación. Los diálogos repiten menos por hablante, aunque los ecos crecieron y la variedad textual de J1 no mejoró.

## Ensayos y alcance

| ID | Prueba | Evidencia |
|---|---|---|
| A | Contabilidad | Sin segundos primarios sin asignar en los 90 cortes exportados. Ver DailyCycleSystem. |
| B | Continuidad | Days111 compara las huellas de biografía, rasgos, temperamento y apariencia. |
| C | Sueño | Semilla 17 con 24 habitantes, jornada 3. La carga 407 se entregó tras el descanso de su responsable. |
| D | Rutinas | Replay111 registra diferencias ante el cambio de condiciones, entre ellas Tomás Vera de oficio a agua. |
| E | Objetivos | Rosa Araya recibió el encargo en t=1, primera faena en 4384 y cierre en 90940. |
| F | Memoria | Leandro Briones consultó el registro 23108 en t=546565 con peso 0,247. |
| G | Consolidación | Con 96 personas se pasó de 6 a 165 y 220 direcciones de grados 5 y 6 en J1, J7 y J14. |
| H | Comunidad | A J7 en la variante establecida se observaron 166 direcciones de esos grados con 96. En 24 fueron 51 en ambas variantes. |
| I | Reencuentro | Registro 28667 a los 547078 segundos. Ver también stats.returns en cada cierre. |
| J | Abastecimiento | Corte de horas 6 a 30 con 96. El tiempo agregado sin raciones fue 11,38, 34,23 y 0 horas-región en J1, J2 y J3. |
| K | Balance | Ledger111 verifica diff igual a cero por recurso y día. |
| L | Conversación | Comparación textual de J1 en la tabla del informe y detalle por pareja en CSV. |
| M | Interiores | Rosa entró a ordenar en la secuencia de J1. El contador de entradas y el desgaste son consultables. |
| N | Equivalencia | 12 pares de una hora más 16 comparaciones de hora inicial y cierres semanales, con solapamiento. |
| O | Guardado | Once puntos de restauración coincidentes y siete entradas inválidas rechazadas. Ver replay.json. |
| P | Rendimiento | Cuatro ventanas de renderizado. Consultar Auditoria-rendimiento.md. |
| Q | Integración | walk.log y atlas.log verifican paso desde exploración, descarga, restauración y avance. |
| R | Regresión | Quince rutas llegaron a etapa 4. El conjunto heredado terminó sin errores. Ver npm.log y regression.log. |

Los ensayos semanales cotidianos usaron semillas 0 y 17. La semana de comunidad establecida y los modos completos utilizaron 0. La extensión a 14 jornadas restauró J7 y comprobó la firma antes de avanzar. Las primeras siete filas de cada extensión reutilizan ese tramo. No son réplicas independientes. Los 12 controles de una hora incluyen semilla 71 y población intermedia de 48. La suspensión de entradas duró 24 horas en pruebas de tres días con 24 y 96. Las horas-región suman tiempos simultáneos de centros diferentes.

Los cortes de equivalencia excluyen modo, foco, nivel visual, telemetría y contadores de representación física o abstracta. Se contrastaron en ambas poblaciones la hora inicial y siete cierres, sin extender el modo completo a dos semanas. Diez recuperaciones avanzaron 31 segundos y una avanzó una jornada. La prueba no garantiza compatibilidad con cualquier archivo externo.

## Clasificación de aceptación

22 criterios comprobados y 15 parciales según el alcance observado. Una prueba funcional no certifica autenticidad histórica ni comportamiento humano real.

| N.º | Criterio | Estado | Evidencia o límite |
|---|---|---|---|
| 1 | Auditoría conductual. | comprobado | Se localizaron el presupuesto de oficio acumulado, pausas y omisiones del desglose de 0.11. |
| 2 | Contabilidad temporal. | comprobado | Cada persona cierra con 86 400 segundos primarios. Percepción secundaria muestreada aparte. |
| 3 | Continuidad entre jornadas. | comprobado | El mismo estado llega a 14 días con 24 y 96 personas. |
| 4 | Rutinas flexibles. | parcial | El control ambiental cambió elecciones. El repertorio de hábitos sigue concentrado en el oficio. |
| 5 | Agenda funcional. | comprobado | Aplazamientos y reanudaciones medidos con registro de origen. |
| 6 | Objetivos multidía. | comprobado | Proyecto de taller de Rosa terminado en J2. |
| 7 | Descanso persistente. | comprobado | Sueño diario en los 96 de la quincena y corrección de la descarga nocturna. |
| 8 | Reducción de inactividad injustificada. | parcial | Observar vuelve a aproximarse a cinco horas. La causa se estima por reglas. |
| 9 | Consolidación interpersonal. | comprobado | Evolución por niveles sin cuota mínima de vínculos. |
| 10 | Reconocimiento y reencuentros. | comprobado | Se registran retornos tras ausencia y consulta de antecedentes. |
| 11 | Memoria prolongada. | comprobado | Se preservan antecedentes seleccionados, con referencias comprobables entre días. |
| 12 | Comunidades establecidas. | parcial | Se probó la variante con vecinos. No representa familias ni una historia comunitaria extensa. |
| 13 | Relaciones interregionales. | comprobado | Matriz dirigida con residencia y cooperación entre centros. |
| 14 | Hogares funcionales. | parcial | Alojamiento y mantenimiento compartidos sin economía doméstica individual. |
| 15 | Interiores habitables. | parcial | Entradas y ocupaciones efectivas. Colisiones de puerta y mobiliario simplificados. |
| 16 | Ocupaciones persistentes. | comprobado | Se conserva el oficio y se renueva su presupuesto diario. |
| 17 | Preparación de alimentos. | comprobado | Lotes condicionados a insumos y espacio. |
| 18 | Reabastecimiento multidía. | comprobado | Reservas externas finitas y recuperación tras la suspensión de entregas. |
| 19 | Conservación de recursos. | comprobado | Todos los balances exportados cierran sin diferencia. |
| 20 | Cooperación comunitaria. | comprobado | Entregas y colaboración entre residentes de centros distintos. |
| 21 | Conversaciones contextualizadas. | parcial | Hay contexto y memoria temática. Persisten respuestas idénticas. |
| 22 | Reducción de repetición. | parcial | Mejora por hablante y pareja, empeoran los ecos. |
| 23 | Human Life Atlas. | parcial | Se probaron paneles y consulta de cortes. Sin reproducción espacial histórica. |
| 24 | Diario multidía. | parcial | Registros reales por jornada con ventana detallada limitada. |
| 25 | Comparador de trayectorias. | parcial | Se contrastaron personas y dos semillas. Sin análisis causal automático. |
| 26 | Acontecimientos longitudinales. | comprobado | Se enlazan aplazamientos, recuperaciones y cumplimiento por identificador. |
| 27 | Corrección de vestimenta. | parcial | Ajustes de capas, pecheras y mantos. No se excluyen intersecciones en todas las poses. |
| 28 | Optimización gráfica. | parcial | Mejora media en software. Falta descomposición gráfica completa y prueba en hardware. |
| 29 | Campamento Vivo 8.1. | comprobado | Accesos y semana integrada verificados en navegador. |
| 30 | Simulación prolongada. | comprobado | Cortes de 1, 3, 7 y 14 jornadas con las dos poblaciones. |
| 31 | Persistencia multidía. | comprobado | Once restauraciones y extensión a partir de la semana. |
| 32 | Equivalencia funcional. | comprobado | Firmas coincidentes hasta siete días con semilla 0 y controles horarios adicionales. |
| 33 | Exploración histórica. | parcial | Exploración comparte reloj y selección. La campaña mantiene otra cronología. |
| 34 | Conservación de campaña. | comprobado | Cinco perspectivas por tres decisiones verificadas en routes.log. |
| 35 | Accesibilidad. | parcial | Transcripción, contraste y tamaño probados. Sin auditoría completa de tecnologías asistivas. |
| 36 | Reconstrucción reproducible. | comprobado | Una instalación limpia reconstruyó ambos HTML con hashes idénticos. |
| 37 | Ausencia de regresiones críticas. | parcial | Pruebas de campaña e integridad superadas. Subieron algunos fallos y una semilla tuvo bloqueos. |

## Preparación para V0.12

| Dimensión | Juicio |
|---|---|
| Continuidad personal | Suficiente durante 14 jornadas. Conservar el identificador y el origen de cada evento. |
| Evolución social | Útil con grados dirigidos. No inferir amistad por una subida. |
| Experiencias | Hay consultas y referencias persistentes. Conservar el contexto antes de expulsar detalle antiguo. |
| Objetivos prolongados | El taller atraviesa jornadas. El repertorio productivo es todavía reducido. |
| Coherencia | Utilizable con revisión de pausas, ecos y fallos. |
| Registro causal | Seleccionar solo secuencias con antecedentes explícitos. La sucesión temporal no demuestra causalidad. |
| Abastecimiento | Viable para el horizonte probado con depósitos externos finitos. |
| Rendimiento | El núcleo funciona sin dibujo. El visor por software sigue por debajo de 11 FPS en estas mediciones. |
| Integración histórica | Mantener las historias ficticias en el espacio autónomo. Las cinco perspectivas conservan el guion. No se acreditó precisión geográfica adicional. |

## Reproducibilidad y archivos

Se usó Node 24.24.0. Extraiga el ZIP en una carpeta limpia. Para instalar las dependencias hace falta acceso al registro npm o una caché completa. El HTML compilado funciona localmente.

```sh
npm ci --no-audit --no-fund
node build.cjs
sha256sum -c SHA256SUMS
node run9.cjs Replay111
bash verify111.sh
```

El build incorpora results111/96-0-adaptive-cotidiano-0.gz con telemetría de ejemplo. Conserve esa copia para la reconstrucción exacta. Para regenerar resultados use otra extracción y ejecute en orden bash finalruns111.sh, bash hourly111.sh, bash extend111.sh, python Ledger111.py y python report111.py. Verifique que cada proceso haya terminado correctamente antes del siguiente. La telemetría varía entre ejecuciones. clean111.sh permite comprobar el paquete desde una carpeta que contenga el ZIP.

Los archivos JSON distinguen metrics acumulados, counters y stats diarios, seconds primarios, supply por región y bins al cierre. El campo stats.day es la suma de índices de jornada de las personas. Use day para la fecha. uniquePairs se refiere a parejas distintas en conversaciones del día. En mediciones, las columnas de eventos ausentes equivalen a cero. ms se reinicia al extender J7. Con 96, los tramos de simulación sin dibujo demoraron 80,56 y 79,62 segundos reales en esa ejecución. heap usado al final de cada tramo fue de 78,17 y 172,94 MB. Incluye el proceso Node y depende de la recolección de memoria. No se probó crecimiento indefinido. El detalle por persona se limita a 14 días, pero grafos, conversaciones y balances siguen creciendo.

La matriz dispersa está en Matriz-relaciones.csv. Los guardados .gz son JSON comprimido. La tabla de frases por hablante, interlocutor, día y tema corresponde a la quincena de 96. El ZIP incluye los módulos, documentos de versiones anteriores, mediciones brutas y registros de prueba. Los scripts de desarrollo que transformaron la versión anterior no son necesarios para compilar.

El MP4 dura 58 segundos. film111.py registra el hash del HTML y captura la pantalla del motor con reloj controlado. opening111.py repite los primeros cinco segundos con la cámara girada para despejar la vista. Ejecute film111.py, opening111.py y video111.py en ese orden. Este último añade rótulos, conserva pausas y codifica a 24 FPS desde cuatro muestras por segundo. Los saltos y la apertura de la semana guardada están señalados. No representa una grabación ininterrumpida de siete días ni una prueba de FPS. Para repetirlo se requieren Playwright de Python, Chromium en /tmp/chromium y FFmpeg.
