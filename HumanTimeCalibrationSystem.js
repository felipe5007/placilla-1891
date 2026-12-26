import * as L from './HumanLifeContinuitySystem'
import * as S from './SocialContinuitySystem'
import * as F from './FoodProductionSystem'
import {hour,clamp} from './ClimateSystem'
export const occupation=j=>{
 const k=j.psy.bio.job
 return /panader|molinero/.test(k)?'Cocina':/sanitari/.test(k)?'Cuidados':/arriero|carretero|estibador/.test(k)?'Porte':/hortelano|viñatero|jornalero/.test(k)?'Huerta':/escribiente|dependiente|corresponsal|tipógrafo|puestero|agrimensor/.test(k)?'Registro':'Taller'
}
export function setup(w){
 w.version=110;w.dialog=[];w.pairs=0;w.hist=true
 for(let r of w.regions)Object.assign(r,{dry:120,cooked:0,kettle:null,results:{},entries:0})
 for(const j of w.jobs){
  j.lastTravel=-6000+j.id*26
  j.day={job:occupation(j),seen:{},seconds:{},done:{},start:0,visits:0,inside:false,record:[],night:-1,interruptions:0}
 }
}
export function degree(w,j,id){
 const e=j.psy.net.edges[id]
 if(!e)return w.time-(j.day.seen[id]??-1e8)<28800?1:0
 const f=e.f*Math.exp(-(w.time-e.last)/172800)
 return f>.52&&e.trust>.66?6:f>.33&&e.trust>.55?5:f>.19&&e.coops>=2?4:f>.13?3:f>.025?2:1
}
export function duration(j,g){
 const k=.82+.36*j.psy.traits.paciencia
 return Math.round(k*({Comer:1050,Agua:85,Reposo:1300,Revisión:3800,Entrega:210,Conversar:480,Observar:600,Cocina:3200,Oficio:4100}[g]||300))
}
export function monitor(w,j){
 const d=j.day,n=j.n
 const key=j.trip?'Camino':j.stage==='queue'?'Cola y acceso':j.stage==='pair'||j.stage==='use'||j.stage==='roam'&&d.started?j.goal:j.a.moving?'Acceso':'Espera'
 if(w.life)L.account(w,j,key);d.seconds[key]=(d.seconds[key]||0)+1
 if(j.goal==='Sueño'&&d.started){
  n.cansancio=clamp(n.cansancio-.000055);n.descanso=clamp(n.descanso-.00008)
  if((n.sed>.975||n.hambre>.985)&&j.until>w.time+300){d.interruptions++;j.until=w.time;d.pending=true;d.night=-1}
 }
 if(w.time%300===j.id%300&&j.region!=null&&(!w.life||j.goal!=='Sueño')){
  if(w.life)j.life.today.secondary++
  for(const b of w.jobs)if(b!==j&&b.region===j.region&&b.day.inside===d.inside&&Math.hypot(j.a.u-b.a.u,j.a.v-b.a.v)<3*w.sky.visibility)d.seen[b.id]=w.time
  for(const e of Object.values(j.psy.net.edges))e.f*=Math.exp(-300/432000)
 }
}
export function agenda(w,j,r,add){
 const h=hour(w),d=j.day,night=Math.floor((w.time/3600+w.control.hour+4)/24),n=j.n,t=j.psy.traits
 if((h>=21.3+t.autonomía*1.9||h<4)&&d.night!==night&&!j.cargo&&r.cover){
  if(n.sed>.68&&r.goods.Agua.left)add('Agua',3)
  else if(n.hambre>.78&&r.goods.Comer.left)add('Comer',3)
  else add('Sueño',2.8,0,{night})
 }
 if(h>6&&h<20){
  const need=r.goods.Comer,water=r.goods.Agua
  if(w.life&&F.kitchen(w,r)&&need.left<41&&(d.job==='Cocina'||need.left<29||w.scenario==='abastecimiento'))add('Cocina',1.12+(d.job==='Cocina'?.32:0))
  if(!w.life&&!r.kettle&&r.dry>=6&&water.left>=2&&need.left+need.reserved+need.inbound<=need.cap-6&&need.left<32&&(d.job==='Cocina'||need.left<8))
   add('Cocina',1.12+(d.job==='Cocina'?.32:0))
  const sec=w.life?j.life.today.seconds:d.seconds; if((sec.Oficio||0)+(sec.Cocina||0)<(5+3*t.responsabilidad)*3600)
   add('Oficio',.46+.31*n.deber+.16*t.responsabilidad+(j.home===r.id?.09:0),d.job==='Huerta'?-.24*w.sky.rain:0)
 }
 if(w.edition&&h>6&&h<21&&j.last==='Observar'&&n.cansancio>.38&&r.cover)add('Reposo',.38+.5*n.cansancio)
 if(h>18&&j.home!==r.id)add('Observar',.12)
}
export function start(w,j,r,o){
 const g=o.g,d=j.day
 if(!['Sueño','Oficio','Cocina','Observar','Reposo','Ordenar'].includes(g))return false
 if(g==='Cocina')r.kettle=j.id+1
 if(g==='Sueño')d.night=o.night
 d.started=false;if(w.edition)d.aisle=false;d.door=false;d.exit=false;d.entry=false
 const k=j.id%6,rest=['Reposo','Sueño','Ordenar'].includes(g)
 if(rest){
 const used=new Set(w.jobs.filter(x=>x.region===r.id&&x.day.bed!=null).map(x=>x.day.bed))
 let i=0;while(used.has(i))i++
 if(i>=40){if(w.life){if(g==='Ordenar')r.house.keeper=null;j.life.cause='Sin plaza'}j.goal='Observar';return start(w,j,r,{g:'Observar'})}
 d.bed=i
 }
 j.target=rest?[r.x+(d.bed%8-3.5)*.82,r.z-5.85-Math.floor(d.bed/8)*.77]:g==='Cocina'?[r.x+3.8,r.z-1.45]:g==='Oficio'?[r.x+(k-2.5)*1.15,r.z+2+Math.floor(j.id/6)%4*1.2]:[r.x+(k-2.5)*.58,r.z+.55]
 j.stage='roam';return true
}
export function domestic(w,j,r,walk,v,finish){
 const d=j.day,g=j.goal,rest=g==='Sueño'||g==='Reposo'||g==='Ordenar'
 if(d.leaving){
  if(w.life&&!d.exit){d.exit=walk(j,r.x,r.z-5.4,v);return}
  if(walk(j,r.x,r.z-4.2,v)){d.bed=null;d.inside=d.leaving=false;j.stage='idle';j.goal=null;j.a.moving=false}
  return
 }
 if(!d.started){
  if(rest&&!d.door){d.door=walk(j,r.x,r.z-4.5,v);return}
  if(w.life&&rest&&!d.entry){d.entry=walk(j,r.x,r.z-5.4,v);return}
  if(w.edition&&rest&&!d.aisle){d.aisle=walk(j,j.target[0],r.z-5.48,v);return}
  if(!walk(j,...j.target,v))return
  if(rest){d.inside=true;r.entries++;if(w.life)j.life.today.entries++}
  d.start=w.time;d.started=true;j.a.moving=false;j.a.heading=g==='Cocina'?.27:0
  j.until=w.time+(g==='Sueño'?Math.max(1200,Math.floor(((hour(w)>12?24:0)+5.6+j.psy.traits.paciencia*1.25-hour(w))*3600)):w.life&&g==='Oficio'&&j.life.resume?.state==='pendiente'&&j.life.resume.place===r.id?j.life.resume.remaining:duration(j,g))
  return
 }
 if(w.time<j.until)return
 if(w.life&&g==='Cocina'){if(!F.cook(w,j,r))return finish(w,j,false)}else if(g==='Cocina'){
  r.kettle=null
  const a=r.goods.Agua,b=r.goods.Comer
  if(a.left<2||b.left+b.reserved+b.inbound>b.cap-6)return finish(w,j,false)
  a.left-=2;a.used+=2;r.dry-=6;r.cooked+=6;b.external+=6;b.left+=6
  w.log('Fogón',j.name+' · seis raciones de porotos',j.id)
 }
 if(w.life&&g==='Oficio')L.end(w,j,g,true)
 if(g==='Oficio'||g==='Cocina'){
  if(d.job==='Taller'&&r.goods.Revisión.left>0){r.goods.Revisión.left--;r.goods.Revisión.used++;j.n.bienestar=clamp(j.n.bienestar+.05)}

  j.n.deber*=.09;r.results[d.job]=(r.results[d.job]||0)+1
  if(d.job==='Cuidados'){let b=w.jobs.filter(b=>b.region===j.region).sort((a,b)=>a.n.bienestar-b.n.bienestar)[0];b.n.bienestar=clamp(b.n.bienestar+.22)}
  if(d.job==='Registro')for(const a of Object.values(j.news))if(a.region===r.id)a.expires+=7200
  if(d.job==='Huerta'||d.job==='Taller')j.n.actividad*=.2
 }
 if(g==='Observar'){j.n.cansancio*=.88;j.n.descanso*=.87}
 finish(w,j,!d.pending);d.pending=false
 if(rest){j.stage='roam';j.goal='Salida';d.leaving=true;d.started=false}
}
export function closed(w,j,ok){
 const d=j.day,g=j.goal
 if(w.life&&g!=='Oficio')L.end(w,j,g,ok)
 d.started=false
 if(!ok)return
 const t=d.done[g]??={n:0,s:0}
 t.n++;t.s+=w.time-d.start
 d.record.unshift({g,at:w.time,seconds:w.time-d.start});d.record.length=Math.min(d.record.length,32)
}
export function talk(w,j,b,work){
 const say=(a,p)=>{
 const z=a.psy.bio,edge=a.psy.net.edges[p.id],last=a.day.record[0],r=w.regions[a.region]
 if(work){edge.coops=(edge.coops||0)+1;return a.id===w.ledger[0].by?'Aquí queda la carga. ¿Me ayuda a contarla?':'Con gusto. La dejaré a resguardo.'}
 const lines=[ 'Vengo de '+z.origin+'.', 'Mi oficio es el de '+z.job+'.',z.family.replace(/\bsus /g,'mis ').replace(/\bsu /g,'mi ').replace(/^mantiene /,'mantengo ').replace(/^vive /,'vivo ').replace(/^tiene /,'tengo ').replace(/^cuida /,'cuido ').replace(/^comparte /,'comparto ').replace(/^ayuda /,'ayudo ').replace(/^envía /,'envío ').replace(/^sostiene /,'sostengo ')+'.']
 if(last?.g==='Comer')lines.push('Acabo de tomar mi ración.')
 if(edge.n>1)lines.push('Me alegra volver a verle.')
 if(a.n.sed>.56)lines.push('Me vendría bien un poco de agua.')
 if(w.sky.rain>.2)lines.push('Con esta lluvia conviene esperar bajo techo.')
 if(a.news[r.id+'Comer']?.ratio<.2)lines.push('Cuando miré, quedaban pocos víveres.')
 return lines[(a.id+edge.n+w.pairs)%lines.length]
 }
 const text=[j,b].map(a=>a.name+' · '+say(a,a===j?b:j).replace(/^./,s=>s.toUpperCase())).join('\n')
 w.dialog.push({at:w.time,who:[j.id,b.id],text});w.pairs++
}
