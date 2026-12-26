# PLACILLA 1891 · Coordinación 0.6.1

El bucle de HumanCognitiveSystem.js acumula intervalos lógicos de 50 ms. Despacha turnos, actualiza necesidades, consulta los sentidos según vencimiento y ejecuta el plan. Después, HumanMotionSystem y el módulo de manos verifican el contacto. El resultado del uso se decide al recuperar la postura. Los objetos se liberan al cerrar la actividad. Cambiar la frecuencia del motor puede cambiar el instante de verificación.

Cada elección abre una participación con uid secuencial dentro de la partida. Aceptar una invitación también abre una participación. El diálogo se cuenta por participante. El anfitrión y el invitado conservan uid distintos y una solicitud común. Un turno tiene otro identificador. Se puede cruzar trace por uid, npc, request y peer. El registro global mantiene hasta 2.048 eventos y descarta bloques de 256. Cada NPC retiene 32 entradas. Los totales siguen acumulándose. Para una captura íntegra conectar adapt.observe antes de avanzar y guardar externamente cada entrada.

## Transición y extensión

En exploración los 24 ejecutan el ciclo completo. En campaña, NPCManager protege personajes principales, rutas de rescate y fases 2 y 3. En los demás casos el personal secundario alterna paseo y observación según energía y cercanía. El evento control señala el cambio. Se conserva la energía al suspender. La campaña no ejecuta colas ni traslada el mobiliario del laboratorio. F3 distingue el recuento autónomo.

Para 0.7, cognition().adapt admite utility(id, objetivo, valor) y observe(evento). Un proveedor externo puede mantener temperamento, afectos y preferencias por id, y derivar memoria episódica, semántica y autobiográfica desde eventos significativos. profile, memory y relationships se reservan como puntos de extensión. No hay almacenamiento psicológico implementado. Un futuro proveedor deberá versionar sus datos y devolver utilidades finitas y deterministas.
