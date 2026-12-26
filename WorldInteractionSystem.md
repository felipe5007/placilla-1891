# Interacciones · V0.6.1

En Campamento Vivo 3.0 y Exploración histórica la selección y la reserva pertenecen a HumanCognitiveSystem. La cola y el turno se delegan en ResourceCoordinationSystem desde V0.6.1. La ejecución cinemática reutiliza perform de WorldInteractionSystem con el actor y el recurso seleccionados. El ensayo clásico permanece disponible de forma aislada. Su contrato antiguo se documenta en Interacciones-051.md.

| Índice | Recurso dinámico | Condición de uso |
|---|---|---|
| 0 y 7 | Banco y silla | Llegada al ancla, postura sentada y recuperación |
| 1 y 9 | Agua y agua norte | Elevar el vaso con la palma próxima al asa y devolverlo. La segunda fuente comienza desactivada |
| 2 | Dos mesas y un saco | Agarre, traslado, cambio de extremo y posición final a menos de 1 cm del destino |
| 5 | Fogata | Permanencia en el punto de descanso |
| 6 y 8 | Puerta y barril | Contacto con manilla o tapa durante desplazamiento |

Los dos puestos sociales históricos 3 y 4 quedan como referencias espaciales del trazado. Las conversaciones se realizan por acuerdo entre dos agentes en un espacio disponible. Cada objeto admite un titular. Los registros incluyen tipo, coordenadas, referencia de aproximación, disponibilidad, propietario, estado y caducidad. La reserva vence a los 20 s más 1,9 s por metro, con máximo de 75 s. La tarea tiene límite de 80 s. La retirada durante el uso espera una salida segura y oculta el recurso después.

El motor mide la proximidad de las palmas mediante puntos de referencia de HandInteractionSystem. Se admite un máximo de 55 mm para la muestra de uso en esta versión por las diferencias de escala. Se exige además la elevación, giro o condición física de cada pieza. Es una evidencia parcial. La prueba de agarre no certifica que todos los dedos estén en contacto durante toda la acción. Los usos de vaso y saco no simulan fluidos ni dinámica libre. Una interrupción de transporte puede terminar el depósito antes de cancelar. Ante fallo definitivo el objeto vuelve al apoyo registrado. Las limitaciones de telas, escaleras y contactos de V0.5.1 persisten.
