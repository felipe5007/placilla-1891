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
c.seed = +(process.argv[5] || 0)
c.reset()
if (c.society) c.society.on = process.argv[6] !== 'off'
const profiles = JSON.stringify(c.jobs.map((j) => [j.psy.traits, j.psy.temp]))
let snapshots = 0,
  first = JSON.stringify(
    c.jobs.map((j) => [j.id, j.name, j.a.p.seed, j.psy.bio]),
  ),
  events = process.env.EVENTS
if (events) {
  require('fs').writeFileSync(events, '')
  c.observer = (type, data) =>
    require('fs').appendFileSync(events, JSON.stringify({ type, data }) + '\n')
}
function state() {
  let u = c.society
  if (!u.journal) return
  let personal = c.jobs.reduce((x, j) => x + j.psy.net.food, 0),
    lots = u.groups.reduce((x, g) => x + g.lot, 0)
  if (
    u.stock + personal + lots + c.stats.soc.meals !== u.initial ||
    u.stock < 0
  )
    throw Error('masa')
  snapshots++
  return {
    snapshots,
    stock: u.stock,
    personal,
    lots,
    consumed: c.stats.soc.meals,
    journal: u.journal.length,
    mail: u.mail.length,
    archive: u.archive.length,
    transcript: c.transcript.length,
    archived: u.archived,
    communities: Object.values(u.circles).filter((a) => a.hits >= 3).length,
  }
}
let failures = {}
let checkpoints = [],
  jams = {},
  log = process.env.TRACE
if (log) require('fs').writeFileSync(log, '')
function flush(j, n) {
  let e = jams[j.id]
  if (e && n >= 5) {
    e.dt = n / 10
    e.exit = j.a.moving ? 'movimiento' : j.stage
    if (log) require('fs').appendFileSync(log, JSON.stringify(e) + '\n')
  }
  delete jams[j.id]
}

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
  if (c.society?.journal) state()
  if ((i + 1) % 36000 === 0)
    checkpoints.push({
      identity:
        first ===
        JSON.stringify(
          c.jobs.map((j) => [j.id, j.name, j.a.p.seed, j.psy.bio]),
        ),
      balances: state(),
      audit: JSON.parse(JSON.stringify(audit)),
      uses: c.stations.map((s) => s.uses),
      reasons: { ...c.stats.reasons },
      groups: c.society?.groups.length,
      soc: c.society && {
        ...c.stats.soc,
        edges: c.jobs.map((j) => Object.keys(j.psy.net.edges).length),
      },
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
      stats: {
        ...c.stats,
        soc: undefined,
        users: null,
        goals: null,
        reasons: null,
      },
      cpu: (performance.now() - start) / 1000,
      heap: process.memoryUsage().heapUsed,
    })
  if ((i + 1) % 36000 === 0 && process.env.CHECK)
    require('fs').writeFileSync(process.env.CHECK, JSON.stringify(checkpoints))
  for (let j of c.jobs) {
    let r = j.history[0]
    if (r !== seen[j.id]) {
      for (let e of j.history) {
        if (e === seen[j.id]) break
        if (e.result === 'Fallida') {
          let key = e.goal + ' · ' + e.reason
          failures[key] = (failures[key] || 0) + 1
        }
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
      if (n === 1) {
        let near = c.jobs.filter(
          (b) => b !== j && Math.hypot(b.a.u - j.a.u, b.a.v - j.a.v) < 0.82,
        )
        jams[j.id] = {
          at: +c.time.toFixed(2),
          id: j.id,
          x: +j.a.u.toFixed(3),
          z: +j.a.v.toFixed(3),
          goal: j.goal,
          stage: j.stage,
          target: j.ticket?.resource,
          team: j.psy.net?.group,
          cause: j.cause,
          body: j.blocker,
          near: near.map((b) => [b.id, b.goal, b.stage, b.psy.net?.group]),
        }
      }
      if (n === 5) {
        audit.blocked++
        audit.seconds += 0.5
      }
      if (n > 5) audit.seconds += 0.1
    } else {
      if (runs[j.id] >= 5 && j.a.moving) audit.resumed++
      if (runs[j.id]) flush(j, runs[j.id])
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
for (let j of c.jobs) flush(j, runs[j.id])
console.log(
  JSON.stringify({
    duration,
    failures,
    seed: c.seed,
    society: c.society && {
      on: c.society.on,
      groups: c.society.groups,
      archive: c.society.archive,
      mail: c.society.mail,
      edges: c.jobs.map((j) => Object.keys(j.psy.net.edges).length),
    },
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
