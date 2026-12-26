# Placilla 1891 · Human Motion System

## Cambios físicos de V0.5.1

El desplazamiento horizontal alimenta la cadencia. Se toman ocho muestras entre 31,5 cm por detrás y 42 cm por delante, cada 10,5 cm. La variación de altura ajusta el máximo de zancada y la flexión. Se interpola la base con la media del corredor en función de la marcha. La pelvis se integra en altura absoluta con velocidad objetivo acotada a ±1,46 m/s y un límite adicional de alcance. Este límite geométrico puede prevalecer sobre la velocidad objetivo.

Cada pie mantiene ancla, orientación, objetivo, fase, tiempo de contacto y última cota. El balanceo anticipa relieve y limita la caída del objetivo. Si la distancia al eje supera 49 cm por unidad de escala se activa un paso de recuperación de unos 140 ms. La suela se verifica después del skinning. La corrección global residual conserva límites en vuelos y apoyos extremos. Las tolerancias y los resultados están en el informe.

La respiración integra fase para evitar discontinuidades al cambiar la fatiga. La clavícula acompaña al giro, el codo y la muñeca tienen desfase respecto al paso y los objetivos manuales tienen prioridad por lado. El parpadeo separa cierre de apertura, con 73 ms de cierre y 143 ms de reapertura. Las once expresiones comparten interpolación y un ajuste asimétrico de cejas. El lenguaje facial es procedural.

Se retocaron las dos primeras secciones de la prenda superior, la unión del hombro, la influencia del hueso hem y la expansión del faldón. La prueba de aristas detecta todavía cruces durante flexión profunda. Los personajes invisibles utilizan ángulos directos y los lejanos reducen su frecuencia. La firma y la fase permanecen en el estado motor al cambiar de cámara. Las reservas y el cansancio de una rutina son locales a la sesión de exploración.


## Uso del estudio

Entra por Diagnóstico → Laboratorio NPC → Animation Studio. Selecciona una de las 24 copias. Prueba Caminar con Saludar, elige Subida y compara el apoyo con y sin Foot IK. Para observar los ojos elige Quieto, Conversar y Rostro. En el panel de mirada, el control manual desactiva el seguimiento. Para inspeccionar una rodilla, activa Esqueleto, selecciona knee1 y muestra los pesos. Los colores cálidos indican mayor influencia del hueso.

La reproducción tiene pasos de 1/60 s y un ciclo de 360 pasos. Pausa conserva el instante, +1 cuadro ejecuta un paso y Reiniciar deja la escena en pausa al inicio. El ritmo cambia el reloj del ensayo. La velocidad de locomoción cambia la distancia por segundo. Alternar una acción libre conserva la mezcla. Cambiar de personaje, superficie, detalle, utilería o modo reconstruye el ensayo. Los controles de movimiento permanecen en memoria y nunca llaman al guardado. El editor de identidad anterior conserva su propia acción explícita de aplicar.

Comparar coloca V0.4 a la izquierda y V0.5.1 a la derecha. La primera usa animateHuman y la segunda motion. Comparten identidad, cadencia de render, vista y desplazamiento. La comparación es más fiable en plano porque las posiciones laterales difieren. El rig ampliado y los pesos revisados se comparten para aislar el algoritmo de movimiento. No hay interacción de la versión anterior con la utilería nueva. Comunidad usa ocho copias en LOD 1 con actividades y suelo predefinidos. Su encuadre es fijo.

## Auditoría y estructura

El esqueleto original usa +Y vertical y +Z frontal. La cadera se sitúa a 0,91 m, la rodilla a 0,48 y el tobillo a 0,092 en reposo antes de ajustar escala. Los segmentos originales se reflejan en X. El ciclo anterior rotaba ambas caderas con una onda temporal, sin medir avance. Añadía una flexión parcial y corregía todo el cuerpo con un único mínimo. El cuello compensaba parte de la inclinación. Los ojos y mandíbula tenían huesos sin seguimiento activo. La camisa y el hombro giraban sobre piezas distintas y los accesorios seguían rígidamente al tórax. No había límites sistemáticos ni articulaciones digitales.

Se preservaron nombres e índices de los primeros 24 huesos. Anatomy y Portrait añaden lid±1, brow±1, grip±1, hem y pack hasta 32. Los dos primeros pares permiten cerrar el párpado y elevar las cejas. Grip agrupa cuatro dedos por mano. Hem acorta y ensancha la falda al flexionar y pack acompaña el paso. Se redistribuyeron los pesos altos de la manga entre hombro y clavícula. La prenda y el cuerpo continúan compartiendo la misma malla. No hay detección general de colisiones entre tejidos.

## Contrato de movimiento

