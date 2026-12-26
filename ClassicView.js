import { land, randomState } from './TerrainManager'
import * as T from 'three'
import { createInteractions } from './WorldInteractionSystem'
import { createNavigation } from './NavigationSystem'
import { human, release } from './HumanCharacterSystem'
import { h, path } from './Ground'
const V = T.Vector3
export function campView(view, renderer, source, selected, exit) {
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
  for (let i = 14; i <= 22; i++)
    agents[i] = Object.assign(human(scene, i, { ...source[i].p }, 0), { id: i })
  agents.forEach((a) => (a.mesh.castShadow = true))
  const c = createInteractions(scene, agents, createNavigation())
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
    const st = j.st
    dot(markers, 0xffba44, 0.08).position.set(st.x, h(st.x, st.z) + 0.05, st.z)
    if (st.dest)
      dot(markers, 0xffba44, 0.08).position.set(
        st.dest[0],
        h(...st.dest) + 0.05,
        st.dest[1],
      )
    j.dots = [dot(targets, 0x36ffff, 0.033), dot(targets, 0x36ffff, 0.033)]
    j.hand = (st.grips || []).map(() => dot(targets, 0xff537a, 0.032))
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
  panel.innerHTML = `<small>PLACILLA 1891 · 05.1</small><h2>Campamento Vivo</h2>
 <button id="cexit">Volver</button> <button id="cpause">Pausa</button> <button id="cstep">+ 1/30 s</button> <button id="creset">Reiniciar</button>
 <label>Ritmo<select id="cspeed"><option>0.5</option><option selected>1</option><option>2</option><option>4</option></select></label>
 <label>Vista<select id="ccam"><option>General</option><option>Seguimiento</option><option>Primera persona</option><option>Libre</option></select></label>
 <label>Actividad<select id="cwho">${c.jobs.map((j) => '<option value="' + j.i + '">' + j.a.id + ' · ' + j.st.name + '</option>').join('')}</select></label>
 <label><input type="checkbox" id="csolo"> Repetir solo la selección al terminar</label>
 <button id="ccancel">Interrumpir actividad</button>
 <p>Arrastra para girar y usa la rueda para acercarte. En vista libre usa WASD y Q/E para la altura.</p>
 <label><input type="checkbox" id="cmarks"> Puntos de aproximación</label>
 <label><input type="checkbox" id="cik"> IK · pies celestes y agarres rosados</label>
 <p id="cstats"></p><small>OCUPACIÓN Y CICLOS</small><div id="clist" style="line-height:1.65"></div>`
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
    r = 15,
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
    r = mode === 1 ? (chosen() === 3 ? 3.5 : 2.9) : 15
    center.set(0, 0.85, 24)
  }
  const pause = (v) => {
    paused = v
    get('pause').textContent = v ? 'Continuar' : 'Pausa'
  }
  const chosen = () => +get('who').value
  function advance(dt) {
    const i = chosen()
    c.update(dt, {
      solo: get('solo').checked
        ? new Set([i, i === 3 || i === 4 ? 7 - i : i])
        : null,
    })
  }
  function reset() {
    acc = 0
    c.reset(true)
    advance(0.00001)
  }
  get('reset').onclick = reset
  get('pause').onclick = () => pause(!paused)
  get('step').onclick = () => {
    pause(true)
    advance(1 / 30)
  }
  get('cancel').onclick = () => c.cancel(chosen() + 14)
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
  function frame(now) {
    const dt = last === undefined ? 0 : Math.max(0, (now - last) / 1000)
    last = now
    if (dt) fps = fps ? 0.9 * fps + 0.1 / dt : 1 / dt
    if (!paused) acc += Math.min(dt, 0.35) * +get('speed').value
    while (acc >= 1 / 30) {
      advance(1 / 30)
      acc -= 1 / 30
    }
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
      const focus = mode === 1 ? new V(a.u, h(a.u, a.v) + 0.98, a.v) : center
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
        j.hand.forEach((o, i) => j.st.grips[i].getWorldPosition(o.position))
      }
    }
    environment(c.time, cam, true)
    renderer.render(scene, cam)
    a.root.visible = true
    get('stats').textContent =
      c.time.toFixed(1) +
      ' s · ' +
      fps.toFixed(1) +
      ' FPS · ' +
      renderer.info.render.calls +
      ' llamadas · ' +
      renderer.info.render.triangles +
      ' triángulos · ' +
      job.status +
      ' · Última acción · ' +
      job.last
    get('list').innerHTML = c.jobs
      .map(
        (j) =>
          j.st.name +
          ' · ' +
          (j.st.owner ?? '—') +
          ' · ' +
          names[j.stage] +
          ' · ' +
          j.st.uses,
      )
      .join('<br>')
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
    panel.remove()
    original.hidden = false
    exit()
  }
  get('exit').onclick = close
  reset()
  raf = requestAnimationFrame(frame)
  return close
}
