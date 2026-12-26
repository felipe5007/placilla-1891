# Población · V0.9

La tabla mide acumulados por corte y tasas por persona y hora simulada. Las reservas y los vínculos representan el estado en el corte. Los contadores de conversación, transmisión, incorporación de grupos y entregas son eventos. Las tareas de lote están separadas de los resultados de los sectores con física. Las conversaciones de lote no se añaden como dos tareas físicas. Las necesidades altas se muestrean cada 10 s y suman tiempo por persona con sed, hambre o cansancio mayor que 0,9. No son datos clínicos.

El banco WebGL mide intervalos de requestAnimationFrame tras calentar al menos 2,5 s y registra al menos 12 s. Exporta JSON y CSV. Los costes del motor se expresan en ms por cuadro medido. El envío de render incluye preparación de escena. No es una consulta de tiempo de GPU. El heap de navegador puede estar redondeado. SwiftShader indica rasterización por software. El contador de esqueletos representa modelos montados, aunque algunos no hayan actualizado pose en ese cuadro.

El ensayo sin pantalla cronometra una de cada veinte llamadas a step. Profile9 mide todos los pasos durante diez minutos y conserva percentiles por subsistema, congestión y cantidad media de candidatos de las consultas. Incluye pasos sin actividad. Las categorías se solapan, en particular cognición, percepción, memoria y psicología. Los costes internos por subsistema son del primer sector en ese perfil, el tiempo de paso abarca todos. El tamaño serializado de una relación no equivale a la memoria residente del objeto. Las pruebas concurrentes compiten por CPU.

## Antecedentes

# Population Analytics · V0.8.1

La interfaz mantiene una muestra por segundo simulado durante 180 segundos. Exporta totales de reenvíos, relevos, noticias elegidas, sucesos, apariciones comunitarias y encargos múltiples. El paquete experimental usa adicionalmente un observador sin interfaz que no emite órdenes.

## Interpretación del CSV

Las columnas de conteo son acumuladas excepto las expresamente denominadas finales. El sufijo por_npc_h divide por población y horas simuladas. Los valores de espera y bloqueo suman segundos de todos los participantes y pueden superar el tiempo de reloj. No se suman los cortes de una, seis y 24 horas de la misma ejecución.

Se considera bloqueo una racha con j.stuck positivo en al menos cinco muestras de 100 ms. Los persistentes acumulan dos segundos o más sin recuperación entre lecturas. La variable de origen también se activa por falta de progreso, no solo por choque. Los registros adjuntos conservan comienzo, posición, identidad, objetivo, fase, turno, causa y personas en 82 cm. El campo body de la revisión identifica la obstrucción directa cuando se conoce. Los vecinos de V0.8 no prueban autoría. El campo exit informa la fase o movimiento detectado al terminar la racha. Una racha final puede estar censurada. La distancia mínima se muestrea una vez por segundo.

Las relaciones finales se cuentan por dirección. Un alta posterior al olvido vuelve a sumar al contador de creaciones. Los círculos únicos deduplican los tres IDs ordenados. Las cadenas únicas se agrupan por su mensaje raíz. Las oportunidades de ayuda, los aportes válidos y el éxito de un equipo son medidas distintas. Los encargos abandonados corresponden a cierres menos éxitos. Un reenvío elegido sigue siendo un único mensaje aunque se consulte varias veces.

## Costes

Los relojes de performance.now son tiempos transcurridos dentro de funciones, afectados por carga concurrente, compilación dinámica y recolección. thinkMs incluye percepción y parte de psicología, psyMs incluye memoria, talkMs incluye parte de información y relaciones, infoMs incluye parte de verificación. No deben sumarse como si fueran independientes. coopMs mide acreditación, no la duración de la actividad. La memoria es heapUsed del proceso Node, no memoria gráfica ni un censo de objetos vivos. Las muestras de render son pruebas WebGL distintas de las corridas lógicas.
