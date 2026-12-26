# Preparación compartida de raciones

Se necesitan dos personajes distintos. Uno finaliza un transporte de Suministros y el otro finaliza una Revisión antes del plazo de 150 s. El orden es libre. No se añade otra estación ni se omite la reserva. Las etapas se contabilizan por tarea efectivamente completada, con clave de ejecución, estación e instante. Los intentos fallidos no cuentan.

La utilidad del trabajo pendiente aumenta en 0,115 + 0,05 × responsabilidad si se cree que el recurso está disponible. Baja a 0,025 si se considera ocupado y a 0,01 ante sed o cansancio críticos. No se bloquea la selección de otras actividades ni la recuperación de intenciones personales.

El cierre exitoso produce una ración por miembro con capacidad personal de dos. En la siguiente comida se consume una unidad, se añade hasta 0,13 de bienestar y se escribe en la línea temporal. No se acredita una comida adicional por cerrar el proyecto. El resultado es inventario lógico. No se han creado platos físicos ni agarre simultáneo de la misma caja.

Las acciones de revisión aprovechan las estaciones existentes de puerta o barril. Es una simplificación del trabajo de preparar el espacio. El equipo comparte estado de cumplimiento mediante el registro de la misión. No se simula aún la entrega presencial de cada comprobante.
