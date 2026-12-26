import * as T from 'three'
const { sin, cos, atan2, acos, hypot, sqrt, PI } = Math
export const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x))
export const wrap = (x) => atan2(sin(x), cos(x))
export const approach = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
const V = T.Vector3,
  Q = T.Quaternion,
  Y = new V(0, 1, 0)
const smooth = (t) => t * t * (3 - 2 * t)
export function feet() {
  return [-1, 1].map((s) => ({
    s,
    goal: new V(),
    anchor: new V(),
    start: new V(),
    q: new Q(),
    air: false,
    initialized: false,
  }))
}
// The swing starts where the previous stance actually ended, even mid-turn.
function footprint(f, c, a, ground, ik) {
  const { yaw, x, z, phase, stride, vx, vz, pace, turn, dt } = c,
    s = f.s,
    k = a.root.scale.x
  const alpha = (phase + (s === 1 ? 0.5 : 0)) % 1
  const support = 0.61 - 0.18 * clamp((pace - 1.4) / 2)
  const baseX = x + cos(yaw) * s * 0.098 * k,
    baseZ = z - sin(yaw) * s * 0.098 * k
  const u = clamp((alpha - support) / (1 - support))
  let air = u > 0 && c.drive > 0.015
  if (!f.initialized) {
    f.anchor.set(baseX, 0, baseZ)
    f.yaw = yaw
    f.startYaw = yaw
    f.start.copy(f.anchor)
    f.initialized = true
  }
  if (air && !f.air) {
    f.start.copy(f.anchor)
    f.startYaw = f.yaw
  }
  const reach = clamp(support * stride * 0.5, 0, 0.37 * k) * clamp(pace * 2)
  let ease = smooth(u)
  if (air) {
    const ahead =
      ((1 - u) * (1 - support) * stride + reach) * clamp(c.drive * 1.3)
    f.anchor
      .set(baseX + vx * ahead, 0, baseZ + vz * ahead)
      .lerp(f.start, 1 - ease)
    const len = hypot(f.anchor.x - baseX, f.anchor.z - baseZ)
    if (len > 0.42 * k)
      f.anchor.lerp(new V(baseX, 0, baseZ), 1 - (0.42 * k) / len)
    f.yaw = f.startYaw + wrap(yaw - f.startYaw) * ease
  }
  if (c.drive < 0.035 && c.pace < 0.045) {
    if (
      !f.settle &&
      (hypot(baseX - f.anchor.x, baseZ - f.anchor.z) > 0.047 ||
        Math.abs(wrap(yaw - f.yaw)) > 0.21)
    ) {
      f.settle = 0.001
      f.start.copy(f.anchor)
      f.startYaw = f.yaw
    }
    if (f.settle) {
      if (s < 0 || !c.feet[0].settle) f.settle += dt / 0.24
      const e = smooth(clamp(f.settle))
      f.anchor.copy(f.start).lerp(new V(baseX, 0, baseZ), e)
      f.yaw = f.startYaw + wrap(yaw - f.startYaw) * e
      if (f.settle >= 1) f.settle = 0
      air = f.settle > 0.002
    }
  } else f.settle = 0
  // A reach violation is a recovery step, never a silent change to a locked anchor.
  if (!air && hypot(f.anchor.x - baseX, f.anchor.z - baseZ) > 0.49 * k)
    f.recover = 0.14
  if (f.recover > 0) {
    air = true
    f.anchor.lerp(new V(baseX, 0, baseZ), clamp(dt / f.recover))
    f.recover -= dt
  }
  f.contactTime = air ? 0 : (f.contactTime || 0) + dt
  f.air = air
  const lift =
    (f.recover > 0 ? 0.045 * sin((PI * f.recover) / 0.14) : 0) +
    0.039 * sin(PI * (f.settle || 0)) +
    (0.076 + 0.092 * clamp((pace - 1) / 2)) * sin(PI * u) ** 1.45 * c.drive * k
  const offset = (s > 0 ? -0.392 : 0.275) * c.kneel * k
  const xx = f.anchor.x + sin(yaw) * offset,
    zz = f.anchor.z + cos(yaw) * offset
  const dx = (ground(xx + 0.055, zz) - ground(xx - 0.055, zz)) / 0.11
  const dz = (ground(xx, zz + 0.085) - ground(xx, zz - 0.085)) / 0.17
  const slope = new V(
    -clamp(dx, -0.45, 0.45) * ik,
    1,
    -clamp(dz, -0.45, 0.45) * ik,
  ).normalize()
  f.q
    .setFromUnitVectors(Y, slope)
    .multiply(
      new Q().setFromAxisAngle(Y, yaw + clamp(wrap(f.yaw - yaw), -0.57, 0.57)),
    )
  if (s > 0 && c.kneel)
    f.q.multiply(new Q().setFromAxisAngle(new V(1, 0, 0), 0.48 * c.kneel))
  if (air)
    f.q.multiply(
      new Q().setFromAxisAngle(
        new V(1, 0, 0),
        sin(2 * PI * u) * 0.22 * c.drive,
      ),
    )
  // Find the highest required ankle position over the actual boot rim.
  const g = a.mesh.geometry,
    pt = new V()
  let top = -Infinity
  for (const id of g.userData.sole) {
    pt.fromBufferAttribute(g.attributes.position, id)
    if (pt.x * s < 0) continue
    pt.x -= s * 0.094
    pt.y -= 0.092
    pt.multiplyScalar(k).applyQuaternion(f.q)
    top = Math.max(top, ground(xx + pt.x, zz + pt.z) - pt.y)
  }
  f.terrain = top
  if (air) {
    const ahead = 0.15 * sin(PI * u)
    const obstacle = ground(xx + vx * ahead, zz + vz * ahead) + 0.092 * k
    top = Math.max(top, Math.min(top + 0.105, obstacle))
    top = Math.max(top, (f.prevTop ?? top) - dt * 1.6)
  }
  f.prevTop = top
  f.goal.set(xx, T.MathUtils.lerp(ground(x, z) + 0.092 * k, top, ik) + lift, zz)
  f.lift = lift
  f.support = support
}
const upper = hypot(0.43, 0.012),
  lower = hypot(0.388, 0.012),
  bias = atan2(0.012, 0.43),
  bias2 = atan2(0.012, 0.388)
