import {population} from './HumanPopulationSystem'
import {fingerprint} from './PersistentIdentitySystem'
const assert=require('node:assert/strict')
for(const size of [9,24,48,96]){
 const p=population({size}),w=p.zones[0],all=[...p.registry.values()]
 assert.equal(new Set(all.map(j=>j.psy.bio.name)).size,size)
 for(let i=0;i<5000;i++){p.step();if(i>1400&&w.jobs.some(j=>j.stage==='carry')&&w.society.groups.length)break}
 const payload=q=>q.zones.map(z=>{let d=z.snapshot();return [z.supply,d.stations,d.society,d.jobs.map(j=>[j.id,j.goal,j.level,j.n,j.psy,j.abstract,j.ticket,j.p,j.stage,j.goods])]})
 let a=performance.now(),d=p.snapshot(),saveMs=performance.now()-a,b=Buffer.byteLength(JSON.stringify(d)),q=population({size})
 a=performance.now();assert(q.restore(d));let loadMs=performance.now()-a
 assert.deepEqual(payload(p),payload(q))
 let info={size,saveMs,loadMs,bytes:b,carry:w.jobs.filter(j=>j.stage==='carry').length,groups:w.society.groups.length,mail:w.society.mail.length,owners:w.stations.filter(s=>s.owner!=null).length,age:p.state.time}
 d.zones[0].data.jobs[0].id=500;assert(!p.restore(d))
 let changes=[]
 for(let round=0;round<4;round++)for(let z of q.zones.slice().reverse()){
   let j=z.jobs[round],id=j.id,f=fingerprint(j),before=j.level,old=j.psy.episodes.map(e=>e.id),goal=j.goal,net=JSON.stringify(j.psy.net.edges)
   assert(q.select(id));assert.equal(j.level,0);assert.equal(fingerprint(j),f);assert.equal(j.goal,goal);assert.equal(net,JSON.stringify(j.psy.net.edges));assert(old.every(k=>j.psy.episodes.some(e=>e.id===k)))
   changes.push({id,before,goal,records:old.length})
   for(let i=0;i<100;i++)q.step()
   q.check()
 }
 assert(q.restore(q.snapshot()))
 console.log(JSON.stringify({...info,changes,switches:q.state.switches}))
 p.dispose();q.dispose()
}
