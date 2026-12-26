import refs from './refs'
export const roles = [
  [
    'Soldado balmacedista',
    'Manuel · tipógrafo de Santiago',
    'Te enrolaste por lealtad al presidente. Tu hermano trabaja en el puerto y hace meses que no escribe.',
    2,
    4,
    'Recoge la carta de tu hermano',
    'Manuel, llegó esto de Valparaíso. El sobre está abierto, pero la letra es de tu hermano.',
    'La carta dice que tu hermano está con el Congreso. Hay una dirección al dorso.',
  ],
  [
    'Soldado congresista',
    'Ramón · obrero salitrero',
    'Viniste del norte con una libreta de jornales. Prometiste anotar a los compañeros que no volvieran.',
    3,
    5,
    'Busca la nómina del campamento',
    'Ramón, falta un nombre en la lista. Mi hijo se vino con nosotros y nadie lo ha visto.',
    'Conoces el apellido. Anotas el nombre del muchacho al margen.',
  ],
  [
    'Personal sanitario',
    'Elena · voluntaria del puerto',
    'Aprendiste a cuidar enfermos junto a tu madre. Queda poca tela limpia y ya llegan los primeros heridos.',
    1,
    6,
    'Recupera los lienzos de la carreta',
    'Elena, quedaron sábanas en la carreta. Tráelas antes de que se llene el puesto.',
    'Entre los lienzos encuentras una camisa con iniciales bordadas.',
  ],
  [
    'Corresponsal de guerra',
    'Julián · aprendiz de imprenta',
    'Tu editor quiere una crónica antes del anochecer. Ayer perdiste tu cuaderno al bajar de la carreta.',
    0,
    7,
    'Recupera tus apuntes junto a la casa',
    'Don Julián, le guardé el cuaderno. Si va a escribir, cuente también lo que pasa aquí abajo.',
    'La humedad ha corrido la tinta. Apenas se leen tres nombres.',
  ],
  [
    'Habitante civil de Placilla',
    'Clara · vecina de la quebrada',
    'Tu padre salió al amanecer a buscar la yegua. Habían acordado dejar una señal si el camino se cerraba.',
    0,
    8,
    'Busca la señal de tu padre',
    'Clarita, su padre pasó hace un rato. Mire el poste junto a la bandera, ahí dejó algo.',
    'Un pañuelo azul atado al poste. Tu padre tomó el camino del puesto de socorro.',
  ],
]
export const sites = [
  [
    -3,
    10,
    'Rosa',
    'Mi marido salió ayer con la carreta. Dejé la puerta sin tranca por si vuelve.',
  ],
  [
    2,
    -10,
    'Inés',
    'Aquí recibimos a todos. Si encuentra a alguien en el camino, avíseme.',
  ],
  [
    2,
    12,
    'Tomás',
    'A mí me enseñaron a respetar al presidente. Mi hermano piensa distinto.',
  ],
  [
    -2,
    6,
    'Eusebio',
    'Trabajaba en el norte. Pensé que en el puerto se acababa el viaje.',
  ],
  [5, 9, 'Baúl de campaña', 'Hay sobres doblados entre las mantas.'],
  [-6, -9, 'Caja de nóminas', 'La última hoja tiene manchas de barro.'],
  [-5, 2, 'Carreta', 'La lona todavía guarda el olor del viaje.'],
  [-8, 1, 'Baúl de la casa', 'Alguien dejó papel y lápiz bajo una piedra.'],
  [5, 5, 'Poste de la bandera', 'Una tira de tela se agita en el poste.'],
  [
    -2,
    -3,
    'Mateo',
    'Soy Mateo. ¿Puede quedarse un momento? No alcanzo a ver el camino.',
  ],
  [3, -16, 'Puesto de socorro', 'Un tablón sobre dos cajones sirve de mesa.'],
  [
    -6,
    -15,
    'Bandera del valle',
    'Desde aquí se distinguen los dos campamentos.',
  ],
]
export const titles = [
  'I　Un país dividido',
  'II　Placilla',
  'III　Chile contra Chile',
  'IV　Sobrevivir',
  'V　El silencio',
]
let link = (u, t) =>
  '<a target="_blank" rel="noopener" href="' +
  (typeof u === 'number'
    ? 'https://www.memoriachilena.gob.cl/602/w3-article-' + u + '.html'
    : u) +
  '">' +
  t +
  ' ↗</a>'
