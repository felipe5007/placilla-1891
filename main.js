import {openWorld} from './WorldObserver'
import {openPopulation} from './PopulationLab'
import {encodeSnapshot,decodeSnapshot} from './SnapshotCodec'
import { record as socialRecord } from './HumanSocialSystem'
import { affect } from './HumanPsychologySystem'
import { replace } from './HumanCharacterSystem'
import { validated } from './Identity'
import { randomState } from './TerrainManager'
import { laboratory } from './Lab'
import { trail, road } from './Ground'
import { buildWorld } from './WorldManager'
import { weather } from './EnvironmentSystem'
import { createEvents } from './EventSystem'
import { createPerformanceManager } from './PerformanceManager'
import { transition, decodeSave } from './NarrativeSystem'
import { movePlayer, exposure } from './PlayerSystem'
let persistent = false,
  letter = 0,
  heat = 0,
  after = 0,
  march = 0,
  nextSave = 0,
  stored,
  cacheKey = 'placilla.camp.v90'
function save() {
  if (free || !active || page === 'end') return
  stored = {
    letter,
    role,
    stage,
    target,
    goal,
    record: record.slice(),
    choice,
    x,
    z,
    yaw,
    pitch,
    t,
    age,
    stamina,
    stress,
    injury,
    heat,
    after,
    march,
    appearances: actors.map((a) => ({ ...a.p })),
    party: actors.map(({ u, v, way }) => [u, v, way]),
  }
  try {
    localStorage.setItem(cacheKey, JSON.stringify(stored))
    persistent = true
  } catch {
    persistent = false
  }
  document.getElementById('continue').hidden = false
  nextSave = t + 4
}
function restore() {
  if (!stored) return
  let data = stored
  role = data.role
  start(false, true)
  if (!active) return
  ;({
    letter,
    stage,
    target,
    goal,
    choice,
    x,
    z,
    yaw,
    pitch,
    t,
    age,
    stamina,
    stress,
    injury,
    heat,
    after,
    march,
  } = data)
  record = data.record.slice()
  actors.forEach((a, i) => {
    ;[a.u, a.v, a.way] = data.party[i]
    const p = validated(i, data.appearances?.[i])
    if (p) replace(a, p)
    a.X = a.u
    a.Z = a.v
    a.until = -1
  })
  eventAt = t + 9
  nextSave = t + 4
  captionUntil = t + 3
  $('talk').textContent = 'Partida recuperada · ' + titles[stage]
}
try {
  stored = decodeSave(localStorage.getItem(cacheKey))
  if (stored?.party?.length === 24)
    document.getElementById('continue').hidden = false
} catch {}
document.getElementById('continue').onclick = restore
import * as T from 'three'
import {
  h,
  path,
  r,
  sin,
  clamp,
  PI,
  hypot,
  min,
  max,
  abs,
} from './TerrainManager'
import { roles, sites, titles, sources, exhibits } from './story'
import * as audio from './AudioSystem'
const $ = (id) => document.getElementById(id),
  canvas = $('world'),
  keys = new Set(),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(69, 1, 0.035, 450)
let render,
  world,
  actors = [],
  playing = false,
  active = false,
  page = '',
  role = 0,
  free = false,
  stage = 0,
  target = 0,
  goal = '',
  record = [],
  choice = '',
  x,
  z,
  yaw,
  pitch,
  eye,
  t,
  age,
  stamina,
  stress,
  injury,
  near,
  quiet = 0,
  step,
  breath,
  eventAt,
  captionUntil,
  low = false,
  sway = true,
  sens = 1,
  guidance = true,
  drag = false,
  exhausted = false
const dist = (a, b) => hypot(x - a, z - b)
const markerPoint = new T.Vector3(),
  events = createEvents(),
  perf = createPerformanceManager(cam)
events.on('chapter', ({ stage, goal }) =>
  record.push(titles[stage] + ' · ' + goal),
)
function resize() {
  perf.resize(render, low)
}
function build() {
  world = buildWorld(canvas, scene, cam, events, perf, low)
  render = world.render
  actors = world.npcs.actors
}
function escapeText(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}
function pause() {
  playing = false
  keys.clear()
  drag = false
  document.exitPointerLock?.()
  audio.level(0)
  window.speechSynthesis?.cancel()
  $('hud').hidden = true
}
function dialog(id, title, html, buttons, kicker = 'Placilla　 /　 1891') {
  pause()
  page = id
  $('pop').hidden = false
  let p = $('panel')
  p.innerHTML = '<small>' + kicker + '</small><h2>' + title + '</h2>' + html
  buttons.forEach(([label, fn, main]) => {
    let b = document.createElement('button')
    b.textContent = label
    b.onclick = fn
    if (main) b.className = 'main'
    p.append(b)
  })
  p.scrollTop = 0
}
let exitLab
function diagnosis() {
  dialog(
    'diagnosis',
    'Diagnóstico',
    '<p>F3 muestra los datos del último intervalo durante el recorrido. El laboratorio permite inspeccionar una copia del modelo con el tiempo detenido.</p>',
    [
      [
        'LABORATORIO NPC',
        () => {
          if (!render) build()
          if (!active) {
            const snapshot = randomState()
            world.npcs.reset()
            world.npcs.update(0.01, {
              t: 0.01,
              x: 0,
              z: 17,
              stage: 0,
              choice: '',
              low,
              dist: (u, v) => hypot(u, v - 17),
            })
            randomState(snapshot)
          }
          $('pop').hidden = true
          page = 'lab'
          exitLab = laboratory(
            actors,
            () => {
              if (active) save()
              diagnosis()
            },
            active,
          )
        },
        true,
      ],
      ['Volver', back],
    ],
  )
}
$('diag').onclick = diagnosis
$('world13').onclick=()=>openWorld('cine')
$('studio13entry').onclick=()=>{openWorld('cine');$('digital13').click()}
$('world12').onclick=()=>openWorld('story')
$('world111').onclick=()=>openWorld('life')
$('world11').onclick=()=>openWorld(true)
$('world10').onclick=()=>openWorld()
$('pop9').onclick=openPopulation
$('community81').onclick=()=>{diagnosis();document.querySelector('#panel button.main').click();$('socOpen').click()}
let inspect,
  focusId = 14
