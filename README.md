# Placilla 1891 — Chile contra Chile

Simulador histórico experimental en Three.js. La versión 0.13 integra 96 habitantes ficticios, cuatro regiones, cinco perspectivas de campaña y un laboratorio de personajes digitales.

## Abrir el simulador

Descarga [Placilla-1891-V0.13.html](Placilla-1891-V0.13.html) con el botón de descarga del archivo y ábrelo localmente en Chrome o Edge con WebGL2. No requiere servidor. Elige **Campamento Vivo 10.0** para seguir a un habitante o **Digital Human Studio** para comparar modelos. La reconstrucción territorial es interpretativa.

## Material de la versión

- [Demostración de dos minutos](Placilla-1891-V0.13-demo-cinematografica.mp4) con rótulos, sin audio.
- [Comparativa visual](Placilla-1891-V0.13-comparativa.pdf) e [informe](Placilla-1891-V0.13-informe.md).
- [Experimentos](Placilla-1891-V0.13-experimentos.json), [mediciones](Placilla-1891-V0.13-mediciones.csv) y [verificación adicional de movimiento y visibilidad](anexo/LEEME.md).
- [Procedencia y licencias](Registro-de-licencias.md).

## Reconstrucción

Se utilizó Node.js 24. Desde la raíz del repositorio ejecuta

```sh
npm ci
npm run build
sha256sum -c SHA256SUMS
```

El informe detalla las pruebas y sus dependencias. Los recursos de r12 y results111 son necesarios para generar los HTML. La carpeta r13 contiene evidencias de las pruebas. El rendimiento documentado se midió con renderizado por software.
