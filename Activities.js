import * as T from 'three'
import { clamp, approach } from './FootIK'
const { sin, cos, PI } = Math
export const actions = [
  'Reposo',
  'Respirar',
  'Parpadear',
  'Observar',
  'Cruzar brazos',
  'Cambiar peso',
  'Rascar cabeza',
  'Ajustar ropa',
  'Acomodar sombrero',
  'Sentarse',
  'Levantarse',
  'Agacharse',
  'Arrodillarse',
  'Estirarse',
  'Descansar',
  'Beber',
  'Recoger',
  'Transportar',
  'Manipular',
  'Señalar',
  'Saludar',
  'Conversar',
  'Escuchar',
  'Ayudar',
  'Atender',
  'Limpiar rostro',
  'Rendición',
]
export const mood = {
  miedo: 'Preocupación',
  preocupación: 'Preocupación',
  agotamiento: 'Cansancio',
  refugio: 'Incomodidad',
  huida: 'Preocupación',
  auxilio: 'Atención',
  rendición: 'Tristeza',
  confusión: 'Confusión',
  desorientación: 'Confusión',
  herido: 'Cansancio',
  camino: 'Incomodidad',
}
export function context(a, m) {
  let action =
    {
      miedo: 'Agacharse',
      refugio: 'Agacharse',
      agotamiento: 'Descansar',
      rendición: 'Rendición',
      auxilio: 'Atender',
      confusión: 'Observar',
      desorientación: 'Observar',
      preocupación: 'Cruzar brazos',
    }[a.state] || 'Reposo'
  if (m.close && !m.moving && a.id < 4 && a.state !== 'auxilio')
    action = sin(m.t * 0.93 + a.id) > 0.08 ? 'Conversar' : 'Escuchar'
  if (m.moving && action === 'Atender') action = 'Ayudar'
  return {
    action,
    expression: mood[a.state] || (m.close ? 'Interés' : 'Neutral'),
    ...m,
  }
}
export function posture(a, c, m) {
  const { dt, t, style } = c
  const wave = sin(t * 2.55 + style.offset)
  const on = (v) => (m.action === v ? 1 : 0)
  const w = c.weights
  for (const key of actions)
    w[key] = approach(
      w[key] || 0,
      on(key),
      key === 'Sentarse' || key === 'Levantarse' ? 3 : 6,
      dt,
    )
  c.listen = w.Escuchar
  c.talk = w.Conversar
  c.sit = w.Sentarse + w.Levantarse * (1 - clamp(((m.time ?? t) - 0.4) / 1.2))
  c.kneel = w.Arrodillarse + w.Atender
  c.squat =
    w.Agacharse +
    0.68 * (m.bend || 0) +
    w.Recoger * (0.5 - 0.5 * cos(((m.time ?? t) * PI) / 2))
  const long = a.p.cloth < 2
  c.fatigue = clamp(w.Descansar + (m.fatigue || 0))
  c.drop =
    0.99 *
      (0.39 * c.sit + 0.317 * c.squat + 0.372 * c.kneel) *
      (long ? 0.91 : 1) +
    0.048 * c.fatigue
  c.bob = c.drive * (0.009 + 0.013 * c.run) * (1 + cos(4 * PI * c.phase))
  c.lean =
    0.125 * c.sit +
    0.53 * c.squat * style.flex +
    0.42 * c.kneel +
    0.27 * c.fatigue +
    0.15 * w.Ayudar +
    0.065 * w.Transportar -
    0.12 * w.Estirarse
  c.weight = 0.036 * w['Cambiar peso'] * wave
  m.lookAround = !!on('Observar')
  if (on('Parpadear')) m.blink = Math.max(0, sin(t * 4)) ** 12
}
// Arm targets are in the actor's rest-space metres. Elbows bend toward local +Z.
const V = T.Vector3,
  Q = T.Quaternion
