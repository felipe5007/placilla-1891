# PLACILLA 1891 · V0.10 experimental

Abra el HTML local en Chrome o Edge con WebGL 2. Campamento Vivo 7.0 abre el mundo de cuatro regiones. Los modos previos siguen en el menú. El segundo ejecutable abre la medición gráfica. No requiere conexión para jugar.

## Reconstrucción y pruebas

Se utilizó Node 24, npm y el archivo de bloqueo incluido. Ejecute en una copia para conservar las evidencias de proof.

```sh
npm ci --no-fund --no-audit
node build.cjs
sha256sum -c SHA256SUMS
node run9.cjs Checks10 >proof/checks.json
bash matrix10.sh
bash additional10.sh
bash regress10.sh
python bench10.py >proof/browser.log
python results10.py
python report10.py
```

La instalación requiere acceso al registro o caché local. Los scripts de navegador emplean Linux y Chromium. Para preparar el binario local en /tmp antes de las pruebas de Python puede ejecutar lo siguiente.

```sh
node -e "import('@sparticuz/chromium').then(async x=>console.log(await x.default.executablePath()))"
```

Se requiere Playwright para Python y, para el vídeo, FFmpeg con drawtext y libx264 más DejaVu Sans. Ajuste la ruta de Chromium en shot10.py en otros entornos. El vídeo se regenera con python film10.py y python video10.py. Los subtítulos identifican las intervenciones, no se usan escenas externas. Las capturas originales preceden al endurecimiento de validación y al ajuste del inspector para evitar acumulación de humedad durante una pausa.

Para una prueba individual use node run9.cjs Trial10 96 0 adaptive 86400. Los parámetros son población, semilla, modo y segundos. Con 24 se usa un sector de control salvo si se pasa connected como argumento final. matrix10.sh lanza varias corridas independientes en paralelo. Cada proceso simula un mundo completo. Los tiempos de ejecución son propios del equipo y de la carga de los ensayos simultáneos.

La matriz y los controles tienen alcance territorial. Las herramientas con nombres terminados en 9, 81 y anteriores documentan la evolución del proyecto y algunas requieren recursos de sus paquetes históricos. Los scripts vigentes para esta versión son los enumerados arriba. Los nombres de los módulos históricos no se han cambiado para conservar importaciones. El ZIP no necesita contener el vídeo ni las dependencias instaladas.
