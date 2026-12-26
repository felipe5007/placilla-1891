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
import { compare } from './PsychologyInspector'
import { affect, updateP, outcomeP } from './HumanPsychologySystem'
c.reset()
let [a, b] = J
R.A = compare(a, b, c, 'curiosidad', 0.1, 0.9)
R.B = compare(a, b, c, 'sensibilidad', 0.1, 0.9)
assert.notEqual(R.A[0].goal, R.A[1].goal)
assert.deepEqual(R.A, compare(a, b, c, 'curiosidad', 0.1, 0.9))
assert.notEqual(R.B[0].fear, R.B[1].fear)
let evidence = []
for (let i = 0; i < 1300; i++) {
  run(0.1)
  if (c.stats.flips && evidence.length === 0)
    evidence = J.flatMap((j) => j.psy.trace).filter((t) => t.flip)
}
R.C = {
  trace: evidence.slice(0, 6),
  retrieved: c.stats.recalls,
  flips: c.stats.flips,
}
assert(c.stats.flips > 0)
R.H = J.find((j) => j.scores.length > 2).scores.slice(0, 3)
let snap = c.snapshot(),
  p0 = JSON.stringify(snap.jobs.map((j) => j.psy))
run(5)
assert(c.restore(snap))
assert.equal(p0, JSON.stringify(c.snapshot().jobs.map((j) => j.psy)))
let corrupt = structuredClone(snap)
corrupt.jobs[0].psy.episodes[0].peer = 564
assert(!c.restore(corrupt))
run(25)
R.J = {
  identical: true,
  badRefRejected: true,
  used: J.flatMap((j) => j.psy.trace).filter(
    (t) =>
      t.at > snap.time &&
      snap.jobs.some((j) => j.psy.episodes.some((e) => e.id === t.id)),
  ).length,
}
assert(R.J.used > 0)
c.reset()
for (let j of J) j.next = 999
a.a.u = -3
a.a.v = 18
a.a.heading = 0
run(1)
let before = a.psy.beliefs[1]
assert(before?.available)
a.a.heading = Math.PI
run(2)
c.toggle(1, false)
run(1)
R.E = { before, unseen: a.psy.beliefs[1], actual: S[1].enabled }
assert(a.psy.beliefs[1].available)
a.a.heading = 0
run(3)
R.E.updated = a.psy.beliefs[1]
assert(!R.E.updated.available)
c.reset()
for (let j of J) j.next = 999
a.next = 0.25
a.a.u = -3
a.a.v = 18
a.n.sed = 1
run(1)
let first = a.goalRow
run(14)
R.D = {
  first: first?.ps,
  after: rank(a, c).find((r) => r.key === first.key)?.ps,
  learn: a.psy.learn[first.key],
}
assert(R.D.learn?.value > 0)
c.reset()
for (let j of J) j.next = 999
a.next = 0.25
a.a.u = -3
a.a.v = 18
b.a.u = -3
b.a.v = 19.4
c.event('Ayuda', pos(b), b.id, 6, 1.5, false, 18)
run(9)
R.F = {
  social: b.psy.social,
  episode: b.psy.episodes.find((e) => e.cause === 'Ayuda recibida'),
  gratitude: b.psy.em.gratitud.v,
}
assert(R.F.gratitude > 0)
c.reset()
for (let j of J) j.next = 999
affect(a, c, 'leve', 0.025)
affect(a, c, 'alarma', -0.9)
run(60)
R.G = {
  remaining: a.psy.episodes.map((e) => e.cause),
  forgot: a.psy.forgot,
  life: a.psy.life.length,
}
assert(!R.G.remaining.includes('leve') && R.G.remaining.includes('alarma'))
function body(alarm) {
  c.reset()
  for (let j of J) j.next = 999
  if (alarm) c.event('alarma', pos(a), -1, 5, 1, false, 3)
  run(2)
  return {
    face: a.psy.face,
    weights: a.a.motor.face.slice(),
    tension: a.psy.body,
    breath: a.a.motor.breathPhase,
    spine: a.a.joint('spine').rotation.x,
  }
}
R.I = [body(false), body(true)]
assert.notDeepEqual(R.I[0].weights, R.I[1].weights)
const full = new T.Scene(),
  actors = Array.from({ length: 24 }, (_, id) =>
    Object.assign(human(full, id, identity(id), 1), { id }),
  ),
  world = cognition(full, actors, createNavigation())
world.reset()
R.bios = world.jobs.map((j) => j.psy.bio)
assert.equal(new Set(R.bios.map((b) => b.name)).size, 24)
assert(R.bios.every((b) => b.age >= 18))
console.log(JSON.stringify(R))
