import {world,restore} from './WorldStateManager'
import {balance} from './ResourceNetworkSystem'
const fs=require('fs'),hash=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex')
function sig(w){
 const {physical,abstract,transitions,...metrics}=w.metrics
 const {physical:p,abstract:a,transitions:t,...prev}=w.life.prev
 return hash({...w,mode:null,focus:null,costs:null,metrics,stats:null,life:{...w.life,prev},jobs:w.jobs.map(j=>({...j,level:null}))})
}
import assert from 'node:assert/strict'
import {climate} from './ClimateSystem'
import {audit,sources,evidence} from './HistoricalReconstructionSystem'
import {degree} from './HumanTimeCalibrationSystem'
const w=world(24,0,'adaptive','cotidiano',false,'life')
const tests={},live=[]
function take(label,steps=31){
 if(tests[label])return
 const t=performance.now(),s=w.snapshot(),saved=performance.now()-t,q=restore(s)
 assert.equal(sig(q),sig(w),label+' restauración')
 tests[label]={t:w.time,steps,saved,restore:performance.now()-t-saved,bytes:Buffer.byteLength(s)}
 live.push({q,label,end:w.time+steps})
}
take('inicio')
for(let i=1;i<=172900;i++){
 w.step()
 for(const x of live.slice()){
 x.q.step()
 if(i===x.end){assert.equal(sig(w),sig(x.q),x.label);tests[x.label].same=true;live.splice(live.indexOf(x),1)}
 }
 if(i===86400)take('cambio de día',86400)
 if(i===86399)take('fin de jornada')
 if(i===86401)take('comienzo de jornada')
 if(i>=172800)continue
 if(w.jobs.some(j=>j.goal==='Oficio'&&j.day.started))take('faena')
 if(w.jobs.some(j=>j.pledge))take('compromiso')
 if(w.jobs.some(j=>j.region==null))take('viaje')
 if(w.jobs.some(j=>j.goal==='Entrega'))take('recepción conjunta')
 if(w.regions.some(r=>Object.keys(r.house.orders).length))take('reposición solicitada')
 if(w.dialog.length)take('encuentro reciente')
 if(i%100===0&&w.jobs.some(j=>Object.values(j.psy.net.edges).some(e=>e.n>1)))take('relación cambiante')
}
const rejects=[]
for(let [label,edit] of Object.entries({persona:x=>x.jobs[0].id++,raciones:x=>x.regions[0].goods.Comer.left++,dobleConsumo:x=>x.regions[0].goods.Agua.used++,seco:x=>x.regions[0].dry++,reserva:x=>x.regions[1].house.reserve.Agua++,reloj:x=>x.time++,agenda:x=>x.jobs.find(j=>j.life.task).life.task.place++})){
 const d=JSON.parse(w.snapshot());edit(d);assert.throws(()=>restore(JSON.stringify(d)));rejects.push(label)
}
const dry=world(24,17,'adaptive','cotidiano',false,'life'),rain=restore(dry.snapshot())
dry.control.rain=0;rain.control.rain=1
for(let i=0;i<35;i++){dry.step();rain.step()}
const different=dry.jobs.filter(j=>j.goal!==rain.jobs[j.id].goal).map(j=>[j.name,j.goal,rain.jobs[j.id].goal])
assert(different.length)
assert(w.jobs.some(j=>j.life.projects))
assert.equal(sources.length,14);assert.equal(evidence.length,18)
console.log(JSON.stringify({tests,rejects,different,flags:audit(w.dialog.map(d=>d.text)),count:w.jobs.filter(j=>j.life.projects).length},null,1))