- BehaviorSystem, NavigationSystem y rescue conservan la autoridad sobre destinos y sucesos. NPCManager calcula velocidad objetivo, acelera y frena en desplazamientos ordinarios. Las rutas guiadas de rescate mantienen su temporización propia.
- AnimationSystem invoca motion(actor, entrada). La entrada contiene tiempo, paso, proximidad y estado. El estudio también puede proporcionar coordenadas, rumbo, función de altura, acción, expresión y objetivo tridimensional.
- HumanMotionSystem mantiene un estado motor transitorio por actor. La firma se deriva de semilla, edad aparente, proporciones y postura, sin consumir números aleatorios del terreno. Los perfiles se guardan y la fase instantánea se reinicia al recuperar. Se conservan los cuatro LOD. El sistema reduce las actualizaciones distantes en reposo, y omite la capa facial y los gestos detallados desde LOD 2. Los 84 figurantes mantienen su animación por instancias. No se convierten en agentes.
- El orden de actualización es desplazamiento, postura, pelvis y torso, mirada, piernas, brazos y comprobación de suelas. La fase avanza con distancia dividida por longitud de ciclo. El giro añade pasos cortos. La carrera reduce la fracción de apoyo y admite vuelo. La transferencia lateral y la rotación opuesta de tórax y pelvis acompañan el paso.
- Activities usa pesos exponenciales que tienden a cero al cambiar de actividad. El gesto superior puede coexistir con la marcha. Sentarse, agacharse y tareas de manipulación tienen prioridad sobre el avance libre. La transición desde el estado tendido sigue siendo aproximada. No se usan clips importados, captura de movimiento ni AnimationMixer para la nueva marcha. El cálculo procedural facilita cambiar el destino de cada pie dentro del paso.
- En campaña se utilizan, entre otros, miedo, agotamiento, refugio, rendición, auxilio, desorientación y la cercanía del jugador. El gesto de conversar representa proximidad y turnos temporizados. Los diálogos que pausan el mundo también detienen la animación. No existe análisis de voz.

## Cinemática inversa

FootIK calcula una huella independiente por lado. Guarda el punto de apoyo en coordenadas del mundo. Cuando entra en balanceo usa una interpolación cúbica hacia el destino previsto y un arco vertical. Tras detenerse se recolocan los pies fuera de la base. La longitud de ciclo se limita en función de la talla. Un cambio brusco puede forzar una recolocación de seguridad.

Se estima la pendiente en dos direcciones mediante muestras de altura. La orientación se limita y la altura objetivo se eleva hasta que el contorno de la suela evita atravesar el suelo. La pelvis baja si cualquiera de los dos objetivos excede el alcance. Con longitudes L y M y distancia d, el ángulo de flexión parte de acos((d² − L² − M²)/(2LM)) con corrección del desfase inicial de rodilla. La cadera orienta el plano de flexión y el tobillo compensa las rotaciones anteriores. Se limita la rodilla a 0,005–2,47 rad, la cadera a −2,04–1,05 en X y ±0,72 en Z y el tobillo a −1,21–1,18 en X y ±0,77 en Z.

inspectSoles transforma los vértices de la suela por los pesos reales y mide el mínimo de cada lado. Se mantiene una corrección residual global, salvo en vuelo y con intensidad inferior a uno. Con IK apagado se usan ángulos directos. Los puntos turquesa y ámbar indican objetivos de tobillo. En el estudio se evalúa la función de altura y se dibuja sobre una retícula finita, por lo que los escalones pueden diferir en sus bordes.

## Rostro y atención

GazeSystem combina seguimiento, barridos, desvíos de mirada y aproximación temporal. Distribuye el giro entre pecho, cuello, cabeza y globo ocular. El parpadeo combina escala ocular y descenso de párpado. La tabla de once expresiones ajusta altura e inclinación de ceja, apertura ocular, cabeza, mandíbula y hombros. El labio inferior acompaña a la mandíbula. La apertura de conversación sigue un ritmo sintético. No hay fonemas, músculos faciales ni morph targets. En campaña la mirada prioriza al jugador cercano o al herido en el auxilio. Otros objetivos se pueden entregar por coordenadas.

## Alcance y objetos

Props conserva banco, mesa, taza y bulto durante cada ensayo. Se modela aproximación o retirada del asiento. El objeto transportado se muestra ya en manos al iniciar su ensayo. El recipiente y el bulto siguen trayectorias prescritas de recogida, elevación y devolución. Activities resuelve el brazo con triángulo hombro-codo-muñeca, polo de codo y alineación de palma. Es una prueba de coordinación, sin agarre físico, contacto individual de dedos o inventario. Las demás piezas del pueblo no tienen todavía anclajes de uso autónomo.


En Exploración histórica y Campamento Vivo se emplean WorldInteractionSystem y HandInteractionSystem. Consulta sus documentos para las solicitudes y los límites de contacto.

## V0.13 · extensión experimental de movimiento

Se conservan el muestreo de suelo en ocho puntos, el apoyo de pies, la mezcla de acciones y la IK del motor anterior. WorldBodies ajusta la pose al aparecer o tras saltos temporales. El adaptador digital modula zancada, brazos, torso y orientación. Los cambios de velocidad aparente no alteran el tiempo de viaje ni la posición lógica. El estudio ensaya marcha y carrera desplazando la raíz sobre el terreno local.

La taza, la cuchara y la herramienta se vinculan a la muñeca. Se orientan compensando el giro del hueso. El banco acompaña la postura sentada y carece de una reserva logística propia. El carro utiliza el identificador de carga y la confirmación de llegada del registro. La actividad Entrega sí cambia el inventario, pero todavía falta pasar una unidad individual de mano a mano. Hay un agarre agrupado y pueden cruzarse los dedos, la taza y la cara. El terreno no tiene colisiones completas con el interior. Las pruebas heredadas de apoyo no miden por sí solas el error final tras cada gesto digital.
