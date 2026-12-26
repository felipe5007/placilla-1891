import { costs } from './HumanMotionSystem'
import * as T from 'three'
import { human } from './HumanCharacterSystem'
import { identity } from './Identity'
import { createNavigation, route } from './NavigationSystem'
import { cognition } from './HumanCognitiveSystem'
import { rank } from './DecisionSystem'
import { visible, pos } from './PerceptionSystem'
const scene = new T.Scene(),
  agents = [],
  nav = createNavigation()
for (
  let i = +process.argv[3] === 24 ? 0 : 14;
  i <= (+process.argv[3] === 24 ? 23 : 22);
  i++
)
  agents[i] = Object.assign(human(scene, i, identity(i), 1), { id: i })
const c = cognition(scene, agents, nav)
c.reset()
for (let i of [7, 5, 8]) c.stations[i].enabled = false
for (let j of c.jobs) j.n.sed = 1
nav.block(0.2, 20.7, 0.38, 'prueba', () => true)
const profiles = JSON.stringify(c.jobs.map((j) => [j.psy.traits, j.psy.temp]))
let checkpoints = []
let audit = {
    requests: 0,
    repeats: 0,
    changes: 0,
    accepted: 0,
    blocked: 0,
    seconds: 0,
    resumed: 0,
    wait: 0,
    participation: {},
    min: 99,
  },
  prior = {},
  seen = {},
  last = {},
  runs = {},
  prev = {}
c.watch = (j, row) => {
  if (row.resource != null) {
    audit.requests++
    let k = j.id + '-' + row.resource
    if (c.time - last[k] <= 10) audit.repeats++
    last[k] = c.time
  }
}

const duration = +(process.argv[2] || 60),
  start = performance.now(),
  heap = [],
  samples = []
for (let i = 0; i < duration * 10; i++) {
  c.update(0.1)
  if ((i + 1) % 36000 === 0)
    checkpoints.push({
      hour: (i + 1) / 36000,
      stable:
        profiles ===
        JSON.stringify(c.jobs.map((j) => [j.psy.traits, j.psy.temp])),
      active: c.jobs.map((j) => j.psy.episodes.length),
      maxEmotion: Math.max(
        ...c.jobs.flatMap((j) => Object.values(j.psy.em).map((e) => e.v)),
      ),
      plans: c.jobs.map((j) => j.psy.plans.length),
      cycles: c.jobs.map((j) => j.psy.project.cycles),
      stats: { ...c.stats, users: null, goals: null, reasons: null },
      cpu: (performance.now() - start) / 1000,
      heap: process.memoryUsage().heapUsed,
    })
  for (let j of c.jobs) {
    let r = j.history[0]
    if (r !== seen[j.id]) {
      for (let e of j.history) {
        if (e === seen[j.id]) break
        if (e.result === 'Aceptada') audit.accepted++
        if (e.result === 'Completada')
          audit.participation[j.id] = (audit.participation[j.id] || 0) + 1
      }
      seen[j.id] = r
    }
    if (j.goal && prior[j.id] && prior[j.id] !== j.goal) audit.changes++
    if (j.goal) prior[j.id] = j.goal
    if (j.goal === 'Esperar' || j.stage === 'queue') audit.wait += 0.1
    if (j.stuck > 0) {
      let n = (runs[j.id] = (runs[j.id] || 0) + 1)
      if (n === 5) {
        audit.blocked++
        audit.seconds += 0.5
      }
      if (n > 5) audit.seconds += 0.1
    } else {
      if (runs[j.id] >= 5 && j.a.moving) audit.resumed++
      runs[j.id] = 0
    }
    if (i % 10 === 0)
      for (let b of c.jobs)
        if (b.id > j.id)
          audit.min = Math.min(
            audit.min,
            Math.hypot(j.a.u - b.a.u, j.a.v - b.a.v),
          )
  }
  if (i % 600 === 0) {
    heap.push(process.memoryUsage().heapUsed)
    samples.push(c.stations.filter((s) => s.owner !== null).length)
  }
  for (let s of c.stations)
    if (s.owner !== null && !c.jobs.some((j) => j.id === s.owner && j.st === s))
      throw Error('orphan')
}
console.log(
  JSON.stringify({
    duration,
    checkpoints,
    costs,
    audit,
    uses: c.stations.map((s) => s.uses),
    elapsed: (performance.now() - start) / 1000,
    stats: c.stats,
    open: c.jobs.filter((j) => j.goal).length,
    heap,
    samples,
    active: c.stations.map((s) => s.owner),
    agents: c.jobs.map((j) => [
      j.id,
      j.goal,
      j.stage,
      j.count,
      j.replans,
      j.stuck,
      Object.keys(j.known),
      j.history.slice(0, 4).map((e) => [e.goal, e.result, e.reason]),
    ]),
  }),
)
