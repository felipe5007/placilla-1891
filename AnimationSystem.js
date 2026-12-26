import { motion } from './HumanMotionSystem'
import { settle } from './Contact'
import { sin, abs, h } from './TerrainManager'
// Contrato visual reemplazable por un adaptador para esqueletos.
export function pose(a, i, { t, close, fallen, moving, speed, dist, low, dt }) {
  if (a.mesh) return motion(a, arguments[2])
  let { root, body, limbs } = a
  root.visible = a.present && dist(a.u, a.v) < (low ? 32 : 68)

  root.rotation.y = a.heading
  if (a.mixer) {
    root.position.set(a.u, h(a.u, a.v), a.v)
    a.mixer.update(dt)
    return
  }
  let far = dist(a.u, a.v) > 22
  limbs.forEach((o) => (o.children[0].castShadow = !far))
  body.children.at(-1).castShadow = !far
  let crouch =
      !moving &&
      ['miedo', 'agotamiento', 'refugio', 'auxilio'].includes(a.state),
    s = sin(a.phase + t * (speed > 2 ? 11 : 6)) * (moving ? 0.51 : 0.034)
  root.position.set(a.u, h(a.u, a.v), a.v)
  body.position.y = fallen
    ? 0.24
    : crouch
      ? 0.57
      : 0.9 + abs(s) * 0.076 + 0.008 * sin(t * 3 + i)
  body.rotation.x = fallen
    ? -1.32
    : crouch
      ? 0.52
      : moving
        ? 0.1
        : 0.015 * sin(t * 2)
  limbs[0].rotation.x = crouch ? -1 : s
  limbs[2].rotation.x = crouch ? -0.97 : -s
  limbs[1].rotation.x =
    a.state === 'rendición'
      ? -2.65
      : close
        ? -0.54 + 0.22 * sin(t * 4)
        : -s - 0.12
  limbs[3].rotation.x = a.state === 'rendición' ? -2.65 : s - 0.12
  settle(a, fallen)
}
