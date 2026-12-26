# PLACILLA 1891 · V0.13 experimental

## Cómo verlo

Abre el HTML local con WebGL2 en Chrome o Edge. Usa Digital Human Studio, elige Modelo → En paralelo y detén el movimiento. Para observar actividad autónoma entra en Campamento Vivo 10.0. Selecciona una persona, pulsa Seguir y prueba el primer plano. El estudio pausa el mundo. Pulsa Reanudar al volver. Para examinar la entrega del vídeo, en una sesión de prueba pulsa Ver semana, localiza el registro 214 y abre C214. La carga de la semana sustituye el mundo activo previa confirmación. Guarda antes una partida que quieras conservar.

La versión se construyó desde las fuentes funcionales de V0.12. El control SHA12 mantiene los dos HTML anteriores identificados por sus hashes. Los cambios se concentran en la representación de Campamento Vivo 10.0 y su estudio. La campaña y los laboratorios anteriores conservan su arte previo. Las 84 figuras ambientales de campaña son un lote aparte de los 96 habitantes. Todos los habitantes del experimento son ficticios. La geografía local y la asignación de prendas son interpretativas.

## Auditoría y juicio visual

El control se capturó antes de intervenir en las mallas. baseline13.py y compare13.py usan los respectivos HTML, los mismos 12 índices, el inicio del día, la misma semilla y los mismos modos de cámara. Hay seis planos medios y cinco muestras adicionales de seguimiento por versión. Se guardan en r13/base* y r13/new*. El nuevo objetivo acerca la cara. La p. 1 de la comparativa aísla la geometría y la p. 2 incluye el cambio de cámara. El modelo anterior del estudio se representa dentro del nuevo visor.

| Dimensión | Observación |
| --- | --- |
| Anatomía, proporciones y silueta | Se suavizó la unión de hombro y manga y se afinó el cuello. Los brazos y muñecas mantienen volumen algo cilíndrico. El torso sigue rígido al sentarse. |
| Identidad, piel y pelo | La nariz, pómulos y mandíbula forman una superficie continua. La diferencia más visible está en el perfil y los ojos. Hay más relieve en el pelo pero se reconoce una base facial común y el cabello parece tallado. |
| Movimiento y pies | La inclinación responde a la fatiga y el apoyo usa el terreno. Los saltos temporales requieren estabilizar la pose. A 16× hay desplazamientos abruptos. No se demostró una reducción cuantitativa del deslizamiento. |
| Manos y prendas | La muñeca orienta los útiles. Las mangas pueden atravesar la manta y el recipiente puede ocultarse detrás de la mano. La falda conserva rigidez. |
| Expresividad y coherencia | En el mismo agente la alegría aislada produjo 0,958 de sonrisa, la preocupación 0,700 de tristeza expresiva y la fatiga 0,958 en su canal. Son salidas de reglas internas. Los preajustes del estudio están separados de las pruebas sobre datos psicológicos. |
| Iluminación y materiales | Mejor lectura del volumen con luz lateral. La piel sigue uniforme y los ojos pueden parecer brillantes. La noche reduce el contraste. La geometría cercana no tiene mapas de poros ni pelo individual. |
| Interiores y oclusiones | La pared posterior de Quinta ocultaba al carro a los 4860 s. El corte selectivo permite seguirlo, pero abre paredes y deja ver cruces entre calzada y vivienda. Se aprecian filas de ocupantes, pocos objetos y camas sin apoyo detallado. |
| Continuidad y subtítulos | El seguimiento preserva el reloj de Ricardo y cambia a pareja en la entrega. Pueden darse recortes de sombreros o terceros delante de la lente. Los rótulos sobre fondo oscuro funcionan sin sonido. La animación de conversación no sincroniza fonemas. El texto completo de un intercambio puede llegar al final del turno. |
| Autenticidad | Las prendas tienen referentes generales de época. No hay prueba documental de estos habitantes, sus conversaciones, el corte individual de la ropa ni la ubicación de sus casas. Véanse HistoricalClothingSystem.md y la matriz histórica. |

DigitalHumanSystem.md compara las tres arquitecturas de personaje. La vía procedural preserva el rig existente. Para superar el aspecto estilizado convendría una cabeza esculpida con formas de mezcla, manos articuladas y ropa ajustada con autoría específica. La integración de semejantes recursos necesita licencias verificadas y pruebas de adaptación.

## Estabilidad y causa de las esperas

