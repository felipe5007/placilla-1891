import * as T from 'three'
import { human } from './HumanCharacterSystem'
import { identity } from './Identity'
import { createNavigation } from './NavigationSystem'
import { createInteractions } from './WorldInteractionSystem'
import { measure } from './HandInteractionSystem'
const scene = new T.Scene(),
  actors = [],
  nav = createNavigation()
for (let i = 14; i < 23; i++)
  actors[i] = Object.assign(human(scene, i, identity(i), 0), { id: i })
const c = createInteractions(scene, actors, nav)
c.reset(true)
import { valley } from './valley'
import { strict as assert } from 'node:assert'
const sky = new T.Scene(), camera = new T.PerspectiveCamera(),sun = new T.DirectionalLight()
sky.fog=new T.Fog(0xcccccc,1,100)
const run=valley(sky),batch=sky.children[0]
run(0,0,0,0,false,sun,camera)
const prev=batch.instanceMatrix.array.slice()
run(1,0,0,0,false,sun,camera)
assert.equal(batch.count,84)
assert.notDeepEqual(batch.instanceMatrix.array,prev)
console.log('Instancias móviles',batch.count)
let empty={solo:new Set()}
for(let data of [{kind:'move',point:[-5.6,20.25]},{kind:'pose',posture:'Agacharse'},{kind:'observe'}]){
 assert(c.request({id:14,...data}))
 for(let i=0;i<450;i++)c.update(1/30,empty)
 assert.equal(c.jobs[0].last,'Completada')
 assert.equal(c.jobs[0].st.owner,null)
 console.log(data.kind,c.jobs[0].last)
}
let pass=nav.passable
nav.passable=()=>false
assert(c.request({id:14}))
for(let i=0;i<280;i++)c.update(1/30,empty)
assert.equal(c.jobs[0].last,'Fallida')
assert.equal(c.jobs[0].st.owner,null)
nav.passable=pass
console.log('Fallo forzado y liberación',c.jobs[0].last)
assert(c.request({id:14}))
let begin=0,peak=0,up=0,seated=[]
for(let i=1;i<=480;i++){
 c.update(1/30,empty)
 const j=c.jobs[0],v=j.a.motor.sit
 if(!begin&&v>.05)begin=i
 if(!peak&&v>.95)peak=i
 if(peak&&!up&&v<.05)up=i
 if(v>.995)seated.push(j.a.body.getWorldPosition(new T.Vector3()).y-j.st.anchor.y)
}
assert.equal(c.jobs[0].last,'Completada')
console.log('Recuperación',c.jobs[0].last,'sentarse 5-95% en s',(peak-begin)/30,'pelvis sobre asiento (m)',Math.min(...seated),Math.max(...seated))
assert(c.request({id:15}))
for(let i=0;i<160;i++)c.update(1/30,empty)
c.reset(true)
assert.equal(c.stations[1].item.rotation.x,0)
assert(c.stations.every(s=>s.owner===null&&s.item?.userData.heldBy==null))
console.log('Reset OK')
