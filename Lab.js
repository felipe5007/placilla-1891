import { campView as classic } from './ClassicView'
import { campView } from './CampView'
import { studio } from './Studio'
import * as T from 'three'
import { h, gradient } from './Ground'
import { sites } from './story'

const description = {
  espera: 'Permanece disponible para conversar.',
  paseo: 'Busca un destino en su zona y evita obstáculos.',
  preocupación: 'Se queda en su puesto durante la crisis.',
  huida: 'Se dirige al extremo del camino.',
  refugio: 'Busca el sector de las tiendas.',
  camino: 'Sigue los hitos del rescate.',
  rendición: 'Alza los brazos y se detiene.',
  agotamiento: 'Se inclina para descansar.',
  herido: 'Espera ayuda en el camino.',
  auxilio: 'Se aproxima al herido o se inclina a su lado.',
  desorientación: 'Cambia de rumbo cerca de su posición.',
  confusión: 'Elige nuevos destinos de corto alcance.',
  miedo: 'Se agacha y evita desplazarse.',
  'en reserva': 'Se incorpora al alcanzar el capítulo III.',
}
const name = (i) =>
  i < 4
    ? sites[i][2]
    : i === 4
      ? 'Mateo'
      : 'Soldado ' + String(i + 1).padStart(2, '0')
const role = (i) =>
  [
    'Vecina de Placilla',
    'Voluntaria sanitaria',
    'Soldado balmacedista',
    'Soldado congresista',
    'Soldado herido',
  ][i] || 'Soldado · figuración autónoma'
