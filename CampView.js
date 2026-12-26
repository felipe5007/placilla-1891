import { benchmark } from './Benchmark'
import { society } from './SocietyObserver'
import { observer } from './LifeObserver'
import { psychology } from './PsychologyInspector'
import { controls } from './PopulationAnalytics'
import { land, randomState } from './TerrainManager'
import * as T from 'three'
import { cognition } from './HumanCognitiveSystem'
import { inspector } from './CognitiveInspector'
import { createNavigation } from './NavigationSystem'
import { human, release } from './HumanCharacterSystem'
import { h, path } from './Ground'
const V = T.Vector3
export function campView(view, renderer, source, selected, exit, all = false) {
  const canvas = renderer.domElement,
    original = view.querySelector('aside'),
    panel = document.createElement('aside')
  original.hidden = true
  view.insertBefore(panel, canvas)
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(45, 1, 0.025, 120),
    agents = []
  scene.background = new T.Color(0xcdd3cb)
  scene.fog = new T.Fog(0xcdd3cb, 14, 45)
  const sun = new T.DirectionalLight(0xffead0, 2.1)
  sun.position.set(-5, 7, 3)
  scene.add(sun, new T.HemisphereLight(0xfff5e5, 0xa49783, 1.68))
  const seed = randomState()
  const environment = land(scene, () => {})
  randomState(seed)
  cam.far = 550
  const oldShadows = renderer.shadowMap.enabled
  renderer.shadowMap.enabled = true
  sun.position.set(-8, 12, 29)
  sun.target.position.set(0, 0, 24)
  scene.add(sun.target)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, {
    left: -10,
    right: 10,
    bottom: -10,
    top: 10,
    near: 0.2,
    far: 38,
  })
  sun.shadow.camera.updateProjectionMatrix()
  for (let i = all ? 0 : 14; i <= (all ? 23 : 22); i++)
    agents[i] = Object.assign(human(scene, i, { ...source[i].p }, 0), { id: i })
  agents.forEach((a) => (a.mesh.castShadow = true))
  const c = cognition(scene, agents, createNavigation())
  const markers = new T.Group(),
    targets = new T.Group()
  scene.add(markers, targets)
  function dot(group, color, r) {
    const o = new T.Mesh(
      new T.SphereGeometry(r, 10, 8),
      new T.MeshBasicMaterial({ color, depthTest: false }),
    )
    o.renderOrder = 20
    group.add(o)
    return o
  }
  for (const j of c.jobs) {
    for (const st of j === c.jobs[0] ? c.stations : []) {
      dot(markers, 0xffba44, 0.08).position.set(
        st.x,
        h(st.x, st.z) + 0.05,
        st.z,
      )
      if (st.dest)
        dot(markers, 0xffba44, 0.08).position.set(
          st.dest[0],
          h(...st.dest) + 0.05,
          st.dest[1],
        )
    }
    j.dots = [dot(targets, 0x36ffff, 0.033), dot(targets, 0x36ffff, 0.033)]
    j.hand = [0, 1].map(() => dot(targets, 0xff537a, 0.032))
    j.shade = new T.Mesh(
      new T.CircleGeometry(0.34, 18).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        color: 0x291900,
        transparent: true,
        opacity: 0.23,
        depthWrite: false,
      }),
    )
    scene.add(j.shade)
  }
  const caption = document.createElement('div')
  caption.style.cssText =
    'position:absolute;bottom:4%;right:5%;padding:10px;background:#142428df;color:white;font:16px Arial;pointer-events:none'
  view.append(caption)
  panel.style.cssText =
    'padding:14px 18px;font:14px/1.45 Arial;line-height:1.45'
  panel.innerHTML = `<small>PLACILLA 1891　 /　 V0.9</small><h2 style="font-size:21px;margin:6px 0">AI INSPECTOR</h2>
 <button id="cexit">Volver</button> <button id="cpause">Pausa</button> <button id="cstep">+ 0,05 s</button> <button id="creset">Reiniciar</button>
 <div style="display:flex;gap:5px"><select id="cwho" aria-label="Agente">${c.jobs.map((j, i) => '<option value="' + i + '">' + j.id + ' · ' + j.name + '</option>').join('')}</select>
 <select id="ccam" aria-label="Cámara"><option>General</option><option>Seguimiento</option><option>Primera persona</option><option>Libre</option></select>
 <select style="width:65px" id="cspeed" aria-label="Ritmo"><option>0.5</option><option selected>1</option><option>2</option><option>4</option></select></div>
 <div id="cstats" style="color:#9acaca;margin:6px 0"></div>
 <div id="readout"></div>
 <button id="ccancel">Interrumpir actividad</button>
 <label><input type="checkbox" id="cmarks"> Puntos de aproximación</label>
 <label><input type="checkbox" id="cik"> Objetivos IK</label>
 <small>OCUPACIÓN Y CICLOS</small><div id="clist"></div><p>Arrastra para girar. Rueda para acercar. Vista libre con WASD y Q/E.</p>`

  const get = (id) => panel.querySelector('#c' + id),
    prior = {},
    keys = new Set()
  for (const k of [
    'onpointerdown',
    'onpointermove',
    'onpointerup',
    'onlostpointercapture',
    'onwheel',
  ])
    prior[k] = canvas[k]
  let az = 2.91,
    el = 0.46,
    r = 19,
    drag = false,
    paused = false,
    last,
    raf,
    fps = 0,
    acc = 0
  const center = new V(0, 0.85, 24),
    offset = new V()
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = true
  }
  canvas.onlostpointercapture = canvas.onpointerup = () => (drag = false)
  canvas.onpointermove = (e) => {
    if (drag) {
      az -= e.movementX * 0.007
      el = T.MathUtils.clamp(el + e.movementY * 0.005, -1.35, 1.45)
    }
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    r = T.MathUtils.clamp(r * Math.exp(e.deltaY * 0.001), 0.55, 28)
  }
  const down = (e) => keys.add(e.code),
    up = (e) => keys.delete(e.code)
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  get('cam').onchange = () => {
    let mode = get('cam').selectedIndex
    az =
      mode === 1
        ? chosen() === 6
          ? 2.2
          : chosen() === 3
            ? 0.15
            : chosen() === 1
              ? -0.72
              : 1.1
        : mode === 2
          ? 0
          : 2.91
    el = mode === 1 ? 0.19 : mode === 2 ? 0.08 : 0.46
    r = mode === 1 ? (chosen() === 3 ? 3.5 : 2.9) : 19
    center.set(0, 0.85, 24)
  }
  const pause = (v) => {
    paused = v
    get('pause').textContent = v ? 'Continuar' : 'Pausa'
  }
  const chosen = () => +get('who').value
  if (all) get('who').value = selected
  const drawInspector = inspector(c, panel, chosen)
  const analytics = controls(c, panel, chosen),
    field = (k) => panel.querySelector('#' + k + '61')
  let frames = 0,
    renderMs = 0,
    uiMs = 0
  if (all === 'stress') {
    field('rest').value = 1
    panel.querySelector('#initial').selectedIndex = 1
  }
  const swap = document.createElement('button')
  swap.textContent = all ? '9 NPC' : '24 NPC'
  get('reset').after(swap)
  swap.onclick = () => {
    close()
    original.querySelector(all ? '#campOpen' : '#aiOpen').click()
  }
  panel.querySelector('#meters').style.cssText =
    'display:grid;grid-template-columns:repeat(3,1fr);gap:4px 10px;font-size:12px'
  const psych = psychology(c, panel, chosen, all === 'psych')
  const life = observer(c, panel, chosen, all === 'life', pause)
  const social = society(c, panel, chosen, all === 'society', reset)
  if (all === 'society')
    panel.querySelector('h2').textContent = 'Campamento Vivo 5.1'
  function advance(dt) {
    c.update(dt)
  }
  function reset() {
    acc = 0
    c.seed = +field('seed').value
    c.reset(true)
    field('water').onchange()
    field('rest').onchange()
    let n = panel.querySelector('#initial').selectedIndex
    if (n) c.jobs.forEach((j) => (j.n[n === 1 ? 'sed' : 'cansancio'] = 1))
    if (all === 'stress') {
      c.toggle(8, false)
      c.block([0.2, 20.7])
    }
    advance(0.00001)
  }
  get('reset').onclick = reset
  get('pause').onclick = () => pause(!paused)
  get('step').onclick = () => {
    pause(true)
    advance(1 / 20)
  }
  get('cancel').onclick = () => c.cancel(c.jobs[chosen()].id)
  const names = {
    idle: 'Libre',
    approach: 'Acercándose',
    orient: 'Girando',
    use: 'En uso',
    carry: 'En traslado',
    lower: 'Depositando',
    depart: 'Saliendo',
    recover: 'Recuperando',
    raise: 'Levantándose',
    request: 'Solicitud',
  }
  const measureFrame = benchmark(panel, renderer, c, cam)
  function frame(now) {
    const start = performance.now(),
      m0 = c.stats.motorMs
    const dt = last === undefined ? 0 : Math.max(0, (now - last) / 1000)
    last = now
    if (dt) fps = fps ? 0.9 * fps + 0.1 / dt : 1 / dt
    if (!paused) acc += Math.min(dt, 0.35) * +get('speed').value
    let step = +field('step').value,
      end = +field('end').value
    while (!paused && acc >= step) {
      advance(step)
      acc -= step
      if (end > 0 && c.time >= end - 0.00001) pause(true)
    }
    const sim = performance.now() - start
    const w = canvas.clientWidth,
      H = canvas.clientHeight
    if (w && H && (canvas.width !== w || canvas.height !== H))
      renderer.setSize(w, H, false)
    cam.aspect = w / H || 1
    cam.updateProjectionMatrix()
    const job = c.jobs[chosen()],
      a = job.a,
      mode = get('cam').selectedIndex
    if (mode === 3) {
      const dir = (x, y) => +keys.has('Key' + x) - keys.has('Key' + y)
      center.add(
        new V(dir('D', 'A'), dir('E', 'Q'), dir('S', 'W'))
          .applyAxisAngle(new V(0, 1, 0), az)
          .multiplyScalar(4 * dt),
      )
    }
    offset.setFromSphericalCoords(r, Math.PI / 2 - el, az)
    if (mode === 2) {
      a.joint('head').localToWorld(cam.position.set(0, 0.066, 0.11))
      cam.rotation.set(-el, Math.PI + a.motor.yaw + az, 0, 'YXZ')
      a.root.visible = false
    } else {
      const team = social.target()
      const focus =
        team?.length && mode === 0
          ? new V(
              team.reduce((s, j) => s + j.a.u, 0) / team.length,
              1,
              team.reduce((s, j) => s + j.a.v, 0) / team.length,
            )
          : mode === 1
            ? new V(a.u, h(a.u, a.v) + 0.98, a.v)
            : center
      cam.position.copy(focus).add(offset)
      cam.lookAt(focus)
    }
    markers.visible = get('marks').checked
    targets.visible = get('ik').checked
    for (const j of c.jobs) {
      const b = j.a
      j.shade.position.set(b.u, h(b.u, b.v) + 0.013, b.v)
      if (targets.visible) {
        j.dots.forEach((o, i) => o.position.copy(b.motor.feet[i].goal))
        j.hand.forEach((o, i) => {
          let g = j.st?.grips?.[i]
          o.visible = !!g
          if (g) g.getWorldPosition(o.position)
        })
      }
    }
    scene.fog.far = 55 - 23 * c.weather.fog - 16 * c.weather.smoke
    sun.intensity = 2 * c.weather.light
    environment(c.time, cam, true)
    renderer.shadowMap.enabled = !field('fast').checked
    const t0 = performance.now()
    renderer.render(scene, cam)
    const t1 = performance.now()
    measureFrame(now, sim, c.stats.motorMs - m0, t1 - t0, paused)
    frames++
    renderMs += t1 - t0
    a.root.visible = true
    caption.textContent =
      c.time < c.until
        ? 'Ficción · ' + c.caption
        : 'Campamento Vivo 5.1   /   ' +
          c.jobs.length +
          ' agentes   ·   ' +
          c.stats.completed +
          ' actividades'
    get('stats').textContent =
      c.time.toFixed(1) +
      ' s · ' +
      fps.toFixed(1) +
      ' FPS · ' +
      renderer.info.render.calls +
      ' llamadas · ' +
      c.stats.decisions +
      ' decisiones'
    drawInspector()
    analytics()
    psych()
    life()
    social.draw()
    get('list').innerHTML = c.stations
      .filter((s) => ![3, 4].includes(s.i))
      .map(
        (s) =>
          s.name +
          ' · ' +
          (!s.enabled
            ? 'Inactivo'
            : s.owner == null
              ? 'Libre'
              : 'NPC ' + s.owner) +
          ' · fila ' +
          s.queue.join(' → ') +
          ' · usos ' +
          s.uses,
      )
      .join('<br>')
    uiMs += performance.now() - t1
    get('stats').title =
      'CPU render ' +
      (renderMs / frames).toFixed(2) +
      ' ms · interfaz ' +
      (uiMs / frames).toFixed(2) +
      ' ms'
    raf = requestAnimationFrame(frame)
  }
  function close() {
    cancelAnimationFrame(raf)
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    renderer.shadowMap.enabled = oldShadows
    sun.shadow.dispose()
    agents.forEach(release)
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
    })
    Object.assign(canvas, prior)
    caption.remove()
    panel.remove()
    original.hidden = false
    exit()
  }
  get('exit').onclick = close
  reset()
  if (all === 'life') {
    get('cam').selectedIndex = 1
    get('cam').onchange()
  }
  raf = requestAnimationFrame(frame)
  return close
}
