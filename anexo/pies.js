import {inspectSoles} from '../FootIK'
import * as T from 'three'
import {bodies} from '../WorldBodies'
import {world} from '../WorldStateManager'
import {h} from '../Ground'
const w=world(96,0,'adaptive','cotidiano',false,'story'),out=[]
for(let id of [0,1,3,6])for(let speed of [1.28,3.44]){
 const j=w.jobs[id],dt=1/60,rig=bodies(new T.Scene(),{quality:1,hero:id,lod:0,action:'Reposo'})
 j.a.heading=0;j.a.moving=true
 const zs=[],gaps=[],drifts=[],prev=[],touch=[],last=[],fixed=[],pins=[]
 for(let n=0;n<=360;n++){
  let t=n*dt,x=2,z=-4+t*speed
  j.a.u=x;j.a.v=z;zs.push(h(x,z))
  const a=rig.pose(w,j,x,z,dt,t,1),c=a.motor
  const sample=inspectSoles(a,h)
  c.feet.forEach((f,k)=>{
   const sole=new T.Vector3().copy(sample[k]);const pt=a.joint('ankle'+f.s).getWorldPosition(new T.Vector3())
   const geom=a.mesh.geometry,points=geom.attributes.position
   const vertex=geom.userData.sole.find(i=>(points.getX(i)>0?1:0)===k)
   const pin=a.mesh.applyBoneTransform(vertex,new T.Vector3().fromBufferAttribute(points,vertex)).applyMatrix4(a.mesh.matrixWorld)
   if(!f.air&&n>60){
    if(pins[k])fixed.push(1000*pin.distanceTo(pins[k]))
    gaps.push(1000*Math.abs(sample[k].gap))
    if(last[k])touch.push(1000*sole.distanceTo(last[k]))
    if(prev[k])drifts.push(1000*pt.distanceTo(prev[k]))
   }
   pins[k]=f.air?null:pin;last[k]=f.air?null:sole;prev[k]=f.air?null:pt
  })
 }
 function stats(a){a.sort((a,b)=>a-b);if(!a.length||!a.every(Number.isFinite))throw Error();return {n:a.length,p95:a[Math.floor(.95*a.length)],max:a.at(-1)}}
 out.push({id,speed,relief:Math.max(...zs)-Math.min(...zs),gap:stats(gaps),ankle:stats(drifts),sole:stats(touch),fixed:stats(fixed)})
 rig.clear()
}
require('fs').writeFileSync('anexo/pies.json',JSON.stringify(out,null,2))