export function laboratory(actors, exit, active) {
  const view = document.querySelector('#lab')
  view.hidden = false
  const get = (n) => view.querySelector('#' + n),
    canvas = get('orbit')
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const camera = new T.PerspectiveCamera(39, 1, 0.02, 160),
    scene = new T.Scene()
  scene.background = new T.Color(0x202a2c)
  const rim = new T.DirectionalLight(0xbadbff, 2)
  rim.position.set(-2, 2, -3)
  scene.add(rim)
  scene.add(new T.HemisphereLight(0xfff5df, 0x999eaf, 1.96))
  const key = new T.DirectionalLight(0xffdfb7, 2.3)
  key.position.set(-3, 4, 4)
  scene.add(key)
  const grid = new T.PlaneGeometry(10, 10, 50, 50).rotateX(-Math.PI / 2)
  const ground = new T.Mesh(
    grid,
    new T.MeshStandardMaterial({ color: 0x635e47, side: T.DoubleSide }),
  )
  const lines = new T.Mesh(
    grid,
    new T.MeshBasicMaterial({
      color: 0xab9979,
      transparent: true,
      opacity: 0.2,
      wireframe: true,
    }),
  )
  lines.position.y = 0.002
  scene.add(ground, lines)
  const marker = new T.Mesh(
    new T.SphereGeometry(0.03, 14, 10),
    new T.MeshBasicMaterial({
      color: 0xffbd59,
      depthTest: false,
      transparent: true,
    }),
  )
  marker.renderOrder = 100
  scene.add(marker)
  const select = get('pick'),
    mode = get('mode'),
    lod = get('lod'),
    edit = get('edit')
  select.innerHTML = actors
    .map(
      (a, i) =>
        '<option value="' +
        i +
        '">' +
        String(i + 1).padStart(2, '0') +
        '　' +
        name(i) +
        '</option>',
    )
    .join('')
  select.value = '2'
  let angle = 0.32,
    pitch = 0.04,
    radius = 2.95,
    focus = 0.88,
    drag = false,
    loop = 0,
    draft,
    group = false
  const models = [],
    extras = [],
    oldScene = new T.Scene(),
    old = actors.map((_, i) => person(oldScene, i))
  const legacyMat = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  })
  for (let a of old)
    a.root.traverse((o) => {
      if (o.isMesh) o.material = legacyMat
    })
  const fields = {
    age: ['Edad aparente', 20, 65],
    tone: ['Tono de piel', 0, 4],
    height: ['Estatura · cm', 150, 195],
    build: ['Contextura', 80, 125],
    face: ['Anchura facial', 85, 115],
    hair: ['Cabello', 0, 3],
    beard: ['Barba y bigote', 0, 3],
    wear: ['Desgaste', 0, 100],
    posture: ['Inclinación', -3, 12],
  }
  edit.innerHTML =
    Object.entries(fields)
      .map(
        ([k, [label, min, max]]) =>
          '<label>' +
          label +
          '<output id="o_' +
          k +
          '"></output><input type=range id="p_' +
          k +
          '" min="' +
          min +
          '" max="' +
          max +
          '"></label>',
      )
      .join('') +
    '<label>Vestuario<select id="p_cloth">' +
    clothes
      .map((c, i) => '<option value="' + i + '">' + c + '</option>')
      .join('') +
    '</select></label>'
  function sync() {
    for (let k of [...Object.keys(fields), 'cloth']) {
      get('p_' + k).value = draft[k]
      if (fields[k]) get('o_' + k).value = draft[k]
    }
  }
  function draw() {
    let W = canvas.clientWidth,
      H = canvas.clientHeight
    if (!W || !H) return
    if (canvas.width !== W || canvas.height !== H) renderer.setSize(W, H, false)
    camera.fov = group ? 16 : 39
    camera.aspect = W / H
    camera.updateProjectionMatrix()
    let d =
      radius *
      (group
        ? Math.max(1, 2.84 / camera.aspect)
        : Math.max(1, 0.5 / camera.aspect))
    camera.position.set(
      Math.sin(angle) * Math.cos(pitch) * d,
      focus + Math.sin(pitch) * d,
      Math.cos(angle) * Math.cos(pitch) * d,
    )
    camera.lookAt(0, focus, 0)
    renderer.render(scene, camera)
    get('calls').textContent =
      'Escena · ' +
      renderer.info.render.calls +
      ' llamadas · ' +
      renderer.info.render.triangles.toLocaleString('es-CL') +
      ' triángulos'
  }
  function clear() {
    for (let a of models) release(a)
    for (let o of extras) {
      o.removeFromParent()
      if (o.isSkeletonHelper) o.dispose()
    }
    models.length = extras.length = 0
  }
  function refresh() {
    clear()
    let i = +select.value,
      a = actors[i],
      m = mode.value,
      L = +lod.value
    group = m === 'gallery' || m === 'oldgallery'
    const live = m === 'live',
      legacy = m === 'old' || m === 'oldgallery'
    const gridPos = grid.attributes.position,
      base = h(a.u, a.v)
    for (let k = 0; k < gridPos.count; k++)
      gridPos.setY(
        k,
        live ? h(a.u + gridPos.getX(k), a.v + gridPos.getZ(k)) - base : 0,
      )
    gridPos.needsUpdate = true
    grid.computeVertexNormals()
    marker.visible = live && !!a.contact
    if (marker.visible)
      marker.position.set(
        a.contact.x - a.u,
        a.contact.y - base + 0.012,
        a.contact.z - a.v,
      )
    let roster = group ? [0, 6, 7, 2, 3, 4, 9, 18, 1, 8, 5, 15] : [i]
    for (let [j, id] of roster.entries()) {
      const x = group ? (j - 5.5) * 0.77 : 0
      if (legacy) {
        let obj = old[id].root
        scene.add(obj)
        extras.push(obj)
        obj.position.x = x
        obj.traverse((o) => {
          if (o.isMesh) o.material.wireframe = get('mesh').checked
        })
      } else {
        let p = group
          ? { ...actors[id].p, cloth: [0, 6, 7, 2, 3, 2, 4, 4, 1, 8, 5, 5][j] }
          : live
            ? a.p
            : draft
        let model = human(scene, id, p, live ? a.lod : L, m)
        models.push(model)
        if (live) {
          for (let [n, o] of model.r.bones.entries()) {
            let src = a.r.bones[n]
            o.position.copy(src.position)
            o.rotation.copy(src.rotation)
            o.scale.copy(src.scale)
          }
          model.root.rotation.y = a.heading
        } else {
          const test = group ? 'espera' : get('pose').value
          model.state = test
          animateHuman(
            model,
            { moving: test === 'paseo', t: 0.22, fallen: test === 'herido' },
            true,
          )
        }
        model.root.position.x = x
        let mat = model.mesh.material
        mat.wireframe = get('mesh').checked
        if (m === 'bones') {
          mat.transparent = true
          mat.opacity = 0.23
          mat.depthWrite = false
          let helper = new T.SkeletonHelper(model.root)
          helper.material.depthTest = false
          helper.renderOrder = 5
          scene.add(helper)
          extras.push(helper)
        }
      }
    }
    let tri = 0,
      count = 0,
      mats = new Set()
    for (let o of [...models.map((a) => a.root), ...extras])
      o.traverse((n) => {
        if (n.isMesh) {
          count++
          mats.add(n.material)
          tri += (n.geometry.index || n.geometry.attributes.position).count / 3
        }
      })
    get('who').textContent = group
      ? 'De izquierda a derecha · 3 civiles, 3 soldados, 2 oficiales, 2 sanitarios y 2 corresponsales'
      : role(i) +
        ' · ID ' +
        i +
        ' · ' +
        (legacy ? 'V0.3' : 'semilla ' + (live ? a.p : draft).seed)
    get('live').textContent = active ? 'Escena en pausa' : 'Estado inicial'
    get('status').textContent =
      a.state + ' · ' + (a.moving ? 'en movimiento' : 'en reposo')
    get('action').textContent = description[a.state] || ''
    get('shape').textContent =
      count +
      (count === 1 ? ' malla · ' : ' mallas · ') +
      tri.toLocaleString('es-CL') +
      ' triángulos · ' +
      mats.size +
      (mats.size === 1 ? ' material · ' : ' materiales · ') +
      (legacy
        ? 'Pivotes rígidos'
        : 'LOD ' +
          (live ? a.lod : L) +
          ' · ' +
          models[0].r.bones.length +
          ' huesos · SkinnedMesh')
    get('floor').textContent =
      'Cota ' +
      base.toFixed(2) +
      ' m · ' +
      ((Math.atan(gradient(a.u, a.v)) * 180) / Math.PI).toFixed(1) +
      '°'
    get('gap').textContent = a.contact
      ? 'Apoyo en campaña ' + (a.contact.gap * 1000).toFixed(1) + ' mm'
      : 'Sin muestra'
    get('pose').hidden = group || legacy || live
    get('editor').hidden = group || legacy || live
    get('legend').textContent =
      m === 'materials'
        ? 'Código fijo por material · lana azul, algodón claro, cuero café, metal dorado'
        : m === 'anatomy'
          ? 'Volúmenes corporales con ropa base'
          : m === 'clothes'
            ? 'Prendas sin equipo de viaje'
            : group
              ? 'Muestrario de vestuario · los roles de campaña se conservan'
              : ''
    draw()
  }
  function frame(a = 0.32) {
    let pose =
      mode.value === 'live'
        ? actors[+select.value].state
        : get('pose').hidden
          ? 'espera'
          : get('pose').value
    const tall = pose === 'rendición'
    angle = group ? 0 : pose === 'herido' && a === 0.32 ? Math.PI / 2 : a
    pitch = pose === 'herido' ? 0.21 : 0.04
    focus = pose === 'herido' ? 0.53 : tall ? 1.11 : 0.88
    radius = group ? 12.5 : tall ? 3.87 : Math.max(2.95, draft.height / 60)
    draw()
  }
  function pick() {
    draft = { ...actors[+select.value].p }
    sync()
    get('saved').textContent = ''
    refresh()
    frame()
  }
  select.onchange = pick
  mode.onchange = () => {
    refresh()
    frame()
  }
  get('pose').onchange = () => {
    refresh()
    frame()
  }
  lod.onchange = get('mesh').onchange = refresh
  edit.oninput = (e) => {
    let k = e.target.id.slice(2)
    draft[k] = +e.target.value
    sync()
    refresh()
    get('saved').textContent = 'Vista previa'
  }
  get('new').onclick = () => {
    draft = identity(
      +select.value,
      crypto.getRandomValues(new Uint32Array(1))[0],
    )
    sync()
    refresh()
    get('saved').textContent = 'Vista previa'
  }
  get('apply').onclick = () => {
    let i = +select.value
    replace(actors[i], { ...draft })
    get('saved').textContent = write(i, draft)
      ? 'Aplicado · perfil local guardado'
      : 'Aplicado durante esta sesión'
    refresh()
  }
  get('reset').onclick = pick
  for (let [id, a] of Object.entries({
    front: 0,
    side: Math.PI / 2,
    backView: Math.PI,
    three: 0.68,
  }))
    get(id).onclick = () => frame(a)
  get('face').onclick = () => {
    if (get('pose').value !== 'espera') {
      get('pose').value = 'espera'
      refresh()
    }
    if (group || mode.value === 'live') {
      mode.value = 'normal'
      refresh()
    }
    angle = 0
    pitch = 0
    focus = mode.value === 'old' ? 1.67 : (1.606 * draft.height) / 173
    radius = 0.54
    draw()
  }
  get('feet').onclick = () => {
    mode.value = 'live'
    refresh()
    angle = actors[+select.value].heading + 0.35
    focus = 0.18
    radius = 1.54
    pitch = 0.17
    draw()
  }
  function zoom(d) {
    radius = T.MathUtils.clamp(radius * d, 0.32, 24)
    draw()
  }
  get('in').onclick = () => zoom(0.83)
  get('out').onclick = () => zoom(1.2)
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = true
  }
  canvas.onlostpointercapture = canvas.onpointerup = () => (drag = false)
  canvas.onpointermove = (e) => {
    if (drag) {
      angle -= e.movementX * 0.011
      pitch = T.MathUtils.clamp(pitch + e.movementY * 0.01, -0.43, 1.42)
      draw()
    }
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    zoom(Math.exp(e.deltaY * 0.001))
  }
  function spin() {
    if (!get('auto').checked) return
    angle += 0.011
    draw()
    loop = requestAnimationFrame(spin)
  }
  get('auto').onchange = () => {
    cancelAnimationFrame(loop)
    spin()
  }
  let closeStudio
  get('studioOpen').onclick = () => {
    cancelAnimationFrame(loop)
    get('auto').checked = false
    window.removeEventListener('resize', draw)
    closeStudio = studio(view, renderer, actors, +select.value, () => {
      closeStudio = null
      window.addEventListener('resize', draw)
      draw()
    })
  }
  get('campOpen').onclick = () => {
    cancelAnimationFrame(loop)
    get('auto').checked = false
    window.removeEventListener('resize', draw)
    closeStudio = campView(view, renderer, actors, +select.value, () => {
      closeStudio = null
      window.addEventListener('resize', draw)
      draw()
    })
  }
  get('classicOpen').onclick = () => {
    cancelAnimationFrame(loop)
    get('auto').checked = false
    window.removeEventListener('resize', draw)
    closeStudio = classic(view, renderer, actors, +select.value, () => {
      closeStudio = null
      window.addEventListener('resize', draw)
      draw()
    })
  }
  get('socOpen').onclick = () => get('aiOpen').onclick('society')
  get('lifeOpen').onclick = () => get('aiOpen').onclick('life')
  get('psychOpen').onclick = () => get('aiOpen').onclick('psych')
  get('stressOpen').onclick = () => get('aiOpen').onclick('stress')
  get('aiOpen').onclick = (scenario) => {
    cancelAnimationFrame(loop)
    get('auto').checked = false
    window.removeEventListener('resize', draw)
    closeStudio = campView(
      view,
      renderer,
      actors,
      +select.value,
      () => {
        closeStudio = null
        window.addEventListener('resize', draw)
        draw()
      },
      scenario === 'society'
        ? 'society'
        : scenario === 'life'
          ? 'life'
          : scenario === 'psych'
            ? 'psych'
            : scenario === 'stress'
              ? 'stress'
              : true,
    )
  }
  function close() {
    closeStudio?.()

    cancelAnimationFrame(loop)
    get('auto').checked = false
    window.removeEventListener('resize', draw)
    view.hidden = true
    clear()
    oldScene.add(...old.map((a) => a.root))
    oldScene.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    grid.dispose()
    marker.geometry.dispose()
    for (let o of [ground, lines, marker]) o.material.dispose()
    renderer.dispose()
    canvas.replaceWith(canvas.cloneNode())
    exit()
  }
  get('quitLab').onclick = close
  window.addEventListener('resize', draw)
  mode.value = 'normal'
  get('pose').value = 'espera'
  pick()
  return close
}
import { human, animateHuman, release, replace } from './HumanCharacterSystem'
import { identity, clothes, write } from './Identity'
import { person } from './village'
