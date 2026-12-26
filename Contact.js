import * as T from 'three'
import { h } from './Ground'
const point = new T.Vector3(),
  soles = new WeakMap()
// Feet are the last sphere fused into each leg. Cache unique support vertices.
function sole(g) {
  if (soles.has(g)) return soles.get(g)
  let a = g.attributes.position,
    out = new Map()
  for (let i = 0; i < a.count; i++) {
    point.fromBufferAttribute(a, i)
    if (point.y < -0.81)
      out.set(
        point
          .toArray()
          .map((v) => v.toFixed(4))
          .join(','),
        point.clone(),
      )
  }
  let result = [...out.values()]
  soles.set(g, result)
  return result
}
export function settle(a, fallen) {
  let { root, body, limbs } = a
  root.updateMatrixWorld(true)
  let delta = Infinity,
    anchor
  function measure() {
    const y = point.y - h(point.x, point.z)
    if (y < delta) {
      delta = y
      anchor = point.clone()
    }
  }
  if (fallen) {
    root.traverse((m) => {
      if (!m.isMesh) return
      const p = m.geometry.attributes.position
      for (let i = 0; i < p.count; i += 3) {
        point.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)
        measure()
      }
    })
  } else
    for (const i of [0, 2]) {
      let mesh = limbs[i].children[0]
      for (let v of sole(mesh.geometry)) {
        point.copy(v).applyMatrix4(mesh.matrixWorld)
        measure()
      }
    }
  body.position.y -= delta
  anchor.y -= delta
  a.contact = {
    x: anchor.x,
    y: anchor.y,
    z: anchor.z,
    gap: anchor.y - h(anchor.x, anchor.z),
    adjustment: -delta,
  }
}
