# Luz y materiales · V0.13

WorldLandscape conserva el reloj y la meteorología. La luz hemisférica y la principal varían con el cielo. CinematicLightingSystem añade contraluz, acabado de superficies y detalle regional. La niebla escala con la visibilidad. WorldObserver ofrece exposición y ángulo de visión. El estudio separa siete tratamientos de luz del reloj real.

| Perfil | Escala lineal del búfer | Factor de distancia LOD | Mapa de sombras |
| --- | --- | --- | --- |
| Rendimiento | 0,65 | 0,66 | Desactivado |
| Equilibrado | 0,85 | 1 | Desactivado |
| Alta calidad | 1 | 1,28 | Activo |
| Cinematográfico | 1,18 | 1,7 | Activo |

Se emplean materiales rugosos, variación procedural y sombras de contacto aproximadas. Los perfiles altos activan sombras filtradas de 1024. La exposición y el mapeo de tonos no restituyen detalles sin geometría. No se implementaron iluminación global, trazado de rayos, texturas dérmicas escaneadas ni desenfoque óptico. En la noche se pierde lectura en cabellos y ropa oscura. El tiempo de envío WebGL no mide la duración física del trabajo de GPU.
