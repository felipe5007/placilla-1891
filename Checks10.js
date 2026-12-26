import {world,restore} from './WorldStateManager'
import {balance} from './ResourceNetworkSystem'
import {fingerprint} from './PersistentIdentitySystem'
import assert from 'node:assert/strict'
const w=world(),report={},advance=(q,n)=>{for(let i=0;i<n;i++)q.step()}
const same=(a,b)=>{
 let clean=w=>JSON.parse(w.snapshot(),(k,v)=>k==='costs'||k.endsWith('Ms')?undefined:v)
 assert.deepEqual(clean(a),clean(b))
}
let c
for(let i=0;i<3600&&!c;i++){
 w.step();c=w.jobs.find(j=>j.cargo&&j.trip?.done>4)
}
assert(c)
report.viaje={id:c.id,name:c.name,t:w.time,trip:{...c.trip},cargo:{...c.cargo}}
const road=w.roads[c.trip.road],done=c.trip.done,origin=c.trip.from,stamp=fingerprint(c)
road.closed=true;advance(w,15)
assert(c.trip.paused&&c.trip.done===done)
const save=w.snapshot(),q=restore(save)
same(w,q)
report.interrupcion={at:w.time,prog:c.trip.done,actors:w.jobs.filter(j=>j.region===null).length,queues:w.jobs.filter(j=>j.stage==='queue').length,bytes:Buffer.byteLength(save)}
for(const mutate of [x=>x.jobs[1].id=0,x=>x.jobs[c.id].cargo.by=101,x=>x.regions[0].goods.Agua.left++,x=>x.jobs[c.id].region=0,x=>x.jobs[c.id].trip.done=-1]){
 const x=JSON.parse(save);mutate(x);assert.throws(()=>restore(JSON.stringify(x)))
}
road.closed=q.roads[road.id].closed=false
advance(w,120);advance(q,120);same(w,q)
let item=w.ledger.find(x=>x.id===report.viaje.cargo.id)
assert(item&&item.by===c.id&&item.from===origin)
report.entrega=item
assert(fingerprint(c)===stamp)
let changes={},round=null,resumed=null,events={},prior=w.jobs.map(j=>j.psy.serial)
for(let i=0;i<3600;i++){
 w.step()
 for(const j of w.jobs){
  const type=j.trip?j.cargo?'transporte':'viaje':j.stage==='pair'?j.goal:j.stage==='use'?j.goal:j.stage
  if(!(type in changes)&&j.level>0){
    const before=JSON.stringify({...j,level:null})
    const l=j.level;w.focusOn(j.id);assert.equal(j.level,0);assert.equal(JSON.stringify({...j,level:null}),before)
    changes[type]={id:j.id,at:w.time,from:l}
  }
  if(!round&&j.trail[0]?.why==='Regreso'&&j.trail[0].at===w.time&&j.trail.length>=2&&j.psy.serial>prior[j.id]){
    round={id:j.id,last:j.trail.slice(0,2),episode:j.psy.episodes.find(e=>e.at<w.time)}
  }
  if(j.cargo&&j.stage==='use')events[j.cargo.id]={id:j.id,at:w.time,need:j.goal}
 }
 if(!resumed&&w.ledger[0]&&events[w.ledger[0].id])resumed={suspension:events[w.ledger[0].id],delivery:w.ledger[0]}
}
assert(round&&w.metrics.crossWork&&w.metrics.messages&&w.metrics.returns&&w.metrics.relays&&w.metrics.delivered&&w.metrics.crossMeet)
report.regreso=round;report.transitions=changes;report.pendiente=resumed
report.contacts=w.metrics;report.message=w.mail.find(x=>x.path.length>=3)
report.balance=balance(w)
const sunny=world(96,17),storm=restore(sunny.snapshot())
for(let x of [sunny,storm])x.control={hour:11,wind:.3,temp:14,cloud:.45,humidity:.67,visibility:.9,rain:x===storm?1:0}
sunny.step();storm.step()
let j=sunny.jobs.find(j=>storm.jobs[j.id].goal!==j.goal)
assert(j);report.climate={id:j.id,clear:j.choices,wet:storm.jobs[j.id].choices}
advance(storm,20);storm.control.rain=0;storm.step()
assert(storm.regions[0].wet>0)
report.humedadResidual=storm.regions[0].wet
const isolated=world(96,0,'adaptive','aislado')
advance(isolated,3600);assert.equal(isolated.metrics.started,0)
report.aislado=isolated.metrics
for(let n of [9,24,48,96]){
 let sim=world(n,0,'adaptive','escasez');advance(sim,600);same(sim,restore(sim.snapshot()))
 report[n]=sim.metrics
}
console.log(JSON.stringify(report,null,2))
