# Digital Human System · V0.13

Campamento Vivo 10.0 usa WorldObserver con la opción cine. WorldBodies crea el personaje a partir de j.a.p, la semilla de la partida. Anatomy y Garment construyen el cuerpo y la ropa. DigitalHumanSystem.prepare calcula objetivos antes de HumanMotionSystem. perform aplica el gesto sobre la pose y actualiza DigitalFace. El estudio utiliza el mismo adaptador en una escena aislada. El mundo queda en pausa al volver.

## Decisión de arquitectura

| Alternativa | Ventaja | Coste o limitación |
| --- | --- | --- |
| A · Procedural, elegida | Conserva las 96 semillas, el rig de 32 huesos, las acciones, Three.js y la compilación local. Cabezas y prendas modulares sin descargas. | La topología común limita siluetas. Hay generación CPU, memoria por actor y actualización de vértices en primer plano. |
| B · GLB con rig | Three.js admite una vía de importación. Con recursos de calidad se podrían tallar mejor articulaciones y expresiones. | Habría que licenciar cada modelo, incluirlo, adaptar ejes y acciones, presupuestar texturas y crear variantes. Ningún paquete fue validado. |
| C · Base artística y parámetros | Una topología común con formas de mezcla y anclajes para ropa podría conservar semillas y ganar naturalidad. | Requiere autoría y validación del mapeo entre formas, piel y rig. Falta medir memoria y deformación en los 96 perfiles. Es la opción propuesta para la siguiente revisión artística. |

## Inspección

En Digital Human Studio elige un nombre, modelo en paralelo, expresión neutra y luz de ventana. Detén la animación para comparar, arrastra para girar y usa la rueda para acercar. El panel permite ver normales, alambre y esqueleto. Sin accesorios conserva el cuerpo vestido. En r13/studio.json se registran llamadas y triángulos del conjunto del visor, sin convertirlos en una puntuación estética.

LOD 0 y 1 generan superficies faciales diferenciadas a demanda. En 2 y 3 reaparece la representación anterior. El nivel 4 corresponde a omitir la pose fuera del margen de cámara en modo adaptativo, con excepciones para seguimiento y caché. Se liberan actores lejanos. La simulación continúa. No hay fundido entre topologías. Para repetir los ensayos véase el informe.
