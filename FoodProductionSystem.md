# Abastecimiento e integridad

Una olla libre requiere diez víveres secos, tres aguas y capacidad para diez raciones, incluidas reservas y entradas en curso. cook vuelve a comprobar al terminar. Registra persona, momento, región, tiempo, insumos y resultado. Las raciones de la cocina registradas como entradas en el inventario heredado se desglosan como producción interna en el balance diario.

Cada centro comienza con un depósito externo limitado de 2 400 secos, 5 300 aguas y 2 400 materiales. Son parámetros de ensayo. Cada hora se revisa la disponibilidad. Por debajo del 58 % de los objetivos 130, 98 y 42 se cursa un pedido con dos horas de demora. Las entregas descuentan la reserva externa. La escasez temporal suspende entradas desde la hora 6 hasta antes de la 30. Sin entradas deshabilita reposiciones.

Balance-diario.csv permite reconciliar saldo inicial, producción, entradas, envíos, recepciones, uso y cierre. Para el total mundial se incorpora la carga en tránsito y se evita duplicar lo reservado. El registro de lotes se guarda en life.batches. La red recupera disponibilidad después del corte ensayado. El depósito no modela cultivos ni una economía regional autosuficiente.
