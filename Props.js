import * as T from 'three'
import { clamp } from './FootIK'
const V = T.Vector3
function smooth(t) {
  t = clamp(t)
  return t * t * (3 - 2 * t)
}
export function furniture(scene, action, x, y, z, scale) {
  const group = new T.Group()
  scene.add(group)
  group.position.set(x, y, z)
  group.scale.setScalar(scale)
  function part(w, h, d, X, Y, Z, color = 0x876044, parent = group) {
    let o = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({ color, roughness: 0.82 }),
    )
    o.position.set(X, Y, Z)
    parent.add(o)
    return o
  }
  const seat = action === 'Sentarse' || action === 'Levantarse'
  const cup = action === 'Beber' || action === 'Manipular'
  const packageMode = action === 'Transportar' || action === 'Recoger'
  if (seat) {
    part(1, 0.065, 0.41, 0, 0.395, -0.348)
    for (const s of [-1, 1])
      part(0.083, 0.37, 0.33, s * 0.382, 0.185, -0.348, 0x563c2c)
  }
  const item = new T.Group()
  if (cup) {
    part(0.47, 0.055, 0.39, 0.423, 0.819, 0.372)
    for (let i of [-1, 1])
      for (let j of [-1, 1])
        part(0.048, 0.79, 0.048, 0.423 + i * 0.194, 0.395, 0.372 + j * 0.157)
    const tin = new T.Mesh(
      new T.CylinderGeometry(0.047, 0.041, 0.12, 20),
      new T.MeshStandardMaterial({
        color: 0xb4aea0,
        metalness: 0.38,
        roughness: 0.44,
      }),
    )
    item.add(tin)
    part(0.045, 0.016, 0.018, 0.064, 0.025, 0, 0x858179, item)
    group.add(item)
  } else if (packageMode) {
    group.add(item)
    part(0.334, 0.206, 0.228, 0, 0, 0, 0x986544, item)
    for (let s of [-1, 1])
      part(0.018, 0.211, 0.233, s * 0.103, 0, 0, 0x503b2d, item)
    if (action === 'Recoger') {
      part(0.54, 0.065, 0.4, 0, 0.493, 0.404)
      for (let i of [-1, 1]) part(0.072, 0.48, 0.368, i * 0.218, 0.24, 0.404)
    }
  }
  return { group, item, seat, cup, packageMode, action, scale }
}
export function objectTask(props, m) {
  const { group, item, seat, cup, packageMode, action, scale: k } = props
  let time = m.time
  if (seat) {
    const progress =
      action === 'Sentarse' ? smooth(time / 1.1) : smooth((time - 2.1) / 1.2)
    const distance = 0.73 * (action === 'Sentarse' ? 1 - progress : progress)
    m.z = group.position.z + k * distance
    if (action === 'Sentarse' && time < 1.08) m.action = 'Reposo'
    if (action === 'Levantarse') {
      m.action = time < 0.4 ? 'Sentarse' : 'Levantarse'
      m.time = Math.max(0, time - 0.4)
    }
  }
  if (!cup && !packageMode) return
  const transport = action === 'Transportar'
  const grab = transport
    ? 1
    : smooth((time - 0.15) / 0.72) * (1 - smooth((time - 4.95) / 0.8))
  const lift = transport
    ? 1
    : smooth((time - 1.12) / 1.12) * (1 - smooth((time - 3.33) / 1.15))
  const high = action === 'Beber',
    wobble = lift * Math.sin(time * 4)
  if (transport) {
    group.position.set(m.x, m.ground(m.x, m.z), m.z)
    group.rotation.y = m.yaw
  }
  item.position.copy(cup ? new V(0.31, 0.907, 0.32) : new V(0, 0.629, 0.408))
  item.position.lerp(
    cup
      ? high
        ? new V(0.041, 1.506, 0.174)
        : new V(0.16, 1.136, 0.314)
      : new V(0, 1.055, 0.371),
    lift,
  )
  item.position.y += wobble * 0.008
  item.rotation.x = high ? -0.55 * lift : 0
  item.rotation.y = action === 'Manipular' ? 0.47 * wobble : 0
  m.grasp = {}
  for (let s of [-1, 1]) {
    if (cup && s === -1) continue
    const wrist = item.position
      .clone()
      .add(cup ? new V(0.084, 0.058, -0.065) : new V(s * 0.199, 0.076, -0.051))
    const point = item.position
      .clone()
      .add(cup ? new V(0.047, 0, 0) : new V(s * 0.177, 0, 0))
    m.grasp[s] = { v: wrist, k: grab, point }
  }
  m.target = item.position
    .clone()
    .multiplyScalar(k)
    .add(group.position)
    .toArray()
}