export function reach(a, s, target, pole, mix = 1) {
  const U = a.joint('shoulder' + s),
    E = a.joint('elbow' + s),
    parent = U.parent
  parent.updateWorldMatrix(true, false)
  const end = parent
    .worldToLocal(a.root.localToWorld(target.clone()))
    .sub(U.position)
  const A = 0.305 * a.p.arm,
    B = 0.26 * a.p.arm,
    d = clamp(end.length(), 0.15, A + B - 0.0005)
  const aim = end.normalize(),
    away = parent
      .worldToLocal(a.root.localToWorld(pole.clone()))
      .sub(U.position)
  away.addScaledVector(aim, -away.dot(aim)).normalize()
  const l = (A * A + d * d - B * B) / (2 * d)
  const elbow = aim
    .clone()
    .multiplyScalar(l)
    .addScaledVector(away, Math.sqrt(Math.max(0, A * A - l * l)))
  const y = elbow.clone().normalize().negate(),
    z = aim.clone().addScaledVector(y, -aim.dot(y)).normalize(),
    x = new V().crossVectors(y, z).normalize()
  const q = new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))
  U.quaternion.slerp(q, mix)
  E.rotation.x = T.MathUtils.lerp(
    E.rotation.x,
    -Math.acos(clamp((d * d - A * A - B * B) / (2 * A * B), -1, 1)),
    mix,
  )
}
export function arms(a, c, m) {
  const { weights: w, t, style, J, dt } = c,
    R = style.gesture,
    time = t + style.offset
  const wave = sin(time * 3.2),
    beat = sin(time * 6.4)
  for (let s of [-1, 1]) {
    const U = J('shoulder' + s),
      E = J('elbow' + s),
      W = J('wrist' + s),
      C = J('clavicle' + s)
    C.position.y =
      0.173 +
      c.face[5] +
      0.008 * c.breath +
      s * 0.007 * c.swing +
      0.018 * w.Estirarse
    const lag = sin(2 * PI * c.phase - 0.36) * c.drive
    C.rotation.y = 0.113 * c.swing + s * 0.067 * wave * c.talk
    C.rotation.z = s * (0.014 * c.breath + 0.045 * c.talk * wave) + 0.027 * lag
    C.position.z = -s * 0.025 * c.swing + c.talk * 0.014 * (1 + wave)
    U.scale.setScalar(a.p.arm)
    U.rotation.set(
      -0.04 -
        s * c.swing * style.arms * (m.arms ?? 1) -
        0.64 * c.squat -
        0.35 * c.kneel,
      0,
      s * (0.133 + 0.044 * c.drive + 0.012 * sin(time * 2)),
    )
    E.rotation.set(
      -0.155 -
        0.76 * c.run -
        0.21 * c.drive +
        s * c.swing * 0.29 +
        0.09 * s * lag,
      0,
      0,
    )
    W.rotation.set(0.055 * sin(time * 2.1 + s) + 0.143 * s * lag, 0, -s * 0.08)
    J('grip' + s).rotation.z =
      -s *
      (0.12 +
        0.07 * sin(time * 2.5) +
        0.37 * (w.Beber + w.Transportar + w.Recoger + w.Manipular))
    if (a.lod > 1 && !m.grasp && !m.task) continue
    let sum = 0,
      goal = new V()
    function use(key, x, y, z, both = false) {
      let k = w[key]
      if (k < 0.001 || (!both && s < 0)) return
      goal.addScaledVector(new V(x, y, z), k)
      sum += k
    }
    use('Cruzar brazos', -s * 0.14, 1.133 + s * 0.048, 0.192, true)
    use('Rascar cabeza', 0.111, 1.645 + 0.019 * beat, -0.015 + 0.015 * wave)
    use('Ajustar ropa', s * 0.103, 1.14 + 0.058 * wave, 0.188, true)
    use('Acomodar sombrero', 0.09, 1.65 + 0.016 * wave, 0.108)
    use('Estirarse', s * 0.32, 1.877 + 0.04 * wave, -0.043, true)
    use('Descansar', s * 0.147, 0.743, 0.216, true)
    use('Señalar', 0.267, 1.38 + 0.046 * wave, 0.544)
    use('Saludar', 0.34 + 0.073 * beat, 1.604 + 0.025 * wave, 0.177)
    use(
      'Conversar',
      s * (0.225 + 0.065 * wave * R),
      1.152 + 0.102 * sin(time * 3 + s) * R,
      0.32 + 0.062 * beat,
      true,
    )
    use('Escuchar', -0.065, 1.05, 0.168)
    use('Ayudar', s * 0.21, 1.12 + 0.05 * wave, 0.432, true)
    use('Atender', s * 0.138, 0.555 + 0.04 * beat, 0.605 + 0.04 * wave, true)
    use('Limpiar rostro', 0.09 * wave, 1.59 + 0.025 * beat, 0.159)
    use('Rendición', s * 0.379, 1.786, 0.095, true)
    use('Sentarse', s * 0.165, 0.634, 0.046, true)
    use('Levantarse', s * 0.19, 0.635 + 0.49 * (1 - c.sit), 0.34, true)
    use('Arrodillarse', s * 0.182, 0.637, 0.33, true)
    if (m.grasp && m.grasp[s]) {
      const { v, k } = m.grasp[s]
      goal.multiplyScalar(1 - k)
      sum *= 1 - k
      goal.addScaledVector(v, k)
      sum += k
    }
    if (sum > 0.001) {
      goal.multiplyScalar(1 / sum)
      const high = goal.y > 1.45 && m.action !== 'Beber'
      reach(
        a,
        s,
        goal,
        m.action === 'Beber'
          ? new V(s * 0.54, 0.69, 0.45)
          : new V(s * (high ? 0.59 : 0.39), high ? 1.19 : 0.77, -0.078),
        clamp(sum),
      )
      W.rotation.x +=
        clamp(sum) * (-0.36 * w.Saludar - 0.33 * w.Señalar - 0.28 * w.Beber)
      W.rotation.z += 0.3 * beat * w.Saludar
      const grip = m.grasp?.[s]
      if (grip?.point) {
        W.updateWorldMatrix(true, false)
        const desired = W.parent
          .worldToLocal(a.root.localToWorld(grip.point.clone()))
          .sub(W.position)
          .normalize()
        const axis = new V(-s * 0.012, -0.087, 0)
          .normalize()
          .applyQuaternion(W.quaternion)
        const q = new Q()
          .setFromUnitVectors(axis, desired)
          .multiply(W.quaternion)
        W.quaternion.slerp(q, grip.k)
      }
    }
  }
}
