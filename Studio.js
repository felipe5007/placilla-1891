import * as T from 'three'
import { experiment, gaits, objects } from './StudioScene'
import { actions } from './Activities'
import { expressions } from './GazeSystem'
import { surfaces } from './TerrainLab'
import { clamp } from './FootIK'
export function studio(view, renderer, actors, selected, exit) {
  const canvas = renderer.domElement,
    cam = new T.PerspectiveCamera(39, 1, 0.015, 100)
  const aside = document.createElement('aside'),
    label = document.createElement('div')
  label.id = 'studioLabel'
  aside.id = 'motionStudio'
  const original = view.querySelector('aside')
  original.hidden = true
  view.insertBefore(aside, canvas)
  view.append(label)
  const select = (key, title, items, value) =>
    '<label>' +
    title +
    '<select id="ms' +
    key +
    '">' +
    items
      .map(
        (s, i) =>
          '<option ' + (s === value ? 'selected' : '') + '>' + s + '</option>',
      )
      .join('') +
    '</select></label>'
  const box = (k, title, v = false) =>
    '<label><input id="ms' +
    k +
    '" type=checkbox ' +
    (v ? 'checked' : '') +
    '> ' +
    title +
    '</label>'
  const range = (key, title, min, max, value, step = 0.05) =>
    '<label>' +
    title +
    '<output>' +
    value +
    '</output><input type=range id="ms' +
    key +
    '" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    value +
    '"></label>'
  const btn = (key, text) => '<button id="ms' + key + '">' + text + '</button>'
  const names = [...view.querySelector('#pick').options].map((o) => o.text)
  const bones = actors[0].r.bones.map((o) => o.name)
  aside.innerHTML =
    '<small>PLACILLA　/　 MOVIMIENTO 05</small><h2>Animation Studio</h2>' +
    '<div class=bar>' +
    btn('play', 'Pausa') +
    btn('step', '+1 cuadro') +
    btn('reset', 'Reiniciar') +
    '<div id=msclock></div></div>' +
    select('scene', 'Escena', ['Individual', 'Comparar', 'Comunidad']) +
    select('id', 'Personaje', names, names[selected]) +
    select('gait', 'Locomoción', Object.keys(gaits), 'Caminar') +
    select('action', 'Actividad', actions) +
    '<div id=msnote></div>' +
    btn('side', 'Perfil') +
    btn('front', 'Frente') +
    btn('face', 'Rostro') +
    btn('foot', 'Pies') +
    btn('wide', 'General') +
    '<details open><summary>Reproducción y suelo</summary>' +
    box('loop', 'Repetir cada seis segundos', true) +
    range('rate', 'Ritmo de reproducción', 0.1, 2, 1, 0.1) +
    select('terrain', 'Superficie', Object.keys(surfaces)) +
    box('useIK', 'Foot IK', true) +
    box('targets', 'Ver objetivos de tobillo') +
    range('ik', 'Intensidad IK', 0, 1, 1) +
    '</details>' +
    '<details><summary>Locomoción</summary>' +
    range('speed', 'Velocidad ×', 0.25, 1.25, 1) +
    range('stride', 'Zancada ×', 0.65, 1.25, 1) +
    range('arms', 'Balanceo ×', 0, 1.6, 1) +
    range('accel', 'Aceleración · m/s²', 0.5, 9, 3.5, 0.1) +
    range('brake', 'Frenado · m/s²', 0.5, 10, 5, 0.1) +
    range('turn', 'Giro ×', 0.25, 2, 1) +
    range('posture', 'Postura · rad', -0.15, 0.3, 0, 0.01) +
    range('fatigue', 'Cansancio', 0, 1, 0) +
    '</details>' +
    '<details><summary>Rostro y mirada</summary>' +
    select('expression', 'Expresión', Object.keys(expressions)) +
    range('intensity', 'Intensidad', 0, 1, 1) +
    box('follow', 'Seguir punto de atención', true) +
    range('look', 'Mirada manual', -1.4, 1.4, 0) +
    range('blink', 'Cierre mínimo', 0, 1, 0) +
    range('brow', 'Cejas · mm', -5, 5, 0, 1) +
    range('jaw', 'Mandíbula · rad', 0, 0.13, 0, 0.01) +
    '</details>' +
    '<details><summary>Esqueleto e IK</summary>' +
    select('lod', 'Detalle', ['0', '1', '2', '3']) +
    box('bones', 'Mostrar esqueleto') +
    box('weights', 'Pesos del hueso seleccionado') +
    select('bone', 'Articulación', bones, 'knee1') +
    '<p id=msinfo></p><div id=mstree></div></details>' +
    '<p id=msstats></p>' +
    btn('exit', 'Volver al laboratorio') +
    '<p>Las pruebas usan copias temporales. Arrastra para girar y utiliza la rueda para acercarte.</p>'
  const get = (k) => aside.querySelector('#ms' + k)
  let world,
    cfg,
    playing = true,
    frame = 0,
    angle = 0.66,
    pitch = 0.074,
    radius = 3.12,
    focus = 0.89,
    raf = 0,
    last = 0,
    credit = 0,
    drag = false
  function config() {
    let o = {}
    for (const el of aside.querySelectorAll('select,input')) {
      const k = el.id.slice(2)
      o[k] =
        el.type === 'checkbox'
          ? el.checked
          : el.type === 'range'
            ? +el.value
            : el.value
    }
    o.id = get('id').selectedIndex
    o.lod = +o.lod
    o.brow /= 1000
    if (!o.useIK) o.ik = 0
    return o
  }
  function rebuild() {
    world?.clear()
    cfg = config()
    world = experiment(cfg, actors)
    frame = 0
    get('tree').innerHTML = actors[0].r.bones
      .map(
        (b) =>
          '<div>' +
          (b.parent?.isBone ? b.parent.name : 'raíz') +
          ' → ' +
          b.name +
          '</div>',
      )
      .join('')
    get('note').textContent = world.crowd
      ? 'Ocho copias · acciones predeterminadas · suelo plano'
      : objects.includes(cfg.action)
        ? 'Ensayo con objeto en V0.9. Se prioriza su posición.'
        : world.compare
          ? 'Izquierda V0.4 · Derecha V0.9. Compara la marcha en perfil oblicuo o de frente.'
          : ''
    reset()
  }
  function reset() {
    if (frame > 0) {
      world.clear()
      world = experiment(cfg, actors)
    }
    frame = 0
    credit = 0
    last = 0
    world.step(0, 0.0001)
    draw()
  }
  function draw() {
    const { scene, list, crowd, compare } = world,
      a = list.at(-1).a,
      c = a.motor
    const W = canvas.clientWidth,
      H = canvas.clientHeight
    if (!W || !H) return
    if (canvas.width !== W || canvas.height !== H) renderer.setSize(W, H, false)
    cam.aspect = W / H
    cam.updateProjectionMatrix()
    const center = new T.Vector3()
    if (!crowd)
      for (let row of list)
        center.addScaledVector(row.a.root.position, 1 / list.length)
    center.y += focus
    if (!compare && !crowd && radius < 0.84 && focus > 1.2) {
      const face = a.joint('head').localToWorld(new T.Vector3(0, 0.063, 0.01))
      center.copy(face)
    }
    const d = crowd
      ? Math.max(5.9, 10.8 / cam.aspect)
      : compare
        ? Math.max(radius, 3.3 / cam.aspect)
        : radius
    const az = crowd ? 0.1 : compare ? clamp(angle, -0.84, 0.84) : angle,
      el = crowd ? 0.3 : pitch
    cam.position
      .set(
        d * Math.sin(az) * Math.cos(el),
        d * Math.sin(el),
        d * Math.cos(az) * Math.cos(el),
      )
      .add(center)
    cam.lookAt(center)
    renderer.render(scene, cam)
    get('clock').textContent =
      (frame / 60).toFixed(2) +
      ' s　·　' +
      frame +
      ' / 360　·　' +
      (playing ? 'En curso' : 'Pausa')
    label.textContent = crowd
      ? 'COMUNIDAD　 /　 08'
      : compare
        ? 'V0.4　　 /　　 V0.9'
        : cfg.gait + '　/　' + cfg.action
    const b = a.joint(cfg.bone)
    const limit = cfg.bone.startsWith('knee')
      ? 'Flexión X de 0,3° a 141,5°'
      : cfg.bone.startsWith('hip')
        ? 'X de −117° a 60° · Z ±41°'
        : cfg.bone.startsWith('ankle')
          ? 'X de −69° a 68° · Z ±44°'
          : cfg.bone === 'jaw'
            ? 'X de 0° a 7,7°'
            : 'Control por capa de movimiento'
    get('info').textContent =
      'XYZ local · ' +
      b.rotation
        .toArray()
        .slice(0, 3)
        .map((x) => ((x * 180) / Math.PI).toFixed(1) + '°')
        .join(' / ') +
      ' · ' +
      limit
    get('stats').textContent =
      'Apoyo I / D · ' +
      c.contacts
        .map((p, i) =>
          c.feet[i].air ? 'aire' : (p.gap * 1000).toFixed(1) + ' mm',
        )
        .join(' / ') +
      ' · ' +
      renderer.info.render.calls +
      ' llamadas · ' +
      renderer.info.render.triangles.toLocaleString('es-CL') +
      ' triángulos'
  }
  function pause(v) {
    playing = !v
    last = 0
    get('play').textContent = playing ? 'Pausa' : 'Reproducir'
  }
  function advance(n) {
    for (let i = 0; i < n; i++) {
      if (frame >= 360) {
        if (!get('loop').checked) {
          pause(true)
          break
        }
        reset()
      }
      frame++
      world.step(frame / 60, 1 / 60)
    }
    draw()
  }
  function tick(ms) {
    if (playing) {
      if (last) credit += Math.min(0.24, (ms - last) * 0.001) * 60 * cfg.rate
      last = ms
      if (credit >= 1) {
        let n = Math.floor(credit)
        credit -= n
        advance(n)
      }
    }
    raf = requestAnimationFrame(tick)
  }
  aside.oninput = (e) => {
    if (e.target.type === 'range') {
      e.target.previousElementSibling.value = e.target.value
      if (e.target === get('look')) get('follow').checked = false
      Object.assign(cfg, config())
      if (!playing) advance(1)
    }
  }
  aside.onchange = (e) => {
    if (e.target.type === 'range' || e.target === get('loop')) return
    if (
      !world.crowd &&
      (e.target === get('action') || e.target === get('gait')) &&
      !objects.includes(cfg.action) &&
      !objects.includes(get('action').value)
    ) {
      Object.assign(cfg, config())
      for (const row of world.list) {
        row.action = cfg.action
        row.gait = cfg.gait
      }
      if (!playing) advance(1)
      return
    }
    if (e.target === get('scene')) {
      angle = get('scene').value === 'Comparar' ? 0.41 : 0.66
      focus = 0.89
      radius = 3.12
    }
    if (
      e.target === get('expression') ||
      e.target === get('follow') ||
      e.target === get('useIK')
    ) {
      Object.assign(cfg, config())
      if (!playing) advance(1)
      return
    }
    rebuild()
  }
  get('play').onclick = () => {
    if (frame === 360 && !playing) reset()
    pause(playing)
  }
  get('reset').onclick = () => {
    reset()
    pause(true)
  }
  get('step').onclick = () => {
    pause(true)
    advance(1)
  }
  function viewAt(az, fo, r, el = 0.05) {
    angle = az
    focus = fo
    radius = r
    pitch = el
    draw()
  }
  get('front').onclick = () => viewAt(0, 0.9, 3.18)
  get('side').onclick = () => viewAt(Math.PI / 2, 0.9, 3.18)
  get('wide').onclick = () => viewAt(0.55, 0.91, 3.7)
  get('face').onclick = () =>
    viewAt(0, (1.59 * actors[cfg.id].p.height) / 173, 0.62, 0)
  get('foot').onclick = () => viewAt(0.8, 0.25, 1.63, 0.18)
  const prior = {}
  for (const key of [
    'onwheel',
    'onpointerdown',
    'onpointerup',
    'onpointermove',
    'onlostpointercapture',
  ])
    prior[key] = canvas[key]
  canvas.onpointerdown = (e) => {
    drag = true
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointerup = canvas.onlostpointercapture = () => (drag = false)
  canvas.onpointermove = (e) => {
    if (drag) {
      angle -= e.movementX * 0.011
      pitch = clamp(pitch + e.movementY * 0.01, -0.25, 1.36)
      draw()
    }
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    radius = clamp(radius * Math.exp(e.deltaY * 0.001), 0.39, 10)
    draw()
  }
  function close() {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', draw)
    world.clear()
    Object.assign(canvas, prior)
    aside.remove()
    label.remove()
    original.hidden = false
    exit()
  }
  get('exit').onclick = close
  window.addEventListener('resize', draw)
  rebuild()
  raf = requestAnimationFrame(tick)
  return close
}
