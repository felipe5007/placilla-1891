import * as T from 'three'
import { human, release, animateHuman } from './HumanCharacterSystem'
import { motion } from './HumanMotionSystem'
import { actions } from './Activities'
import { surfaces } from './TerrainLab'
import { furniture, objectTask } from './Props'
import { clamp } from './FootIK'
export const gaits = {
  Quieto: 0,
  Lento: 0.64,
  Caminar: 1.26,
  Apurado: 1.74,
  Trotar: 2.38,
  Correr: 3.48,
  Retroceder: -0.86,
  Lateral: 1.04,
  Girar: 0,
  'Frenar y partir': 1.51,
}
export const objects = [
  'Sentarse',
  'Levantarse',
  'Beber',
  'Recoger',
  'Manipular',
  'Transportar',
]
const persons = [
  [-2.84, -1.56, 'Caminar', 'Reposo'],
  [-1.4, 0, 'Quieto', 'Conversar'],
  [-0.45, 0, 'Quieto', 'Escuchar'],
  [0.62, -0.55, 'Quieto', 'Sentarse'],
  [1.69, -0.4, 'Quieto', 'Descansar'],
  [2.67, -0.32, 'Quieto', 'Observar'],
  [0, 1.48, 'Lento', 'Transportar'],
  [-2.07, 0.47, 'Quieto', 'Saludar'],
]
export function experiment(config, actors) {
  const scene = new T.Scene(),
    compare = config.scene === 'Comparar',
    crowd = config.scene === 'Comunidad'
  const height = surfaces[crowd ? 'Plano' : config.terrain]
  scene.background = new T.Color(0x19282e)
  const sun = new T.DirectionalLight(0xffe2c1, 2.8),
    rim = new T.DirectionalLight(0xabcaff, 2.35)
  sun.position.set(-4, 5, 3)
  rim.position.set(1, 2, -4)
  scene.add(sun, rim, new T.HemisphereLight(0xfff2dc, 0x8a96a8, 1.82))
  const ground = new T.PlaneGeometry(32, 54, 96, 270).rotateX(-Math.PI / 2)
  const pos = ground.attributes.position,
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i)
    pos.setY(i, height(x, z))
    const col = new T.Color(0x655f4c).multiplyScalar(
      0.88 + 0.05 * Math.sin(x * 8 + z * 12) + 0.1 * Math.cos(z * 4),
    )
    colors.push(col.r, col.g, col.b)
  }
  ground.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  ground.computeVertexNormals()
  const floor = new T.Mesh(
    ground,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  scene.add(floor)
  const grid = []
  for (let i = -56; i <= 56; i++) {
    const x = i * 0.25
    for (let j = -120; j < 120; j++) {
      let z = j * 0.2
      if (i % 2 === 0)
        grid.push(
          x,
          height(x, z) + 0.003,
          z,
          x,
          height(x, z + 0.2) + 0.003,
          z + 0.2,
        )
      if (j % 2 === 0)
        grid.push(
          x,
          height(x, z) + 0.003,
          z,
          x + 0.25,
          height(x + 0.25, z) + 0.003,
          z,
        )
    }
  }
  let gg = new T.BufferGeometry()
  gg.setAttribute('position', new T.Float32BufferAttribute(grid, 3))
  scene.add(
    new T.LineSegments(
      gg,
      new T.LineBasicMaterial({
        transparent: true,
        opacity: 0.14,
        color: 0xf7dfaf,
      }),
    ),
  )
  const rows = crowd
    ? persons
    : compare
      ? [
          [-0.64, 0, config.gait, config.action],
          [0.64, 0, config.gait, config.action],
        ]
      : [[0, 0, config.gait, config.action]]
  const list = rows.map(([x, z, gait, action], i) => {
    let id = crowd ? [5, 2, 3, 0, 9, 1, 7, 12][i] : config.id
    const a = human(scene, id, { ...actors[id].p }, crowd ? 1 : config.lod)
    const old = compare && i === 0
    const props = furniture(
      scene,
      old ? 'Reposo' : action,
      x,
      height(x, z),
      z,
      a.root.scale.x,
    )
    const markers = []
    if (config.bones) {
      const skeleton = new T.SkeletonHelper(a.root)
      skeleton.material.depthTest = false
      skeleton.renderOrder = 4
      scene.add(skeleton)
      a.mesh.material.transparent = true
      a.mesh.material.opacity = 0.4
      a.mesh.material.depthWrite = false
    }
    for (let j of [0, 1]) {
      const point = new T.Mesh(
        new T.SphereGeometry(0.033, 10, 8),
        new T.MeshBasicMaterial({
          depthTest: false,
          transparent: true,
          color: j ? 0xffbb56 : 0x41ebd0,
        }),
      )
      point.renderOrder = 9
      point.visible = config.targets && !old
      markers.push(point)
      scene.add(point)
    }
    if (config.weights) {
      let g = a.mesh.geometry,
        col = g.attributes.color
      for (let j = 0; j < col.count; j++) {
        let weight = 0
        for (let k = 0; k < 2; k++)
          if (g.attributes.skinIndex.getComponent(j, k) === a.r.b[config.bone])
            weight += g.attributes.skinWeight.getComponent(j, k)
        col.setXYZ(j, 0.032 + weight, 0.12 + 0.37 * weight, 0.21 * (1 - weight))
      }
    }
    const shadow = new T.Mesh(
      new T.CircleGeometry(0.32, 24).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        color: 0x0c1116,
        transparent: true,
        opacity: 0.31,
        depthWrite: false,
      }),
    )
    scene.add(shadow)
    return {
      a,
      old,
      x,
      z,
      yaw: crowd ? (i === 1 ? 1.53 : i === 2 ? -1.54 : i === 6 ? 1.57 : 0) : 0,
      gait,
      action,
      props,
      markers,
      shadow,
      velocity: 0,
    }
  })
  function step(t, dt) {
    for (const [i, o] of list.entries()) {
      let { a, old, gait, action, props } = o
      const fixed =
        (objects.includes(action) && action !== 'Transportar') ||
        ['Agacharse', 'Arrodillarse', 'Atender', 'Descansar'].includes(action)
      let speed = fixed
        ? 0
        : gaits[gait] * (crowd ? 1 : config.speed) * (1 - 0.28 * config.fatigue)
      if (gait === 'Frenar y partir' && t > 1.65 && t < 3.6) speed = 0
      if (crowd && i === 6) speed *= Math.cos(t * 0.88)
      if (crowd && i === 0) speed = 0.49 * Math.cos(t * 0.93)
      o.velocity += clamp(
        speed - o.velocity,
        -dt * config.brake,
        dt * config.accel,
      )
      if (gait === 'Girar' && !fixed) o.yaw += dt * config.turn * 1.39
      if (gait === 'Lateral' || (crowd && i === 6)) o.x += o.velocity * dt
      else o.z += o.velocity * dt
      if (crowd && i === 1) action = t % 4 < 2 ? 'Conversar' : 'Escuchar'
      if (crowd && i === 2) action = t % 4 < 2 ? 'Escuchar' : 'Conversar'
      const m = {
        ...config,
        x: o.x,
        z: o.z,
        yaw: o.yaw,
        t,
        dt,
        time: t,
        ground: height,
        action,
        wind: 0.6,
        look: config.follow ? null : config.look,
        target:
          crowd && [1, 2].includes(i)
            ? [list[3 - i].x, 1.55, 0]
            : [o.x + Math.sin(t * 0.9) * 1.3, 1.56, o.z + 2],
      }
      if (!old) objectTask(props, m)
      if (action === 'Levantarse' && t < 0.4 && a.motor == null) {
        // Begin in a settled seated position.
        for (let n = 0; n < 75; n++) motion(a, { ...m, t: 0, dt: 1 / 60 })
      }
      if (old) {
        a.root.position.set(m.x, height(m.x, m.z), m.z)
        a.root.rotation.y = o.yaw
        a.state =
          action === 'Agacharse'
            ? 'miedo'
            : action === 'Rendición'
              ? 'rendición'
              : 'espera'
        animateHuman(a, {
          t,
          moving: Math.abs(o.velocity) > 0.01,
          speed: Math.abs(o.velocity),
          ground: height,
          close: action === 'Conversar',
        })
      } else {
        motion(a, m)
        o.markers.forEach((p, j) => p.position.copy(a.motor.feet[j].goal))
      }
      o.shadow.position.set(m.x, height(m.x, m.z) + 0.008, m.z)
      o.shadow.rotation.x = -Math.atan(
        (height(m.x, m.z + 0.12) - height(m.x, m.z - 0.12)) / 0.24,
      )
      o.shadow.scale.set(1.05, 1, 0.75)
    }
  }
  function clear() {
    for (let { a } of list) release(a)
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
  }
  return { scene, step, list, clear, crowd, compare }
}