function home() {
  inspect?.remove()
  inspect = null
  pause()
  active = false
  page = ''
  $('pop').hidden = true
  $('menu').hidden = $('cover').hidden = false
  $('shade').style.background = ''
  $('roles').textContent =
    'Seleccionar perspectiva' + (role ? ' · ' + roles[role][0] : '')
}
function resume() {
  perf.reset()
  page = ''
  playing = true
  $('pop').hidden = $('menu').hidden = $('cover').hidden = true
  $('hud').hidden = false
  audio.init()
  if (!__TEST__)
    try {
      canvas.requestPointerLock()?.catch(() => {})
    } catch {}
}
function back() {
  active ? menu() : home()
}
function options() {
  dialog(
    'options',
    'Configuración',
    `<label>Sensibilidad　<input type=range min=3 max=22 value="${sens * 10}" id=sens></label>` +
      [
        'Sonido ambiental',
        'Voces del sistema · español si está disponible',
        'Balanceo al caminar',
        'Orientación al objetivo',
        'Rendimiento · menor resolución y sin sombras',
      ]
        .map(
          (v, i) =>
            '<label><input type=checkbox id=o' +
            i +
            ([audio.sound, audio.voice, sway, guidance, low][i]
              ? ' checked'
              : '') +
            '> ' +
            v +
            '</label>',
        )
        .join(''),
    [['Volver', back]],
  )
  $('sens').oninput = (e) => (sens = e.target.value / 10)
  ;[
    audio.toggle,
    audio.voices,
    () => (sway = !sway),
    () => (guidance = !guidance),
    () => {
      low = !low
      resize()
    },
  ].forEach((fn, i) => ($('o' + i).onchange = fn))
}
function museum() {
  dialog(
    'museum',
    'Museo interactivo',
    exhibits
      .map(
        ([name, content]) =>
          '<details><summary>' +
          name +
          '</summary><p>' +
          content +
          '</p></details>',
      )
      .join(''),
    [['Archivo documental V0.11',()=>openWorld('museum')],['Volver', back]],
    'Archivo　 /　 Enlaces externos con internet',
  )
}
const controls =
  '<p>WASD · andar　 Shift · correr　 C o Ctrl · agacharse<br>Ratón o flechas · mirar　 E · interactuar　 F · carta opcional　 F3 · rendimiento<br>Tab · diario　 M · mapa　 Esc · pausa</p><small>Si el ratón queda libre, arrastra la vista.</small>'
