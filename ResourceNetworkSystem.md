# Red de suministros

Los tres bienes fungibles son agua, alimentos y material de mantenimiento. Cada región tiene una dotación inicial distinta y capacidades de 110, 70 y 48 unidades. El escenario de escasez deja una unidad de agua en Posta. La dotación de ensayo es ficticia.

Cada 300 s el depósito exterior ofrece un porcentaje de la capacidad, 82 % al centro proveedor asignado y 24 % a los demás, limitado por el espacio sin comprometer. La opción sin entradas deshabilita esta regla. Una necesidad no genera existencias. Los datos de cada región separan entradas exteriores, recepciones internas, reservas de uso, disponible, carga despachada, consumo y espacio comprometido para recepción.

La carga exige una noticia de déficit, excedente local y reserva de capacidad en destino. Esa última comprobación centralizada puede rechazar una decisión tomada con información antigua. No comunica el saldo remoto al agente. Se retiran hasta siete unidades del origen y se crea un único lote asociado al portador y al destino. El portador lo conserva durante interrupciones o necesidades urgentes. Solo dos participantes presentes pueden cerrar la entrega.

Las invariantes usadas en cada control son las siguientes.

- Por región, inicio más entradas externas y recibidas equivale a disponible más reservas, consumido y expedido.
- Para toda la red, inicio más entradas externas equivale a disponible, reservado, consumido y lotes sin entregar.
- El número de unidades en lotes por destino coincide con el espacio de recepción comprometido. La cantidad expedida menos la recibida coincide con esos lotes.
- Cada reserva de uso se vincula a su turno. Nunca hay más plazas en uso que el máximo de la estación.

Las plazas cubiertas y los puestos son reutilizables. Mesas, barriles y bultos son representaciones espaciales del servicio. No se transportan individualmente muebles o recipientes ni se cocinan raciones a partir de ingredientes en este modo.
