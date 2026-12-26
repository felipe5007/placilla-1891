import * as T from 'three'
import { human, release } from './HumanCharacterSystem'
import { identity } from './Identity'
import { motion, costs, signature } from './HumanMotionSystem'
import { surfaces } from './TerrainLab'
import { actions } from './Activities'
import { expressions } from './GazeSystem'
import { strict as assert } from 'node:assert'
const scene = new T.Scene(),
  summary = []
let a = human(scene, 2, identity(2), 0)
const dt = 1 / 60
for (const [name, ground] of Object.entries(surfaces)) {
  for (const speed of [0, 1.25, 3.5]) {
    let gap = 0,
      drift = 0,
      count = 0,
      sum = 0,
      knee = 0,
      bad = 0,
      ankle = 0,
      prev = [],
      penetration = 0,
      maxJump = 0,
      last = 0
    a.motor = null
    for (let n = 0; n < 300; n++) {
      const t = n * dt
      motion(a, { x: 0, z: t * speed, t, dt, yaw: 0, ground, action: 'Reposo' })
      const c = a.motor
      if (n) maxJump = Math.max(maxJump, Math.abs(last - a.body.position.y))
      last = a.body.position.y
      c.feet.forEach((f, j) => {
        const pt = a.joint('ankle' + f.s).getWorldPosition(new T.Vector3())
        const g = c.contacts[j].gap
        assert(Number.isFinite(g))
        penetration = Math.min(penetration, g)
        if (!f.air && n > 60) {
          gap = Math.max(gap, Math.abs(g))
          sum += Math.abs(g)
          count++
          if (Math.abs(g) > 0.01) bad++
          if (prev[j]) drift = Math.max(drift, pt.distanceTo(prev[j]))
        }
        prev[j] = f.air ? null : pt
        knee = Math.max(knee, a.joint('knee' + f.s).rotation.x)
        ankle = Math.max(ankle, Math.abs(a.joint('ankle' + f.s).rotation.x))
      })
    }
    summary.push({
      name,
      speed,
      count,
      gap,
      mean: sum / count,
      bad,
      drift,
      knee,
      ankle,
      penetration,
      maxJump,
    })
  }
}
console.log(JSON.stringify(summary))
let total = 0,
  maxYaw = 0,
  closed = 0,
  breathe = new Set(),
  eye = new Set(),
  jaw = new Set()
for (let i = 0; i < 24; i++) {
  release(a)
  a = human(scene, i, identity(i), i < 4 ? 0 : 1)
  let previous = 0
  for (let n = 0; n < 360; n++) {
    const t = n * dt
    motion(a, {
      x: 0,
      z: 0,
      t,
      dt,
      yaw: n > 70 ? 2.9 : 0,
      ground: surfaces.Plano,
      action: actions[Math.floor(n / 14) % actions.length],
      expression: Object.keys(expressions)[n % 11],
      target: [0.9, 1.62, 1.3],
      time: t,
    })
    const c = a.motor
    if (c.blink > 0.85) closed++
    maxYaw = Math.max(maxYaw, Math.abs(c.yaw - previous))
    previous = c.yaw
    breathe.add(a.joint('chest').scale.z.toFixed(4))
    eye.add(a.joint('eye1').position.x.toFixed(4))
    jaw.add(a.joint('jaw').rotation.x.toFixed(4))
    for (let b of a.r.bones)
      assert(b.matrixWorld.elements.every(Number.isFinite))
    total++
  }
}
assert(
  maxYaw < 0.09 && closed && eye.size > 5 && breathe.size > 10 && jaw.size > 10,
)
console.log(
  JSON.stringify({
    total,
    maxYaw,
    closed,
    eye: eye.size,
    breath: breathe.size,
    jaw: jaw.size,
    costs,
    signatures: new Set(
      Array.from({ length: 24 }, (_, i) =>
        JSON.stringify(signature(identity(i))),
      ),
    ).size,
  }),
)