function menu() {
  save()
  dialog(
    'pause',
    'En pausa',
    controls +
      (free
        ? ''
        : persistent
          ? '<p>Progreso guardado en este navegador.</p>'
          : '<p>Guardado temporal. Si cierras el archivo perderás esta partida.</p>'),
    [
      ['Continuar', resume, true],
      ['Diagnóstico', diagnosis],
      ['Diario', journal],
      ['Mapa', map],
      ['Museo interactivo', museum],
      ['Configuración', options],
      ['Volver al inicio', home],
    ],
  )
}
function errand() {
  return [
    'Una carta sin entregar · visita la carreta del oeste',
    'Entrega la carta a Eusebio',
    'Eusebio recibió la carta de su hijo',
  ][letter]
}
function extra() {
  if (free || letter === 2 || dist(...sites[letter ? 3 : 6]) > 3.25) return
  letter++
  if (letter === 1) {
    say(
      'Entre los pliegues de la lona encuentras una carta para Eusebio. La tinta está fresca.',
      6,
    )
    dialog(
      'station',
      'Una carta sin entregar',
      '<p>«Taita, me mandaron con los carreteros. Si llega primero, no me espere en el puerto. Voy a buscarlo al molino. Su hijo, Andrés.»</p><p>Busca a Eusebio en el camino. Puedes seguir la ruta en el mapa.</p>',
      [['Guardar la carta', resume, true]],
      'Encuentro opcional · ficción',
    )
  } else
    say(
      'Eusebio · ¡Es la letra de mi Andrés! Creí que se había quedado en Concón. Dios se lo pague.',
      8,
      true,
    )
  save()
}
function journal() {
  dialog(
    'journal',
    'Diario de campaña',
    '<p>' +
      roles[role][1] +
      '<br>' +
      goal +
      '</p>' +
      (free
        ? ''
        : '<small>Encuentro opcional · F</small><p>' + errand() + '</p>') +
      '<small>Transcripción · ficción</small>' +
      record.map((s) => '<p>' + escapeText(s) + '</p>').join(''),
    [
      ['Volver al campo', resume, true],
      ['Museo interactivo', museum],
    ],
  )
}
const stops = [
  [
    -23,
    22,
    'Corral',
    'Entre el bebedero y los postes queda un paso hacia el sendero del sur. El corral es una construcción interpretativa.',
  ],
  [
    -37,
    3,
    'Quebrada',
    'El cauce bajo recoge la humedad. Observa la concentración de copas oscuras hacia el fondo.',
  ],
  [
    47,
    32,
    'Mirador',
    'La loma permite observar los caminos y las alturas. Esta vista no reproduce posiciones históricas exactas.',
  ],
  [
    4,
    1.5,
    'Fogata',
    'Sacos, vasijas y una olla suspendida señalan una cocina improvisada.',
  ],
]
const allSites = [...sites, ...stops]
function map() {
  let f = (u, v) => [245 + u * 3.05, 195 + v * 3.05],
    [a, b] = f(x, z),
    line = (pts) =>
      '<polyline points="' +
      pts.join(' ') +
      '" fill="none" stroke="#aa8759" stroke-width="9"/>'
  let out =
    '<svg viewBox="0 0 490 390" style="background:#decaa2;color:#433421">'
  for (let i = 0; i < 14; i++)
    out +=
      '<ellipse cx="50" cy="330" rx="' +
      (40 + i * 25) +
      '" ry="' +
      (70 + i * 11) +
      '" stroke="#b0976d" opacity=".44" fill="none"/>'
  out +=
    line(Array.from({ length: 161 }, (_, i) => f(road(i - 80), i - 80))) +
    line([f(-100, 13), f(100, -29)])
  out += line(Array.from({ length: 161 }, (_, i) => f(i - 80, trail(i - 80))))
  for (let [u, v, n] of [
    ...stops,
    [-14, 7, 'Casa'],
    [9, 6, 'Campamento'],
    [-16, -18, 'Tiendas'],
    [4, -13, 'Socorro'],
    [-5, 2, 'Carreta'],
    [0, -53, 'N ↑'],
  ]) {
    let [m, l] = f(u, v)
    out +=
      '<text font-size="13" x="' +
      m +
      '" y="' +
      l +
      '" text-anchor="' +
      (u < 0 ? 'end' : 'start') +
      '">' +
      n +
      '</text>'
  }
  if (free)
    for (let i of [4, 5, 6, 7, 8, 10, 11]) {
      let [m, l] = f(...sites[i])
      out += '<circle cx="' + m + '" cy="' + l + '" r="4" fill="#983d22"/>'
    }
  if (!free && letter < 2) {
    let [m, l] = f(...sites[letter ? 3 : 6])
    out +=
      '<path fill="#995412" d="M' + m + ' ' + (l - 7) + 'l7 7 -7 7 -7 -7Z"/>'
  }
  if (!free) {
    for (let i of choice === 'help'
      ? [4]
      : choice === 'call' && stage === 4
        ? [1]
        : []) {
      let [u, v] = f(actors[i].u, actors[i].v)
      out +=
        '<circle cx="' +
        u +
        '" cy="' +
        v +
        '" r="5" fill="#235743"/><text font-size="13" x="' +
        (u + 7) +
        '" y="' +
        (v - 8) +
        '">' +
        (i === 4 ? 'Mateo' : 'Inés') +
        '</text>'
    }
    let [m, l] = f(...sites[target])
    out +=
      '<circle cx="' +
      m +
      '" cy="' +
      l +
      '" r="8" stroke="#982e1a" fill="none" stroke-width="3"/>'
  }
  out +=
    '<path d="M0 -11 L7 8 L0 5 L-7 8Z" fill="#163950" transform="translate(' +
    a +
    ' ' +
    b +
    ') rotate(' +
    (-yaw * 180) / PI +
    ')"/></svg>'
  dialog(
    'map',
    'Croquis del valle',
    out +
      '<p>Azul · tu posición　' +
      (free ? 'Rojo · paradas documentales' : 'Rojo · ' + sites[target][2]) +
      '</p>' +
      (!free && letter < 2 ? '<p>◆　' + errand() + ' · F</p>' : ''),
    [['Volver al campo', resume, true]],
    'Interpretación espacial · sin escala histórica',
  )
}
$('options').onclick = options
$('museum').onclick = museum
$('credits').onclick = () =>
  dialog(
    'credits',
    'Créditos y fuentes',
    '<p>Placilla 1891 · V0.13 · Experiencia cinematográfica. Relieve, flora y tiempo atmosférico interpretativos. Las columnas del valle y sus recorridos son representaciones ficticias. Desarrollo y arte procedural con ChatGPT. Portada generada con IA. Motor Three.js, licencia MIT. Audio sintético. Personajes jugables, encuentros, vestuario y geografía local interpretativos.</p>' +
      sources +
      '<a href="https://www.scielo.cl/scielo.php?pid=S0717-92002009000300006&script=sci_arttext" target="_blank" rel="noopener">Flora y vegetación de la Reserva Nacional Lago Peñuelas · estudio moderno ↗</a>' +
      '<a href="https://www.scielo.cl/scielo.php?pid=S0717-88322025000100307&script=sci_arttext" target="_blank" rel="noopener">Arquitectura de Chile central · referencias sobre el adobe ↗</a>' +
      '<details><summary>Licencia Three.js</summary>LICENSETEXT</details>',
    [['Volver', home]],
  )
