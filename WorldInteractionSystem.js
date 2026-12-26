import * as T from 'three'
import { campObjects } from './CampObjects'
import { hands, measure, ease, couple } from './HandInteractionSystem'
import { motion } from './HumanMotionSystem'
import { h } from './Ground'
import { clamp, wrap } from './FootIK'
const V = T.Vector3
export const statuses = [
  'Disponible',
  'Solicitada',
  'En preparación',
  'En ejecución',
  'Completada',
  'Interrumpida',
  'Fallida',
]
export function createInteractions(scene, actors, nav) {
  const { group, stations } = campObjects(scene, actors, nav)
  const agents = stations.map((st, i) => actors[i + 14])
  let time = 0,
    enabled = false
  const stats = {
    completed: 0,
    failed: 0,
    cancelled: 0,
    denied: 0,
    errors: 0,
    maxError: 0,
    sumError: 0,
    handSamples: 0,
    byStation: stations.map(() => 0),
  }
  const jobs = stations.map((st, i) => ({ i, st, a: agents[i] }))
  function status(j, stage) {
    j.stage = stage
    j.elapsed = 0
    j.status =
      statuses[
        stage === 'idle'
          ? 0
          : stage === 'request'
            ? 1
            : stage === 'approach' || stage === 'orient'
              ? 2
              : 3
      ]
  }
  function reset(on) {
    enabled = on
    group.visible = on
    time = 0
    for (const k in stats)
      if (k === 'byStation') stats[k].fill(0)
      else stats[k] = 0
    jobs.forEach((j) => {
      const { st, a, i } = j
      st.owner = null
      st.used = false
      st.uses = 0
      st.usedEnd = false
      if (st.item) st.item.userData.heldBy = null
      if (i === 1) st.item.rotation.x = 0
      if (st.base) st.item.position.copy(st.base)
      if (st.pivot) st.pivot.rotation.y = 0
      if (i === 8) st.item.position.y = 0.86
      j.speed = 0
      status(j, 'idle')
      j.delay = i === 4 ? 0.41 : i * 0.31
      j.exertion = 0.28
      j.last = 'Disponible'
      j.age = 0
      j.returning = false
      if (!on) return
      a.u = st.home[0]
      a.v = st.home[1]
      a.heading = 0
      a.motor = null
      a.present = true
      a.moving = false
      a.state = 'espera'
      a.root.visible = true
      a.root.position.set(a.u, h(a.u, a.v), a.v)
    })
  }
  function request({
    id,
    station = id - 14,
    kind = 'routine',
    point,
    posture = 'Observar',
  }) {
    const j = jobs[id - 14]
    if (
      !enabled ||
      !j ||
      j.stage !== 'idle' ||
      station !== j.i ||
      j.st.owner !== null
    ) {
      stats.denied++
      return false
    }
    if (
      !['routine', 'move', 'observe', 'pose'].includes(kind) ||
      (kind === 'move' &&
        (!Array.isArray(point) ||
          point.length !== 2 ||
          !point.every(Number.isFinite) ||
          !nav.clear(...point, 0.24) ||
          Math.hypot(j.a.u - point[0], j.a.v - point[1]) > 3))
    )
      return false
    j.kind = kind
    j.point = point
    j.pose = posture
    j.st.owner = id
    j.age = 0
    j.interrupt = false
    j.fail = false
    j.returning = false
    status(j, 'request')
    return true
  }
  function cancel(id) {
    const j = jobs[id - 14]
    if (!j || j.stage === 'idle') return false
    j.interrupt = true
    if (
      ![
        'use',
        'carry',
        'lower',
        'raise',
        'recover',
        'depart',
        'return',
      ].includes(j.stage)
    )
      status(j, 'recover')
    return true
  }
  function release(j) {
    const { st } = j
    st.owner = null
    st.used = false
    if (st.item) {
      st.item.userData.heldBy = null
      if (st.base) st.item.position.copy(st.usedEnd ? st.end : st.base)
      if (j.i === 1) st.item.rotation.x = 0
      if (st.pivot) st.pivot.rotation.y = 0
      if (j.i === 8) st.item.position.y = 0.86
    }
    j.last = j.fail ? 'Fallida' : j.interrupt ? 'Interrumpida' : 'Completada'
    if (j.fail) stats.failed++
    else if (j.interrupt) stats.cancelled++
    else {
      stats.completed++
      stats.byStation[j.i]++
      st.uses++
    }
    status(j, 'idle')
    j.delay = 0.84 + j.i * 0.137
    j.age = 0
  }
  function walk(j, p, dt) {
    const a = j.a,
      dx = p[0] - a.u,
      dz = p[1] - a.v,
      d = Math.hypot(dx, dz)
    if (d < 0.001) {
      j.speed = 0
      return true
    }
    const theta = Math.atan2(dx, dz)
    const forward = j.stage === 'carry' ? 0 : theta
    a.heading = forward
    const desired = Math.min(
      (j.stage === 'carry' ? 0.68 : 1.09) * (1 - j.exertion * 0.26),
      Math.sqrt(3.2 * d),
    )
    j.speed = Math.min((j.speed || 0) + 2 * dt, desired)
    const step = Math.min(d, dt * j.speed)
    const x = a.u + (dx / d) * step,
      z = a.v + (dz / d) * step
    if (
      Math.abs(h(x, z) - h(a.u, a.v)) > 0.19 ||
      !nav.passable(a.u, a.v, x, z, 0.22) ||
      agents.some((b) => b !== a && Math.hypot(b.u - x, b.v - z) < 0.53)
    )
      return false
    a.u = x
    a.v = z
    a.moving = true
    return step >= d
  }
  function update(dt, view = {}) {
    if (!enabled) return
    time += dt
    for (const j of jobs) {
      const { i, st, a } = j
      j.elapsed += dt
      j.age += dt
      a.moving = false
      let t = j.elapsed,
        k = st.k
      const m = {
        t: time,
        dt,
        action: 'Reposo',
        task: true,
        ground: h,
        expression: 'Neutral',
        fatigue: j.exertion,
        wind: 0.55,
        ...view,
      }
      if (j.stage === 'idle') {
        j.delay -= dt
        if (j.delay <= 0 && (!view.solo || view.solo.has(i)))
          request({ id: i + 14 })
      }
      if (j.stage !== 'idle' && j.age > 32) {
        j.fail = true
        release(j)
      }
      if (j.stage === 'request') status(j, 'approach')
      if (j.stage === 'approach') {
        const destination =
          j.kind === 'move'
            ? j.point
            : j.kind !== 'routine'
              ? st.home
              : i === 2 && st.usedEnd
                ? st.dest
                : [st.x, st.z]
        if (walk(j, destination, dt)) status(j, 'orient')
        else if (j.elapsed > 7) {
          j.fail = true
          status(j, 'recover')
        }
      } else if (j.stage === 'orient') {
        a.heading = st.yaw
        if (
          t > 0.48 &&
          Math.abs(wrap(a.heading - (a.motor?.yaw ?? a.heading))) < 0.026
        ) {
          if ([3, 4].includes(i) && j.kind === 'routine') {
            const other = jobs[7 - i]
            if (other.stage === 'orient' && other.elapsed > 0.48) {
              status(j, 'use')
              status(other, 'use')
            } else if (t > 5) {
              j.fail = true
              status(j, 'recover')
            }
          } else status(j, 'use')
        }
      } else if (
        j.stage === 'use' ||
        j.stage === 'carry' ||
        j.stage === 'lower' ||
        j.stage === 'raise'
      ) {
        perform(j, m, dt, walk, status, jobs)
      } else if (j.stage === 'recover') {
        st.used = false
        if (t > 0.73) status(j, 'depart')
      } else if (j.stage === 'depart') {
        if (walk(j, st.home, dt)) release(j)
        else if (t > 7) {
          j.fail = true
          release(j)
        }
      }
      if (st.fire) {
        st.fire.scale.y =
          1 + 0.21 * Math.sin(11 * time) + 0.08 * Math.cos(17 * time)
        st.glow.intensity = 1.32 + 0.35 * Math.sin(11 * time)
      }
      if (a.moving)
        j.exertion = clamp(j.exertion + dt * (m.load ? 0.055 : 0.011), 0, 0.43)
      if (view.dist && view.dist(a.u, a.v) > 22) {
        delete m.grasp
        m.task = false
        if (st.item) st.item.userData.heldBy = null
      }
      a.state = a.moving
        ? 'camino'
        : m.action === 'Reposo'
          ? 'espera'
          : m.action
      m.x = a.u
      m.z = a.v
      m.yaw = a.heading
      m.moving = a.moving
      motion(a, m)
      if (m.grasp && (i === 1 || i === 2)) couple(a, st.item, m, m.load)
      if (m.grasp)
        for (const err of measure(a, m)) {
          stats.handSamples++
          stats.sumError += err
          stats.maxError = Math.max(stats.maxError, err)
          if (err > 0.05) stats.errors++
        }
    }
  }
  reset(false)
  return {
    group,
    stations,
    jobs,
    request,
    cancel,
    update,
    reset,
    stats,
    get active() {
      return enabled
    },
    get time() {
      return time
    },
  }
}