Semilla 0, cuatro regiones, escenario cotidiano, modo adaptativo. Run13 ejecutó siete jornadas de 86 400 pasos con y sin lectura del director. Los hashes al final de cada jornada coinciden con los primeros siete de V0.12, descontando costes y estadísticas de instrumentación. Se verificaron 96 identidades, balance de inventario y 8 294 400 segundos-persona diarios. Hubo 60 480 controles, 46 608 actividades completadas, 4 214 llegadas, 920 entregas, 6 175 unidades y 35 306 segundos-persona de espera. Se registraron cero bloqueos y 256 fallos entre 50 591 intentos. De ellos, 198 fueron cargas sin cupo de Revisión, 33 de comida, 23 de agua y dos fallos de cocina.

queue13.cjs instrumenta en memoria la rama de espera de WorldStateManager. Suma un segundo por agente cuando su índice en la cola excede o iguala el cupo. En J1 la modalidad life de referencia reprodujo 12 572 s y story 14 482. La cola de comida pasó de 12 484 a 14 394. Agua permaneció en 88. Bodega subió de 253 a 4 573 mientras bajaron las otras tres regiones. Este dato localiza la congestión y justifica ensayar horarios escalonados antes de ampliar cupos.

Las salidas de J1 bajaron de 565 a 552 y las entregas de 111 a 93. Los fallos subieron de 21 a 24. Los 24 de story fueron intentos de carga sin cupo de Revisión. El menor número de salidas y el rechazo de cargas son pistas. Estos contadores no aíslan la causa de las 18 entregas de diferencia. La modalidad gráfica dejó intacta la política logística. Para aislar el efecto se debería repetir con una sola variación de agenda, cupos o información de destino por ensayo.

Las quince combinaciones de campaña alcanzaron la etapa 4. La prueba probe valida el lote de 84. Se recuperaron los perfiles visuales tras carga y se reprodujeron los registros 156, 214, 532 y 4260 en copias aisladas. Los ensayos anteriores de movimiento, laboratorio, recarga y sociedad finalizaron con código de éxito. La primera ejecución de labtest y suite apuntaba a V0.11.1. Se corrigió el destino y se repitió la batería completa. Esto no cubre todas las combinaciones de navegador, visita y clima.

## Medición y vídeo

bench13.py ejecutó el control y los cuatro perfiles en el mismo plano libre, 1240 × 810 CSS, 96 agentes, 24 proyectados de media, calentamiento mínimo de 3 s y ventana de 12 s o más. El benchmark autónomo abre el laboratorio y arranca la medición. Para replicar el plano exacto usa el guion, que selecciona la cámara libre. El CSV contiene dimensiones internas, heap JS si está disponible, coste del mundo, pose, cámara y envío de dibujo. Los costes CPU se solapan y no equivalen al tiempo de GPU. No se aisló el coste de cada material o músculo. Se midió una ejecución final por perfil en Chromium con ANGLE SwiftShader. La variación de carga del servidor limita las comparaciones finas.

A igual escala 0,85, el tiempo medio pasó de 114,60 a 129,92 ms y el p95 de 200,1 a 300,1 ms. El plano envía más geometría y llamadas. No se ha medido la fluidez en una GPU física, VRAM, pantallas de alta densidad o sesiones gráficas largas. El reloj limita el paso por cuadro, por lo que una máquina lenta puede acumular menos tiempo simulado por segundo real.

La película usa la compilación cuyo hash consta al inicio de r13/film.log. Son 120 segundos con rótulos, sin pista de audio, a 1240 × 912. Se compuso una línea de cuatro muestras por segundo con imágenes sostenidas en las pausas y algunos retratos. El archivo a 24 fps repite cuadros. El tiempo del estudio está limitado a 120 ms por paso. Entre 01:16 y 01:41 el seguimiento avanza a 16× sin saltos de reloj, desde las 09:20:27 hasta la recepción. A 01:41 se lee la conversación de Antonia y Ricardo. El archivo de la semana se abre a 01:50. Las pausas, rótulos y saltos del montaje no son medidas de FPS.

## Recomendación

Haría primero un refinamiento visual breve centrado en contacto mano–objeto, alineación de labios y mirada, apoyos interiores y transición entre cabezas de distinto LOD. Mantendría Equilibrado como perfil inicial. Después, en V0.14, mediría en hardware dedicado, agruparía accesorios, limitaría sombras por distancia y reduciría actualizaciones faciales lejanas. La prioridad artística sigue siendo la interacción entre dos personas cercanas.

## Reconstrucción

