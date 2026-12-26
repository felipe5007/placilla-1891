import * as T from 'three'
import {world} from './WorldStateManager'
import {bodies} from './WorldBodies'
import {balance} from './ResourceNetworkSystem'
const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex')
const [n,seed,mode,duration,extra]=process.argv.slice(3)
const w=world(+n,+seed,mode,'cotidiano',+n===24&&!extra),rig=bodies(new T.Scene()),start=performance.now()
let poses=0
function result(){
 const ms=performance.now()-start,counts=w.regions.map(r=>w.jobs.filter(j=>j.region===r.id).length),transit=w.jobs.filter(j=>j.region===null).length
 const {physical,abstract,transitions,...metrics}=w.metrics
 const logical={...w,focus:null,mode:null,costs:null,stats:{...w.stats,memoryMs:0,psyMs:0,soc:{...w.stats.soc,relationsMs:0}},metrics,jobs:w.jobs.map(j=>({...j,level:null}))}
 const edges=w.jobs.flatMap(j=>Object.values(j.psy.net.edges).map(e=>[j,e]))
 console.log(JSON.stringify({n:+n,seed:+seed,mode,time:w.time,ms,poses,counts,transit,metrics:w.metrics,costs:w.costs,heap:process.memoryUsage().heapUsed,inventory:balance(w),relationships:edges.length,interregional:edges.filter(([j,e])=>j.home!==w.jobs[e.id].home).length,levels:[0,1,2,3].map(l=>w.jobs.filter(j=>j.level===l).length),signature:hash(logical)}))
}
for(let t=1;t<=duration;t++){
 w.step()
 let a=performance.now()
 for(const j of w.jobs)if(j.level<2){rig.pose(w,j,j.a.u,j.a.v,.2,t);poses++}
 w.costs.animation+=performance.now()-a
 if([600,3600,21600,86400].includes(t)||t===+duration)result()
}
