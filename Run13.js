import {world,restore} from './WorldStateManager'
import {archive,events} from './HumanStorySystem'
import {direct} from './StoryDirector'
const fs=require('fs'),zip=require('zlib'),hash=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex')
const [seed,days,mode='on']=process.argv.slice(3),file='r13/'+seed+mode
let w=world(96,+seed,'adaptive','cotidiano',false,mode==='base'?'life':'story')
const sig=w=>hash({...w,costs:null,stats:null})
function save(k,v){fs.writeFileSync(file+k+'.json',JSON.stringify(v,null,1))}
function snap(d){fs.writeFileSync(file+d+'.gz',zip.gzipSync(w.snapshot(),{level:3}))}
let sim=0,rows=[]
for(let d=1;d<=+days;d++){
 let t=performance.now()
 for(let i=0;i<86400;i++)w.step()
 sim=performance.now()-t
 const signature=sig(w),day=w.life.days.at(-1),chat=w.dialog.slice(-day.lines/2),ls=chat.flatMap(c=>c.text.split('\n').map(x=>x.split(' · ').at(-1)))
 const row={seed:+seed,mode,day:d,time:w.time,sim,signature,bytes:Buffer.byteLength(w.snapshot()),heap:process.memoryUsage().heapUsed,lines:ls.length,distinct:new Set(ls).size,echo:chat.filter((x,i)=>ls[i*2]===ls[i*2+1]).length,observe:day.seconds.Observar/5760,ready:day.supply.reduce((s,x)=>s+x.ready,0),...day.counters}
 if(day.identities!==96||day.balances.some(b=>b.diff)||day.counters.checks!==8640||Object.values(day.seconds).reduce((s,x)=>s+x)!==8294400)throw Error('Integridad')
 if(mode==='on'){
  t=performance.now();const a=archive(w),index=performance.now()-t
  t=performance.now();const picks=direct(a,w,12),director=performance.now()-t
  const stories=a.stories,selected=new Set(picks.flatMap(s=>s.seq.map(e=>e.id))),people=new Set(picks.flatMap(s=>s.people))
  const used=new Set(stories.flatMap(s=>s.seq.map(e=>e.id)))
  const causal=a.list.filter(e=>e.from&&a.by.has(e.from))
  Object.assign(row,{index,director,events:a.list.length,selected:selected.size,stories:stories.length,open:stories.filter(s=>s.state==='Abierta').length,closed:stories.filter(s=>s.state==='Cerrada').length,interrupted:stories.filter(s=>s.state==='Interrumpida').length,individual:stories.filter(s=>s.people.length===1).length,collective:stories.filter(s=>s.people.length>1).length,linked:stories.filter(s=>s.links).length,links:causal.length,depth:Math.max(...stories.map(s=>s.depth)),delayed:causal.filter(e=>e.at-a.by.get(e.from).at>=86400).length,protagonists:people.size,regions:new Set(picks.map(s=>s.first.region)).size,jobs:new Set([...people].map(i=>w.jobs[i].psy.bio.job)).size,repeated:picks.reduce((s,v)=>s+v.seq.length,0)-selected.size,missing:a.missing,invalid:a.invalid,unbacked:picks.flatMap(s=>s.seq).filter(e=>a.by.get(e.id)!==e).length,interventions:+(signature!==sig(w)),logBytes:Buffer.byteLength(JSON.stringify(a.list))})
  if(a.invalid||row.interventions||row.unbacked)throw Error('Referencia')
  if(seed==='0'&&[1,2,7,14].includes(d))snap(d)
  if(seed==='0'&&d===7){
   const chosen=[stories.find(s=>s.type==='A'&&s.first.actor===0&&s.state==='Cerrada'&&s.last.at>86400),stories.find(s=>s.type==='R'&&s.deferred&&s.seq.some(e=>e.kind==='Cooperación')&&s.seq.some(e=>e.kind==='Reencuentro')&&s.seq.length<=14),stories.find(s=>s.type==='C'&&s.first.cargo.from!==s.first.cargo.to)]
   save('stories',chosen.map(s=>s&&({...s,names:s.people.map(i=>w.jobs[i].name),regions:w.regions.map(r=>r.name)})))
   save('picks',picks.map(s=>[s.id,s.title,s.people,s.score,s.parts]))
  }
 }
 rows.push(row);save('days',rows);save('final',{faults:w.faults,metrics:w.metrics,costs:w.costs,days:w.life.days})
 console.log(seed,mode,d,Math.round(sim),row.stories,row.missing,row.failed)
}