1. Extrae el ZIP y abre una terminal en su raíz. Se utilizó Node 24.24.0. Ejecuta `npm ci --no-audit --no-fund` y `node build.cjs`. Se necesita acceso a npm o una caché preparada para instalar. No se requiere red para el HTML construido.
2. Comprueba `sha256sum -c SHA256SUMS` o usa `Get-FileHash` en Windows. Los datos incrustados r12/embedded.gz y results111/96-0-adaptive-cotidiano-0.gz deben mantenerse. clean13.sh permite verificar el ZIP desde su directorio contenedor en Linux.
3. Ejecuta `bash test13.sh`, `node run9.cjs Run13 0 7 on`, repite con `off`, luego `node run9.cjs Proof12`, `node run9.cjs replay12`, `node run9.cjs Pose13` y `node queue13.cjs`. Usa una copia de trabajo porque los guiones sobrescriben sus mediciones.
4. Para la captura se usó Python con Playwright, Pillow, ReportLab y FFmpeg con libx264 y drawtext. En Linux prepara Chromium mediante `node -e 'require("@sparticuz/chromium").default.executablePath().then(console.log)'`. Los guiones esperan /tmp/chromium. Para repetir el control externo coloca los dos HTML de V0.12 identificados en SHA12 junto a los de V0.13. El ZIP incluye los resultados del control.
5. Ejecuta con Python los scripts baseline13, compare13, gallery13, inspect13, qa13, bench13, film13, video13 y pdf13, todos con extensión .py. report13.py actualiza las tablas del informe incluido, el CSV y el JSON. pack13.py empaqueta las fuentes. El hash reproducible se exige a los HTML. Los tiempos de proceso y los contenedores audiovisuales pueden variar.

## Resultados A–O

| ID | Prueba | Estado | Evidencia y límite |
|---|---|---|---|
| A | Retrato paralelo | comprobado | Seis pares con cámara y luz compartidas. PDF p. 1 y originales independientes en p. 2. |
| B | Galería | comprobado | Doce semillas distintas en r13/studio.json. PDF p. 3. |
| C | Conversación | parcial | Eusebio y Felipe en pareja. El turno facial se estima por tiempo. El texto definitivo aparece al registrarse el diálogo. |
| D | Tres estados | comprobado | Pose13.js aísla alegría, preocupación y fatiga en copias del mismo agente. La lámina 4 muestra preajustes del estudio. |
| E | Marcha y carrera | parcial | Fotogramas de estudio y trayecto autónomo. Falta medir el deslizamiento de cada pie sobre una pendiente controlada. |
| F | Mobiliario | parcial | Banco y descanso visibles. Persisten posiciones rígidas y apoyos aproximados. |
| G | Objetos y transporte | parcial | Taza y cuchara en la muñeca. Entrega contable de siete unidades, sin transferencia continua por falanges. |
| H | Vestuario | comprobado | Cuatro siluetas de faena y variantes de superficie. PDF p. 5 y r13/mat*.jpg. |
| I | Interior y exterior | parcial | El corte de muros deja ver ambos ámbitos. Falta una entrada continua con contacto en el umbral. |
| J | Luz | comprobado | Seis variantes sobre Inés y noche en el campamento. PDF pp. 6 y 7. |
| K | Seguimiento | comprobado | Reloj continuo a 16× durante 25 s del vídeo, cambio de plano en la misma entrega. |
| L | 24 en cuadro | parcial | 24 posiciones proyectadas en la vista libre. La prueba no cuenta píxeles visibles tras la oclusión. |
| M | Perfiles equivalentes | comprobado | Cuatro guardados con el mismo resumen de estado tras 120 s. Sin contadores de coste ni stats. |
| N | Restauración | comprobado | 96 perfiles únicos y comparación completa de a.p tras la recuperación. |
| O | Rendimiento | comprobado | Cinco corridas con el mismo plano libre, Chromium y SwiftShader. No se ensayó GPU física. |

## Coste por perfil

| Perfil | Cuadros | FPS | Media ms | p95 ms | Llamadas | Triángulos | Animación ms | Envío WebGL ms |
|---|---|---|---|---|---|---|---|---|
| V0.12 | 105 | 8.73 | 114.6 | 200.1 | 61 | 189048 | 1.37 | 1.44 |
| Rendimiento | 103 | 8.51 | 117.47 | 216.7 | 93.3 | 285325 | 2.0 | 5.33 |
| Equilibrado | 93 | 7.7 | 129.92 | 300.1 | 90.5 | 285184 | 1.95 | 10.02 |
| Alta calidad | 59 | 4.91 | 203.67 | 466.7 | 153.6 | 345579 | 2.11 | 13.17 |
| Cinematográfico | 53 | 4.4 | 227.35 | 516.6 | 162.9 | 359768 | 2.09 | 20.38 |
