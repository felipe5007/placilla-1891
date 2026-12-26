# Navegación colectiva · 0.6.1

NavigationSystem conserva el índice de obstáculos, el control de pendiente y A* ponderado. Prueba visual directa de trayecto en muestras de 16 cm, rejilla de 45 cm, factor heurístico 1,14 y presupuesto de 1.050 extracciones. En replanificación incorpora posiciones ajenas y puede volver a probar solo con geometría estática.

HumanCognitiveSystem.walk anticipa 27 cm del avance. La distancia de alerta es de 66 cm en marcha general, 54 cm en aproximación social y 62 cm con carga. Prueba ambos lados, conserva lado mientras persiste la proximidad y descarta un paso que reduzca una separación inferior a 51 cm. No resuelve cápsulas de extremidades ni predice trayectorias completas. El transporte conserva su eje y puede quedar bloqueado.

Se anota la causa probable al medio segundo de inmovilidad. A los 0,85 s se busca otra ruta. Se vigilan también tramos sin progreso durante seis segundos. Tras agotar el presupuesto se libera el recurso y se deja constancia del fallo. La prueba D inyecta cuatro rutas opuestas y dos paredes en una escena reiniciada para aislar el movimiento. Ver proof/cases.json. No se desplazan agentes instantáneamente durante el cruce.
