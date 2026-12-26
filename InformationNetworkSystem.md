# Comunicación contextual · V0.8.1

En V0.8 una confirmación visual eliminaba el mensaje de la bandeja usada para retransmitir. Además, casi todos los interlocutores próximos conocían los mismos puestos. La prueba dirigida podía construir una cadena aunque las jornadas libres no mostrasen reenvíos.

## Ciclo de una noticia

1. Una estación entra en el conocimiento individual mediante evidencia. Los antecedentes sin observación no generan un aviso directo. La noticia conserva recurso, estado, instante observado, vigencia y trayectoria.
2. Se puede hablar durante una conversación efectiva o emitir un aviso breve ante alguien percibido recientemente, a menos de 2,6 m. Se excluyen interlocutores ya en conversación y transporte. En el segundo canal se puntúan espera visible, objetivo compartido, agua, indisponibilidad, noticia retenida, cooperación, sociabilidad, preferencia, distancia y fatiga. Una puntuación superior a 0,36 permite competir por un turno de aviso. El emisor espera 22 s por defecto y el receptor tiene una pausa de 8 s para este canal.
3. El receptor descarta datos sin ventaja de antigüedad superior a 12 s. No se cambia su conocimiento al modificar un objeto distante. Se acepta solo si la confianza informativa alcanza 0,2 y la certeza resultante alcanza 0,22. Cada salto multiplica la certeza anterior por 0,55 + 0,42 × confianza. La primera parte de 0,98. Estos coeficientes son reglas de simulación.
4. La bandeja afecta decisiones hasta verificación, sustitución o vencimiento. Una copia de procedencia conserva el dato recibido incluso tras confirmarlo. Una discrepancia al verificar lo retira y el agente actualiza su observación. La copia guarda la hora original, no se rejuvenece. No se reenvía si el destinatario aparece en la cadena. Se limitan las trayectorias a cuatro personas y la vigencia a 65 s. El canal autónomo exige dos segundos desde recepción para reenviar la copia. La conversación ordinaria permite difundir el mismo aviso vigente a más de una persona distinta.
5. El motor pondera la disponibilidad comunicada con ±0,065 × certeza. El registro de uso requiere que el recurso elegido todavía tenga el mismo ID de mensaje. El cambio de prioridad compara esa elección con las demás retirando solo ese término. Las creencias y penalizaciones permanecen iguales. No representa una simulación completa sin comunicación.

La comprobación directa refuerza el crédito de esa fuente para datos. Una discrepancia antigua penaliza menos que una reciente. No se presume mala fe. No hay retractación en cascada ni garantía de consistencia después de nuevas observaciones posteriores. Los avisos breves generan texto en pantalla y transcripción, sin sincronización labial dedicada.

Las trazas de pruebas libres conservan mensajes, hora de adquisición, recorrido, certeza, estado previo de antigüedad, noticia utilizada y alternativa. Los experimentos construidos se guardan por separado. Un aviso confirmado o recibido no equivale a un cambio de actividad.
