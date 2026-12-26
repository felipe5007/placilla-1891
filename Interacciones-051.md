# Placilla 1891 · Interacción con el mundo · V0.5.1

## Entradas

En Exploración histórica el jugador aparece a cinco metros de la primera fila. Avanza desde el punto inicial y rodea las mesas. Los nueve participantes son agentes del mundo, identificados internamente del 14 al 22. Los demás continúan bajo las reglas previas. La campaña de cinco perspectivas mantiene sus rutinas y su señalización. Las estaciones están desactivadas allí, incluidos los obstáculos mediante el predicado de NavigationSystem.

En Diagnóstico → Laboratorio NPC → Campamento Vivo se crean nueve copias independientes, con el terreno de TerrainManager y la misma fábrica de estaciones. El panel permite seguir una actividad, repetir solo la selección cuando acaben las otras, interrumpir, reiniciar, cambiar la velocidad, pausar y avanzar un paso. Para ver los dos interlocutores elige Diálogo A. La primera persona usa el hueso de la cabeza y oculta el cuerpo observado. La vista libre permite recorrer el espacio sin colisiones. La rueda controla el radio y el arrastre, el ángulo. El cronómetro usa subpasos de 1/30 s. Los intervalos largos se recortan a 0,35 s antes de multiplicar por el ritmo.

## Contrato operativo

NPCManager cede el control de estos nueve cuerpos a createInteractions mientras camp.active sea verdadero. Se evita una segunda escritura de movimiento desde BehaviorSystem. Es una rutina determinista con estaciones asignadas. Para una solicitud externa, detener antes la repetición automática del agente mediante el filtro solo, esperar a que esté libre e invocar request. El filtro restringe nuevos comienzos y respeta las acciones en curso.

```js
const camp = world.npcs.camp
camp.request({ id: 14, kind: 'routine', station: 0 })
camp.cancel(14)
const job = camp.jobs[0]
console.log(job.status, job.stage, job.last, job.st.owner)
```

Una solicitud aceptada devuelve true. Una segunda petición mientras esté reservada devuelve false. Cada índice se asocia a un solo agente. Los usos alternativos son move con point de dos coordenadas locales del mundo a tres metros o menos del agente, observe y pose con posture del repertorio de Activities. El movimiento de prueba incluye regreso al origen. La conversación requiere solicitar ambos puestos. Están pendientes las colas entre agentes intercambiables y la selección arbitraria por proximidad.

| Estación | Agente | Secuencia física |
|---|---|---|
| 0 | 14 | Orientar, sentarse en banco, descansar y levantarse |
| 1 | 15 | Llegar al bebedero, tomar el vaso de la mesa, inclinar y devolver |
| 2 | 16 | Agacharse, tomar el saco con ambas manos, transportar dos metros y depositar. En el ciclo siguiente invierte el recorrido |
| 3 y 4 | 17 y 18 | Esperar al interlocutor, alternar gesto y escucha, separarse |
| 5 | 19 | Aproximarse a la fogata, descansar de pie y reducir fatiga |
| 6 | 20 | Agarrar manilla, entreabrir y cerrar la hoja |
| 7 | 21 | Sentarse y levantarse de la silla |
| 8 | 22 | Levantar y reponer la tapa del barril |

## Estados y recuperación

Disponible → Solicitada → En preparación → En ejecución. Al liberar, last conserva Completada, Interrumpida o Fallida. El puesto queda disponible. owner identifica la reserva y used el uso efectivo. Las cancelaciones de una carga esperan su depósito seguro. Un fallo de aproximación inicia recuperación después de siete segundos. Un límite global de 32 segundos rescata el puesto y restablece la utilería. Ese último recurso puede producir una recolocación visible ante un bloqueo excepcional. El diálogo puede expirar si falta la pareja.

Cada avance comprueba la navegación local con radio de 22 cm, el desnivel y la separación entre participantes. Los desplazamientos usan aceleración y frenado. La escena está preparada para recorridos cortos y despejados. Faltan búsqueda de rutas alternativas, prevención general de choques con el jugador y adaptación automática del mobiliario a cualquier cambio de talla realizado después de construir el mundo. El asiento utiliza una referencia de pelvis. La puerta tiene un arco de 0,135 rad y no sirve de acceso a un interior. El vaso no contiene fluido simulado. Las estaciones son una reconstrucción experimental.

## Comprobación

testCamp mide reservas, mallas, apoyos del saco, edad de las tareas y error manual. probe fuerza una obstrucción, solicita acciones y comprueba la recuperación. long recorre el bucle de la escena principal sin dibujo. Las evidencias están en proof. Los contadores son por persona, por lo que cada diálogo completo suma dos terminaciones.
