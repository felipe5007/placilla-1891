import {hour,clamp} from './ClimateSystem'
import {degree} from './HumanTimeCalibrationSystem'
import {inventory,closeStock} from './FoodProductionSystem'
import {event,neighbors} from './SocialContinuitySystem'
export const DAY=86400
function state(j){return {mood:j.psy.mood,fatigue:j.n.cansancio,hunger:j.n.hambre,region:j.region,home:j.home,preference:j.psy.learn.Oficio?.value||0}}
function fresh(j){return {seconds:{},pauses:{},secondary:0,recalled:0,returns:0,started:0,completed:0,postponed:0,resumed:0,visits:0,hungry:0,thirsty:0,chores:0,actions:0,entries:0,physical:state(j)}}
export function graph(w){
 const bins=Array(7).fill(0),edges=[]
 for(const j of w.jobs)for(const b of w.jobs)if(j!==b){
  const l=degree(w,j,b.id),e=j.psy.net.edges[b.id];bins[l]++
  if(e)edges.push([j.id,b.id,l,+e.f.toFixed(4),+e.trust.toFixed(4),e.shared,e.returns||0,+(j.home!==b.home),+!!e.initial,e.n])
 }
 return {bins,edges}
}
export function init(w){
 w.version=111
 w.life={serial:0,days:[],links:[],entries:[],batches:[],stock:null,prev:{...w.metrics},dialogAt:0,graphs:[],checks:0}
 for(const r of w.regions){
  const origin={seco:2400,Agua:5300,Revisión:2400}
  r.house={origin,reserve:{...origin},supplied:0,orders:{},empty:0,thirst:0,wear:0,care:0,keeper:null}
 }
 for(const j of w.jobs){
  j.life={today:fresh(j),log:[],days:[],agenda:[],spoken:{},cause:null,habit:0,wake:0,projects:0}
 }
 w.life.stock=inventory(w)
 if(w.scenario==='establecida')neighbors(w)
 w.life.graphs.push(graph(w))
}
function assign(w,j,g,why,priority,condition,place,life){
 const a=j.life
 const id=event(w,j,'Agenda',g+' · '+why)
 const entry={id,g,source:why,priority,condition,place,created:w.time,expires:w.time+life,state:'pendiente',result:null,progress:0}
 a.agenda.push(entry);a.today.started++
 return entry
}
export function plan(w,j,r,add){
 const a=j.life,t=j.psy.traits,h=hour(w),n=j.n
 for(const q of a.agenda)if(q.state==='pendiente'&&q.expires<w.time){
  q.state='caducada';q.result='Sin condiciones a tiempo';event(w,j,'Vencimiento',q.g,q.id)
 }
 if(!a.task&&j.day.job==='Taller'&&t.responsabilidad>.35&&r.id===j.home&&r.goods.Revisión.left>0){
  a.task=assign(w,j,'Acondicionar el taller','Oficio de '+j.psy.bio.job,.21,'Dos faenas con material separadas por una jornada',r.id,5*DAY)
 }
 if(a.task?.state==='pendiente'){
  if(r.id===a.task.place&&h>6&&h<20&&(!a.task.progress||w.time-a.task.created>=DAY)&&((a.today.seconds.Oficio||0)<26000))
   add('Oficio',.7+n.deber*.32+a.task.priority)
  else if(a.waitDay!==w.life.days.length){a.waitDay=w.life.days.length;a.today.postponed++;event(w,j,'Aplazamiento','Taller pendiente de hora o regreso',a.task.id)}
 }
 if(a.resume?.state==='pendiente'&&a.resume.place===r.id&&h>6&&h<21)add('Oficio',.95+n.deber*.3)
 if(r.id===j.home&&r.cover&&r.house.keeper==null&&r.house.wear>=3&&h>6&&h<22&&w.time-(a.chore??-9000)>7200)
  add('Ordenar',.5+.22*t.cooperación+.24*n.actividad+.12*(r.house.wear>9))
 if(n.hambre>.75&&!r.goods.Comer.left&&a.deferred?.state!=='pendiente')
  a.deferred=assign(w,j,'Comer','Faltan raciones',.23,'Ración disponible',r.id,DAY)
 if(a.deferred?.state==='pendiente'&&r.goods.Comer.left)add('Comer',1.3*n.hambre+a.deferred.priority)
}
export function interrupted(w,j){
 if(j.goal==='Oficio'&&j.day.started){
  const a=j.life
  if(a.resume?.state!=='pendiente')a.resume=assign(w,j,'Oficio','Ayuda a recepción',.3,'Regreso al puesto',j.region,2*DAY)
  a.resume.remaining=Math.max(1,j.until-w.time)
  a.today.postponed++
 }
}
export function choose(w,j,r,o){
 let a=j.life
 if(o.g==='Ordenar')r.house.keeper=j.id
 if(o.g==='Observar'){
  a.cause=j.n.cansancio>.58?'Pausa física':j.n.hambre>.68&&!r.goods.Comer.left?'Sin ración':a.resume?.state==='pendiente'?'Compromiso aplazado':w.sky.rain>.4?'Lluvia':j.psy.traits.curiosidad>.5?'Observación voluntaria':'Entre tareas'
  if(a.lastPause!==a.cause){event(w,j,'Pausa',a.cause);a.lastPause=a.cause}
 }
}
export function account(w,j,key){
 const a=j.life,d=a.today
 if(j.day.leaving)key='Salida'
 else if(j.day.pending)key='Interrupción'
 else if(j.stage==='unload')key='Espera de ayuda'
 else if(j.stage==='idle')key='Transición'
 d.seconds[key]=(d.seconds[key]||0)+1
 if(key==='Observar'){let k=a.cause||'Sin plaza';d.pauses[k]=(d.pauses[k]||0)+1}
 if(j.n.hambre>.85&&key!=='Comer')d.hungry++
 if(j.n.sed>.85&&key!=='Agua')d.thirsty++
}
export function end(w,j,g,ok){
 const a=j.life,d=a.today,r=w.regions[j.region]
 if(g==='Ordenar')r.house.keeper=null
 if(!ok){event(w,j,'Interrupción',g);return}
 d.actions++
 if(g==='Ordenar'){r.house.wear=Math.max(0,r.house.wear-5);r.house.care++;d.chores++;a.chore=w.time;j.n.actividad*=.45}
 if(g==='Comer'||g==='Oficio')r.house.wear++
 if(['Oficio','Comer','Cocina','Sueño','Ordenar'].includes(g))event(w,j,'Actividad',g+' · '+r.name+' · '+(w.time-j.day.start)+' s')
 const finish=(q,result)=>{
  q.result=result;q.state='cumplida';q.at=w.time;d.completed++;event(w,j,'Resultado',result,q.id)
 }
 if(g==='Comer'&&a.deferred?.state==='pendiente')finish(a.deferred,'Ración recibida')
 if(g==='Oficio'){
  a.habit=.85*a.habit+.15
  if(a.resume?.state==='pendiente'&&a.resume.place===r.id){finish(a.resume,'Faena recuperada');d.resumed++}
  const q=a.task
  if(q?.state==='pendiente'&&q.place===r.id&&r.goods.Revisión.left>0){
   if(!q.progress){q.progress=1;q.first=w.time;event(w,j,'Proyecto','Primera faena con material',q.id)}
   else if(w.time-q.created>=DAY&&Math.floor((q.first-1)/DAY)!==w.life.days.length){q.progress=2;r.house.care++;a.projects++;finish(q,'Taller acondicionado')}
  }
 }
}
function delta(now,prev){
 let m=new Map(prev.edges.map(e=>[e[0]*100+e[1],e])),up=0,down=0,added=0
 for(const e of now.edges){const old=m.get(e[0]*100+e[1]);if(!old)added++;else if(e[2]>old[2])up++;else if(e[2]<old[2])down++}
 return {added,up,down,cross:now.edges.filter(x=>x[7]).length,repeated:now.edges.filter(x=>x[5]>=2).length}
}
export function closeDay(w){
 const L=w.life,day=w.time/DAY,stats={},seconds={},pauses={},people=[]
 for(const j of w.jobs){
  const a=j.life,t=a.today
  if(Object.values(t.seconds).reduce((s,x)=>s+x,0)!==DAY)throw Error('Tiempo sin clasificar')
  t.after=state(j);t.pending=a.agenda.filter(q=>q.state==='pendiente').map(q=>q.id)
  t.log=a.log;t.day=day
  for(const [k,v] of Object.entries(t))if(typeof v==='number')stats[k]=(stats[k]||0)+v
  for(const [k,v] of Object.entries(t.seconds))seconds[k]=(seconds[k]||0)+v
  for(const [k,v] of Object.entries(t.pauses))pauses[k]=(pauses[k]||0)+v
  people.push(t);a.days.push(t);if(a.days.length>14)a.days.shift()
  a.log=[];a.today=fresh(j)
 }
 const net=graph(w),changes=delta(net,L.graphs.at(-1))
 L.graphs.push(net)
 const counters={}
 for(const k of ['arrivals','attempts','completed','failed','delivered','blocked','talks','checks','units','wait','crossWork'])counters[k]=w.metrics[k]-L.prev[k]
 const chat=w.dialog.slice(L.dialogAt),pairs=new Set(chat.map(m=>m.who.slice().sort((x,y)=>x-y).join('/')))
 const lines=chat.flatMap(m=>m.text.split('\n').map(x=>x.split(' · ')[1]))
 const days={day,n:w.size,identities:w.jobs.length,perPerson:counters.completed/w.size,seconds,pauses,stats,pending:people.reduce((s,x)=>s+x.pending.length,0),counters,uniquePairs:pairs.size,bins:net.bins,changes,balances:closeStock(w),supply:w.regions.map(r=>({name:r.name,dry:r.dry,ready:r.goods.Comer.left,empty:r.house.empty,thirst:r.house.thirst,care:r.house.care})),lines:lines.length,unique:new Set(lines).size}
 L.days.push(days)
 for(const r of w.regions)r.house.thirst=r.house.empty=0
 L.prev={...w.metrics};L.dialogAt=w.dialog.length
}
