import * as T from 'three'
import { human } from './HumanCharacterSystem'
import { identity } from './Identity'
import { createNavigation, route } from './NavigationSystem'
import { cognition } from './HumanCognitiveSystem'
import { rank } from './DecisionSystem'
import { visible, pos, perceive } from './PerceptionSystem'
const scene = new T.Scene(),
  agents = [],
  nav = createNavigation()
for (let i = 14; i <= 22; i++)
  agents[i] = Object.assign(human(scene, i, identity(i), 1), { id: i })
const c = cognition(scene, agents, nav),
  j = c.jobs[0],
  s = c.stations[1]
const results = {}
function init() {
  c.reset()
  for (let b of c.jobs) {
    b.next = 999
    b.a.u = 9
    b.a.v = b.id - 10
    for (let k in b.n) b.n[k] = 0.1
    b.n.bienestar = 1
    b.known = {}
  }
  j.next = 0.25
  j.a.u = -3
  j.a.v = 18
  j.n.sed = 1
}
function run(t) {
  for (let i = 0; i < Math.round(t * 20); i++) c.update(0.05)
}
init()
run(1)
let goal = j.goal
run(14)
results.A = {
  stage: j.stage,
  position: pos(j),
  time: j.age,
  history: j.history.map((r) => [r.goal, r.time, r.result, r.reason]),
  goal,
  sed: j.n.sed,
  uses: s.uses,
  pass: goal === 'Agua' && s.uses === 1 && j.n.sed < 0.2,
}
init()
for (let i = 1; i <= 2; i++) {
  const b = c.jobs[i]
  b.a.u = -3 + i * 1.35
  b.a.v = 18
  b.n.sed = 1
  b.next = 0.25
}
let busy = 0,
  wait = 0
for (let i = 0; i < 950; i++) {
  run(0.05)
  busy = Math.max(busy, c.jobs.filter((b) => b.st === s).length)
  if (c.jobs.some((b) => b.goal === 'Esperar')) wait++
}
results.B = {
  busy,
  wait,
  users: c.stats.users[1],
  uses: s.uses,
  pass: busy === 1 && wait > 0 && c.stats.users[1]?.length >= 2,
}
init()
run(1)
const before = j.path.slice()
c.block([-3, 20.5])
run(16)
results.C = {
  before,
  replans: j.replans,
  uses: s.uses,
  history: j.history.map((r) => [r.result, r.reason]),
  pass: j.replans > 0 && s.uses > 0,
}
init()
j.a.u = -4.5
j.n.cansancio = 0.9
j.n.descanso = 0.9
run(0.85)
const first = j.goal
init()
j.a.u = -4.5
j.n.sed = 0.7
j.n.cansancio = 1
j.n.descanso = 1
run(0.85)
results.D = {
  first,
  second: j.goal,
  pass: first === 'Agua' && j.goal === 'Reposo',
}
init()
run(5)
const old = s.owner
c.cancel(j.id)
run(8)
results.E = {
  old,
  owner: s.owner,
  history: j.history.map((r) => r.result),
  pass:
    old === j.id &&
    s.owner === null &&
    j.history.some((r) => r.result === 'Interrumpida'),
}
init()
c.block([-3, 20])
perceive(j, c)
let hidden = j.senses.seen.includes(1)
c.block(null)
perceive(j, c)
results.F = {
  hidden,
  seen: j.senses.seen,
  pass: !hidden && j.senses.seen.includes(1),
}
init()
const choices = c.jobs.map((b) => {
  b.a.u = -4.5
  b.a.v = 18
  b.n.sed = 0.69
  b.n.cansancio = 0.72
  b.n.descanso = 0.72
  b.known = {
    0: { point: [-6, 22], available: true },
    1: { point: [-3, 22], available: true },
  }
  let rows = rank(b, c)
  return [b.id, b.traits.reposo, rows[0].goal, rows[0].score]
})
results.G = { choices, pass: new Set(choices.map((v) => v[2])).size > 1 }
init()
run(1.8)
const data = JSON.parse(JSON.stringify(c.snapshot())),
  prev = JSON.stringify([j.n, j.goal, j.known, pos(j)])
run(2)
let restored = c.restore(data),
  same = prev === JSON.stringify([j.n, j.goal, j.known, pos(j)]),
  owner = s.owner
run(11)
results.I = {
  restored,
  same,
  owner,
  uses: s.uses,
  pass: same && owner === j.id && s.uses === 1,
}
init()
c.jobs.forEach((b) => (b.next = 0.1))
for (let i = 0; i < 600; i++) c.update(0.05, { dist: () => 100 })
results.remote = {
  count: c.stats.completed,
  hidden: c.jobs.every((b) => !b.a.root.visible),
  pass: c.stats.completed > 0 && c.jobs.every((b) => !b.a.root.visible),
}
console.log(JSON.stringify(results, null, 2))
