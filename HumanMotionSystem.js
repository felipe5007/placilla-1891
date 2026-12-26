import * as T from 'three'
import { h } from './Ground'
import { setLevel, level, animateHuman } from './HumanCharacterSystem'
import { plant, feet, inspectSoles, wrap, clamp, approach } from './FootIK'
import { gaze } from './GazeSystem'
import { posture, arms, context } from './Activities'
const { cos, sin, PI, abs, hypot } = Math
export function signature(p) {
  let n = p.seed
  const r = () => (n = (Math.imul(n, 1103515245) + 12345) >>> 0) / 4294967296
  const age = (p.age - 20) / 45
  return {
    height: p.height / 173,
    stride: ((0.93 + 0.14 * r()) * p.leg * p.height) / 173,
    habit: 1.07 - 0.11 * age + 0.08 * (r() - 0.5),
    arms: 0.77 + 0.42 * r(),
    lean: p.posture * 0.013 + 0.023 * age,
    blink: 2.69 + 2.5 * r(),
    gesture: 0.75 + 0.48 * r(),
    turn: 3.45 + 1.43 * r() - 0.56 * age,
    rest: 0.76 + 0.45 * r(),
    flex: 1 - 0.13 * age + 0.057 * r(),
    offset: 16 * r(),
  }
}
export const costs = { ticks: 0, foot: 0, arms: 0, skin: 0, total: 0 }
export function init(a, x, z, yaw) {
  const style = signature(a.p)
  return (a.motor = {
    J: a.joint,
    x,
    z,
    yaw,
    style,
    weights: {},
    phase: style.offset % 1,
    pace: 0,
    drive: 0,
    vx: 0,
    vz: 0,
    turn: 0,
    look: 0,
    pitch: 0,
    face: [0, 0, 1, 0, 0, 0],
    feet: feet(),
    skip: 0,
    elapsed: 0,
  })
}
function travel(c, m, x, z, yaw) {
  const { dt, style } = c,
    aScale = style.height
  const dx = x - c.x,
    dz = z - c.z,
    d = hypot(dx, dz)
  const change = clamp(
    wrap(yaw - c.yaw),
    -dt * style.turn * (m.turn ?? 1),
    dt * style.turn * (m.turn ?? 1),
  )
  c.turn = change / dt
  c.yaw += change
  c.x = x
  c.z = z
  const speed = d / dt
  if (d > 1e-6) {
    c.vx = dx / d
    c.vz = dz / d
  } else if (abs(c.turn) > 0.01) {
    c.vx = c.vz = 0
  }
  const rate = speed > c.pace ? 10 : 7
  c.pace = approach(c.pace, speed, rate, dt)
  const f = clamp((c.pace - 1.65) / 1.8)
  c.run = approach(c.run || 0, f, 9, dt)
  const rough = c.rough || 0
  const stride = clamp(
    (0.69 + 0.445 * c.pace) * style.stride * (m.stride ?? 1),
    0.45,
    (1.64 - 0.25 * rough) * aScale,
  )
  c.stride = stride
  const drive = clamp(speed * 1.55 + abs(c.turn) * 0.35)
  c.drive = approach(c.drive, drive, 11, dt)
  if (c.drive < 0.01) c.drive = 0
  c.phase =
    (c.phase +
      d / stride +
      abs(change) * 0.24 +
      (drive === 0 && c.drive ? 0.88 * dt : 0)) %
    1
  if (!drive && c.drive === 0) {
    c.vx = c.vz = 0
  }
  c.swing = cos(2 * PI * c.phase - 0.22) * c.drive * (0.3 + 0.33 * c.run)
}
function torso(a, c, m) {
  const { J, t, style, phase, drive } = c,
    theta = 2 * PI * phase,
    clock = t + style.offset
  c.breathPhase =
    (c.breathPhase ?? style.offset) +
    c.dt *
      (1.76 * style.rest +
        0.65 * (m.tension || 0) +
        0.46 * c.run +
        0.36 * c.fatigue)
  c.breath = sin(c.breathPhase)
  const sway =
    0.01 * sin(clock * 1.31) * style.rest * (1 - drive) -
    0.032 * sin(theta) * drive +
    c.weight
  a.body.position.set(
    sway,
    0.91,
    -0.22 * c.squat - 0.392 * c.sit + 0.018 * c.kneel,
  )
  a.body.rotation.set(0, 0.116 * c.swing + 0.023 * sin(clock * 0.75), 0)
  const pitch =
    style.lean +
    0.045 * (m.tension || 0) +
    c.lean +
    0.081 * drive +
    0.146 * c.run +
    0.035 * clamp((c.pace - 0.05) * 5) * (1 - drive) +
    (m.posture || 0)
  J('spine').rotation.set(pitch, 0.006 * sin(clock), -0.72 * sway)
  J('spine').scale.set(
    1 + 0.006 * c.breath,
    1 + 0.009 * c.breath,
    1 + 0.014 * c.breath,
  )
  J('chest').rotation.set(
    0.013 * c.breath,
    -0.36 * c.swing + 0.051 * c.talk * sin(clock * 2.45),
    0.015 * sin(clock),
  )
  J('chest').scale.set(
    1 + 0.009 * c.breath,
    1 + 0.011 * c.breath,
    1 + 0.024 * c.breath,
  )
  J('neck').rotation.x = -pitch * 0.54
  const skirt = J('hem')
  skirt.rotation.x =
    -0.14 * c.sit -
    0.061 * c.squat -
    0.028 * drive +
    0.02 * sin(clock * 2.1) * (m.wind || 0)
  skirt.scale.y = 1 - c.drop * 1.19 - 0.034 * drive
  skirt.scale.z = 1 + 0.56 * drive + 0.97 * c.sit + 0.71 * c.kneel
  skirt.position.z = 0.21 * c.sit + 0.082 * c.squat
  J('pack').rotation.x = -0.035 + 0.022 * c.swing + 0.009 * sin(clock * 2)
  J('pack').position.y = 0.145 + 0.012 * drive * sin(theta * 2)
}
export function motion(a, input) {
  const begin = performance.now(),
    m = context(a, input),
    ground = m.ground || h
  let { x = a.u, z = a.v, yaw = a.heading, t, dist, low, dt } = m
  const { root } = a
  if (dist) {
    const d = dist(x, z)
    root.visible = a.present && d < (low ? 32 : 68)
    const L = level(d, low, a.lod)
    if (L !== a.lod) setLevel(a, L)
  }
  const c =
    a.motor &&
    a.motor.J === a.joint &&
    hypot(x - a.motor.x, z - a.motor.z) < 1.25
      ? a.motor
      : init(a, x, z, yaw)
  a.motion = input
  c.elapsed += dt
  const skip =
    dist && !m.fallen ? (root.visible ? [0, 0, 0.063, 0.11][a.lod] : 0.18) : 0
  const fixed = abs(x - c.x) + abs(z - c.z) < 0.00001
  // Preserve current contacts for navigation and visible diagnostics.
  if (
    skip &&
    c.elapsed < skip &&
    (fixed || !root.visible || a.lod === 3) &&
    a.contact &&
    c.last === a.state &&
    abs(wrap(c.yaw - yaw)) < 0.01
  )
    return
  c.t = t
  c.dt = dt = clamp(c.elapsed, 0.00001, 0.22)
  c.elapsed = 0
  c.last = a.state
  root.position.set(x, ground(x, z), z)
  if (m.fallen) {
    if (!c.down) {
      for (const b of a.r.bones) {
        b.rotation.set(0, 0, 0)
        b.scale.setScalar(1)
      }
      a.body.position.set(0, 0.91, 0)
      animateHuman(a, m)
      c.down = true
    }
    return
  }
  if (c.down) {
    c.down = false
    c.recover = 1
    for (const b of a.r.bones) b.scale.setScalar(1)
  }
  // Sample a short corridor without using the foot's discontinuous floor as body height.
  const direction = Math.atan2(x - c.x, z - c.z)
  let sum = 0,
    lowY = Infinity,
    highY = -Infinity
  for (let i = -3; i <= 4; i++) {
    const y = ground(
      x + sin(direction) * i * 0.105,
      z + cos(direction) * i * 0.105,
    )
    sum += y
    lowY = Math.min(lowY, y)
    highY = Math.max(highY, y)
  }
  c.rough = approach(c.rough || 0, clamp((highY - lowY) / 0.155), 9, dt)
  travel(c, m, x, z, yaw)
  c.baseY = T.MathUtils.lerp(ground(x, z), sum / 8, c.drive)
  root.position.y = c.baseY
  root.rotation.y = c.yaw
  posture(a, c, m)
  if (m.seat) {
    const y = (m.seat.y - root.position.y) / root.scale.x
    c.drop = T.MathUtils.lerp(
      c.drop,
      0.092 + 0.818 * a.p.leg - 0.012 - y - 0.083,
      c.sit,
    )
  }
  if (c.recover) {
    c.recover = Math.max(0, c.recover - 1.4 * dt)
    c.drop += 0.32 * c.recover
    c.lean += 0.48 * c.recover
  }
  torso(a, c, m)
  if (m.seat) a.body.position.z += 0.044 * c.sit
  if (a.lod < 2 || !dist || m.grasp) gaze(a, c, m)
  const before = performance.now()
  plant(a, c, ground, dist && !root.visible ? 0 : (m.ik ?? 1))
  costs.foot += performance.now() - before
  const beginArms = performance.now()
  arms(a, c, m)
  costs.arms += performance.now() - beginArms
  const check = performance.now(),
    soles = inspectSoles(a, ground)
  c.contacts = soles
  c.flight = c.feet.every((f) => f.air) && c.run > 0.35
  const correction = ikAdjust(c, soles, m)
  if (correction) {
    a.body.position.y += correction / root.scale.x
    for (let pt of soles) {
      pt.gap += correction
      pt.y += correction
    }
  }
  const support = soles[0].gap < soles[1].gap ? soles[0] : soles[1]
  a.contact = { ...support, adjustment: correction, flight: c.flight }
  costs.skin += performance.now() - check
  costs.total += performance.now() - begin
  costs.ticks++
}

function ikAdjust(c, soles, m) {
  if ((m.ik ?? 1) < 1 || c.flight) return 0
  return -Math.min(soles[0].gap, soles[1].gap)
}
