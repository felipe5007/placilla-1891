# Capas de memoria · V0.7.1

| Nivel | Conservación y uso |
|---|---|
| Operativo | working conserva el encargo y su identificador. seen recuerda hasta 32 señales recientes para evitar reevaluarlas. |
| Episódico | Hasta 48 episodios. Cada tres segundos se retiran los que llevan sin acceso al menos 30 + 180 × relevancia + mínimo(60, 8 × consultas) segundos. Se guardan los 20 últimos identificadores retirados. |
| Agrupado | Hasta 48 claves de actividad o recurso, causa e interlocutor. Cuenta, primera y última fecha y lugar inicial. Desde la tercera ocurrencia se contabiliza un resumen. |
| Conocimiento | known y beliefs por estación, learn por alternativa y social por persona. Se conserva la estimación sin necesitar los detalles de cada caso. Sus dominios dependen del escenario. |
| Autobiográfico | Hasta 12 copias por relevancia superior a 0,68 o ayuda recibida. Consultables como hitos aunque el original caduque. |

Las capas pueden coexistir. Una repetición de intensidad inferior a 0,45 sin interlocutor dentro de los 240 s siguientes al último detalle individual solo actualiza el grupo. Se pierde el momento preciso de las repeticiones intermedias y sus intensidades particulares. El contador agrupado no equivale al número de grupos.

El índice se reconstruye al cambiar episodios. Privilegia la coincidencia más reciente por clave y admite interlocutor o lugar conocido como alternativa. La contribución es resultado × relevancia × 0,06. La elección y las opciones a 0,15 puntos o menos actualizan acceso, aciertos y traza de 16 referencias. Los grupos e hitos se inspeccionan aparte. No hay búsqueda semántica libre por emoción. El aprendizaje agregado puede sobrevivir al olvido del episodio.

En Psychology Lab, Memory Explorer filtra por tiempo simulado, participante, relevancia, actividad, procedencia y coordenadas. En Life Observer se ven grupos, archivo de intenciones e intercambios. La referencia a un episodio indica aporte, no que fuera decisivo. Para comprobar una inversión local véase local71.js.
