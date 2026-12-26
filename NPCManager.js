import { cognition } from './HumanCognitiveSystem'
import { r, PI, hypot } from './TerrainManager'
import { sites } from './story'
import { human as person } from './HumanCharacterSystem'
import { signature } from './HumanMotionSystem'
import { rescue } from './rescue'
import { pose } from './AnimationSystem'
import { choose } from './BehaviorSystem'
export function createNPCManager(
  scene,
  navigation,
  events,
  { factory = person, animate = pose, decide = choose } = {},
) {
  const actors = [],
    clear = navigation.clear
  for (let i = 0; i < 24; i++) actors.push(factory(scene, i))
  events.on('chapter', () => actors.forEach((actor) => (actor.until = 0)))
  actors.forEach((a, id) => (a.id = id))
  const camp = cognition(scene, actors, navigation, events, 'world')
  camp.reset(false)
  function resetActors(on = false) {
    actors.forEach((a, i) => {
      let [u, v] =
        i < 4
          ? sites[i]
          : i === 4
            ? sites[9]
            : [(i % 2 ? 1 : -1) * (2 + r(4)), r(44) - 24]
      let attempts = 0
      if (i > 4)
        while (
          !clear(u, v) ||
          actors.slice(0, i).some((b) => hypot(b.u - u, b.v - v) < 1.4)
        ) {
          if (++attempts > 1000)
            throw Error('Sin espacio para el personaje ' + i)
          u = r(14) - 7
          v = r(40) - 24
        }
      Object.assign(a, {
        controller: 'narrativa',
        autonomy: null,
        motor: null,
        velocity: 0,
        contact: null,
        id: i,
        heading: i < 4 ? 0 : PI,
        present: true,
        way: 0,
        routed: false,
        u,
        v,
        X: u,
        Z: v,
        until: 0,
        state: 'espera',
        phase: r(6),
        home: [u, v],
      })
      a.root.rotation.y = i < 4 ? 0 : PI
      a.root.visible = true
    })
    camp.reset(on)
  }

  function update(dt, { t, x, z, stage, choice, low, dist }) {
    if (camp.active) {
      camp.update(dt, { dist, low })
      events.emit('behavior', { time: camp.time, agents: camp.jobs.length })
      return
    }
    rescue(actors, choice, stage, dt, navigation)
    actors.forEach((a, i) => {
      a.present = i !== 4 || stage >= 2
    })

    actors.forEach((a, i) => {
      if (!a.present) {
        a.state = 'en reserva'
        a.moving = false
        animate(a, i, {
          t,
          dt,
          close: false,
          fallen: false,
          moving: false,
          speed: 0,
          dist,
          low,
        })
        a.root.visible = false
        return
      }
      const prev = a.state
      let close = dist(a.u, a.v) < (i < 4 ? 6 : 1.7),
        panic = stage === 2 || stage === 3,
        fallen = i === 4 && choice !== 'help'
      decide(a, i, { t, panic, stage, choice, fallen })
      const free = i >= 5 && !panic && !a.routed && !fallen && !!a.p
      if (a.controller !== (free ? 'autónomo' : 'narrativa')) {
        a.controller = free ? 'autónomo' : 'narrativa'
        events.emit('control', { id: i, controller: a.controller, stage })
      }
      if (free) {
        const u = (a.autonomy ??= { energy: 0.45 + (i % 5) * 0.1, until: 0 })
        u.energy = Math.min(
          1,
          Math.max(0, u.energy + (a.moving ? -0.026 : 0.047) * dt),
        )
        if (t > u.until) {
          u.pause = u.energy < 0.32 || close
          u.until = t + (u.pause ? 4 : 2)
        }
        if (u.pause) {
          a.X = a.u
          a.Z = a.v
          a.state = 'espera'
        }
      }
      let dx = a.X - a.u,
        dz = a.Z - a.v,
        d = hypot(dx, dz),
        moving = d > 0.45 && !close && !fallen,
        speed = a.state === 'huida' ? 3.5 : i === 4 ? 0.75 : 1.25
      if (a.p) speed *= a.motor?.style.habit ?? signature(a.p).habit
      const cruise = moving
        ? Math.min(speed, Math.sqrt(Math.max(0, d - 0.4) * 6))
        : 0
      a.velocity = Math.max(
        0,
        (a.velocity || 0) +
          Math.max(-dt * 6, Math.min(dt * 3.6, cruise - (a.velocity || 0))),
      )
      if (a.routed) {
        moving = a.walk
        a.state = moving ? 'camino' : i === 4 ? 'agotamiento' : 'auxilio'
        if (!moving) a.heading = i === 4 ? 0 : -1.1
      } else if ((moving || a.velocity > 0.02) && !fallen && d > 0.12) {
        moving = navigation.steer(
          a,
          actors,
          Math.atan2(dx, dz),
          dt * a.velocity,
        )
      } else if (close) a.heading = Math.atan2(x - a.u, z - a.v)
      a.moving = moving
      if (prev !== a.state)
        events.emit('behavior', {
          contact: null,
          id: i,
          before: prev,
          state: a.state,
        })
      const patient = actors[4]
      const target =
        a.state === 'auxilio' && patient.present
          ? [patient.u, 0.45 + patient.root.position.y, patient.v]
          : close
            ? [x, 1.6 + a.root.position.y, z]
            : undefined
      animate(a, i, {
        t,
        dt,
        close,
        fallen,
        moving,
        speed,
        dist,
        low,
        action: free && a.autonomy.pause ? 'Observar' : undefined,
        target,
        wind: panic ? 0.6 : 0.25,
        fatigue: a.state === 'agotamiento' ? 0.7 : 0,
      })
    })
  }
  return { camp, actors, update, reset: resetActors }
}
