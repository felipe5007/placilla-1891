# Placilla 1891 · Reconstrucción histórica experimental

## Recorrido

Abra el HTML sin servidor. Entre por Campamento Vivo 8.0 o por Exploración histórica y «Explorar sociedad histórica». Ambos accesos conservan la misma instancia en memoria al salir al menú. Guarde antes de cerrar la página. El valle narrativo clásico sigue su propio reloj. Las cinco perspectivas permiten observar otros habitantes ficticios mediante un acceso desde su introducción. Los oficios seleccionados son analogías y no representan al protagonista.

## Arquitectura

WorldStateManager mantiene ambos contratos. El argumento hist activa el esquema 110, HumanTimeCalibrationSystem y la presentación de época. En el 100 siguen disponibles las decisiones anteriores. El registrador social sólo recibe actividades terminadas. La percepción usa otra tabla. El inventario y los viajes siguen a cargo de ResourceNetworkSystem y TerritorialTravelSystem. WorldLandscape aplica las geometrías de HistoricalDesign. WorldBodies fija prendas al tórax sin sustituir la malla ni la semilla. HistoricalInspector consulta el mundo vivo y los registros de HistoricalReconstructionSystem. Cada referencia conserva la lista inversa de elementos.

La ficha de archivo y el contenido de ficción se presentan en vistas distintas. El texto de una fuente es una síntesis editorial, nunca una cita. Las clases A a E califican afirmaciones concretas. Un hecho de clase A no autentica su puesta en escena. Una clasificación D puede llevar referencias de contexto que no documentan la existencia del personaje.

## Reconstrucción

Desde la raíz extraída, con Node, npm y acceso a dependencias, ejecute en orden

```sh
npm ci --no-audit --no-fund
node build.cjs
sha256sum -c SHA256SUMS
npm test
node run9.cjs cases11
bash matrix11.sh
bash full11.sh
node run9.cjs baseline11 >data11/base.jsonl
node run9.cjs audit11 >data11/words.json
python report11.py
```

matrix11.sh requiere Bash. El script full11.sh amplía dos controles a 24 h. Para verificar el ZIP, coloque checks11.sh junto al archivo y ejecute bash checks11.sh. El control heredado admite cambios en la longitud del guardado por telemetría y compara el resto. Para recrear las capturas instale Playwright para Python, disponga de Chromium en /tmp/chromium o adapte shot11.py y ejecute film11.py, gallery11.py, plates11.py y video11.py. Este último usa FFmpeg y DejaVu Sans. El benchmark usa bench11.py. Los tiempos de procesador y fotogramas dependen del entorno.

Las pruebas de las versiones previas están en proof. Los resultados nuevos están en data11. Los laboratorios clásicos conservan sus documentos anteriores. Para restaurar use el laboratorio de la versión correspondiente. Se comprueban identidad, referencias de trayecto, existencias, cocina, oficio y referencias básicas de transcripción. No se certifica la integridad frente a ediciones arbitrarias del archivo.
