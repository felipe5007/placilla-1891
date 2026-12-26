import * as T from 'three'
import { human, release } from './HumanCharacterSystem'
import { identity } from './Identity'
import { motion } from './HumanMotionSystem'
let scene = new T.Scene(),
  result = []
const ray = new T.Ray(),
  hit = new T.Vector3(),
  box = new T.Box3()
for (let cloth = 0; cloth < 9; cloth++) {
  const a = human(scene, 2, { ...identity(2), cloth }, 0),
    g = a.mesh.geometry,
    regions = g.userData.trace
  const upper = regions.filter((r) => r.b === a.r.b.pelvis && r.c === 2),
    legs = regions.filter(
      (r) => r.c === 7 && [a.r.b.hip1, a.r.b['hip-1']].includes(r.b),
    )
  if (!legs.length || !upper.length) throw Error('regions')
  function sample() {
    let edges = [],
      verts = {},
      n = 0
    for (const r of [...upper, ...legs])
      for (let i = r.start; i < r.start + r.len; i++) {
        let v = new T.Vector3().fromBufferAttribute(g.attributes.position, i)
        verts[i] = a.mesh.applyBoneTransform(i, v)
        if (!v.toArray().every(Number.isFinite)) throw Error('NaN')
      }
    for (const r of legs)
      for (let i = r.start + r.n; i < r.start + r.len; i++) {
        const l = i + 1 - +((i - r.start + 1) % r.n === 0) * r.n
        edges.push(
          [verts[i], verts[l]],
          [verts[i], verts[i - r.n]],
          [verts[i], verts[l - r.n]],
        )
      }
    const tris = []
    for (const r of upper)
      for (let i = r.start + r.n; i < r.start + r.len; i++) {
        const l = i + 1 - +((i - r.start + 1) % r.n === 0) * r.n
        for (const t of [
          [i - r.n, l - r.n, i],
          [i, l - r.n, l],
        ]) {
          let pts = t.map((k) => verts[k])
          tris.push([new T.Box3().setFromPoints(pts), pts])
        }
      }
    for (const [x, y] of edges) {
      box.setFromPoints([x, y])
      ray.origin.copy(x)
      ray.direction.subVectors(y, x).normalize()
      for (const [bounds, pts] of tris)
        if (
          box.intersectsBox(bounds) &&
          ray.intersectTriangle(...pts, false, hit) &&
          x.distanceToSquared(hit) < x.distanceToSquared(y)
        ) {
          n++
          break
        }
    }
    return n
  }
  let z = 0,
    t = 0
  for (const [action, speed] of [
    ['Reposo', 1.25],
    ['Reposo', 3.5],
    ['Agacharse', 0],
    ['Sentarse', 0],
    ['Levantarse', 0],
    ['Estirarse', 0],
    ['Arrodillarse', 0],
    ['Transportar', 1],
    ['Saludar', 0],
  ]) {
    let hits = []
    for (let i = 1; i <= 60; i++) {
      z += speed / 30
      t += 1 / 30
      motion(a, {
        action,
        t,
        time: i / 30,
        dt: 1 / 30,
        x: 0,
        z,
        yaw: 0,
        ground: () => 0,
      })
      if (i % 10 === 0) hits.push(sample())
    }
    result.push({ cloth, action, speed, hits })
  }
  release(a)
}
console.log(JSON.stringify(result))
