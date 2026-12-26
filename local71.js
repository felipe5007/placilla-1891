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
import {factors} from './PersonalContinuitySystem'
for(const seed of [17,37,71]){
 c.seed=seed;c.reset()
 let counts=Object.fromEntries(factors.map(f=>[f,0])),n=0,examples={}
 R[seed]={counts,examples}
 for(let i=0;i<6000;i++){
  run(.05)
  for(let j of J){
   if(j.uid===j.prevId||!j.scores.length||!j.goal)continue
   j.prevId=j.uid
   const a=j.scores[0]
   if(a.goal!==j.goal||!a.ps||j.scores.length<2)continue
   n++
   for(let f of factors){
    const score=r=>{
     const p=r.ps.parts,removed=p[f]+(f==='motivo'?p.intención:f==='preferencias'?p.tiempo:0)
     return r.score-r.ps.sum+Math.min(.28,Math.max(-.28,Object.values(p).reduce((x,y)=>x+y,0)-removed))
    }
    const b=j.scores.reduce((x,y)=>score(y)>score(x)?y:x)
    if(b.key!==a.key){
     counts[f]++
     examples[f]??={at:c.time,actor:j.id,a:a.key,b:b.key,original:[a.score,b.score],without:[score(a),score(b)],episode:a.ps.memory}
    }
   }
  }
 }
 R[seed].n=n
}
console.log(JSON.stringify(R))
