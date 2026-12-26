# Placilla 1891 · Contacto de manos · V0.5.1

## Anclajes y prioridad

CampObjects incorpora nodos de agarre en coordenadas de la pieza. El asa se desplaza con el vaso. Los dos costados del saco están a ±16,9 cm de su centro antes de aplicar la escala. La manilla sigue el pivote de la hoja y la tapa usa un punto en su borde. Los asientos emplean referencia de pelvis. La mesa funciona como superficie de depósito y la fogata como objetivo de atención.

hands transforma cada nodo del mundo al espacio del agente. La muñeca recibe un desplazamiento respecto a la palma. En el vaso este desplazamiento gira durante la elevación para permitir que baje el codo. El peso de la toma sube y baja con interpolación cúbica. Activities atenúa el gesto del lado ocupado, calcula el alcance analítico con dos segmentos y orienta la muñeca hacia el punto. El lado libre mantiene su balanceo. El hueso grip proporciona cierre conjunto de dedos.

## Acoplamiento

La trayectoria nominal conserva el origen de la pieza y su destino. Con peso de agarre de al menos 0,99, couple asigna heldBy y promedia la diferencia entre palmas y puntos. Durante el alzado se aplica una corrección máxima de 46 mm ponderada por la elevación. Se recalcula sobre la trayectoria nominal para evitar deriva acumulada. Al depositar, la corrección se extingue y se libera la unión. La puerta y la tapa se rigen por su bisagra o eje. El vaso y el saco mantienen la misma identidad de malla durante los ciclos.

## Medición y límites

measure usa el punto local de muñeca (−0,012 × lado, −0,087, 0) m, convertido a coordenadas del mundo, y mide la distancia euclidiana al anclaje tras el ajuste. Se registra una muestra por mano con peso de al menos 0,99. No incluye el intervalo de acercamiento ni demuestra contacto de cada falange. Las métricas de exercise usan una caja de la utilería del estudio, con otra definición y sin equivalencia directa con la distancia al anclaje.

La unión es cinemática. No modela fuerza, fricción, masa libre, colisión de dedos ni caída de objetos. En el modo lejano del mundo se suprime el ajuste de manos más allá de 22 m. Los gestos del estudio individual siguen usando Props. La cadena completa de traslado se observa en Exploración histórica y Campamento Vivo.
