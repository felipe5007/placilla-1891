# HumanSocialSystem · V0.8.1

La simulación representa decisiones de personajes ficticios. No atribuye conciencia, diagnósticos, costumbres verificadas ni testimonios a personas históricas.

## Flujo

1. PerceptionSystem observa estaciones y personas mediante orientación, distancia y oclusión. El acceso a una estación sigue sometido a ResourceCoordinationSystem.
2. HumanPsychologySystem conserva disposiciones, necesidades, episodios, planes y creencias. Cada alternativa de DecisionSystem suma un término social inspeccionable en la fila de utilidad.
3. HumanSocialSystem procesa encuentros efectivos, noticias y comprobaciones. El agente tiene una sola responsabilidad de equipo activa. Una necesidad crítica reduce el incentivo de cumplirla.
4. CollectivePlanningSystem acredita acciones desde el cierre satisfactorio de HumanCognitiveSystem. Los episodios y la cronología personal conservan compromisos y desenlaces. CommunityDynamicsSystem examina la red dirigida y genera el diario a partir de hechos del modelo.
5. SocietyObserver, PopulationAnalytics y los observadores de prueba consumen registros sin dirigir la simulación ordinaria. Los botones de intervención sí cambian el estado.

## Frecuencias y límites

La lógica avanza cada 50 ms simulados. La percepción depende de fase y distancia. En la prueba de población se animan todos los agentes cada 100 ms. En el laboratorio el paso motor se puede cambiar. El mantenimiento social se ejecuta cada 3 s por defecto, el análisis de círculos cada 30 s y la revisión del decaimiento aproximadamente cada 45 s. Los contactos se almacenan en tablas dispersas por identificador. La selección oral usa personas percibidas, la posición actual y avisos vigentes. La lista de candidatos se ordena después de descartar datos redundantes para el receptor.

El modo de campaña conserva la dirección narrativa. En Exploración histórica y Campamento Vivo se activa el controlador autónomo. Las 84 figuras ambientales se mantienen separadas de las 24 identidades. El viajero usa el identificador −1. El jugador puede conversar sin convertirse en requisito de activación.

## Alcance

No hay un planificador general de lenguaje ni razonamiento colectivo ilimitado. Los cargos dependen de roles ya disponibles en el motor. Los avisos breves y las invitaciones a colaborar son interacciones lógicas de proximidad. No todas tienen una actuación corporal exclusiva. El tiempo agregado de conversación no incluye el tiempo hipotético de leer cada aviso.
