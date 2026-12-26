# Human Population System · V0.9

## Alcance

La fábrica population crea un registro Map con una referencia por identificador. Cada entrada es el trabajo cognitivo original, con referencias al actor y su perfil. Los puestos, los grupos y los mensajes se resuelven en el espacio de su sector. Para citar un puesto o un encargo fuera del sector se debe usar el par de sector e identificador local. Los identificadores de personas son globales.

El simulador comparte reloj, configuración, registro e inspección. Cada sector tiene una instancia del motor cognitivo y una planta local idéntica de hasta 24 plazas. Las coordenadas de sectores distintos no son comparables. El observador puede pasar de uno a otro, pero los habitantes no migran y las noticias no cruzan esos límites. Esta división permite acotar la carga vecinal. No comprueba la viabilidad de situar 96 personas en una calle.

## Flujo

1. La fábrica asigna semillas y biografías y comprueba la unicidad. Un actor lógico puede existir sin malla humana.
2. El planificador resuelve niveles y cada sector recibe pasos locales o acumulados. Las decisiones físicas pasan por HumanCognitiveSystem, PerceptionSystem, DecisionSystem, HumanPsychologySystem y HumanSocialSystem.
3. La reserva de existencias precede al acceso físico. La coordinación local conserva sus turnos. Las acciones abstractas operan sobre el inventario de su sector.
4. La selección activa un sector sin reinstanciar las mentes. La pantalla lee los mismos trabajos que usa el motor. Las series, los mapas de calor y el historial del observador no son recuerdos.
5. Las instantáneas recuperan referencias por ID y sector. La pantalla sustituye el mundo anterior después de comprobar la copia candidata.

La campaña conserva su dirección narrativa. En exploración se limita la frecuencia cognitiva lejana de la población original. El laboratorio anterior sigue disponible desde el menú. Las 84 figuras ambientales del mundo histórico no participan en el registro de este laboratorio.

Los agentes son modelos computacionales ficticios. Ningún perfil acredita estados mentales humanos ni testimonios históricos.