$('roles').onclick = () =>
  dialog(
    'roles',
    'Elige tu perspectiva',
    '',
    roles
      .map(([name, who], i) => [
        (i === role ? '◆　' : '') + name + ' · ' + who.split(' ·')[0],
        () => {
          role = i
          home()
        },
      ])
      .concat([['Volver', home]]),
  )
$('start').onclick = () => start(false)
$('free').onclick = () => start(true)
function start(mode, restoring = false) {
  audio.init()
  free = mode
  stage = 0
  x = 0
  z = 17
  pitch = -0.06
  yaw = 0
  eye = 1.65
  t = age = stress = injury = quiet = step = breath = captionUntil = 0
  eventAt = 9
  stamina = 100
  choice = ''
  record = []
  exhausted = false
  near = -1
  $('talk').textContent = ''
  let [name, who, bio, k] = roles[role]
  target = k
  goal = free
    ? 'Explora las cuatro paradas del valle · M para ubicarlas'
    : 'Habla con ' + sites[k][2]
  letter = 0
  nextSave = 1
  heat = after = march = 0
  $('escort').textContent = ''
  if (!free) yaw = Math.atan2(-sites[k][0], z - sites[k][1])
  function enter() {
    try {
      if (!render) build()
      world.npcs.reset(free)
      if (free) yaw = Math.PI
      active = true
      resume()
      say(
        free
          ? 'Campamento Vivo · I inspeccionar · G guardar · L recuperar'
          : bio,
        7,
      )
    } catch (e) {
      console.error(e)
      dialog(
        'error',
        'No se pudo iniciar el entorno 3D',
        '<p>Activa la aceleración gráfica y abre el archivo en Chrome o Edge.</p>' +
          e.message,
        [['Volver', home]],
      )
    }
  }
  if (restoring) return enter()
  dialog(
    'intro',
    free ? 'Exploración histórica' : titles[0],
    '<p>Relieve y clima interpretativos. El Congreso rechazó el presupuesto. Balmaceda prorrogó el anterior. En agosto, tras meses de guerra civil, dos ejércitos chilenos convergen en Placilla.</p><small>' +
      name +
      ' · ficción</small><p>' +
      who +
      '. ' +
      bio +
      '</p>' +
      controls,
    [
      ['Entrar al valle', enter, true],
      [free?'Explorar sociedad histórica · 96 habitantes':'Observar vida civil · ficción',()=>openWorld(free?'life':role)],
      ['Crónicas de la sociedad autónoma · ficción',()=>openWorld('story')],
      ...(free ? [['Recorrer mundo conectado · ficción',()=>openWorld()]] : []),
      ['Volver', home],
    ],
    '28 de agosto　 /　 Antes del combate',
  )
}
function say(s, d = 6, spoken = false) {
  record.push(s)
  $('talk').textContent = s
  captionUntil = t + d
  if (spoken) audio.speak(s)
}

