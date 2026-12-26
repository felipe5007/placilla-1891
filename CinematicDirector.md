# Cámara y documental

Elija un habitante y un plano en Campamento Vivo 9.0. La dirección automática encuadra la actividad de la persona seleccionada. Prefiere el interior, el interlocutor o el recorrido según la situación. El modo documental elige una historia del archivo y muestra hasta cinco instantes verificables en orden temporal. Las copias están detenidas. Los cambios de jornada aparecen en el subtítulo. La secuencia avanza tras 8,5 segundos por hito, más el cálculo de la copia. Se puede avanzar o volver antes.

El sistema utiliza posiciones interpoladas, orientación del cuerpo y altura del terreno. El plano de conversación mira hacia el punto medio de la pareja. Primera persona oculta el cuerpo del observado en ese plano. La cámara libre desactiva las decisiones de encuadre. Arrastrar también devuelve el control manual.

Se prueban segmentos de visibilidad contra aproximaciones de suelo, alojamiento, cubierta, fogón y otros cuerpos. La cámara puede variar el ángulo y suaviza desplazamientos cortos. Los cambios bruscos de sujeto o de interior usan corte. El método no resuelve toda la geometría del decorado. Persisten oclusiones cerca de muros, puertas y grupos. La cámara no mueve actores.

El vídeo se obtiene con film12.py y video12.py a partir del HTML verificado. Cuatro muestras por segundo en los segmentos móviles y retención de fotogramas para lectura. Codificación a 24 FPS. Las horas de los saltos están rotuladas. El vídeo no mide el rendimiento del navegador.

## V0.13 · cámara y participante

Selecciona un habitante y síguelo. El modo automático elige interior, pareja, seguimiento o plano medio y alterna con reacciones. El director prueba ángulos, muestrea diez puntos de cada segmento y penaliza obstáculos y cuerpos. La aproximación exponencial cede ante saltos grandes u oclusiones. WorldLandscape oculta parte de la vivienda cuando la línea de visión invade sus muros. Es un corte escenográfico. No corrige el trazado lógico de los caminos. Quedan cruces de techos, cuerpos cortados y cambios bruscos al cambiar de objetivo.

La cámara libre desactiva el seguimiento. Documental y Story Atlas usan los registros de V0.12. Para localizar la entrega, carga Ver semana, busca 214 y abre C214. El vídeo cambia de seguimiento a pareja manteniendo el reloj. La semana precalculada se carga después y se identifica con un rótulo.

En Observador invisible se puede activar una visita. W y S desplazan, A y D giran. Vista del visitante cambia la cámara. El saludo requiere proximidad de hasta tres metros e interviene en el mundo. La figura local no se añade al censo ni persiste. El cuerpo puede quedar fuera de la primera persona y no se garantiza el acceso físico a puertas. La observación de interiores se realiza con el seguimiento y el corte de fachada.
