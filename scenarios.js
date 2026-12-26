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
for (let i = 14; i <= 22; i++)
  agents[i] = Object.assign(human(scene, i, identity(i), 1), { id: i })
const c = cognition(scene, agents, nav)
import { strict as assert } from 'node:assert'
import { valid } from './PersistenceSystem'
let J = c.jobs,
  S = c.stations,
  R = {}
function run(t) {
  for (let i = 0; i < Math.round(t * 20); i++) c.update(0.05)
}
function thirst() {
  c.reset()
  for (let j of J) {
    j.n.sed = 1
    j.known[1] = { point: [-3, 22], at: 0, available: true }
  }
}
function info() {
  return {
    users: c.stats.users,
    grants: c.stats.grants,
    wait: c.stats.waitSum,
    queue: c.stats.queued,
    failed: c.stats.failed,
    completed: c.stats.completed,
    water: S[1].uses,
    north: S[9].uses,
    shared: c.stats.shared,
    withdrawn: c.stats.withdrawn,
  }
}
thirst()
run(120)
R.A = info()
thirst()
run(120)
R.repeat = info()
assert.deepEqual(R.A, R.repeat)
thirst()
run(8)
c.toggle(9, true)
run(112)
R.C = info()
thirst()
run(2)
let owner = S[1].owner,
  old = [...S[1].queue]
c.toggle(1, false)
run(12)
R.E = {
  owner,
  old,
  now: S[1].owner,
  queue: S[1].queue,
  affected: c.stats.reasons,
}
thirst()
run(1.5)
let j = J.find((j) => j.st === S[1]),
  uid = j.uid
for (let k = 0; k < 60; k++) {
  j.n.social += 0.004 * (k % 2 ? 1 : -1)
  run(0.05)
}
R.F = { uid, after: j.uid, goal: j.goal }
c.event('Ayuda', pos(j), -1, 1, 1, false, 12)
run(7)
R.G = {
  uid,
  after: j.uid,
  goal: j.goal,
  trace: c.trace.filter((e) => e.npc === j.id),
}
c.reset()
let saved = {},
  combined = false
function check(name) {
  let d = c.snapshot()
  assert(valid(c, d), name)
  let state = (x) =>
    JSON.stringify([
      x.time,
      x.jobs.map((b) => [
        b.id,
        b.p,
        b.yaw,
        b.goal,
        b.elapsed,
        b.path,
        b.uid,
        b.ticket,
        b.peer,
        b.st,
        b.coop,
        b.stage,
        b.n,
      ]),
      x.stations,
    ])
  run(0.1)
  assert(c.restore(d))
  assert.equal(state(c.snapshot()), state(d))
  let corrupt = structuredClone(d)
  corrupt.stations[0].owner = 99
  assert(!c.restore(corrupt))
  run(0.2)
  assert(valid(c, c.snapshot()))
  saved[name] = {
    time: d.time,
    states: d.jobs.map((b) => [
      b.id,
      b.stage,
      b.goal,
      b.st,
      b.peer,
      b.ticket?.id,
      b.uid,
    ]),
    queues: d.stations.map((s) => s.queue),
    held: d.stations.map((s) => s.item?.[2]),
  }
}
for (let n = 0; n < 12000; n++) {
  run(0.1)
  const tests = {
    walk: (j) => j.a.moving,
    conversation: (j) => j.peer && j.stage === 'use',
    wait: (j) => j.stage === 'queue' && !j.path.length,
    line: (j) => j.stage === 'queue' && S[j.ticket.resource].queue.length >= 2,
    seat: (j) => j.a.motor?.sit > 0.8,
    drink: (j) => j.st?.i === 1 && j.stage === 'use' && j.elapsed > 2,
    carry: (j) => j.stage === 'carry',
    replan: (j) => j.history[0]?.result === 'Replanificación',
    reserve: (j) => j.st && j.stage === 'approach',
    coop: (j) => j.coop?.status === 'activa',
  }
  for (let [key, p] of Object.entries(tests))
    if (!saved[key] && J.some(p)) check(key)
  if (!saved.interrupt && J.some(tests.drink)) {
    c.cancel(J.find(tests.drink).id)
    check('interrupt')
  }
  if (
    J.some(tests.coop) &&
    J.some(tests.carry) &&
    J.some((j) => j.stage === 'queue')
  ) {
    check('combined')
    combined = true
  }
  if (Object.keys(saved).length >= 12) break
}
R.I = { saved, combined, stats: info() }
let active = false
for (let x = -2; x <= 2; x += 0.25)
  for (let z of [8.93, 11.07]) nav.block(x, z, 0.27, 'paso', () => active)
c.reset()
active = true
for (let [i, j] of J.entries()) {
  j.next = 999
  if (i >= 4) continue
  let sign = i < 2 ? 1 : -1
  j.a.u = sign * (3 + (i % 2))
  j.a.v = 10
  j.dest = [-sign * (3 + (i % 2)), 10]
  j.path = [j.dest]
  j.stage = 'approach'
  j.goal = 'Explorar'
  j.goalRow = { goal: j.goal, key: 'cruce' }
  j.uid = 100 + i
  j.retries = 0
  j.progress = 0
}
let crossed = new Set(),
  min = 9
for (let i = 0; i < 360; i++) {
  run(0.05)
  for (let j of J.slice(0, 4)) {
    if (j.a.u * (j.id < 16 ? 1 : -1) < -2.25) crossed.add(j.id)
    for (let b of J.slice(0, 4))
      if (j !== b) min = Math.min(min, Math.hypot(j.a.u - b.a.u, j.a.v - b.a.v))
  }
}
R.D = {
  crossed: [...crossed],
  min,
  replans: c.stats.replans,
  yields: c.stats.yields,
  events: c.trace.filter(
    (e) => e.result === 'Bloqueo' || e.result === 'Fallida',
  ),
}
active = false
let height = 0
for (let H of [1.04, 2.6])
  nav.block(0, 8, 0.35, 'pantalla', () => height === H, H)
let eye = { a: { u: 0, v: 6 }, eye: 1.6, look: 0, range: 16 }
R.H = [0, 1.04, 2.6].map((H) => {
  height = H
  return [H, ...[0.38, 0.69, 0.99].map((y) => visible(nav, eye, [0, 10], y))]
})
console.log(JSON.stringify(R))