function advance(n) {
  near = -1
  age = 0
  ;({ stage, target, goal } = transition(stage, n, role, choice, events))
}
function interact() {
  if (near < 0) return
  let [, , name, txt] = allSites[near],
    R = roles[role]
  if (free && near >= 12) {
    say(name + ' · ' + txt)
    dialog(
      'station',
      name,
      '<p>' + txt + '</p>',
      [['Volver al campo', resume, true]],
      'Reconstrucción interpretativa',
    )
    return
  }
  if (free && near >= 4) {
    let item = { 4: 0, 5: 5, 6: 3, 7: 0, 8: 1, 10: 6, 11: 2 }[near]
    say(name + ' · ' + txt)
    dialog(
      'station',
      name,
      '<p>' +
        txt +
        '</p><small>Archivo histórico</small><p>' +
        exhibits[item][1] +
        '</p>',
      [['Seguir explorando', resume, true]],
      'Parada documental · lugar interpretativo',
    )
    return
  }
  if (free || near !== target) {
    say(name + ' · ' + txt, 6, near < 4)
    return
  }
  if (stage === 0) {
    advance(1)
    say(name + ' · ' + R[6], 8, true)
  } else if (stage === 1) {
    advance(2)
    audio.noise(105, 1.5, 3)
    eventAt = t + 10
    say(R[7] + '　[Retumbo en el valle. Alguien pide ayuda.]', 9)
  } else if (stage === 2) {
    say('Mateo · ' + txt)
    dialog(
      'choice',
      'Un hombre en el camino',
      '<p>«' +
        txt +
        '»</p><p>' +
        [
          'Reconoces en su bolsillo la misma dirección que en la carta.',
          'El apellido de la nómina está cosido en su cuello.',
          'Las iniciales de la camisa coinciden con las que lleva en el pañuelo.',
          'Mateo te pide que anotes su nombre por si alguien pregunta.',
          'Mateo vio a tu padre rumbo al puesto de socorro.',
        ][role] +
        '</p><p>Quedarte te expone al humo. También puedes buscar ayuda o ponerte a salvo.</p>',
      [
        ['Ayudarlo a levantarse', () => decide('help'), true],
        ['Ir por Inés', () => decide('call')],
        ['Buscar refugio a solas', () => decide('leave')],
      ],
      'III　 /　 Decisión ficticia',
    )
  } else if (stage === 3) {
    if (choice === 'help' && actors[4].way < 4) {
      say('Inés · Ya lo veo. Esperemos aquí hasta que llegue Mateo.', 3, true)
      return
    }
    advance(4)
    say(
      choice === 'call'
        ? 'Inés · Voy a buscarlo. Descanse usted aquí.'
        : choice === 'help'
          ? 'Inés · Llegaron los dos. Voy a buscarle una manta a Mateo.'
          : 'El refugio está lleno. Nadie sabe decirte qué fue de Mateo.',
      7,
      true,
    )
    injury *= 0.5
    stress = 0
  } else if (choice === 'call' && actors[1].way < 3)
    say(
      'Desde el camino ves a Inés corriendo hacia Mateo. Espera a que llegue.',
      3,
    )
  else finish(false)
}
function decide(c) {
  choice = c
  advance(3)
  if (c === 'help') {
    injury += 15
    stamina = 35
  }
  resume()
  save()
  say(
    c === 'call'
      ? 'Corres en busca de Inés.'
      : c === 'help'
        ? 'Mateo · Puedo andar despacio. Espéreme en el puesto, por favor.'
        : 'Dejas a Mateo junto al camino.',
  )
}
function finish(lost) {
  stored = null
  $('continue').hidden = true
  try {
    localStorage.removeItem(cacheKey)
  } catch {}
  let end = lost
    ? 'Pierdes el conocimiento. Cuando despiertas en un carro, el valle ya quedó atrás.'
    : (injury > 20 ? 'Llegas herido a la bandera. ' : 'Llegas a la bandera. ') +
      ({
        help: 'Mateo consigue llegar al puesto. Esa noche escribe tu nombre en el reverso de una carta.',
        call: 'Inés llegó hasta Mateo. Desde lejos los viste hablar y no supiste más de ellos.',
        leave:
          'Lograste ponerte a salvo. Nunca supiste si alguien volvió a buscarlo.',
      }[choice] || '')
  dialog(
    'end',
    titles[4],
    '<small>' +
      roles[role][1] +
      ' · ficción</small><p>' +
      end +
      '</p><p>' +
      (lost
        ? ''
        : [
            'Guardas la dirección de tu hermano. Por primera vez en meses sabes dónde escribirle.',
            letter === 2
              ? 'En la libreta escribes junto al nombre de Andrés una sola palabra, «molino».'
              : 'En la libreta de jornales queda un nombre sin tachar. Eusebio sigue buscándolo.',
            'Al caer la tarde ya no quedan lienzos. Has tenido que cortar tu propio delantal.',
            'Cuando el editor te pide una cifra, le entregas una página llena de nombres.',
            'En el umbral de la casa encuentras dos huellas de barro y el pañuelo azul de tu padre.',
          ][role]) +
      '</p>' +
      (letter === 2
        ? '<p>Al bajar la tarde, Eusebio sale hacia el molino. Todavía lleva la carta apretada en la mano.</p>'
        : letter === 1
          ? '<p>La carta de Andrés sigue en tu bolsillo. Eusebio no recibió el mensaje.</p>'
          : '') +
      '<small>Desenlace documentado</small><p>El 28 de agosto triunfó el ejército del Congreso. Barbosa y Alcérreca murieron en Placilla. Balmaceda dejó el poder. Las pérdidas alcanzaron a familias de ambos bandos.</p>',
    [
      ['Volver al inicio', home, true],
      [
        'Consultar el archivo',
        () => {
          active = false
          $('cover').hidden = false
          museum()
        },
      ],
    ],
  )
}
const down = (...k) => k.some((v) => keys.has(v)),
  dir = (u, v) =>
    ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][
      ((Math.round(((Math.atan2(u - x, z - v) + yaw) * 4) / PI) % 8) + 8) % 8
    ]
