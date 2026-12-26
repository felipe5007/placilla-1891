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
import { trial } from './LifeObserver'
import { factors, planLater } from './PersonalContinuitySystem'
import { line } from './HumanPsychologySystem'
for (let j of J) j.next = 999
let initial = JSON.stringify(a.psy.traits)
let pulses = []
for (let n = 0; n < 6; n++) {
  let v = a.psy.em.miedo.v
  affect(a, c, 'alarma', -0.42)
  pulses.push({
    at: c.time,
    before: v,
    after: a.psy.em.miedo.v,
    gain: (a.psy.em.miedo.v - v) / (1 - v),
  })
  run(2)
}
R.B = pulses
assert(pulses[5].gain < pulses[0].gain)
affect(a, c, 'alarma', -1)
R.C = [a.psy.em.miedo.v]
run(8)
R.C.push(a.psy.em.miedo.v)
run(75)
R.C.push(a.psy.em.miedo.v)
assert(R.C[0] > R.C[1] && R.C[1] > R.C[2])
R.A = initial === JSON.stringify(a.psy.traits)
for (let i = 0; i < 10; i++)
  affect(a, c, 'Práctica rutinaria', 0.22, 'Agua', 'Agua-1')
affect(a, c, 'Ayuda recibida', 0.95, 'Auxilio', null, b.id)
R.D = {
  summary: Object.values(a.psy.groups).find(
    (g) => g.cause === 'Práctica rutinaria',
  ),
  grouped: c.stats.grouped,
  life: a.psy.life.slice(0, 2),
}
assert(R.D.summary.n === 10 && R.D.life[0].peer === b.id)
c.reset()
for (let j of J) j.next = 999
a.next = 0
a.a.u = -3
a.a.v = 18
a.n.sed = 0.98
a.known[1] = { point: [-3, 22], at: 0, available: true }
run(1)
assert(a.goal === 'Agua')
c.cancel(a.id, 'necesidad urgente de comer')
a.n.sed = 0.32
a.n.hambre = 1
run(1.6)
R.F = { first: a.goal, plan: structuredClone(a.psy.plans) }
assert(a.goal === 'Comer')
let saved = c.snapshot()
run(1)
assert(c.restore(saved))
assert.deepEqual(c.snapshot().jobs[0].psy, saved.jobs[0].psy)
run(6)
a.n.sed = 0.99
run(30)
R.F.results = a.psy.archive.slice()
R.F.timeline = a.psy.timeline.slice()
assert(R.F.results.some((e) => e.key === 'Agua-1' && e.status === 'cumplida'))
R.J = { identical: true, after: c.stats.recalls, plans: R.F.results }
c.reset()
run(150)
R.E = {
  flips: c.stats.flips,
  recalls: c.stats.recalls,
  retrieved: J.flatMap((j) => j.psy.trace)
    .filter((e) => e.chosen)
    .slice(0, 5),
}
R.G = {
  cycles: c.stats.projects,
  example: J.find((j) => j.psy.project.cycles)?.psy.timeline,
}
assert(R.G.cycles && R.E.recalls)
c.reset()
for (let i = 0; i < 2; i++) {
  a.uid = 200 + i * 2
  b.uid = a.uid + 1
  line(a, c, 0, b)
  line(b, c, 1, a)
  line(a, c, 2, b)
  c.time += 15
}
R.H = c.transcript
assert(R.H[3].text.includes('otra vez'))
let archived = c.snapshot()
assert(c.restore(archived))
assert.deepEqual(c.transcript, R.H)
assert.deepEqual(a.psy.threads, archived.jobs[0].psy.threads)
c.reset()
run(75)
let snapJ = c.snapshot(),
  ids = new Set(snapJ.jobs.flatMap((x) => x.psy.episodes.map((e) => e.id)))
run(2)
assert(c.restore(snapJ))
run(20)
R.J.evidence = J.flatMap((x) => x.psy.trace).filter(
  (e) => e.at > snapJ.time && e.chosen && e.delta && ids.has(e.id),
)
assert(R.J.evidence.length > 0)
R.K = []
for (let seed of [17, 37, 71]) {
  c.seed = seed
  c.reset()
  run(30)
  for (let key of factors) {
    let result = trial(c, a, [key], false, 60)
    if (key === 'rasgos') {
      let same = trial(c, a, [], false, 60)
      assert.deepEqual(same[0].series, same[1].series)
    }
    R.K.push({
      seed,
      key,
      arms: result.map((x) => ({
        goals: x.goals,
        completed: x.completed,
        episodes: x.episodes,
        series: x.series,
      })),
    })
  }
}
c.seed = 0
c.reset()
let carry = false
for (let i = 0; i < 2500; i++) {
  run(0.1)
  let j = J.find(
    (x) => x.stage === 'carry' && x.st.item.userData.heldBy === x.id,
  )
  if (!j) continue
  let s = j.st,
    id = j.id,
    uid = j.uid
  c.cancel(j.id, 'prueba de recuperación de carga')
  let snap = c.snapshot()
  run(0.1)
  assert(c.restore(snap))
  for (let k = 0; k < 200 && j.uid === uid; k++) run(0.1)
  R.M = {
    id,
    uid,
    held: s.item.userData.heldBy,
    owner: s.owner,
    end: s.usedEnd,
    reason: j.reason,
    objects: c.stations.filter((r) => r.i === 2).length,
  }
  assert(s.item.userData.heldBy == null && s.owner !== id && R.M.objects === 1)
  carry = true
  break
}
assert(carry)
console.log(JSON.stringify(R))
