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
for (let i = 0; i <= 23; i++)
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
import { inventory, leave, offer } from './CollectivePlanningSystem'
const balances = []
function watch(t) {
  for (let i = 0; i < t * 10; i++) {
    c.update(0.1)
    const x = inventory(c)
    assert.equal(x.balance, 0)
    if (
      !balances.length ||
      JSON.stringify(balances.at(-1).x) !== JSON.stringify(x)
    )
      balances.push({ at: c.time, x })
  }
}
const deep = (x) => JSON.parse(JSON.stringify(x))
const id = (i) => J.find((x) => x.id === i)
const complete = (g) => {
  assert(
    g.state === 'cumplido' && g.members.length === Object.keys(g.done).length,
  )
  g.members.forEach((x, i) => {
    let step = g.done[x]
    assert(step.uid > step.after && step.role === g.roles[i])
    for (let k of g.deps[i]) {
      assert(g.done[g.members[k]].at < step.at)
      assert(g.done[g.members[k]].uid <= step.after)
    }
  })
}
scenario(c, 3)
assert(
  until(
    () =>
      c.society.groups.length >= 2 &&
      J.some((j) => Object.keys(j.psy.net.inbox).length) &&
      c.society.groups.some((g) => Object.keys(g.done).length),
  ),
)
let saved = c.snapshot()
R.M = {
  clock: c.time,
  groups: deep(saved.society.groups),
  mail: saved.society.mail.length,
  inventory: inventory(c),
  sizeBytes: Buffer.byteLength(JSON.stringify(saved)),
}
for (let change of [
  (x) => x.society.stock++,
  (x) => (x.society.groups[0].members[1] = x.society.groups[0].members[0]),
  (x) => (x.society.mail[0].from = 99),
  (x) => (x.society.groups[0].deps[1] = [1]),
]) {
  let bad = deep(saved)
  change(bad)
  assert(!c.restore(bad))
}
watch(2)
assert(c.restore(saved))
let restored = c.snapshot()
for (let field of ['society', 'transcript'])
  assert.deepEqual(restored[field], saved[field])
assert.deepEqual(
  restored.jobs.map((j) => j.psy.net),
  saved.jobs.map((j) => j.psy.net),
)
assert.deepEqual(inventory(c), R.M.inventory)
let group = c.society.groups.find(
  (g) => g.members.filter((x) => x != null).length >= 2,
)
let out = group.members.find((x) => x != null && !group.done[x])
assert(leave(c, group, out, 'retiro experimental'))
assert(until(() => group.exits.find((e) => e.id === out && e.by != null), 170))
R.F = deep(group)
let done = []
c.observer = (kind, g) => {
  if (kind === 'equipo' && g.state === 'cumplido') {
    complete(g)
    done.push(deep(g))
  }
}
watch(750)
R.M.after = inventory(c)
R.M.resumed = done.filter((g) =>
  saved.society.groups.some((x) => x.id === g.id),
)
R.D = done.sort((x, y) => y.members.length - x.members.length)[0]
R.G = balances
R.stats = deep(c.stats.soc)
c.reset()
for (let j of J) {
  j.n.cansancio = 0.1
  j.n.sed = 0.1
}
let pair = offer(c, a, b, true),
  review = id(pair.members[1])
assert(!review.psy.net.ready)
review.goal = 'Revisión'
review.st = c.stations[6]
review.uid = ++c.stats.participants
review.goalRow = { resource: 6 }
task(c, review)
assert(!review.psy.net.done && !Object.keys(pair.done).length)
R.E = {
  controlled: true,
  ready: review.psy.net.ready,
  contributions: pair.done,
  blocked: c.stats.soc.deferred,
}
c.reset()
a.known = { 1: { at: 0, point: [-3, 22], available: true, disabled: false } }
b.known = {}
let msg = transmit(c, a, b, 1)
assert(msg)
verify(c, b, 1, { disabled: true, available: false })
let low = b.psy.net.edges[a.id].info
c.time = 16
a.known[1].at = 16
assert(transmit(c, a, b, 1))
verify(c, b, 1, { disabled: false, available: true })
let high = b.psy.net.edges[a.id].info
assert(low < 0.5 && high > low)
R.J = { low, high, evidence: b.psy.net.edges[a.id] }
console.log(JSON.stringify(R))