export function perform(j, m, dt, walk, status, jobs) {
  const { st, a, i } = j,
    k = st.k,
    t = j.elapsed
  if (j.stage !== 'raise') {
    st.used = true
    if (j.kind !== 'routine') {
      m.action = j.kind === 'pose' ? j.pose : 'Observar'
      if (t > 2 || j.interrupt) status(j, 'recover')
    } else if (i === 0 || i === 7) {
      m.action = 'Sentarse'
      m.seat = st.anchor
      m.expression = 'Alivio'
      j.exertion = Math.max(0, j.exertion - dt * 0.112)
      if (t > 4.1 || j.interrupt) status(j, 'raise')
    } else if (i === 1) {
      const lift = ease((t - 1) / 1.21) * (1 - ease((t - 3.42) / 1.22))
      const pressure = ease(t / 0.85) * (1 - ease((t - 4.73) / 0.79))
      const cup = st.item
      cup.position.copy(st.base).lerp(new V(0.037, 1.503, 0.158), lift)
      cup.rotation.x = -0.54 * lift
      m.load = lift
      m.action = 'Beber'
      m.target = cup.getWorldPosition(new V()).toArray()
      hands(a, cup, 'asa', pressure, m)
      if (t > 5.7) status(j, 'recover')
    } else if (i === 2) {
      const src = st.usedEnd ? st.end : st.base,
        dst = st.usedEnd ? st.base : st.end
      const bag = st.item
      let lift = 1,
        grasp = 1
      if (j.stage === 'use') {
        grasp = ease(t / 0.86)
        lift = ease((t - 1.03) / 1.01)
        if (t > 2.16) status(j, 'carry')
      } else if (j.stage === 'carry') {
        if (walk(j, st.usedEnd ? [st.x, st.z] : st.dest, dt)) status(j, 'lower')
      } else {
        lift = 1 - ease(t / 1.09)
        grasp = 1 - ease((t - 1.24) / 0.85)
      }
      const hold = new V(
        (a.u - st.x) / k,
        1.019 + (h(a.u, a.v) - h(st.x, st.z)) / k,
        0.375,
      )
      bag.position.copy(j.stage === 'lower' ? dst : src).lerp(hold, lift)
      m.action = 'Transportar'
      m.load = lift
      m.bend = (1 - lift) * grasp
      hands(a, bag, 'saco', grasp, m)
      if (j.stage === 'lower' && j.elapsed > 2.2) {
        st.usedEnd = !st.usedEnd
        status(j, 'recover')
      }
    } else if (i === 3 || i === 4) {
      const other = jobs[7 - i].a
      m.target = [
        other.u,
        h(other.u, other.v) + 1.59 * other.root.scale.x,
        other.v,
      ]
      m.action = (Math.floor(t / 1.86) + i) % 2 ? 'Conversar' : 'Escuchar'
      m.expression = m.action === 'Escuchar' ? 'Interés' : 'Confianza'
      if (t > 7.42 || j.interrupt) status(j, 'recover')
    } else if (i === 5) {
      m.action = 'Descansar'
      m.expression = 'Cansancio'
      m.target = [st.x, h(st.x, st.z) + 0.35, st.z + 0.99]
      j.exertion = Math.max(0.027, j.exertion - 0.12 * dt)
      if (t > 4.75 || j.interrupt) status(j, 'recover')
    } else {
      const travel = ease((t - 1.03) / 1.27) * (1 - ease((t - 3.18) / 1.12))
      if (i === 6) st.pivot.rotation.y = -0.135 * travel
      else st.item.position.y = 0.86 + 0.128 * travel
      m.action = 'Manipular'
      m.expression = 'Atención'
      m.target = st.grips[0].getWorldPosition(new V()).toArray()
      hands(
        a,
        st.item,
        'tapa',
        ease(t / 0.91) * (1 - ease((t - 4.4) / 0.91)),
        m,
      )
      if (t > 5.44) status(j, 'recover')
    }
  } else if (j.stage === 'raise') {
    m.action = 'Levantarse'
    m.seat = st.anchor
    m.time = t
    if (t > 1.91) status(j, 'recover')
  }
}
