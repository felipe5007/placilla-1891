import {record} from './HumanSocialSystem'
import {clamp} from './ClimateSystem'
import {capture} from './CausalEventSystem'
export function event(w,j,kind,text,from=null,peer=null){
 const e={id:++w.life.serial,at:w.time,kind,text,from,peer}
 capture(w,j,e);j.life.log.push(e)
 if(from!=null)w.life.links.push([from,e.id,j.id,w.time,kind])
 return e.id
}
export function neighbors(w){
 for(const a of w.jobs){
  const b=w.jobs.find(b=>a.id<b.id&&a.home===b.home&&(a.psy.bio.job===b.psy.bio.job||w.size<=24&&a.day.job===b.day.job)&&!Object.values(b.psy.net.edges).length)
  if(!b||Object.values(a.psy.net.edges).length)continue
  for(const [j,k] of [[a,b],[b,a]]){
   const why='Antecedente ficticio · vecinos con labores comunes de '+j.day.job
   record(w,j,k.id,why,.08)
   const e=j.psy.net.edges[k.id]
   Object.assign(e,{initial:true,n:0,f:.27,trust:.58,source:why,first:null,anchor:event(w,j,'Origen',why,null,k.id)})
  }
 }
}
export function preference(w,j,b){
 const e=j.psy.net.edges[b.id]
 if(w.omit?.(j,b))return .08*(j.home!==b.home)
 return (e?e.f*1.3+e.trust-.5+e.affinity+(e.openTopic?.08:0):0)+.08*(j.home!==b.home)
}
export function recall(w,j,b){
 if(!b)return
 const e=j.psy.net.edges[b.id]
 if(e?.anchor){
  j.life.today.recalled++
  j.life.choice=event(w,j,'Recuperación','Preferencia por '+b.name+' · peso '+preference(w,j,b).toFixed(3),e.anchor,b.id)
 }
}
function phrase(w,j,b,e,work,again){
 const p=j.psy.bio,a=j.life,opts=[],region=w.regions[j.region]
 function offer(topic,line){opts.push({topic,line})}
 if(work)offer('entrega',w.ledger[0].by===j.id?'Traigo la carga para '+region.name+'.':'Le ayudaré a contar las '+w.ledger[0].n+' unidades.')
 if(again)offer('reencuentro','Me alegra verle de nuevo, '+b.name.split(' ')[0]+'.')
 if(e.favor&&!e.thanked){offer('favor','Agradezco su ayuda con la carga.')}
 if(e.lastTopic==='oficio')offer('seguimiento','¿Pudo adelantar su trabajo?')
 if(a.task?.state==='pendiente')offer('oficio','Aún me falta trabajo en '+w.regions[a.task.place].name+'.')
 if(!e.topics?.origen)offer('origen','Vengo de '+p.origin+'.')
 if(!e.topics?.labor)offer('labor','Mi oficio es el de '+p.job+'.')
 if(j.trail.length)offer('visita','La última vez vine de '+w.regions[j.trail[0].from].name+'.')
 if(j.n.sed>.58)offer('sed','Me vendría bien un poco de agua.')
 if(w.sky.rain>.2)offer('lluvia','Mejor esperemos a que escampe.')
 if(j.news[j.region+'Comer']?.ratio<.3&&j.news[j.region+'Comer'].expires>w.time)offer('víveres','Cuando miré quedaban pocos víveres en '+region.name+'.')
 if(j.day.done.Cocina)offer('cocina','He pasado por el fogón. ¿Le guardaron su ración?')
 if(e.shared>0)offer('recuerdo','Recuerdo cuando recibimos juntos la carga.')
 offer('camino','¿Cómo encontró el camino a '+region.name+'?')
 offer('pausa','¿Quiere descansar un rato?')
 offer('turno','¿Le queda mucho por hacer?')
 e.topics??={}
 const pick=work||again?opts[0]:opts.sort((x,y)=>((e.topics[x.topic]||0)+(a.spoken[x.topic]||0)*.2)-((e.topics[y.topic]||0)+(a.spoken[y.topic]||0)*.2))[0]
 if(pick.topic==='favor')e.thanked=true
 if(pick.topic==='origen')b.psy.net.edges[j.id].origin=p.origin
 e.topics[pick.topic]=a.spoken[pick.topic]=w.time
 return pick
}
export function converse(w,j,b,work){
 const lines=[],topics=[]
 for(const [x,y] of [[j,b],[b,j]]){
  const e=x.psy.net.edges[y.id],d=x.life.today
  const again=e.met!=null&&w.time-e.met>=86400
  if(again){d.returns++;e.returns=(e.returns||0)+1}
  if(e.first==null)e.first=w.time
  e.met=w.time
  const prior=x.life.choice||e.anchor||null
  x.life.choice=null
  const reason=work?'Recepción de '+w.ledger[0].n+' unidades':again?'Reencuentro':'Conversación'
  e.anchor=event(w,x,work?'Cooperación':again?'Reencuentro':'Encuentro',reason+' con '+y.name,prior,y.id)
  if(work){e.coops=(e.coops||0)+1;e.help=e.anchor;if(x.id===w.ledger[0].by){e.favor=e.anchor;e.thanked=false}}
  const line=phrase(w,x,y,e,work,again)
  if(w.edition){
   const name=y.name.split(' ')[0],a=x.life
   if(!work&&!again&&x.psy.mood<-.25&&x.n.cansancio>.5)line.line='Disculpe, '+name+'. Tengo que descansar.'
   if(lines.length&&lines[0].split(' · ').at(-1)===line.line){
    if(topics[0]==='labor')line.line='También trabajo de '+x.psy.bio.job+'.'
    else if(topics[0]==='origen')line.line='Somos de la misma tierra.'
    else if(x.n.sed>.65)line.line='Primero quisiera beber, '+name+'.'
    else if(a.task?.state==='pendiente')line.line='Me queda pendiente el taller.'
    else if(e.trust>.65)line.line='Le escucho, '+name+'.'
    else line.line='[Guarda silencio.]'
    line.topic='respuesta'
   }
   if(line.topic==='turno'&&e.f>.25)line.line=name+', ¿le queda mucho por hacer?'
  }
  lines.push(x.name+' · '+line.line);topics.push(line.topic)
  if(line.topic==='recuerdo'||line.topic==='favor')event(w,x,'Memoria',line.line,e.help,y.id)
  if(line.topic==='seguimiento')event(w,x,'Tema retomado',line.line,e.topicEvent,y.id)
  if(work){e.openTopic=false;e.trust=clamp(e.trust+.04*(1-e.trust))}
  else if(line.topic==='oficio')e.openTopic=true
 }
 j.psy.net.edges[b.id].lastTopic=topics[1];b.psy.net.edges[j.id].lastTopic=topics[0]
 for(let [x,y] of [[j,b],[b,j]])x.psy.net.edges[y.id].topicEvent=y.psy.net.edges[x.id].anchor
 w.dialog.push({at:w.time,who:[j.id,b.id],topics,text:lines.join('\n')});w.pairs++
}
export function decline(w,owner,j){
 const e=owner.psy.net.edges[j.id]
 if(!e||e.refused===owner.cargo.id)return
 e.refused=owner.cargo.id;e.trust*=.95;e.affinity*=.95
 e.anchor=event(w,owner,'Desacuerdo','No recibió ayuda de '+j.name,e.anchor,j.id)
}