function tick(dt) {
  t += dt
  age += dt
  let panic = stage === 2 || stage === 3

  ;({ heat, after, march } = weather(dt, stage, heat, after, march))
  if (t >= nextSave && !free) save()

  let walking, speed, crouch, traveled, smokeLevel
  ;({ x, z, yaw, pitch, exhausted, stamina, walking, speed, crouch, traveled } =
    movePlayer(dt, down, world.navigation, {
      x,
      z,
      yaw,
      pitch,
      exhausted,
      stamina,
      role,
      stage,
      choice,
      injury,
    }))
  if (walking) {
    step += traveled
    if (step > 1.19) {
      step = 0
      audio.noise(path(x, z) > 1.6 ? 1800 : 680, 0.22, 0.19)
    }
  }
  if (t > captionUntil) $('talk').textContent = ''
  ;({ stress, injury, smokeLevel } = exposure(dt, {
    panic,
    x,
    z,
    age,
    stage,
    stress,
    crouch,
    injury,
    role,
  }))
  if (injury >= 100) {
    finish(true)
    return
  }
  if (t > eventAt && stage !== 4 && t > captionUntil) {
    eventAt = t + 10 + r(6)
    if (panic) {
      audio.noise(130, 1.6, 2.9)
      say(
        dir(-18, -20) +
          '　Estrépito en las alturas · ' +
          (stress > 54 ? 'Agáchate y sal del humo' : 'La gente busca refugio'),
        4,
      )
    } else if (r() < 0.5) {
      audio.noise(495, 0.048, 1.2, true)
      if (free) world.npcs.camp.event('Relincho', [-5, -2], -1, 14, 0.83)
      say(dir(-5, -2) + '　Relincho junto al camino', 3)
    } else {
      audio.noise(195, 0.06, 0.76, true)
      if (free) world.npcs.camp.event('Carreta', [6, -13], -1, 14, 0.7)
      say(dir(6, -13) + '　Cruje una carreta', 3)
    }
  }
  audio.level(stage === 4 ? 0.009 : 0.065 + 0.024 * sin(t * 0.61))
  if (t > breath && (stamina < 80 || stress > 49)) {
    audio.noise(920, 0.11, 0.74)
    breath = t + 1.12
  }
  eye += ((crouch ? 1.02 : 1.65) - eye) * min(1, dt * 10)
  cam.position.set(
    x,
    h(x, z) +
      eye +
      (sway
        ? (0.009 + 0.00018 * stress) * sin(t * 2.6) +
          (walking ? 0.027 * sin(t * speed * 3.6) : 0)
        : 0),
    z,
  )
  cam.rotation.set(pitch, yaw, 0, 'YXZ')
  cam.updateMatrixWorld()
  $('shade').style.background =
    'radial-gradient(ellipse,transparent 36%,rgba(' +
    (injury > 20 ? '92,18,9' : '19,18,15') +
    ',' +
    (0.24 + stress * 0.003 + injury * 0.002) +
    '))'

  world.npcs.update(dt, { t, x, z, stage, choice, low, dist })
  if (free) {
    const c = world.npcs.camp
    if (Math.hypot(x + 3, z - 22) < 3 && c.stations[1].enabled)
      c.society.playerWater = {
        at: c.time,
        available: c.stations[1].owner == null,
      }
    if (c.until > c.time && dist(...c.speaker) < 9 && t > captionUntil)
      $('talk').textContent = 'Ficción · ' + c.caption
    if (inspect) {
      const j = c.jobs[focusId]
      inspect.textContent =
        'NPC ' +
        j.id +
        ' · ' +
        j.name +
        ' · ' +
        (j.goal || j.last) +
        ' · ' +
        j.stage +
        '\n' +
        j.scores
          .slice(0, 4)
          .map((s) => s.goal + ' ' + s.score.toFixed(2))
          .join('  /  ') +
        '\nSed ' +
        Math.round(j.n.sed * 100) +
        ' · Fatiga ' +
        Math.round(j.n.cansancio * 100) +
        ' · Rutas nuevas ' +
        j.replans +
        '\n[ ] cambiar NPC · I cerrar'
    }
  }
  if (!__TEST__)
    world.environment(cam, {
      t,
      x,
      z,
      stage,
      heat,
      after,
      march,
      low,
      smokeLevel,
      crouch,
      panic,
    })
  let aide =
    choice === 'help' && stage === 3
      ? actors[4]
      : choice === 'call' && stage === 4
        ? actors[1]
        : null
  $('escort').textContent = aide
    ? (aide === actors[4] ? 'Mateo' : 'Inés') +
      (aide.walk
        ? '　' +
          dir(aide.u, aide.v) +
          '　' +
          Math.round(dist(aide.u, aide.v)) +
          ' m · en camino'
        : ' · llegó a destino')
    : ''
  let [u, v, label] = sites[target]
  near = -1
  let marker = $('marker')
  marker.hidden = true
  if (!free && guidance && dist(u, v) > 3.15 && dist(u, v) < 38) {
    let q = markerPoint
      .set(u, h(u, v) + (target === 9 ? 0.83 : target < 4 ? 2.13 : 1.8), v)
      .project(cam)
    if (q.z < 1 && q.z > 0 && abs(q.x) < 0.93 && abs(q.y) < 0.72) {
      marker.hidden = false
      marker.style.left = 50 + 50 * q.x + '%'
      marker.style.top = 50 - 50 * q.y + '%'
    }
  }
  let best = 3.2
  allSites.forEach(([a, b], i) => {
    if (i >= 12 && !free) return
    if (
      (i === 9 && stage !== 2) ||
      (i === 1 && choice === 'call' && stage === 4)
    )
      return
    let d = dist(a, b)
    if (d < best) {
      near = i
      best = d
    }
  })
  if (!free && dist(u, v) < 3.2) near = target
  let taskText =
    '<small>' +
    (free ? 'Exploración histórica' : titles[stage]) +
    '</small><br>' +
    goal
  if (taskText !== previousTask) {
    $('task').innerHTML = taskText
    previousTask = taskText
  }
  $('nav').textContent =
    free || !guidance
      ? 'N ' + dir(x, z - 10)
      : dir(u, v) + '　' + label + ' · ' + Math.round(dist(u, v)) + ' m'
  $('cue').textContent =
    near >= 0
      ? '[ E ]　' + allSites[near][2]
      : max(abs(x), abs(z)) > 58
        ? 'Límite del recorrido · vuelve al valle'
        : ''
  if (!free && letter < 2 && dist(...sites[letter ? 3 : 6]) <= 3.25)
    $('cue').textContent +=
      ($('cue').textContent ? '　·　' : '') +
      '[ F ] ' +
      (letter ? 'Dar carta a Eusebio' : 'Leer carta de Andrés')
  $('stats').textContent =
    (crouch ? 'Agachado　' : '') +
    'Aire ' +
    Math.ceil(stamina) +
    ' %' +
    (panic ? '　Tensión ' + Math.floor(stress) + ' %' : '') +
    (injury > 0 ? '　Heridas ' + Math.ceil(injury) + ' %' : '') +
    (smokeLevel > 0.45 ? '　Humo · C para agacharte' : '')

  if (!__TEST__) {
    render.render(scene, cam)
    perf.sample(render, performance.now(), actors, scene)
    if (!$('meter').hidden) {
      let m = perf.read()
      $('meter').textContent =
        (m.fps ?? '…') +
        ' FPS · ' +
        m.calls +
        ' llamadas · ' +
        m.triangles +
        ' triángulos · ' +
        (m.ms ?? '–') +
        ' ms' +
        ' · NPC ' +
        (m.visible ?? 0) +
        ' en cámara / ' +
        (m.active ?? 0) +
        ' activos · ' +
        (free ? 24 : actors.filter((a) => a.controller === 'autónomo').length) +
        ' autónomos · ' +
        m.geometries +
        ' geometrías · ' +
        (m.objects ?? 0) +
        ' obj. en cámara' +
        (m.heap ? ' · JS ' + Math.round(m.heap / 1048576) + ' MiB' : '')
    }
  }
}
let previousTask = '',
  last = 0
