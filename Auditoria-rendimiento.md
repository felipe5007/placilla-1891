# Rendimiento gráfico y lógico

Una ventana por configuración en Chromium con ANGLE Vulkan SwiftShader. Software sin GPU física medida. 24 personas en un sector y 96 en cuatro. Misma escala y lienzo entre versiones. El conteo en cuadro corresponde a la muestra del instrumento. Las cifras anteriores comunicadas de 13,15 a 11,32 y 11,65 a 10,54 FPS no son controles de esta sesión. Para controlar el entorno se volvió a ejecutar el benchmark de 0.11.

| Indicador | 0.11/24 | 0.11/96 | 0.11.1/24 | 0.11.1/96 |
|---|---|---|---|---|
| size | 24 | 96 | 24 | 96 |
| seed | 0 | 0 | 0 | 0 |
| mode | adaptive | adaptive | adaptive | adaptive |
| scenario | un sector | cotidiano | un sector | cotidiano |
| regions | 1 | 4 | 1 | 4 |
| resident | 1 | 4 | 1 | 4 |
| unloaded | 0 | 0 | 0 | 0 |
| software | True | True | True | True |
| width | 751 | 751 | 751 | 751 |
| height | 688 | 688 | 688 | 688 |
| scale | 0.85 | 0.85 | 0.85 | 0.85 |
| warmup | 3049.8 | 3066.5 | 3016.5 | 3566.5 |
| frames | 115 | 87 | 127 | 117 |
| duration | 12082.9 | 12149.5 | 12066.1 | 12082.9 |
| fps | 9.5176 | 7.1608 | 10.5254 | 9.6831 |
| mean | 105.0687 | 139.6494 | 95.0087 | 103.2726 |
| p50 | 100 | 133.3 | 99.9 | 100 |
| p95 | 183.3 | 250 | 166.7 | 216.7 |
| p99 | 216.6 | 283.3 | 183.4 | 250 |
| calls | 180.5217 | 185.5287 | 57 | 60.7436 |
| triangles | 194133.6348 | 205910.069 | 177440 | 189042.8718 |
| inFrame | 24 | 24 | 24 | 24 |
| rigs | 24 | 24 | 24 | 24 |
| heap | 26000000 | 26000000 | 29400000 | 29400000 |
| simSeconds | 12 | 13 | 12 | 12 |
| worldMs | 0.0217 | 0.1046 | 0.015 | 0.0863 |
| populationMs | 0.0096 | 0.0425 | 0.0087 | 0.0402 |
| navigationMs | 0.0052 | 0.0322 | 0.0016 | 0.0154 |
| cognitionMs | 0.0017 | 0.0057 | 0.0008 | 0.0094 |
| psychologyMs | 0 | 0 | 0 | 0 |
| societyMs | 0 | 0 | 0 | 0 |
| travelMs | 0 | 0 | 0 | 0 |
| environmentMs | 0.0017 | 0.008 | 0.0024 | 0.0051 |
| animationMs | 1.6939 | 1.8966 | 1.1591 | 1.2368 |
| renderMs | 1.9417 | 2.2333 | 1.3866 | 3.1479 |
| soleSampleMs | s/d | s/d | 0.1835 | 0.2333 |
| shadowMap | s/d | s/d | False | False |
| terrainMs | s/d | s/d | 69.8 | 66.4 |
| textureMs | s/d | s/d | 31.2 | 25.6 |
| roomsMs | s/d | s/d | 1.5 | 8 |
| mergeMs | s/d | s/d | 1.5 | 3.3 |
| vegetationMs | s/d | s/d | 7.9 | 6.3 |
| buffers | s/d | s/d | 1.9 | 1.9 |
| geometries | s/d | s/d | 34 | 38 |
| textures | s/d | s/d | 25 | 25 |
| lab | s/d | s/d | 111 | 111 |
| discsMs | s/d | s/d | 0.0157 | 0.0145 |
| uiMs | s/d | s/d | 0.0701 | 0.1325 |
| resourcesMs | s/d | s/d | 0.0008 | 0 |

Los tiempos de cuadro y los de preparación se expresan en milisegundos. heap está en bytes. La media de FPS aumentó en ambos casos en esta corrida. Una ventana breve no permite aislar variabilidad ni atribuir la diferencia a una optimización específica. Una mejora de la media puede coexistir con cuadros lentos.

Se fusionaron partes rígidas de ropa, se ajustaron distancias de detalle y se redujo la frecuencia de animación en reposo. Se mantuvieron geometrías compartidas, descarte por cámara y prioridad de la persona seguida. La interfaz se refresca aproximadamente cada 350 ms. Las regiones siguen simulándose.

terrainMs incluye textureMs durante preparación. roomsMs, vegetationMs y mergeMs recogen construcción. buffers refleja el volumen instrumentado. Las sombras usan discos sin mapa de sombras. soleSampleMs mide una muestra parcial del esqueleto. No se aisló el coste por material, el sombreado de texturas ni todo el skinning. renderMs mide envío desde CPU. Las ventanas de instrumentación se solapan. Un cero puede deberse a resolución temporal. No sumar columnas para deducir tiempo gráfico. Los costes del núcleo sin dibujo se incluyen en costs de los JSON diarios. heap es una lectura puntual sujeta al recolector.

Para repetir, usar el HTML de benchmark, o compareGPU111.sh con el benchmark de V0.11 junto al nuevo, Playwright de Python y la ruta de Chromium de shot111.py. Los datos originales de ambas ventanas están en results111/base y results111.
