import { experiment, gaits } from './StudioScene'
import { actions } from './Activities'
import { identity } from './Identity'
import { strict as assert } from 'node:assert'
import * as T from 'three'
const actors = Array.from({ length: 24 }, (_, i) => ({ p: identity(i) }))
const base = {
  id: 2,
  lod: 0,
  gait: 'Quieto',
  action: 'Reposo',
  terrain: 'Plano',
  turn: 1,
  brake: 5,
  accel: 3.5,
  speed: 1,
  arms: 1,
  stride: 1,
  follow: true,
  ik: 1,
  fatigue: 0,
  scene: 'Individual',
}
const records = []
for (let item of [...actions, ...Object.keys(gaits), 'Comunidad']) {
  const x = experiment(
    {
      ...base,
      ...(item in gaits
        ? { gait: item }
        : item === 'Comunidad'
          ? { scene: item }
          : { action: item }),
    },
    actors,
  )
  let min = 1,
    maxDelta = 0,
    distance = 0,
    closest = 10,
    worst = 0,
    bottom = 0,
    minFinger = 100,
    held = 0,
    knee = 2
  const arm = new T.Vector3(),
    v = new T.Vector3()
  for (let i = 0; i <= 360; i++) {
    x.step(i / 60, 1 / 60)
    for (const o of x.list) {
      let { a, props } = o
      const c = a.motor
      if (i > 0)
        maxDelta = Math.max(maxDelta, Math.abs(a.body.position.y - o.last))
      if (i > 0 && Math.abs(a.body.position.y - o.last) > 0.085)
        console.error(
          item,
          i,
          o.action,
          o.gait,
          a.body.position.y,
          o.last,
          c.feet.map((f) => f.anchor.toArray()),
        )
      o.last = a.body.position.y
      assert(
        a.r.bones.every((b) => b.matrixWorld.elements.every(Number.isFinite)),
      )
      knee = Math.min(knee, a.joint('knee1').getWorldPosition(v).y)
      if (i % 30 === 0) {
        const g = a.mesh.geometry
        for (let j = 0; j < g.attributes.position.count; j++) {
          v.fromBufferAttribute(g.attributes.position, j)
          a.mesh.applyBoneTransform(j, v).applyMatrix4(a.mesh.matrixWorld)
          assert(Number.isFinite(v.y))
          if (v.y < -0.025 && v.y < bottom)
            console.error(
              item,
              i,
              v.y,
              a.r.bones[g.attributes.skinIndex.getX(j)].name,
              c.contacts.map((q) => q.gap),
            )
          bottom = Math.min(bottom, v.y)
        }
      }
      if ((props.cup || props.packageMode) && i >= 80 && i <= 196) {
        props.group.updateMatrixWorld(true)
        a.joint('wrist1').localToWorld(arm.set(-0.012, -0.087, 0))
        props.item.worldToLocal(arm)
        const dx = Math.max(0, Math.abs(arm.x) - (props.cup ? 0.047 : 0.167)),
          dy = Math.max(0, Math.abs(arm.y) - (props.cup ? 0.06 : 0.103)),
          dz = Math.max(0, Math.abs(arm.z) - (props.cup ? 0.047 : 0.114))
        let d = Math.hypot(dx, dy, dz)
        closest = Math.min(closest, d)
        worst = Math.max(worst, d)
        held++
      }
    }
  }
  records.push({
    item,
    maxDelta,
    bottom,
    knee,
    ...(held ? { closest, worst, held } : {}),
  })
  x.clear()
}
console.log(JSON.stringify(records, null, 2))
