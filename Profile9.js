import {population} from './HumanPopulationSystem'
import {profile as previous} from './base/BiographySystem'
import {identity} from './base/Identity'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const measure=x=>Buffer.byteLength(JSON.stringify(x)),avg=a=>a.reduce((s,x)=>s+x,0)/a.length
function describe(samples){
 if(!samples.length)return null
 const a=samples.sort((a,b)=>a-b),pct=p=>a[Math.floor(p*a.length)]
 return {n:a.length,mean:avg(a),p50:pct(.5),p95:pct(.95),p99:pct(.99)}
}
for(let [size,mode,density] of [[24,'full',1],[24,'adaptive',1],[24,'adaptive',.76],[48,'adaptive',1],[48,'full',1],[96,'adaptive',1]]){
 const p=population({size,mode,density}),all=[...p.registry.values()]
 for(let j of all.slice(0,24)){
   assert.deepEqual(j.a.p,identity(j.id))
   for(const [k,v] of Object.entries(previous(j)))assert.deepEqual(v,j.psy[k])
 }
 let first=JSON.stringify(all.map(j=>[j.id,j.n,j.a.u,j.a.v])),time={},stops=[],free=[],samples=[],frames=[],cpuByNeighbors={}
 let begin=performance.now()
 for(let i=0;i<6000;i++){
  const z=p.zones[0],u=z.stats,before={...u,...u.soc},c=z.schedule,checks=c.checks,calls=c.calls,t0=performance.now()
  p.step()
  const cost=performance.now()-t0
  frames.push(cost)
  for(let k of Object.keys(before))if(k.endsWith('Ms'))(time[k]??=[]).push((u[k]??u.soc[k])-before[k])
  if(c.calls>calls){
   let near=Math.floor((c.checks-checks)/(c.calls-calls)/3)*3
   ;(cpuByNeighbors[near]??=[]).push(u.collisionMs-before.collisionMs)
  }
  ;(z.jobs.some(j=>j.jam>=5)?stops:free).push(cost)
  if(i%100===99){
   p.check();samples.push(p.zones.map(w=>{
     let keys=['sed','hambre','cansancio','social','deber'],jobs=w.jobs
     return {needs:keys.map(k=>avg(jobs.map(j=>j.n[k]))),cells:new Set(jobs.map(j=>[Math.floor(j.a.u/2),Math.floor(j.a.v/2)].join(','))).size,goals:jobs.map(j=>j.goal)}
   }))
  }
 }
 const ms=performance.now()-begin
 const d=p.snapshot(),encoded=JSON.stringify(d),zip=gzipSync(encoded)
 const edges=all.flatMap(j=>Object.values(j.psy.net.edges))
 console.log(JSON.stringify({size,mode,density,first,ms,step:describe(frames),msPerAgentStep:ms/size/6000,systems:Object.fromEntries(Object.entries(time).map(([k,v])=>[k,describe(v)])),jam:describe(stops),clear:describe(free),collisionMsByNeighbors:Object.fromEntries(Object.entries(cpuByNeighbors).map(([k,v])=>[k,describe(v)])),serializedBytesPerPerson:measure(d)/size,zip:zip.length,bytes:measure(d),bytesPerEdge:describe(edges.map(measure)),samples,blocks:p.state.blocks,switches:p.state.switches,denials:p.zones.map(w=>w.supply.denied)}))
 p.dispose()
}
