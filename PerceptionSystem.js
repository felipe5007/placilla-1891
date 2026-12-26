import { verify } from './HumanSocialSystem'
import { Vector3 } from 'three'
const pupil = new Vector3()
import { h } from './Ground'
export const pos = (j) => [j.a.u, j.a.v],
  dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
export function visible(nav, j, p, y = 1, climate = {}) {
  let [x, z] = j.origin || pos(j),
    dx = p[0] - x,
    dz = p[1] - z,
    d = Math.hypot(dx, dz),
    eye = climate.eyeHeight ?? h(x, z) + j.eye,
    dy = h(...p) + y - eye
  if (
    d > j.range ||
    (d > 0.1 &&
      ((dx * Math.sin(j.look) + dz * Math.cos(j.look)) / d < Math.cos(1.23) ||
        Math.abs(Math.atan2(dy, d)) > 0.84))
  )
    return false
  for (let b of climate.jobs || []) {
    if (b === j || b === climate.target) continue
    let X = b.a.u - x,
      Z = b.a.v - z,
      t = (X * dx + Z * dz) / (d * d)
    if (
      t > 0.02 &&
      t < 0.985 &&
      (X - t * dx) ** 2 + (Z - t * dz) ** 2 < 0.21 ** 2 &&
      eye + t * dy < h(b.a.u, b.a.v) + b.eye + 0.07
    )
      return false
  }
  for (let u = 0.12; u < d - 0.18; u += 0.19) {
    let t = u / d,
      a = x + t * dx,
      b = z + t * dz
    if (h(a, b) > eye + dy * t || nav.occludes(a, b, eye + dy * t)) return false
  }
  return true
}
export function perceive(j, w) {
  let { nav, time, stations, jobs, events, weather, stats } = w,
    a = j.a,
    p = pos(j),
    n = j.n
  j.eye = a.root.scale.x * (1.6 - 0.39 * (a.motor?.sit || 0))
  if (a.motor && a.joint && j.level!==2) {
    a.joint('eye1').getWorldPosition(pupil)
    j.origin = [pupil.x, pupil.z]
    j.eye = pupil.y - h(...j.origin)
  }
  j.rays = {}
  j.look = (j.level===2?a.heading:(a.motor?.yaw ?? a.heading)) + (a.motor?.look || 0) * 0.42
  j.range =
    16 *
    (1 - weather.fog * 0.56) *
    (1 - weather.smoke * 0.7) *
    (0.45 + 0.55 * weather.light) *
    (1 - 0.13 * n.cansancio) *
    (j.stage === 'use' ? 0.82 : 1)
  let seen = [],
    people = [],
    signals = [],
    best = null
  function notice(point, score, label, y) {
    score /= 1 + dist(p, point) * 0.14
    if (j.focus?.label === label) score += 0.21
    if (!best || score > best.score) best = { point, score, label, y }
  }
  const eyeHeight = h(...(j.origin || pos(j))) + j.eye,
    rays = { jobs, eyeHeight }
  for (let st of stations) {
    if (st.id === 9 && !st.added) continue
    let dest = [st.x, st.z]
    stats.queries++
    if ([3, 4].includes(st.i)) continue
    let count = 0
    for (let y of [0.38, 0.69, 0.99])
      if (visible(nav, j, dest, y, rays)) count++
    j.rays[st.id] = count
    if (!count) continue
    const fresh = !j.known[st.id]
    j.known[st.id] = {
      state: count < 3 ? 'parcial' : fresh ? 'percibido' : 'reconocido',
      disabled: !st.enabled,
      wait: st.mean * (st.queue.length + Number(st.owner != null)),
      retry: j.known[st.id]?.retry || 0,
      point: dest,
      available: st.enabled && st.owner == null,
      at: time,
      end: st.usedEnd,
    }
    if (j.psy?.net?.inbox[st.id]) verify(w, j, st.id, j.known[st.id])
    if (!st.enabled) continue
    seen.push(st.id)
    notice(
      dest,
      0.32 +
        (fresh ? 0.45 + 0.4 * (j.psy?.traits.curiosidad ?? 0.5) : 0) +
        (st.i === 1 ? n.sed : n.descanso * 0.4) +
        (st === j.st ? 0.5 : 0),
      st.name,
      1,
    )
  }
  for (let other of (w.schedule?.within(j,j.range)??jobs))
    if (other !== j) {
      let point = pos(other)
      stats.queries++
      if (
        !visible(nav, j, point, other.eye || 1.5, {
          jobs,
          eyeHeight,
          target: other,
        })
      )
        continue
      people.push(other.id)
      j.people[other.id] = { at: time, point }
      notice(
        point,
        0.5 + n.social + (other.a.moving ? 0.25 : 0),
        other.name,
        1.52,
      )
    }
  for (let e of events) {
    if (
      e.until < time ||
      e.from === j.id ||
      dist(p, e.point) > e.radius ||
      (e.visual && !visible(nav, j, e.point, 1.3))
    )
      continue
    if (signals.some((b) => b.type === e.type)) continue
    signals.push(e)
    notice(
      e.point,
      e.intensity *
        e.relevance *
        Math.max(0.45, 1 / (1 + 0.45 * (j.psy?.habits[e.type + '|']?.n || 0))) *
        (j.heard.includes(e.id) ? 0.8 : 1.3),
      e.type,
      1.25,
    )
    if (!j.heard.includes(e.id)) j.heard = [...j.heard.slice(-11), e.id]
  }
  j.senses = { seen, people, signals }
  if (j.focus) j.focus.score *= 0.85
  if (time >= j.hold || !j.focus || best?.score > j.focus.score + 0.45) {
    j.focus = best
    j.hold = time + 1.1
  }
  if (j.savedGoal === 'Agua' && seen.some((id) => stations[id].i === 1))
    j.next = time
  stats.scans++
}
