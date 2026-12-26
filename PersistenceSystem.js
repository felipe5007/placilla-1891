import { validSociety } from './HumanSocialSystem'
import { init } from './HumanMotionSystem'
import { h } from './Ground'
const pick = (o, keys) =>
  Object.fromEntries(keys.split(' ').map((k) => [k, o[k]]))
const fields =
  'society time transcript weather events stats trace series sampleAt rate seed until speaker caption'
export function save(w, serial, acc, wall) {
  return JSON.parse(
    JSON.stringify({
      version: 81,
      serial,
      acc,
      wall,
      ...pick(w, fields),
      served: [...w.served],
      stations: w.stations.map((s) => ({
        ...pick(
          s,
          'owner used uses usedEnd added enabled capacity expires queue mean',
        ),
        item: s.item && [
          s.item.position.toArray(),
          s.item.rotation.toArray(),
          s.item.userData.heldBy,
        ],
        pivot: s.pivot?.rotation.y,
      })),
      jobs: w.jobs.map(({ a, st, peer, m, dots, hand, shade, ...j }) => ({
        ...j,
        seed: a.p.seed,
        p: [a.u, a.v],
        yaw: a.heading,
        moving: a.moving,
        st: st?.id,
        peer: peer?.id,
        motor:
          a.motor &&
          pick(
            a.motor,
            'yaw sit phase look pitch pace drive weights face vx vz',
          ),
        bones: a.mesh
          ? a.mesh.skeleton.bones.map((b) => [
              b.position.toArray(),
              b.quaternion.toArray(),
            ])
          : null,
      })),
    }),
  )
}
export function valid(w, d) {
  try {
    if (
      !d ||
      d.version !== 81 ||
      !validSociety(d) ||
      d.jobs.length !== w.jobs.length ||
      d.stations.length !== w.stations.length ||
      !Number.isFinite(d.time) ||
      !Number.isFinite(d.acc) ||
      !Array.isArray(d.events) ||
      !Array.isArray(d.trace) ||
      !Array.isArray(d.series) ||
      !Array.isArray(d.transcript) ||
      d.transcript.some(
        (l) =>
          !Number.isFinite(l.at) ||
          typeof l.text !== 'string' ||
          !d.jobs.some((j) => j.id === l.speaker),
      ) ||
      !d.stats ||
      !d.weather ||
      !Array.isArray(d.served)
    )
      return false
    if (
      d.wall &&
      (!Array.isArray(d.wall) ||
        d.wall.length !== 2 ||
        !d.wall.every(Number.isFinite))
    )
      return false
    if (
      !(d.rate > 0 && d.rate <= 2) ||
      !Number.isFinite(d.serial) ||
      !d.events.every(
        (e) =>
          Array.isArray(e.point) &&
          e.point.length === 2 &&
          e.point.every(Number.isFinite),
      )
    )
      return false
    const vec = (p, n) =>
      Array.isArray(p) && p.length === n && p.every(Number.isFinite)
    let find = (id) => d.jobs.find((j) => j.id === id),
      ids = new Set(),
      owners = new Set()
    for (let [i, s] of d.stations.entries()) {
      if (
        !Array.isArray(s.queue) ||
        !Number.isFinite(s.mean) ||
        s.capacity !== 1 ||
        !Number.isFinite(s.expires)
      )
        return false
      if (s.owner != null && (find(s.owner)?.st !== i || s.expires < d.time))
        return false
      if (
        s.item &&
        (!w.stations[i].item ||
          !vec(s.item[0], 3) ||
          !Array.isArray(s.item[1]) ||
          s.item[1].length !== 4)
      )
        return false
      if (s.item?.[2] != null && s.item[2] !== s.owner) return false
      for (let id of s.queue) {
        if (
          owners.has(id) ||
          find(id)?.ticket?.resource !== i ||
          find(id).stage !== 'queue'
        )
          return false
        owners.add(id)
      }
    }
    let point = (p) =>
      Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)
    return d.jobs.every((j, i) => {
      let a = w.jobs[i].a
      if (
        !['traits', 'temp', 'em', 'values', 'motives'].every(
          (k) => j.psy[k] && typeof j.psy[k] === 'object',
        ) ||
        !Object.values(j.psy.traits).every(
          (v) => Number.isFinite(v) && v >= 0 && v <= 1,
        ) ||
        !Object.values(j.psy.em).every(
          (e) => Number.isFinite(e.v) && e.v >= 0 && e.v <= 1,
        ) ||
        !Object.keys(j.psy.social).every((k) => k === '-1' || find(+k)) ||
        j.id !== a.id ||
        !j.psy.project ||
        !Array.isArray(j.psy.plans) ||
        j.psy.plans.length > 4 ||
        j.psy.plans.some(
          (x) => x.resource != null && !d.stations[x.resource],
        ) ||
        j.psy.bio.id !== j.id ||
        !Number.isFinite(j.psy.mood) ||
        j.psy.episodes.length > 48 ||
        new Set(j.psy.episodes.map((e) => e.id)).size !==
          j.psy.episodes.length ||
        j.psy.episodes.some(
          (e) =>
            e.at > d.time || (e.peer != null && e.peer !== -1 && !find(e.peer)),
        ) ||
        Object.keys(j.psy.beliefs).some((k) => !d.stations[k]) ||
        j.seed !== a.p.seed ||
        !point(j.p) ||
        !Number.isFinite(j.yaw) ||
        !Number.isFinite(j.elapsed) ||
        !Number.isFinite(j.age) ||
        !j.path.every(point) ||
        !j.history ||
        !j.known ||
        !j.senses ||
        !Object.keys(w.jobs[i].n).every((k) => j.n[k] >= 0 && j.n[k] <= 1)
      )
        return false
      if (
        j.bones &&
        (j.bones.length !== a.mesh.skeleton.bones.length ||
          !j.bones.every(([p, q]) => vec(p, 3) && vec(q, 4)))
      )
        return false
      if (
        !Array.isArray(j.scores) ||
        !Array.isArray(j.history) ||
        !Array.isArray(j.senses.signals) ||
        !Object.entries(j.known).every(
          ([id, k]) => w.stations[id] && point(k.point),
        )
      )
        return false
      if (
        !w.nav.obstacles.every(
          (o) =>
            o.enabled ||
            Math.hypot(o[0] - j.p[0], o[1] - j.p[1]) >= o[2] + 0.15,
        )
      )
        return false
      if (d.wall && Math.hypot(j.p[0] - d.wall[0], j.p[1] - d.wall[1]) < 0.81)
        return false
      if (
        ![
          'idle',
          'depart',
          'queue',
          'approach',
          'orient',
          'use',
          'raise',
          'recover',
          'meeting',
          'carry',
          'lower',
        ].includes(j.stage) ||
        (j.stage === 'approach' && !j.path.length)
      )
        return false
      if (
        (j.peer != null && find(j.peer)?.peer !== j.id) ||
        (j.goal === 'Conversar' && j.peer == null)
      )
        return false
      if (
        j.st != null &&
        (d.stations[j.st]?.owner !== j.id || j.ticket?.resource !== j.st)
      )
        return false
      if (j.stage === 'queue' && !owners.has(j.id)) return false
      if (j.ticket) {
        if (ids.has(j.ticket.id) || (j.st == null && j.stage !== 'queue'))
          return false
        ids.add(j.ticket.id)
      }
      return true
    })
  } catch {
    return false
  }
}
export function load(w, d) {
  Object.assign(w, pick(d, fields))
  w.served = new Set(d.served)
  d.stations.forEach(({ item, pivot, ...r }, i) => {
    let s = w.stations[i]
    Object.assign(s, r)
    s.group.visible = s.enabled || s.owner != null
    if (item) {
      s.item.position.fromArray(item[0])
      s.item.rotation.fromArray(item[1])
      s.item.userData.heldBy = item[2]
    }
    if (s.pivot) s.pivot.rotation.y = pivot
  })
  d.jobs.forEach(
    ({ seed, p, yaw, st, peer, motor, bones, moving, ...r }, i) => {
      let j = w.jobs[i],
        a = j.a
      Object.assign(j, r, {
        st: w.stations[st] || null,
        peer: w.jobs.find((b) => b.id === peer) || null,
      })
      Object.assign(a, { u: p[0], v: p[1], heading: yaw, moving })
      Object.assign(init(a, ...p, yaw), motor)
      a.root.position.set(p[0], h(...p), p[1])
      a.root.rotation.y = a.motor.yaw
      bones?.forEach(([p, q], k) => {
        let b = a.mesh.skeleton.bones[k]
        b.position.fromArray(p)
        b.quaternion.fromArray(q)
      })
      a.root.updateMatrixWorld(true)
    },
  )
}
