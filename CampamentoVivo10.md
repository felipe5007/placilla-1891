# Campamento Vivo 7.0 · Mundo conectado

El laboratorio abre con 96 personas. En Configurar ensayo elija tamaño, semilla, detalle y escenario. Iniciar un mundo nuevo reemplaza la sesión sin guardar. Hay dos territorios para 9, 24 y 48 y cuatro para 96. Un sector es un control opcional de 9 o 24. El escenario aislado bloquea desplazamientos entre regiones. Las personas en tránsito solo cuentan una vez.

| Ensayo | Procedimiento |
|---|---|
| Cotidiano y jornada libre | Mantenga el observador fijo. Use pausa, avance de 60 s o aceleración. Las pruebas prolongadas se ejecutan con Trial10 |
| Intercambio y escasez | Compare intercambio, escasez y sin entradas en el visor de depósitos |
| Visitas | Eleve la preferencia de viaje mediante el escenario visitas. Observe la red |
| Clima | Compare automático, lluvia, noche y controles manuales |
| Cooperación entre regiones | En el modo cotidiano, seleccione un portador y siga el lote hasta que otro habitante ayude a recibirlo |
| Interrupción | Cierre el camino del portador, guarde, recupere y vuelva a abrirlo |
| Detalle mixto | Elija adaptativo. Seleccione una persona lejana antes de promoverla con Seguir |

Una demostración reproducible parte de 96, semilla 0 y cotidiano. Avance un minuto y seleccione a Jacobo Morales, ID 42. Su carga 71 sale de Bodega hacia Quinta. El cierre o el cambio ambiental pueden alterar la hora de entrega. El ejemplo se localizó en los resultados de la simulación. La lógica no contiene una orden para Jacobo.

## Versiones anteriores

# Campamento Vivo 6.0 · Guía

Abra Population Lab bajo el resumen lateral. Elija población, modo, cupos, recursos, frecuencia, distribución, detalle gráfico y semilla. Reiniciar inicia otro ensayo y descarta lo no guardado. En el modo completo todos los sectores montan a sus ocupantes. El modo adaptativo empieza con una sola escena física. La separación inicial modifica la presión del espacio en las posiciones que pasan controles de colisión. Las opciones Modesto y Alta capacidad son ajustes experimentales.

Arrastre la escena para girar y use la rueda para acercar. WASD desplaza el punto de mira. Vista libre recentra. Use el selector para leer la ficha en cualquier sector y Activar y seguir para visitarlo. Seleccione Grupo repetidamente para recorrer los encargos activos. Pausa, velocidad y el avance de 30 segundos operan sobre el reloj simulado. La velocidad solicitada se limita si la máquina tarda demasiado.

Pruebe con 96, avance 30 segundos y abra NPC Life Observer para la persona 24. Observe la memoria antes de activarla. Consulte después Transiciones, Mapa de densidad, Abastecimiento y Transcripción. La activación no inventa episodios que faltan en L3. Todos los indicadores de este modo son visuales. Para los experimentos sociales de la versión anterior vuelva al menú y seleccione Campamento Vivo 5.1.

## Antecedentes

# Campamento Vivo 5.1

Abre el HTML local con WebGL 2. El acceso directo a Sociedad inicia 24 agentes. El botón de población cambia de escenario y reinicia el reloj. Con nueve, abre el desplegable Society Observer. Para conservar un estado usa Guardar antes de cambiar de población y vuelve al mismo tamaño para recuperarlo.

| Escenario | Condición inicial |
|---|---|
| A · Desconocidos | Sin relaciones previas. |
| B · Comunidad | Vecindad ficticia por procedencia común o, si no hay coincidencias, faena manual previa. No supone amistad. |
| C · Información fragmentada | Se distribuyen antecedentes de cinco estaciones. La percepción puede corregirlos. |
| D · Cooperación múltiple | Se rebaja el umbral de incorporación y se abren entre tres y seis puestos según demanda. |
| E · Congestión | Se cierran fogata, silla y barril y se eleva la sed. No se usa para el comparativo principal. |
| F · Continuidad comunitaria | Hasta cuatro equipos de tres, con revisión social cada dos segundos. Permite observación prolongada. |
| G · Sociedad libre | Reglas ordinarias. El jugador puede dejar correr el reloj sin intervenir. |

El selector requiere **Reiniciar escenario**. Los controles posteriores afectan futuras decisiones. El presupuesto social se expresa como intervalo simulado de 1 a 9 segundos, sin garantizar un tiempo máximo de CPU. La pausa entre avisos se ajusta de 5 a 90 segundos. El límite simultáneo es de 1 a 12 equipos. Los inspectores de psicología, cognición y población conservan sus controles de rasgos, necesidades, caja de bloqueo, clima, semilla, capacidad y paso motor.

Para un ensayo dirigido elige D, espera un compromiso, comprueba un requisito pendiente y retira al responsable. El relevo depende de que aparezca otra persona disponible. Un plazo agotado también es un resultado válido. Para observar reenvíos libres escoge G sin más modificaciones y filtra los reenvíos. La frecuencia cambia según la semilla, población y paso de animación. No hay garantía de reproducción temporal exacta al mover la cámara o alterar el paso.

## Benchmark local

El segundo HTML abre automáticamente una medición de 15 segundos o más. Mantén la pestaña activa y el tamaño fijo. Al terminar selecciona **Exportar JSON**. Para comparar nueve agentes, cambia la población y pulsa **Medir 15 s**. Se registra el tamaño real del búfer, sombras, antialias, motor WebGL, fotogramas, llamadas, triángulos, centros de agentes dentro del frustum, tiempos de simulación y animación, envío a render y muestras. Los centros no descuentan oclusiones. El envío de CPU no mide el tiempo de GPU. No compares un ensayo en pausa con uno activo. El motor limita el tiempo recuperado tras cada fotograma lento.

Los diálogos, avisos y resultados se leen sin sonido. La voz sintetizada no es necesaria. En exploración, T permite interactuar cerca de un agente, G guarda y L restaura. La cámara del laboratorio no controla al personaje.
