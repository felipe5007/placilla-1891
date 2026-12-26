import { clamp, approach, wrap } from './FootIK'
const { sin, cos, PI, abs } = Math
// Brow height, inner tilt, eye opening, pitch, jaw opening, shoulder lift
export const expressions = {
  Neutral: [0, 0, 1, 0, 0, 0],
  Atención: [0.001, 0.04, 1.08, -0.045, 0.016, 0.005],
  Preocupación: [0.001, -0.19, 0.86, 0.055, 0.009, 0.016],
  Cansancio: [-0.001, 0.04, 0.64, 0.16, 0.025, -0.018],
  Confusión: [0.001, 0.15, 0.91, -0.025, 0.03, 0.012],
  Tristeza: [-0.001, -0.18, 0.76, 0.18, 0, -0.014],
  Sorpresa: [0.004, 0.01, 1.18, -0.085, 0.095, 0.015],
  Alivio: [0.001, -0.04, 0.85, -0.07, 0.026, -0.012],
  Incomodidad: [-0.002, 0.14, 0.73, 0.055, 0, 0.019],
  Confianza: [0, 0.05, 0.97, -0.11, 0, -0.005],
  Interés: [0.002, 0.07, 1.09, 0.03, 0.02, 0.008],
}
export function gaze(a, c, m) {
  const { t, dt, style, J } = c,
    exp = m.expression || 'Neutral',
    e = expressions[exp] || expressions.Neutral
  const time = t + style.offset
  const aversion = Math.max(0, sin(time * 1.42) - 0.58) * 2.1
  const scan = sin(time * 0.95) * 0.48 + sin(time * 2.8) * 0.093
  let yaw = scan * (m.lookAround ? 1.65 : 0.34),
    pitch = 0.03 * sin(time * 1.2)
  if (m.target) {
    let [x, y, z] = m.target,
      dx = x - c.x,
      dz = z - c.z
    yaw = wrap(Math.atan2(dx, dz) - c.yaw) * (1 - aversion) + scan * aversion
    pitch = Math.atan2(
      a.root.position.y + 1.6 * a.root.scale.x - y,
      Math.max(0.4, Math.hypot(dx, dz)),
    )
  }
  if (m.look != null) yaw = m.look
  c.look = approach(c.look, clamp(yaw, -1.43, 1.43), 6, dt)
  c.pitch = approach(c.pitch, clamp(pitch, -0.41, 0.51), 5, dt)
  const f = c.face
  for (let i = 0; i < 6; i++)
    f[i] = approach(
      f[i],
      expressions.Neutral[i] +
        (e[i] - expressions.Neutral[i]) * (m.intensity ?? 1),
      7,
      dt,
    )
  J('chest').rotation.y += c.look * 0.19
  J('neck').rotation.y = c.look * 0.23
  J('head').rotation.y = c.look * 0.4
  J('head').rotation.x =
    c.pitch * 0.75 +
    f[3] +
    0.016 * sin(time * 2.6) +
    c.listen * 0.06 * sin(time * 5)
  c.tilt = approach(c.tilt || 0, exp === 'Confusión' ? 0.088 : 0.018, 5, dt)
  J('head').rotation.z = c.tilt * sin(time * 0.68)
  if (a.lod > 1) return
  const beat = (time + 0.11 * sin(time * 1.2)) % style.blink
  c.ocular = approach(c.ocular || 0, yaw, 16, dt)
  c.asym = approach(
    c.asym || 0,
    exp === 'Confusión' ? 0.0015 : 0.00026 * sin(time),
    7,
    dt,
  )
  c.blink = Math.max(
    m.blink || 0,
    beat < 0.073
      ? sin((PI * beat) / 0.146) ** 2
      : beat < 0.216
        ? Math.cos((PI * (beat - 0.073)) / 0.286) ** 2
        : 0,
  )
  for (const s of [-1, 1]) {
    const eye = J('eye' + s),
      lid = J('lid' + s),
      brow = J('brow' + s)
    eye.position.x =
      (s * 0.032 * a.p.face) / 100 +
      clamp(c.ocular * 0.0035, -0.004, 0.004) +
      0.00035 * sin(time * 7)
    eye.position.y = 0.063 - c.pitch * 0.003
    eye.scale.y = Math.max(0.012, (1 - c.blink) * f[2])
    lid.position.y = 0.0686 - 0.008 * c.blink + 0.004 * (f[2] - 1)
    lid.scale.y = 1 + c.blink * 0.88
    brow.position.y =
      0.079 + f[0] + (m.brow || 0) + 0.00028 * sin(time * 2) + s * c.asym
    brow.rotation.z = s * f[1]
  }
  J('jaw').rotation.x = clamp(
    f[4] +
      (m.jaw || 0) +
      c.talk * (0.042 + 0.034 * sin(time * 14) + 0.012 * sin(time * 23)) +
      0.003 * c.breath,
    0,
    0.135,
  )
}
