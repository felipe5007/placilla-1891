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
for(let n=1;n<=330;n++){
 c.update(1/30)
 for(let i of [0,1,2]){
 const {a,st,stage}=c.jobs[i]
 if(![170,297,330].includes(n))continue
 let v=new T.Vector3()
 function point(o){return a.root.worldToLocal(o.getWorldPosition(v)).toArray().map(y=>y.toFixed(2)).join('/')}
 console.log(n,i,stage,['shoulder1','elbow1','wrist1','wrist-1','pelvis'].map(k=>point(a.joint(k))).join(' '),st.item?point(st.item):'-')
 }
}
