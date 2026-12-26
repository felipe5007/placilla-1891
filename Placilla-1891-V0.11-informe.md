# PLACILLA 1891 · V0.11 experimental

## Dictamen

La principal mejora es distinguir la duración de un trabajo, la participación de cada persona y la formación de relaciones. El resultado es una hipótesis de vida cotidiana en un territorio pequeño. La evidencia disponible no valida una reconstrucción exacta de Placilla ni los ritmos de sus habitantes. Se mantuvo intacto el paquete previo. La copia de partida se reconstruyó con las dos huellas originales antes de editar.

## Auditoría del ritmo

Las 451.428 participaciones de V0.10 combinaban 37.726 llegadas entre centros y 413.702 cierres locales o en pareja. Una conversación duraba cinco segundos y registraba dos cierres. Las transferencias de 40.790 unidades correspondían a 5.833 recepciones. Los 14.013 reenvíos son mensajes de segunda mano o posteriores. Los 2.365 fallos provienen del contador de cancelación o reserva denegada. No se instrumentó el desglose retrospectivo por causa. Los 8.640 controles eran comprobaciones técnicas. El balance nulo expresa conservación con entradas registradas.

La función choose admitía otro viaje tras 55 segundos. La distancia local de 32 o 45,25 m permitía muchos viajes y el ciclo de reposición era de cinco minutos. El criterio de proximidad filtraba posibles interlocutores y la selección favorecía otros domicilios. El registro record se escribía en conversaciones y entregas terminadas. Ni la mera proximidad, ni un mensaje por sí solo, ni una confianza por defecto explican las 8.874 aristas. Se acumulaban contactos persistentes con 20.181 conversaciones y miles de entregas. No se ha aislado el efecto de cada cambio mediante ablación.

## Comparación con semilla cero

Mismo reloj, tamaño, centros y escenario cotidiano. Los datos de control proceden de la rama compatible con V0.10 de este paquete. La réplica con 96 reproduce los nueve valores de referencia. El total mezcla participaciones terminadas y llegadas en ambas versiones. Las celdas vacías del CSV indican campos no medidos o no aplicables.

| Versión | Personas | Horas | Total | Viajes | Viajes por persona | Entregas | Contactos dirigidos | Fallos |
|---|---|---|---|---|---|---|---|---|
| 0.10 | 24 | 1 | 4798 | 483 | 20.12 | 132 | 328 | 2 |
| 0.10 | 24 | 24 | 113910 | 7300 | 304.17 | 1122 | 552 | 167 |
| 0.10 | 96 | 1 | 20533 | 1838 | 19.15 | 277 | 1932 | 9 |
| 0.10 | 96 | 24 | 451428 | 37726 | 392.98 | 5833 | 8874 | 2365 |
| 0.11 | 24 | 1 | 24 | 0 | 0.0 | 0 | 4 | 0 |
| 0.11 | 24 | 24 | 1594 | 149 | 6.21 | 23 | 168 | 1 |
| 0.11 | 96 | 1 | 89 | 1 | 0.01 | 0 | 22 | 0 |
| 0.11 | 96 | 24 | 6329 | 601 | 6.26 | 81 | 832 | 9 |

## Jornada de 96

Se registraron 5.728 participaciones de actividad y 601 llegadas. Los 471 diálogos y 81 entregas aportan dos participaciones por encuentro. Las 2.619 pausas de observación ocupan 4,93 horas por persona y explican buena parte del total. No se deben tratar como trabajo. Hubo nueve fallos sobre 6.965 intentos registrados y cero pasos bloqueados en ruta. El contador de intentos incluye decisiones de ambos integrantes y puede incluir actividad en curso. Las reanudaciones y transferencias no forman una partición exacta del denominador.

| Actividad | Participaciones completas | Duración media en segundos | Horas por persona incluidas las incompletas |
|---|---|---|---|
| Oficio | 583 | 4067.9 | 6.883 |
| Agua | 649 | 84.9 | 0.159 |
| Comer | 301 | 1046.4 | 0.917 |
| Reposo | 352 | 1306.3 | 1.331 |
| Conversar | 942 | 480.2 | 1.31 |
| Observar | 2619 | 592.5 | 4.927 |
| Entrega | 162 | 211.0 | 0.099 |
| Sueño | 96 | 28281.7 | 7.856 |
| Cocina | 24 | 3156.8 | 0.297 |

El tiempo restante corresponde a camino, espera, cola y acceso. El JSON conserva las medias por categoría y los recuentos. Los saldos de agua, comida lista y materiales fueron cero. Se consumieron 697 unidades de agua, 301 raciones y 153 unidades de material. Se cocinaron 144 raciones a partir de existencias secas. Al cierre había siete reservadas y ninguna ración lista libre. La programación de cocina y la escasez al final de la jornada requieren seguimiento. No se ensayó autosuficiencia de varios días.

## Red interpersonal

