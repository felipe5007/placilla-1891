# Contrato territorial de actividades · V0.10

El nuevo laboratorio aplica la misma lógica temporal a todas las personas. L0 representa seguimiento prioritario o modo completo. L1 es actividad local de menor prioridad. L2 indica tránsito o interacción distante. L3 mantiene registros individuales remotos, sin aproximar el resultado mediante estadísticas grupales. La versión 6.0 conserva su antiguo nivel agregado. El cuerpo y la malla se actualizan según visibilidad y distancia independientemente de la elección funcional. El banco Node ejecuta una muestra de pose cada segundo para L0 y L1. En modo completo todas las personas pertenecen a L0.

## Diferencias respecto de V0.9

PopulationScheduler.batch adelantaba el reloj en lotes de dos o cinco segundos. plan elegía entre cinco opciones, sin coste físico de fila. complete aplicaba el efecto y aumentaba el total aunque no hubiera estado en un puesto. Solo L2 tenía conversaciones simplificadas y memoria de tres actividades. Los grupos dependían de tickSocial de un mundo residente. Por eso los 31 encargos completos y 15 adaptativos de 48 habitantes no eran equivalentes. La V0.10 conecta la población con un contrato compartido y conserva el modo anterior para consultar sus pruebas.

| Acción | Requisito y duración simulada | Resultado y posible fallo |
|---|---|---|
| Agua | Una unidad y un turno, tres plazas, 7 s | Reduce sed. Se devuelve la unidad si cancela |
| Comer | Una unidad, tres plazas, 10 s | Reduce hambre. No se consume al cancelar |
| Reposo | Hasta cinco plazas cubiertas, 18 s | Reduce fatiga y mejora bienestar. El cierre impide nuevas admisiones |
| Revisión | Material, dos plazas, 11 s | Reduce deber y consume material |
| Observar | Sin reserva, desplazamiento local de hasta 8 s | Modifica actividad y deja experiencia |
| Conversar | Dos disponibles a menos de 2,5 m, 5 s | Cambia relación, memoria y necesidad social. Puede transmitir un dato pertinente |
| Visita, regreso, exploración, búsqueda | Camino abierto y plaza al salir, duración por distancia y velocidad | Cambia posición y conocimiento local al llegar. El cierre mantiene el estado |
| Transporte | Lote único y espacio en destino | La llegada no entrega automáticamente el recurso |
| Recepción | Ayudante disponible y aproximación. Trabajo de 7 s | Una incorporación de saldo, dos contribuciones y relación. La ausencia de ayuda deja el lote pendiente |

Las colas ordenan solicitudes y asignan plazas físicas. Los umbrales de cancelación combinan 26 s y hasta 38 s según paciencia. Un déficit de saldo elimina una opción del conjunto local. Durante una tarea el cambio de nivel no altera el reloj de fin. Al resolver se evalúa la experiencia con affect, salvo que el encuentro ya la haya generado. La consolidación puede resumir hechos repetidos. La espera, la lluvia y los desplazamientos modifican necesidades. No se generan diálogos retroactivos.

La equivalencia exigida es entre los dos modos territoriales, no con toda la ejecución de HumanCognitiveSystem de V0.9. La manipulación fina, los turnos de interacción con objetos articulados y los equipos de hasta seis siguen en los laboratorios clásicos. En V0.10 la finalización depende de posiciones y contrato, no de una prueba de contacto de la mano.

## Documentación previa

# Tres controles de detalle

| Nivel de simulación | Procesamiento | Límites |
|---|---|---|
| 0 | Utilidad, memoria, necesidades, conversación, cooperación, navegación, manos y cuerpo originales | Paso lógico de 50 ms y presentación del laboratorio en pasos de 100 ms |
| 1 | Mismo motor, intervalo de decisión multiplicado por 1,55 y actualización psicológica espaciada | Pose aproximadamente cada 200 ms excepto contactos |
| 2 residente | Sigue en el mundo físico, decisión ×2,45 y pose aproximadamente cada 500 ms | Puede seguir formando equipos. Se relaja la alineación de la mirada antes de usar objetos |
| 2 remoto | Lotes cada 2 s. Necesidades, motivos, actividades temporizadas, encuentros por cercanía y efectos episódicos de descanso, bebida y comida | Sin ruta física ni planificación de equipos en el sector sin activar |
| 3 | Lotes cada 5 s. Prioridad común por sed, hambre y cansancio, con saldo de bienes y finalización por persona | Sin desplazamiento, redes nuevas ni recuerdos individuales detallados en ese lapso |

La representación agregada conserva los registros nominativos. Sigue teniendo coste lineal por lote. Los agentes del tercer nivel carecen de psicología completa durante esa fase. Los puestos de atención remotos se aproximan mediante acceso local sin fila física. El nivel agregado cubre solo una parte de la especificación.

El orden de prioridad favorece a la persona seguida, a quienes conversan o trasladan objetos y a residentes cercanos. Se conserva una ventaja de rango por nivel anterior y durante los primeros cuatro segundos. Es histéresis blanda. La selección puede imponerse y el cupo estricto puede causar cambios más rápidos. Al promover, se contabiliza el tiempo pendiente y se respeta el fin programado del objetivo remoto. Después interviene el motor normal. La cámara cambia de sector. Las personas permanecen en su posición local. El sector visitado queda residente para no romper contactos, filas y encargos. Volver a alejarse reduce frecuencia pero no libera sus esqueletos ni restaura L3.

La malla usa los cuatro LOD con histéresis de HumanCharacterSystem, caché por personaje y cámara. La calidad controla resolución y distancias. Las poses dependen de la actividad y del nivel de simulación, con excepciones para manos. El laboratorio utiliza sombras de contacto económicas y descarte de Three.js. No se implementó instanciación de cuerpos con huesos únicos, atlas nuevo ni prueba de oclusión por píxel. El contador en cuadro mide proyección del centro, no visibilidad efectiva.
