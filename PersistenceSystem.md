# Actualización 0.11.1

El esquema 111 guarda reloj, agenda, red, inventario, pedidos, interiores, proyectos y enlaces. Replay111 comprueba once puntos de recuperación y siete entradas inválidas. Las firmas de Days111 excluyen telemetría y presentación. El guardado de la semana se usa para continuar hasta el día 14. El modo antiguo se conserva aparte. No se reconstruyen retrospectivamente historias de 0.11. Para partidas extensas use descarga de archivo. La retención de grafos y diálogos puede superar cuotas locales.

---

## Antecedentes de versiones anteriores

# Persistencia · esquema 81

PersistenceSystem conserva el reloj, acumulador, entorno, estaciones, turnos, objetos, transformaciones, pose, necesidades, psicología, objetivos, memoria, relaciones, técnicas de trabajo, avisos pendientes, comunidades, archivo, vacantes, requisitos, acciones acreditadas, responsables, plazos y contabilidad del fondo. JSON separa estos datos de las referencias vivas de Three.js. El cargador valida primero, clona, restablece y vuelve a enlazar propietarios, interlocutores y huesos por ID.

Los espacios locales son placilla.lab81.N, placilla.explore81 y placilla.camp.v81. Se conservan las claves anteriores. No se migra automáticamente una partida de esquema 80. La campaña usa su propio progreso narrativo y no incorpora inventarios ficticios a escenas documentadas.

SnapshotCodec comprime UTF-8 mediante un diccionario LZW de códigos de 15 bits. El prefijo P81| identifica la codificación. El decodificador acepta además JSON sin comprimir. No es cifrado. El límite de expansión es 32 millones de bytes. La cuota de almacenamiento del navegador sigue dependiendo del entorno y de otros guardados. Una pestaña privada puede perderlos.

Se verifican IDs de personas y estaciones, duplicados, dirección de la trayectoria, vacantes, puestos, dependencias, estado habilitado y conservación del fondo. Los casos negativos de tests81.js manipulan saldo, participante duplicado, destinatario u origen no válido y dependencia circular. El guardado se probó con varios encargos y se reanudó el motor. La prueba de códec compara el objeto completo tras descomprimir. La recuperación comprueba igualdad social y de transcripción en el instante de restauración. La reproducción posterior del render, movimiento o planificador no tiene garantía bit a bit.

Límites por diseño. Hay hasta 16 cambios por vínculo, 120 eventos relacionales, 128 mensajes recientes globales, 32 equipos cerrados, 96 sucesos colectivos, 180 muestras de población y 32 entradas de historial por agente. El mantenimiento social recorta la transcripción a 900 al superar 1.024 y registra cuántas líneas retiró. Puede superar ese umbral entre revisiones. Los mensajes y los detalles de diagnóstico son ventanas móviles. Con la red desactivada el mantenimiento social se suspende. Las pruebas largas usaron la red activa. No existe un archivo permanente de todas las conversaciones del juego.
