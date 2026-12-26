# Proyectos y reanudación · V0.7.1

La responsabilidad habitual distingue suministros, reposo y revisión. Los proyectos combinan dos resultados distintos, Revisión con Suministros o Reposo con Revisión. Una etapa pendiente añade 0,052 y otra ya cumplida aporta 0,03 adicional. Se admite cualquier orden. Tras completar ambas se esperan 80 segundos para iniciar otro ciclo. La rutina es flexible y depende de las opciones que el agente pueda evaluar.

planLater conserva hasta cuatro intenciones por agente con clave, motivo, recurso o persona, prioridad, estado y plazo. Se excluyen auxilio inmediato, alejarse, observar y aceptar una invitación. Un intento interrumpido queda disponible tras 7 s, o 12 s si ya existía. Caduca a los 180 s desde su creación. La prioridad es 0,09 + 0,065 × perseverancia. Con sed superior a 0,88 o cansancio superior a 0,94 el aporte conjunto se reduce a un cuarto. El motor puede elegir independientemente la misma tarea antes de que se active el bono. La disponibilidad y los costes dependen del arbitraje y de la percepción. No se aparta un recurso mientras la tarea está aplazada.

resume marca la reselección de la clave. resolve exige éxito para cerrarla como cumplida. Los últimos 12 cierres conservan su desenlace. Las identificaciones I1, I2, etc. son locales a cada persona. La reanudación reinicia la tarea desde el estado físico disponible. No se restaura una pose intermedia por el mero hecho de retomar.

## Preferencias

La estimación inicial por alternativa es neutra, con duración de 10 s. Cada resultado conserva signo reciente, tasa (éxitos+1)/(intentos+2), familiaridad hasta diez intentos y media móvil de duración con peso 0,16. Un fallo añade rechazo de 0,08 durante 18 s. Cada tres muestras se avanza 14 % hacia 2 × tasa − 1 si el cambio supera 0,008. La utilidad usa 0,09 × preferencia y descuenta 0,0015 por segundo estimado hasta 30 s. La familiaridad resume exposición. No hay un mapa aprendido de cada segmento de ruta ni proyectos con dependencias arbitrarias.