export function plant(a, c, ground, ik = 1) {
  const k = a.root.scale.x,
    J = a.joint,
    P = a.body
  if (ik === 0) {
    P.position.y = 0.092 + 0.818 * a.p.leg - c.drop - c.bob
    for (let f of c.feet) {
      const s = f.s,
        H = J('hip' + s),
        K = J('knee' + s),
        A = J('ankle' + s)
      H.scale.setScalar(a.p.leg)
      A.scale.setScalar(1 / a.p.leg)
      H.rotation.set(-s * c.swing - 0.085 - 2 * c.drop, 0, 0)
      K.rotation.x = 0.135 + Math.max(0, -s * c.swing) * 0.9 + 3.3 * c.drop
      A.rotation.set(-H.rotation.x - K.rotation.x, 0, 0)
      f.air = false
      A.getWorldPosition(f.goal)
    }
    return
  }
  const L = upper * a.p.leg,
    M = lower * a.p.leg
  const inv = new Q()
    .setFromAxisAngle(Y, -c.yaw)
    .premultiply(P.quaternion.clone().invert())
  let floor = 0.092 + L + M - 0.009 - c.drop - c.bob
  for (const f of c.feet) {
    footprint(f, c, a, ground, ik)
    let v = (f.local = f.goal
      .clone()
      .sub(a.root.position)
      .divideScalar(k)
      .applyAxisAngle(Y, -c.yaw)
      .sub(new V(P.position.x, 0, P.position.z))
      .applyQuaternion(P.quaternion.clone().invert()))
    v.x -= f.s * 0.094
    floor = Math.min(
      floor,
      v.y + sqrt(Math.max(0.06, (L + M - 0.002) ** 2 - v.x * v.x - v.z * v.z)),
    )
  }
  const ideal =
    0.092 +
    L +
    M -
    0.012 -
    c.drop -
    c.bob * 0.6 -
    c.drive * (0.047 + 0.041 * c.run + 0.067 * c.rough)
  const target = c.baseY + k * Math.min(ideal, floor)
  const last = c.pelvisY ?? target
  const velocity = clamp((target - last) * 18, -1.46, 1.46)
  c.vertical = approach(c.vertical || 0, velocity, 22, c.dt)
  c.pelvisY = Math.min(c.baseY + k * floor, last + c.vertical * c.dt)
  floor = (c.pelvisY - c.baseY) / k
  P.position.y = floor
  for (const f of c.feet) {
    const H = J('hip' + f.s),
      K = J('knee' + f.s),
      A = J('ankle' + f.s)
    H.scale.setScalar(a.p.leg)
    A.scale.setScalar(1 / a.p.leg)
    const v = f.local
    v.y -= floor
    const d = clamp(v.length(), 0.255, L + M - 0.001)
    const bend = acos(clamp((d * d - L * L - M * M) / (2 * L * M), -1, 1))
    const side = clamp(atan2(v.x, -v.y), -0.72, 0.72)
    const theta =
      atan2(-v.z, hypot(v.y, v.x)) -
      atan2(M * sin(bend), L + M * cos(bend)) +
      bias
    H.rotation.set(clamp(theta, -2.04, 1.05), 0, side, 'ZXY')
    K.rotation.x = clamp(bend - bias - bias2, 0.005, 2.47)
    A.rotation.order = 'YXZ'
    A.quaternion
      .copy(K.quaternion)
      .invert()
      .multiply(H.quaternion.clone().invert())
      .multiply(inv)
      .multiply(f.q)
    A.rotation.x = clamp(A.rotation.x, -1.21, 1.18)
    A.rotation.z = clamp(A.rotation.z, -0.77, 0.77)
  }
}
// Measure actual skinned vertices independently from the IK targets.
export function inspectSoles(a, ground) {
  a.root.updateMatrixWorld(true)
  let pt = new V(),
    result = [{ gap: Infinity }, { gap: Infinity }]
  const g = a.mesh.geometry
  for (const id of g.userData.sole) {
    pt.fromBufferAttribute(g.attributes.position, id)
    const foot = result[pt.x > 0 ? 1 : 0]
    a.mesh.applyBoneTransform(id, pt).applyMatrix4(a.mesh.matrixWorld)
    let gap = pt.y - ground(pt.x, pt.z)
    if (gap < foot.gap) Object.assign(foot, { x: pt.x, y: pt.y, z: pt.z, gap })
  }
  return result
}
