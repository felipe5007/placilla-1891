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
import { affect, updateP, outcomeP } from './HumanPsychologySystem'
c.reset()
let [a, b] = J
import {
  record,
  transmit,
  verify,
  preference,
  meet,
  closeGroup,
  task,
} from './HumanSocialSystem'
import { line } from './HumanPsychologySystem'
import { scenario } from './SocietyObserver'
let d = J[2]
function until(f, t = 300) {
  for (let i = 0; i < t * 10; i++) {
    c.update(0.1)
    if (f()) return true
  }
  return false
}
assert(J.every((x) => Object.keys(x.psy.net.edges).length === 0))
assert(
  until(
    () =>
      c.society.groups.length && c.transcript.length && c.society.mail.length,
  ),
)
let msg = c.society.mail[0],
  g = c.society.groups[0],
  who = (id) => J.find((x) => x.id === id)
R.A = {
  at: c.time,
  entries: c.society.events.slice(),
  lines: c.transcript.slice(),
}
R.B = g.members.map((id, i) =>
  structuredClone(who(id).psy.net.edges[g.members[1 - i]]),
)
assert(R.B[0].f !== R.B[1].f && R.B[0].trust !== R.B[1].trust)
R.F = {
  message: structuredClone(msg),
  received: structuredClone(who(msg.to).known[msg.resource]),
}
assert(msg.to !== msg.from && R.F.received.message === msg.id)
R.H = structuredClone(g)
const saved = c.snapshot(),
  bad = structuredClone(saved)
bad.society.groups[0].members[1] = bad.society.groups[0].members[0]
assert(!c.restore(bad))
run(3)
assert(c.restore(saved))
assert.deepEqual(c.snapshot().society, saved.society)
assert.deepEqual(
  c.snapshot().jobs.map((x) => x.psy.net),
  saved.jobs.map((x) => x.psy.net),
)
assert.deepEqual(c.transcript, saved.transcript)
R.M = {
  clock: c.time,
  groups: c.society.groups.length,
  relationships: c.stats.soc.first,
  malformedRejected: true,
}
closeGroup(c, c.society.groups[0], 'participante retirado')
R.K = c.society.archive[0]
assert(R.K.members.every((id) => !who(id).psy.net.group))
assert(c.restore(saved))
assert(until(() => c.stats.soc.meals > 0))
R.I = c.society.archive.find((x) => x.state === 'cumplido')
R.J = {
  at: c.time,
  used: c.stats.soc.meals,
  evidence: J.flatMap((x) => x.psy.timeline.filter((t) => t.type === 'Comida')),
}
assert(Object.keys(R.I.done).length === 2 && R.J.used)
R.N = {
  at: c.time,
  playerContact: J.some((x) => x.psy.net.edges[-1]),
  stats: c.stats.soc,
}
assert(!R.N.playerContact)
c.reset()
for (let i = 0; i < 2; i++) {
  a.uid = 100 + 2 * i
  b.uid = a.uid + 1
  line(a, c, 0, b)
  line(b, c, 1, a)
  line(a, c, 2, b)
  meet(c, a, b)
  c.time += 14
}
R.E = c.transcript.slice()
assert(R.E.some((x) => x.text.includes('otra vez')))
c.reset()
a.known = { 1: { at: 0, point: [-3, 22], available: true, disabled: false } }
b.known = {}
d.known = {}
a.uid=10;b.uid=11;d.uid=12
line(a,c,0,b);line(b,c,1,a);line(a,c,2,b);meet(c,a,b)
let ab=c.society.mail[0]
c.time = 3
b.uid=13;d.uid=14
line(b,c,0,d);line(d,c,1,b);line(b,c,2,d);meet(c,b,d)
let bd=c.society.mail[0]
assert(ab && bd && bd.parent === ab.id)
c.toggle(1, false)
assert(d.known[1].available)
d.n.sed = 1
d.a.u = -3
d.a.v = 21
let option = rank(d, c)[0]
assert(option.goal === 'Agua' && option.social > 0)
R.G = {
  lines:c.transcript.slice(),path: bd.path,
  chain: structuredClone(c.society.mail),
  prior: d.known[1].available,
  option,
}
// Paired sweep, with knowledge fixed. Only the explicit confidence term changes.
R.G.switches=[]
for(let i=0;i<=100;i++){
 d.n.sed=i/100
 c.society.off.información=false
 const x=rank(d,c)[0]
 c.society.off.información=true
 const y=rank(d,c)[0]
 if(x.key!==y.key)R.G.switches.push([i/100,x.key,y.key,x.score,y.score])
}
c.society.off.información=false
assert(R.G.switches.length>0)
verify(c, d, 1, { disabled: true, available: false })
R.G.checked = bd.status
assert(bd.status === 'discrepancia')
c.reset()
a.n.sed = 0.1
a.n.cansancio = 0.1
a.n.social = 1
a.n.deber = 0
a.n.actividad = 0.1
a.n.hambre = 0.1
a.known = {}
a.senses.people = [d.id, b.id]
for (let j of [b, d]) {
  j.stage = 'idle'
  j.openToTalk = true
  j.a.u = a.a.u + 1.9
  j.a.v = a.a.v
}
d.a.u -= 0.8
record(c, a, b.id, 'Ayuda recibida', 0.25)
let compare = () =>
  rank(a, c)
    .filter((x) => x.goal === 'Conversar')
    .map((x) => [x.peer, x.score, x.social])
let on = compare()
c.society.off.reciprocidad = true
let without = compare()
c.society.on = false
let off = compare()
R.C = { on, without }
R.D = on
R.L = { on, off }
assert(on[0][0] === b.id && off[0][0] === d.id && without[0][0] === d.id)
c.reset()
R.scenarios = []
for (let i = 0; i < 5; i++) {
  c.reset()
  scenario(c, i)
  run(20)
  R.scenarios.push([c.society.scenario, c.stats.soc.first, c.stats.soc.formed])
}
console.log(JSON.stringify(R))
