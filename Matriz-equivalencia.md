# Equivalencia funcional por semilla

Las primeras nueve parejas son las previstas en Protocolo10.md. Las tres últimas amplían el análisis con 24 personas repartidas entre dos regiones. Cada fila representa una hora y compara ambos modos. Tareas y segundos de espera están normalizados por persona y hora. Llegadas, entregas y recepciones entre residencias son totales de cada corrida. Las poses son llamadas reales de animación de Three.js sin rasterización, no fotogramas. En el control de una región todos reciben pose incluso en adaptativo.

| N | Regiones | Semilla | Tareas/p·h | Espera s/p·h | Llegadas | Entregas | Entre residencias | Poses adaptativas | Poses completas | Igualdad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 24 | 1 | 0 | 289.79 | 493.21 | 0 | 0 | 0 | 86400 | 86400 | Sí |
| 24 | 1 | 17 | 287.21 | 515.21 | 0 | 0 | 0 | 86400 | 86400 | Sí |
| 24 | 1 | 71 | 311.0 | 374.0 | 0 | 0 | 0 | 86400 | 86400 | Sí |
| 48 | 2 | 0 | 252.96 | 363.62 | 495 | 79 | 51 | 88138 | 172800 | Sí |
| 48 | 2 | 17 | 247.1 | 393.48 | 530 | 80 | 51 | 91935 | 172800 | Sí |
| 48 | 2 | 71 | 263.15 | 218.9 | 723 | 72 | 38 | 83118 | 172800 | Sí |
| 96 | 4 | 0 | 213.89 | 414.4 | 1838 | 277 | 226 | 80790 | 345600 | Sí |
| 96 | 4 | 17 | 213.03 | 412.69 | 1924 | 343 | 257 | 79090 | 345600 | Sí |
| 96 | 4 | 71 | 211.89 | 293.95 | 2842 | 314 | 251 | 69436 | 345600 | Sí |
| 24 | 2 | 0 | 199.92 | 56.58 | 483 | 132 | 83 | 37336 | 86400 | Sí |
| 24 | 2 | 17 | 206.75 | 83.5 | 453 | 103 | 74 | 39464 | 86400 | Sí |
| 24 | 2 | 71 | 212.29 | 55.92 | 664 | 148 | 70 | 32841 | 86400 | Sí |

La firma SHA-256 cubre el estado funcional serializado, incluidos el historial reciente y los contadores acumulados. Se omiten costes, foco, nombres de modo, niveles, sus cambios y clasificación física o abstracta. La firma no demuestra que dos trayectorias no hayan divergido durante un instante intermedio. No se contrasta igualdad de expresión facial o de contactos. El archivo de experimentos conserva ambas firmas y las diferencias por indicador.

En V0.9 las dos ramas resolvían actividades distintas. En V0.10 comparten el mismo contrato individual y separan la pose de la lógica. Es una solución de consistencia con coste cognitivo lineal por tick y búsquedas locales. No demuestra equivalencia con el antiguo modelo físico ni ahorro por agregación psicológica.
