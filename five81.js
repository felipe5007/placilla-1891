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
const result={}
for(let i=3;i<4;i++){
 c.reset()
 scenario(c,i)
 c.society.max=5
 let examples={},formed={},chains=[]
 c.observer=(k,e)=>{
 if(k==='equipo'){
  let n=e.members.length
  formed[n]=(formed[n]||0)+1
  if(e.state==='cumplido'){
   complete(e)
   examples[n]??=deep(e)
  }
 }
 if(k==='elección'&&e.parent)chains.push(deep(e))
 }
 for(let step=0; step<(i===3?36000:900);step++){
  c.update(.1)
  assert.equal(inventory(c).balance,0)
  if(step%600===0)assert(valid(c,c.snapshot()))
 }
 result[c.society.scenario]={t:c.time,formed,examples,chains,soc:c.stats.soc,stock:inventory(c)}
}
console.log(JSON.stringify(result))
