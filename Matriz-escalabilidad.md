# Matriz de escalabilidad

Cortes acumulados con semilla 0. Las tasas de tareas, fallos, interrupciones y encargos corresponden a una persona por hora simulada. Necesidad alta es el porcentaje de tiempo por encima de 0,9 para al menos una de las tres necesidades físicas muestreadas. Los huecos indican datos sin medición equivalente.

| Versión | N | Modo | Bienes | Horas | Tareas | Fallos | Interrupciones | Encargos | Necesidad alta % |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|
| 0.8.1 | 24 | full | original | 1.0 | 298.25 | 2.375 | 35.208 | 0.875 | — |
| 0.8.1 | 24 | full | original | 6.0 | 298.292 | 2.576 | 35.743 | 0.583 | — |
| 0.8.1 | 24 | full | original | 24.0 | 296.431 | 2.734 | 37.288 | 0.552 | — |
| 0.9 | 9 | adaptive | scaled | 0.167 | 294.667 | 0.667 | 2.667 | 6.0 | 32.22 |
| 0.9 | 9 | adaptive | scaled | 1.0 | 292.333 | 0.667 | 4.667 | 4.444 | 29.54 |
| 0.9 | 9 | adaptive | scaled | 6.0 | 291.556 | 0.722 | 4.926 | 3.778 | 30.23 |
| 0.9 | 24 | adaptive | scaled | 0.167 | 244.75 | 2.25 | 36.75 | 1.5 | 72.5 |
| 0.9 | 24 | adaptive | scaled | 1.0 | 255.458 | 2.708 | 33.417 | 0.625 | 75.22 |
| 0.9 | 24 | adaptive | scaled | 6.0 | 257.389 | 2.528 | 37.542 | 0.576 | 76.12 |
| 0.9 | 24 | adaptive | scaled | 24.0 | 257.691 | 2.491 | 37.665 | 0.562 | 76.09 |
| 0.9 | 24 | full | scaled | 0.167 | 278.25 | 3.25 | 29.5 | 1.25 | 72.78 |
| 0.9 | 24 | full | scaled | 1.0 | 289.25 | 3.625 | 35.208 | 0.75 | 77.07 |
| 0.9 | 48 | adaptive | fixed | 0.167 | 261.125 | 1.125 | 18.375 | 0.75 | 55.83 |
| 0.9 | 48 | adaptive | fixed | 1.0 | 263.062 | 1.021 | 59.396 | 0.354 | 71.88 |
| 0.9 | 48 | adaptive | scaled | 0.167 | 262.25 | 1.125 | 18.375 | 0.75 | 36.25 |
| 0.9 | 48 | adaptive | scaled | 1.0 | 268.292 | 1.354 | 16.708 | 0.312 | 57.04 |
| 0.9 | 48 | adaptive | scaled | 6.0 | 269.469 | 1.264 | 18.771 | 0.288 | 58.82 |
| 0.9 | 48 | full | scaled | 0.167 | 275.125 | 3.0 | 35.25 | 0.875 | 74.62 |
| 0.9 | 48 | full | scaled | 1.0 | 286.25 | 3.333 | 35.625 | 0.646 | 77.2 |
| 0.9 | 96 | adaptive | fixed | 0.167 | 238.562 | 0.562 | 37.375 | 0.25 | 63.0 |
| 0.9 | 96 | adaptive | fixed | 1.0 | 240.302 | 0.729 | 98.406 | 0.062 | 79.48 |
| 0.9 | 96 | adaptive | scaled | 0.167 | 242.125 | 0.562 | 9.188 | 0.375 | 18.14 |
| 0.9 | 96 | adaptive | scaled | 1.0 | 246.115 | 0.677 | 8.354 | 0.156 | 40.32 |
| 0.9 | 96 | adaptive | scaled | 6.0 | 246.873 | 0.632 | 9.385 | 0.144 | 43.06 |
| 0.9 | 96 | adaptive | scaled | 24.0 | 247.01 | 0.623 | 9.416 | 0.141 | 43.47 |
| 0.9 | 96 | full | scaled | 0.167 | 278.375 | 3.5 | 32.75 | 0.688 | 74.18 |
| 0.9 | 96 | full | scaled | 1.0 | 288.802 | 3.094 | 35.188 | 0.542 | 76.79 |

## Variabilidad de una hora

Modo adaptativo con dotación proporcional. Semillas 0, 17, 71 y 103. Son rangos observados, sin inferencia estadística.

- 9 personas, de 285.78 a 292.33 tareas y de 3.556 a 4.444 encargos por persona y hora.
- 24 personas, de 252.08 a 258.71 tareas y de 0.583 a 1.000 encargos por persona y hora.
- 48 personas, de 266.62 a 269.92 tareas y de 0.292 a 0.500 encargos por persona y hora.
- 96 personas, de 245.32 a 246.94 tareas y de 0.146 a 0.250 encargos por persona y hora.
