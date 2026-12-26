# Placilla 1891 · Sistema de personajes y articulaciones

## Integración

NPCManager conserva 24 objetos de comportamiento. Recibe una fábrica por inyección y por defecto usa human(scene, id, perfil, lod, modo). La identidad se genera en Identity.js mediante un generador independiente del terreno. Un perfil tiene semilla uint32, morfología, pelo, edad, tono, prenda, desgaste, humedad e inclinación. El botón de nueva identidad usa crypto.getRandomValues. El editor cambia parámetros en una copia. Al aplicar, replace libera las geometrías y el esqueleto anteriores y conserva el objeto lógico, sus coordenadas, su ruta y estado.

Los perfiles locales usan placilla.humans.4 seguido del ID. La ranura placilla.camp.v4 guarda un arreglo appearances en paralelo con party. Al continuar se reconstruye cada identidad desde la semilla y los valores editables validados. El perfil de la partida prevalece al restaurar. No hay migración automática de la ranura v3.

AnimationSystem pasa el estado de movimiento a animateHuman. No se introducen decisiones de IA en los generadores. Los estados de la campaña siguen en BehaviorSystem y rescue. La variante clásica queda en village.js y se instancia en una escena auxiliar para el laboratorio. Las 84 figuras de valley.js usan perfiles de Crowd.js y seis lotes instanciados. Conservan balanceo, escala, filtros de distancia y reducción a una fila por bando en Rendimiento. No usan la jerarquía de los 24 agentes.

## Geometría y superficie

Anatomy.js define rig y geometry. La unidad es el metro. El eje vertical es Y y el frente apunta hacia +Z. Los perfiles se describen en el espacio de reposo con filas de altura, semianchos, centro y hueso o mezcla. Tailor.js triangula, calcula normales y crea atributos de posición, color, acabado, índices y pesos de piel. Los parámetros de la ropa y el cuerpo comparten hombros y cintura. Se generan por separado y se combinan en una sola geometría indexada. Se omiten superficies ocultas. Anatomía es una vista de volúmenes en ropa base. No existe un cuerpo desnudo completo bajo el abrigo.

Portrait.js desplaza el cráneo por campos suaves para pómulos, nariz, arcos y cuencas. Hay geometría para párpados, iris, pupilas, labios, orejas y vello. El perfil de la mandíbula, anchura y proyección nasal son independientes. Edad influye en pigmentación y pliegues. Los niveles lejanos omiten detalles. La escala de estatura es nominal, antes de sumar el sombrero y las variaciones de proporciones.

El material cercano usa MeshStandardMaterial, rugosidad y metalicidad por vértice, grano de tela en coordenadas de reposo y color degradado por desgaste, humedad y polvo. El cuero, la madera y el metal son interpretaciones mediante color y respuesta a la luz. No se cargan mapas normales ni texturas fotográficas humanas. Los niveles 2 y 3 usan Lambert. El modo Materiales fija una paleta por componente. El clima no modifica todavía el estado de humedad en tiempo real.

## Jerarquía de 24 huesos

| Cadena | Función |
|---|---|
| pelvis → spine → chest → neck → head | raíz, flexión y compensación cervical |
| head → jaw, eye-1, eye1 | labio inferior, barba y globos oculares |
| chest → clavicle±1 → shoulder±1 → elbow±1 → wrist±1 | dos cadenas de brazo y mano |
| pelvis → hip±1 → knee±1 → ankle±1 → foot±1 | dos cadenas de pierna y pie |

El sufijo identifica el signo del eje X en reposo. Cada vértice usa uno o dos pesos efectivos en los cuatro canales estándar. Las mangas y los pantalones mezclan la influencia de huesos contiguos. Los dedos siguen la muñeca. Las clavículas actúan como padres de los hombros. Las piezas de equipo y el tocado tienen sujeción simplificada. No hay huesos digitales ni simulación de tela.

Cada cambio de LOD sustituye geometría y material manteniendo el mismo esqueleto. La caché es local al personaje y se llena bajo demanda. El margen de histéresis es ±8 % sobre 3,25 / 9 / 22 m en normal y 2,15 / 6 / 15 m en Rendimiento. El descarte original sigue en 68 / 32 m. La transición es discreta y puede reconocerse al observar las manos o el rostro.

Para el contacto, se transforman los vértices de ambas suelas con applyBoneTransform y la matriz de mundo. La pelvis compensa la separación mínima respecto a h(x,z). Tendido comprueba toda la malla. Las faldas largas usan flexión y zancada más cortas. Es un apoyo global y un pie puede quedar elevado. El marcador del laboratorio corresponde al punto mínimo del actor real. No hay cinemática inversa por pie.

## Continuidad hacia V0.5

Para introducir clips, conservar los nombres de Bone, el espacio de reposo y las claves de identidad. Reemplazar el cálculo de rotaciones en animateHuman por un AnimationMixer antes del cálculo de contacto. Para poses importadas hará falta retargeting y validación del eje local. Añadir objetivos de expresión por LOD con topología estable, pesos periorales y control de párpados. La mandíbula actual no desplaza todas las mejillas. El orden de los vértices cambia con prendas y LOD, por lo que un único morph global no sirve para todas las combinaciones.
