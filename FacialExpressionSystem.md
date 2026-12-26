# Cara y expresión · V0.13

DigitalFace.js genera una superficie en coordenadas faciales locales. Una sección de contorno variable y campos de relieve modelan nariz, arco de cejas, pómulos y mandíbula. El color por vértice aproxima variaciones de piel. Piezas curvas representan iris, pupila y reflejos. Los párpados y labios se deforman por código y el cabello agrupa filamentos en bandas. En planos próximos se perciben separaciones y simetría. Faltan dentición articulada, una cavidad oral completa, globo ocular anatómico y dispersión subsuperficial.

DigitalHumanSystem.state calcula sonrisa, temor, tristeza, esfuerzo, fatiga y atención. La apertura de boca responde además al turno estimado de habla. En prepare cada canal converge con factor 1 − exp(−k·dt), k de 20 para apertura y 4 para el resto. El parpadeo depende del tiempo, la identidad y la paciencia. Durante el sueño los ojos se cierran. El gesto no es una lectura clínica.

Para aislar el efecto, usa a Rosa con luz de ventana y compara Neutral, Alegría, Preocupación y Cansancio. Las capturas p0, em3, em4 y em9 se guardan en r13. Los preajustes de sorpresa y desconfianza combinan canales existentes. No crean emociones nuevas en el agente.
