# Recursos y turnos · 0.6.1

Un puesto corresponde a una posición física exclusiva. Las plazas simultáneas de agua se configuran entre 0 y 2 y las de reposo entre 0 y 3. Una taza o una silla individual siempre tiene capacidad uno. Los puestos 3 y 4 pertenecen al ensayo clásico. El saco y sus dos mesas comparten una reserva indivisible.

Cada estación mantiene id, i, name, enabled, added, group, owner, expires, used, usedEnd, item, capacity, queue, mean y uses. La utilidad consulta el mapa conocido del agente. La estimación parte de 10 s por usuario y se ajusta al liberar con 18 % de peso para el último servicio, incluyendo aproximación. La cola notifica su posición. La lista de alternativas depende de cada observador.

Solicitud → pendiente o concedida → aproximación → ocupación → uso → recuperación → liberación. Una solicitud duplicada con ticket vivo se bloquea. Un puesto retirado rechaza solicitudes y cancela pendientes. Si alguien lo usa, el objeto permanece hasta terminar la manipulación. La prioridad ordena la llegada menos hasta 1,8 s por necesidad, con desempate por id. Pasado ese margen nadie recién llegado puede adelantarse. Esto no garantiza acceso si se cancela, cambia el recorrido o se alcanza el límite de 120 s.

La fila intenta anclas separadas 92 cm y variantes laterales. Cada cambio de puesto recalcula un trayecto. Ante tres intentos sin salida se espera donde se logró llegar hasta el siguiente avance. Los conflictos entre dos filas no se resuelven mediante reserva global de suelo. La posición lógica puede adelantarse a la física.
