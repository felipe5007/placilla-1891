import {world,restore} from './WorldStateManager'
import {balance} from './ResourceNetworkSystem'
import {degree} from './HumanTimeCalibrationSystem'
import assert from 'node:assert/strict'
const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex')
const [n,seed,mode,duration,one]=process.argv.slice(3)
const w=world(+n,+seed,mode,'cotidiano',one==='1',true),start=performance.now()
function sig(w){
 const {physical,abstract,transitions,...metrics}=w.metrics
 return hash({...w,focus:null,mode:null,costs:null,stats:{...w.stats,memoryMs:0,psyMs:0,soc:{...w.stats.soc,relationsMs:0}},metrics,jobs:w.jobs.map(j=>({...j,level:null}))})
}
function summary(){
 const hist=Array(7).fill(0),seconds={},done={},time=w.time
 let active=0,stored=0,visits=0,sleep=0,interrupted=0
 for(const j of w.jobs){
  const d=j.day
  for(const b of w.jobs)if(b!==j)hist[degree(w,j,b.id)]++
  for(const e of Object.values(j.psy.net.edges)){stored++;if(time-e.last<21600)active++}
  if(d.seconds.Sueño)sleep++
  interrupted+=d.interruptions
  assert.equal(Object.values(d.seconds).reduce((s,x)=>s+x,0),time)
  for(const [k,v] of Object.entries(d.seconds))seconds[k]=(seconds[k]||0)+v
  for(const [k,v] of Object.entries(d.done)){let a=done[k]??={n:0,s:0};a.n+=v.n;a.s+=v.s}
 }
 for(const a of Object.values(done))a.avg=a.s/a.n
 for(const k in seconds)seconds[k]/=+n
 const regions=w.regions.map(({entries,dry,cooked,results})=>({entries,dry,cooked,results}))
 const {metrics:m}=w
 console.log(JSON.stringify({n:+n,regions,seed:+seed,mode,time,ms:performance.now()-start,metrics:m,costs:w.costs,inventory:balance(w),hist,stored,active,significant:hist[5]+hist[6],sleep,interrupted,seconds,done,trips:m.arrivals/n,failedRate:m.failed/m.attempts,participants:Object.values(done).reduce((s,v)=>s+v.n,0),signature:sig(w)}))
}
let copy
for(let t=1;t<=+duration;t++){
 w.step()
 if(t===1800){copy=restore(w.snapshot());assert.equal(sig(w),sig(copy))}
 if(t>1800&&t<=1900)copy.step()
 if(t===1900)assert.equal(sig(w),sig(copy))
 if(t===3600||t===+duration)summary()
}
if(+duration===86400&&+n===96)require('fs').writeFileSync('data11/dialog.json',JSON.stringify(w.dialog,null,1))