De 9.120 pares dirigidos, 4.047 estaban en grado cero, 4.241 sólo reconocidos, 721 superficiales, 107 habituales y cuatro colaboradores recurrentes. Las 832 aristas almacenadas incluyen 272 activas en las últimas seis horas. Equivalen a 416 pares únicos con interacción bilateral. Los grados cinco y seis quedaron vacíos. La reducción del 97,3 % al 9,1 % de contactos almacenados no demuestra que la red tenga una distribución humana realista. La siguiente prueba debe observar varias jornadas antes de ajustar umbrales. La densidad con 24 habitantes difiere por el menor universo de contactos.

## Registro histórico

Se consultaron diez fichas o artículos institucionales y tres extractos indexados. El plano F9 queda pendiente. La matriz recoge {'A': 5, 'B': 5, 'C': 4, 'E': 1, 'D': 3}. La clasificación A se limita a lo afirmado documentalmente. No se han copiado fotografías nuevas. La galería compara presentaciones del motor y enlaza el contexto por separado. Las referencias y sus límites constan en HistoricalSourceRegistry.md.

## Experimentos A a O

| Prueba | Resultado |
|---|---|
| A · Tiempo | Comparación reproducida en baseline11 y Validate11. Las duraciones base anteriores se obtuvieron del código. |
| B · Red | Contactos, activos y grados en la tabla social. Sin relación significativa en 24 horas. |
| C · Rutina | 96 personas con sueño y períodos extensos de oficio. Recuperación de intención de sueño tras interrupción natural pendiente. |
| D · Imagen | Parcial. Galería comparada con descripciones F5, F7 y F14, sin cotejo del original fotográfico. |
| E · Persistencia | Igualdad funcional antes y 100 pasos después de recuperar a los 1.800 s. Cinco modificaciones inválidas rechazadas. Se corrigió y repitió el caso de selección en navegador. |
| F · Interior | Mateo Rojas dentro a 60 s y fuera a 4.800 s. El coeficiente de exposición pasó de 0,04854 a 0,00485 con la misma meteorología. |
| G · Recursos | Controles cada diez segundos. Tres saldos nulos y despensa seca trazada. |
| H · Oficios | Clara Castro inició a los 7 s y terminó a los 3.524 s. El taller utilizó materiales. |
| I · Lenguaje | 1.104 líneas revisadas por reglas. Control positivo detectado. Muestras en data11/dialog.json. |
| J · Evidencia | Cruce de catálogo y referencias sin identificadores rotos. Comparación cartográfica pendiente. |
| K · Exploración | Acceso y conservación de reloj probados en walkthrough11.py. |
| L · Acceso sin sonido | Parcial. Se accionaron contraste y tamaño y se comprobó contenido de transcripción. |
| M · Campaña | paths.cjs verificó 15 finales. npm test y controles sociales heredados se completaron. |
| N · Equivalencia | 14 firmas lógicas coincidentes por par. Control anterior Checks10 reproducido. |
| O · Autonomía | Jornadas de 24 y 96 sin órdenes a los habitantes. |

## Rendimiento y reproducibilidad

Los 12 pares de una hora cubren 24 habitantes con una y dos regiones, 48 con dos y 96 con cuatro. Semillas 0, 17 y 71. Se agregaron dos pares de 24 horas con semilla cero. Se comparó la firma del estado lógico completo, excluyendo modo, nivel, foco, gastos temporales y contadores ligados a la presentación. Todos los individuos realizan pasos lógicos en ambos modos. Estas pruebas no dibujan poses ni prueban equivalencia gráfica. En la mayoría de las horas no hubo viajes. Las jornadas largas amplían la cobertura.

| Habitantes | Sectores | FPS | p95 ms | Llamadas medias | Triángulos medios |
|---|---|---|---|---|---|
| 24 | 1 | 11.32 | 166.6 | 181 | 194131 |
| 96 | 4 | 10.54 | 216.6 | 190 | 206744 |

Chromium y SwiftShader a 751 × 688 píxeles internos. Al menos tres segundos de calentamiento y doce de medición. Con 96 habitantes se proyectaron en promedio 24.0 centros desde la cámara de inicio. Los 10,54 FPS están por debajo de los 11,65 registrados anteriormente. Con 24 se midieron 11,32 frente a 13,15. Son muestras individuales con renderizado en CPU. Más geometría y accesorios pueden contribuir, pero no hubo medición aislada por material ni prueba con GPU física.

La ejecución adaptativa sin renderizado de 96 tardó 10.55 s acumulados en el entorno de prueba, incluyendo comprobaciones y una réplica de restauración. No es comparable con una prueba que calcule poses. Ambiente y generación de parlamentos acumularon 29.4 y 14.3 ms. Los tiempos de instrumentación se superponen.

Se verificó la reconstrucción de ambos HTML. La grabación usa el HTML final identificado en data11/film.log. Las primeras escenas son vistas pausadas, con saltos controlados. La secuencia de Ricardo corre a 4× con reorientación de cámara y sin órdenes al NPC. Muestreo a cuatro cuadros por segundo de presentación y codificación a 24 FPS por repetición, sin sonido. No es un indicador de FPS. La galería emplea capturas del mismo ejecutable.