export const sources = refs
  .map((u, i) =>
    link(
      u,
      [
        'Armada de Chile · Batalla de Placilla',
        'Biblioteca Nacional · La Guerra Civil de 1891',
        'Memoria Chilena · Concón y Placilla',
        'Memoria Chilena · Archivo de imágenes',
        'Academia de Historia Militar · Placilla',
      ][i],
    ),
  )
  .join('')
export const exhibits = [
  [
    '01　La ruptura',
    'El Congreso se negó a aprobar el presupuesto y otras leyes periódicas. Balmaceda prorrogó las del año anterior. Los opositores desconocieron su autoridad y la Escuadra se alzó. Las versiones de los protagonistas se pueden contrastar en estos textos.' +
      link(97027, 'Ejecutivo · Proclama del 7 de enero') +
      link(95827, 'Congreso · Manifiesto a bordo de la Escuadra') +
      link(refs[1], 'Biblioteca Nacional'),
  ],
  [
    '02　Los mandos',
    'Estanislao del Canto encabezó al ejército congresista. Emilio Körner, su jefe de Estado Mayor, intervino en el empleo de las reservas. Los generales Orozimbo Barbosa y José Miguel Alcérreca dirigieron fuerzas leales a Balmaceda y murieron en Placilla. Ninguno de los diálogos del juego se les atribuye.' +
      link(refs[4], 'Academia de Historia Militar') +
      link(refs[2], 'Memoria Chilena'),
  ],
  [
    '03　Del río a las alturas',
    'Tras la batalla de Concón del 21 de agosto, el ejército del Gobierno ocupó alturas que dominaban el valle de Peñuelas. El 28 comenzó el combate de Placilla. La ficha breve de Memoria Chilena menciona dos días entre batallas. Aquí se prefieren las fechas de las efemérides de la Academia.' +
      link(refs[4], 'Cronología militar') +
      link(refs[2], 'Síntesis de la Biblioteca Nacional'),
  ],
  [
    '04　Cartografía y vestuario',
    'El plano de archivo muestra el campo de batalla. El croquis de la tecla M comprime distancias e inventa la ubicación de las casas y los puestos. Las guerreras, correajes y gorros son aproximaciones de época. Sus colores no identifican unidades. Compara las tiendas y prendas con la vista de campamento de Concón.' +
      link(116699, 'Plano · Biblioteca Nacional, MC0002231') +
      link(refs[3], 'Álbum de Concón y Placilla'),
  ],
  [
    '05　Fotografía · contenido sensible',
    'Esta imagen de archivo muestra personas muertas. El escenario virtual omite esa representación explícita.<details><summary>Mostrar fotografía de Placilla</summary><img alt="Consecuencias del combate" src="data:image/jpeg;base64,PHOTO">Emilio Hagnauer según ficha FB-005557. Archivo Fotográfico, Biblioteca Nacional de Chile. Patrimonio cultural común.</details>' +
      link(68904, 'Ficha de la fotografía'),
  ],
  [
    '06　Voces y memorias',
    'Ismael Valdés Vergara escribió desde su posición de secretario general de la Escuadra. Contrasta su relato con las reminiscencias de Víctor José Arellano y la postura presidencial. Son lecturas externas. Los encuentros del juego son ficción.' +
      link(8230, 'Valdés Vergara · Última jornada contra la dictadura') +
      link(8231, 'Arellano · Reminiscencias de un ex-tercerano') +
      link(97027, 'Balmaceda · Proclama'),
  ],
  [
    '07　El desenlace',
    'La victoria congresista fue decisiva. La Armada registra 1.115 muertos y 2.500 heridos en el ejército vencido y 2.070 bajas entre muertos y heridos en el vencedor. Balmaceda dejó el poder y murió el 19 de septiembre. Comenzó una etapa de predominio parlamentario.' +
      link(refs[0], 'Armada de Chile') +
      link(refs[1], 'Biblioteca Nacional'),
  ],
]
