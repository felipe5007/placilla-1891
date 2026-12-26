import * as T from 'three'
import { clamp } from './FootIK'
export const ease = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
const V = T.Vector3
export function sockets(item, kind) {
  const holder = new T.Group()
  holder.name = kind
  for (const s of kind === 'saco' ? [-1, 1] : [1]) {
    const mark = new T.Object3D()
    mark.name = 'grip' + s
    if (kind === 'saco') mark.position.set(0.169 * s, 0.012, 0)
    if (kind === 'asa') mark.position.set(0.069, 0.025, 0)
    holder.add(mark)
  }
  item.add(holder)
  return holder.children
}
export function hands(actor, item, kind, weight, input) {
  input.grasp = {}
  for (const s of kind === 'saco' ? [-1, 1] : [1]) {
    const anchor = item.getObjectByName('grip' + s)
    const point = anchor
      .getWorldPosition(new V())
      .sub(new V(actor.u, input.ground(actor.u, actor.v), actor.v))
      .applyAxisAngle(new V(0, 1, 0), -actor.heading)
      .divideScalar(actor.root.scale.x)
    const v = point.clone().add(new V(0.025 * s, 0.055, -0.066))
    if (kind === 'asa') v.copy(point).add(new V(.025,.055,-.066).applyAxisAngle(new V(1,0,0),3.33*input.load))
    input.grasp[s] = { point, v, k: weight, anchor }
  }
}
export function measure(a, input) {
  const out = []
  for (const s of [-1, 1]) {
    const g = input.grasp?.[s]
    if (!g?.anchor || g.k < 0.99) continue
    const palm = a.joint('wrist' + s).localToWorld(new V(-s * 0.012, -0.087, 0))
    out.push(palm.distanceTo(g.anchor.getWorldPosition(new V())))
  }
  return out
}
export function couple(a, item, input, lift) {
  const delta = new V(),
    p = new V()
  let n = 0
  for (const s of [-1, 1]) {
    const grip = input.grasp[s]
    if (!grip || grip.k < 0.99) continue
    delta.add(
      a
        .joint('wrist' + s)
        .localToWorld(new V(-s * 0.012, -0.087, 0))
        .sub(grip.anchor.getWorldPosition(p)),
    )
    n++
  }
  item.userData.heldBy = n ? a.id : null
  if (!n || !lift) return
  delta.divideScalar(n).clampLength(0, 0.046).multiplyScalar(lift)
  item.position.copy(
    item.parent.worldToLocal(item.getWorldPosition(p).add(delta)),
  )
}