## Criterios de aceptación

22 comprobados, 14 parciales, 0 fallidos y 0 pendientes dentro del alcance indicado.

| Nº | Criterio | Estado | Alcance |
|---|---|---|---|
| 1 | Auditoría de V0.10. | comprobado | Réplica de los nueve indicadores solicitados en la jornada de control. |
| 2 | Calibración temporal. | comprobado | Pasos de un segundo, velocidades y duraciones medibles. |
| 3 | Duración significativa de actividades. | comprobado | Inicio, final y tiempo separado de los intentos. |
| 4 | Rutinas flexibles. | comprobado | Reloj, oficio, clima y necesidades intervienen en la utilidad. |
| 5 | Descanso funcional. | comprobado | Sueño y reposo separados. Interrupciones naturales aún no observadas en la corrida principal. |
| 6 | Reducción de saturación social injustificada. | comprobado | 832 contactos almacenados y sin eliminación de aristas para alcanzar una cuota. |
| 7 | Registro de fuentes. | comprobado | 14 registros con acceso y límites explícitos. |
| 8 | Clasificación de evidencia. | comprobado | 18 elementos enlazados y cinco clases. |
| 9 | Reconstrucción territorial. | parcial | Valle interpretado, plano original pendiente. |
| 10 | Escala espacial documentada. | comprobado | Escala local y distancias experimentales publicadas. |
| 11 | Vegetación contextualizada. | parcial | Analogía moderna, sin inventario botánico de 1891. |
| 12 | Arquitectura histórica. | parcial | Casa rural genérica y corredor. Sin levantamiento local. |
| 13 | Interiores habitables. | parcial | Acceso, salida, plaza y resguardo. Falta colisión completa y más usos del mobiliario. |
| 14 | Objetos históricos. | parcial | Vasijas, olla y cajas, sin inventario individual de utensilios. |
| 15 | Materiales. | parcial | Variación de color y forma. Desgaste dinámico limitado. |
| 16 | Identidades contextualizadas. | parcial | 96 fichas coherentes en las comprobaciones estructurales. Falta revisión histórica individual especializada. |
| 17 | Vestimenta. | parcial | Seis variantes funcionales de presentación, sin patrones locales cotejados. |
| 18 | Galería histórica. | comprobado | Galería en el motor y cuaderno de pares. |
| 19 | Ocupaciones funcionales. | comprobado | Seis agrupaciones con consecuencias de decisión o resultado. |
| 20 | Alimentación. | comprobado | Conversión de inventario seco y agua en porciones preparadas. |
| 21 | Transporte civil. | parcial | Carro ligado a carga. Sin animales y sin flota de carros persistente. |
| 22 | Lenguaje. | parcial | Registro escrito contemporáneo legible con cautela léxica. Sin validación filológica. |
| 23 | Conversaciones contextuales. | comprobado | Plantillas con datos locales y transcripción verificable. |
| 24 | Accesibilidad audiovisual. | parcial | Pruebas sin sonido con identificación, avisos, contraste y texto. Sin auditoría universal. |
| 25 | Museo documental. | comprobado | Doce temas y fichas ampliadas. |
| 26 | Historical Inspector. | comprobado | Selección desde el estado del personaje y catálogo navegable. |
| 27 | Historical Source Explorer. | comprobado | Consulta de las catorce referencias con límites y enlaces. |
| 28 | Auditoría de anacronismos. | parcial | Reglas léxicas y revisión manual acotada. |
| 29 | Exploración histórica integrada. | parcial | Exploración y 8.0 comparten instancia. El valle clásico sigue separado. |
| 30 | Campamento Vivo 8.0. | comprobado | Controles y autonomía verificados. |
| 31 | Persistencia. | comprobado | Guardado 110 restaurado en navegador y pruebas de continuidad. |
| 32 | Integridad de recursos. | comprobado | Tres balances y despensa seca bajo control. |
| 33 | Equivalencia funcional. | comprobado | Doce pares de una hora y dos pares de una jornada. |
| 34 | Conservación de la campaña. | comprobado | Cinco perspectivas por tres opciones comprobadas hasta etapa cuatro. |
| 35 | Reconstrucción reproducible. | comprobado | Ambos HTML verificados tras instalación limpia. |
| 36 | Ausencia de regresiones críticas. | parcial | Regresión cubierta en rutas y laboratorios. Rendimiento y colisiones siguen abiertos. |

## Alcance para V0.12

La campaña y la sociedad no comparten consecuencias narrativas. El archivo, el acceso de exploración civil y el laboratorio sí reutilizan el mismo mundo en la sesión. El cuerpo aún puede solaparse con objetos o con otras personas. No hay biología animal, control físico completo de las manos, cartografía georreferenciada ni identificación de las 96 figuras con habitantes históricos. Antes de dirigir relatos conviene registrar las interrupciones parciales, reducir repetición, solucionar la disponibilidad de comida al cierre y verificar relaciones durante varios días. Ninguna experiencia ficticia es testimonio documental.
