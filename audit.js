import * as T from 'three'
import { human, release } from './HumanCharacterSystem'
import { identity } from './Identity'
import { motion } from './HumanMotionSystem'
import { surfaces } from './TerrainLab'
import { inspectSoles } from './FootIK'
const scene = new T.Scene(),
  dt = 1 / 60,
  rows = []
for (const [name, ground] of Object.entries(surfaces))
  for (const v of [1.25, 2.38, 3.5, -0.86, 'stop', 'turn']) {
    const a = human(scene, 2, identity(2), 0)
    let max = 0,
      slide = 0,
      depth = 0,
      gap = 0,
      ankle = 0,
      samples = 0,
      pr = [],
      last,
      z = 0,
      speed = 0,
      bad = 0,
      delta = [],
      prevArm,
      arm = 0
    for (let i = 0; i < 360; i++) {
      let t = i * dt,
        w =
          v === 'stop' ? (t < 1.65 || t > 3.6 ? 1.51 : 0) : v === 'turn' ? 0 : v
      speed += Math.max(-5 * dt, Math.min(3.5 * dt, w - speed))
      z += speed * dt
      motion(a, {
        t,
        dt,
        x: 0,
        z,
        yaw: v === 'turn' ? t * 1.39 : 0,
        ground,
        action: 'Reposo',
      })
      const y = a.body.getWorldPosition(new T.Vector3()).y
      if (i) {
        max = Math.max(max, Math.abs(y - last))
        delta.push(Math.abs(y - last))
      }
      last = y
      const q = a.joint('shoulder1').quaternion
      if (prevArm) arm = Math.max(arm, q.angleTo(prevArm))
      prevArm = q.clone()
      const soles = inspectSoles(a, ground)
      for (let j = 0; j < 2; j++) {
        const f = a.motor.feet[j],
          p = a.joint('ankle' + f.s).getWorldPosition(new T.Vector3())
        const g = soles[j].gap
        depth = Math.max(depth, -g)
        if (!f.air) {
          samples++
          gap = Math.max(gap, Math.abs(g))
          if (Math.abs(g) > 0.01) bad++
          if (pr[j])
            slide = Math.max(slide, Math.hypot(p.x - pr[j].x, p.z - pr[j].z))
        }
        pr[j] = f.air ? null : p
      }
    }
    rows.push({
      name,
      v,
      max,
      p95: delta.sort((a, b) => a - b)[341],
      slide,
      depth,
      gap,
      bad,
      samples,
      arm,
    })
    release(a)
  }
console.log(JSON.stringify(rows, null, 2))
