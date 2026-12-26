# Placilla 1891 V0.13 · Verificación complementaria de E y L

El adjunto de la segunda solicitud y pedido13.txt son idénticos (SHA-256 21ce53c57058f4c5d9e1464f41a28bd1d28ac1ff2bb4d26807e7454ce2091a9e). Conservamos los 17 entregables tal como se produjeron. Se repitió npm ci, node build.cjs y sha256sum -c SHA256SUMS en un entorno limpio, con coincidencia de los dos HTML. El informe y JSON originales reflejan la primera evaluación. En esta revisión se probaron específicamente los dos puntos siguientes.

## L · Visibilidad simultánea comprobada en tres vistas

96 habitantes, semilla 0, instante inicial de Posta, Equilibrado. Comparación del búfer RGBA de 751 × 688 píxeles con la misma escena después de ocultar una sola raíz de personaje, restaurándola antes de probar la siguiente. Dos renderizados sin cambios dieron cero píxeles diferentes en las cinco vistas. El recuento incluye ropa y accesorios unidos al cuerpo. No demuestra visibilidad completa de cada silueta.

| Vista | Raíces que cambian la imagen | Mínimo de píxeles diferentes por raíz |
|---|---:|---:|
| Libre | 23 | 0 |
| Regional | 23 | 0 |
| Elevada | 24 | 340 |
| Lateral | 24 | 435 |
| Opuesta | 24 | 596 |

En libre y regional el índice 18 no aportaba píxeles. Para aproximar lateral, entra en Campamento Vivo 10.0, detén el reloj, selecciona Posta e Ir a región. Arrastra la imagen 105 píxeles hacia abajo y después 240 hacia la derecha y 52 hacia arriba en una ventana de 1240 × 810. Las capturas muestran la interfaz real. El indicador original sigue contando proyecciones.

## E · Apoyo comprobado en recorrido controlado, naturalidad aún parcial

En la misma implementación digital probamos cuatro identidades, 0, 1, 3 y 6, a 1,28 y 3,44 m/s en la función de terreno original h. Trayecto recto desde (2,−4), seis segundos a 60 pasos/s, primer segundo excluido de medición. El desnivel entre extremos de altura muestreados fue de 0,465 y 0,471 m respectivamente. Son entradas de prueba impuestas sobre una copia, sin medir FPS ni una elección espontánea.

En pies.json gap mide la distancia absoluta del punto más bajo de la suela al terreno y fixed el desplazamiento de un mismo vértice de la suela entre muestras consecutivas de apoyo. Ambos máximos fueron inferiores a 0,001 mm en los ocho ensayos. Es el resultado de la fijación cinemática sobre el terreno matemático. ankle sigue el tobillo. sole registra la posición variable del mínimo, que puede saltar entre talón y punta, por lo que su desplazamiento no mide deslizamiento. No se demuestra contacto durante la fase aérea, giros, cargas o aceleración de reloj, ni coincidencia exacta con el terreno triangulado de pantalla.

## Reproducción

En una copia limpia de las fuentes, instala las dependencias como indica el informe y coloca la carpeta anexo junto a build.cjs. Desde esa raíz ejecuta node run9.cjs anexo/pies y python anexo/visible.py con Playwright y Chromium en /tmp/chromium. La segunda prueba expone las referencias de representación en una compilación temporal para medir los píxeles, restaura WorldObserver.js y reconstruye ambos HTML verificando sus hashes. No se modifica ninguna decisión. Las capturas y resultados locales se sobrescriben al repetir.