function loop(ms) {
  let dt = min(0.09, (ms - last) / 1000)
  last = ms
  if (playing) tick(dt)
  if (!__TEST__) requestAnimationFrame(loop)
}
if (!__TEST__) requestAnimationFrame(loop)
addEventListener('pagehide', (e) => {
  if (playing) save()
  if (world && !e.persisted) world.dispose()
})
addEventListener('resize', resize)
addEventListener('keydown', (e) => {
  let k = e.code
  if (playing) {
    e.preventDefault()
    keys.add(k)
    if (e.repeat) return
    if (free) {
      const c = world.npcs.camp
      if (k === 'KeyT' || (c.chat != null && /^Digit[1-6]$/.test(k))) {
        let j =
          k === 'KeyT'
            ? c.jobs.find((b) => Math.hypot(x - b.a.u, z - b.a.v) < 2.8)
            : c.jobs.find((b) => b.id === c.chat)
        if (!j || Math.hypot(x - j.a.u, z - j.a.v) > 2.8) {
          c.chat = null
          return say('Acércate para conversar con T', 3)
        }
        let p = j.psy,
          b = p.bio,
          i = k === 'KeyT' ? 0 : +k.slice(-1),
          busy = ['carry', 'lower', 'meeting'].includes(j.stage) || j.peer
        let words = [
          p.social[-1]
            ? 'Volvemos a encontrarnos.'
            : 'Soy ' + j.name + ', de ' + b.origin + '.',
          j.goal
            ? 'Estoy con una tarea de ' + j.goal.toLowerCase() + '.'
            : 'Tengo un momento libre.',
          j.known[1]
            ? 'Recuerdo un bebedero junto a las mesas.'
            : 'Aún no sé dónde hay agua.',
          p.body > 0.3
            ? 'Estoy en alerta.'
            : j.n.sed > 0.65
              ? 'Tengo sed.'
              : 'Estoy bien por ahora.',
          Math.hypot(x + 3, z - 22) < 4 && c.stations[1].enabled
            ? 'Gracias por señalarme el bebedero.'
            : 'No veo el bebedero desde aquí.',
          j.n.cansancio > 0.5
            ? 'Gracias por el ofrecimiento. Necesito descansar.'
            : 'Gracias, puedo seguir.',
          'Hasta luego.',
        ]
        let answer = busy ? 'Ahora estoy ocupado. Hablemos después.' : words[i]
        if (!busy && c.society.on) {
          if (i === 0 && c.time - (p.greet ?? -10) > 5)
            socialRecord(c, j, -1, 'Saludo del viajero', 0.06)
          if (i === 5) {
            p.net.pledge = c.time + 120
            answer =
              'Mira el bebedero junto a las mesas. Vuelve y avísame con T y 4 antes de dos minutos.'
          }
          if (
            i === 4 &&
            p.net.pledge > c.time &&
            c.society.playerWater?.at > p.net.pledge - 120
          ) {
            let obs = c.society.playerWater
            j.known[1] = {
              point: [-3, 22],
              at: obs.at,
              source: -1,
              available: obs.available,
            }
            socialRecord(c, j, -1, 'Ayuda recibida', 0.28)
            answer =
              'Gracias por cumplir tu palabra. Tendré en cuenta tu aviso.'
            p.net.pledge = null
          }
          if (
            i === 4 &&
            Math.hypot(x + 3, z - 22) < 4 &&
            c.stations[1].enabled
          ) {
            socialRecord(c, j, -1, 'Aviso sobre agua', 0.07, 'dato')
          }
        }
        c.chat = busy || i === 6 ? null : j.id
        if (
          !busy &&
          i === 4 &&
          Math.hypot(x + 3, z - 22) < 4 &&
          c.stations[1].enabled
        )
          j.known[1] = {
            point: [-3, 22],
            at: c.time,
            source: -1,
            available: c.stations[1].owner == null,
          }
        if (!busy && c.time - (p.greet ?? -10) > 5) {
          affect(j, c, 'Saludo del jugador', 0.52, 'Conversar', null, -1)
          p.greet = c.time
        }
        let text = 'Ficción · ' + j.name + ' · ' + answer
        c.transcript.push({
          speaker: j.id,
          listener: -1,
          text,
          question: [
            'Saludar',
            'Actividad',
            'Agua',
            'Estado',
            'Compartir ubicación',
            'Ofrecer ayuda',
            'Salir',
          ][i],
          at: c.time,
        })
        p.lines.unshift({ text, at: c.time })
        p.lines.length = Math.min(60, p.lines.length)
        say(
          text +
            (c.chat != null
              ? '   1 Tarea · 2 Agua · 3 Estado · 4 Informar · 5 Ayuda · 6 Salir'
              : ''),
          9,
        )
        return
      }
      if (k === 'KeyI') {
        if (inspect) {
          inspect.remove()
          inspect = null
        } else {
          inspect = document.createElement('div')
          inspect.style.cssText =
            'position:fixed;top:24%;left:2%;z-index:8;background:#11242ae8;padding:14px;white-space:pre-line;color:white;line-height:1.6;pointer-events:none'
          document.body.append(inspect)
        }
      }
      if (k === 'BracketRight' || k === 'BracketLeft')
        focusId = (focusId + (k === 'BracketRight' ? 1 : 23)) % 24
      try {
        if (k === 'KeyG') {
          localStorage.setItem(
            'placilla.explore90',
            encodeSnapshot({ data: c.snapshot(), x, z, yaw, pitch }),
          )
          say('Exploración guardada', 3)
        }
        if (k === 'KeyL') {
          let s = decodeSnapshot(localStorage.getItem('placilla.explore90'))
          if (s && c.restore(s.data)) {
            x = s.x
            z = s.z
            yaw = s.yaw
            pitch = s.pitch
            say('Exploración recuperada', 3)
          } else say('Sin guardado compatible', 3)
        }
      } catch {
        say('Almacenamiento no disponible', 3)
      }
    }
    if (k === 'F3') $('meter').hidden = !$('meter').hidden
    if (k === 'Escape' || k === 'KeyP') menu()
    if (k === 'KeyF') extra()
    if (k === 'KeyE') {
      interact()
      if (playing) save()
    }
    if (k === 'KeyM') map()
    if (k === 'Tab') journal()
  } else if (!e.repeat) {
    if (k === 'Escape' && page === 'lab') {
      exitLab()
      return
    }
    if (k === 'Escape') {
      if (['journal', 'map', 'pause', 'choice', 'station'].includes(page))
        resume()
      else if (page === 'end' || page === 'intro') home()
      else if (page) back()
    } else if (
      (k === 'Tab' && page === 'journal') ||
      (k === 'KeyM' && page === 'map')
    ) {
      e.preventDefault()
      resume()
    }
  }
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => {
  if (playing) menu()
})
canvas.onmousedown = () => {
  if (playing) drag = true
}
addEventListener('mouseup', () => (drag = false))
document.addEventListener('mousemove', (e) => {
  if (playing && (drag || document.pointerLockElement === canvas)) {
    yaw -= e.movementX * 0.0024 * sens
    pitch = clamp(pitch - e.movementY * 0.0024 * sens, -1.44, 1.44)
  }
})
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && playing) menu()
})
