# V0.12 · Narrativa emergente

La instalación conserva el camino 111, incluidos el Atlas anterior y su semana. Campamento Vivo 9.0 inicia world con la opción story. El archivo conserva el esquema 111 de mundo y añade edition 12. Esta marca activa el registro enriquecido y los ajustes de rutina. La selección narrativa puede ejecutarse o suprimirse sin cambiar esos ajustes.

## Flujo de datos

1. El motor resuelve una elección, una llegada, una acción o un intercambio. SocialContinuitySystem asigna un número al registro personal.
2. CausalEventSystem captura el contexto en ese instante. Cuando dos personas se encuentran, la relación se observa antes y después de contact y converse.
3. La memoria propia del agente sigue en el sistema psicológico. Las referencias de anclaje proceden de la red social. Un registro disponible al investigador no pasa a la memoria de otros NPC.
4. HumanStorySystem agrupa los registros observados. StoryDirector puntúa esas agrupaciones. La salida contiene referencias a los datos fuente.
5. StoryAtlas separa interpretación y evidencia. CinematicDirector encuadra las posiciones del motor. ReplaySystem ejecuta otra instancia al localizar un hito pasado.

El núcleo de selección es puro. El contenedor del visor añade costes de medición, cambia la cámara y puede pausar el reloj. Participar, saludar, intervenir en el ambiente y abrir otra partida son acciones explícitas. La campaña guionizada conserva su cronología propia. No existe un modelo externo de lenguaje.

## Reproducción técnica

Con Node 24.24.0 y las versiones del archivo de bloqueo, instalar con npm ci y compilar con node build.cjs. El HTML es local. El benchmark se genera en el mismo paso. Verificar con sha256sum -c SHA256SUMS. El paquete incorpora las dos semanas de ejemplo necesarias, una de cada edición, en results111 y r12/embedded.gz. No reemplazar estas muestras antes de comparar los hashes.

Run12, Proof12, replay12, bench12.py y ui12.py separan simulación prolongada, contrafactual, reconstrucción, rendimiento e interacción. Los scripts de navegador usan Playwright de Python y Chromium en /tmp/chromium. El paquete de Chromium de npm instalado permite prepararlo con node -e 'require("@sparticuz/chromium").default.executablePath().then(console.log)'. Para vídeo se necesita FFmpeg con drawtext y DejaVu Sans. Los documentos previos describen sus versiones respectivas.
