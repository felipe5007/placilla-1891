export const D=86400
export function stamp(t){
 const h=Math.floor((t+28800)%D/3600),m=Math.floor(t%3600/60),s=t%60
 return 'J'+(1+Math.floor(Math.max(0,t-1)/D))+' · '+[h,m,s].map(x=>String(x).padStart(2,'0')).join(':')
}
export function events(w){
 return w.jobs.flatMap(j=>[...j.life.days.flatMap(d=>d.log),...j.life.log]).filter(e=>e.actor!=null).sort((a,b)=>a.id-b.id)
}
export function archive(w){
 const list=events(w),by=new Map(list.map(e=>[e.id,e])),next=new Map(),groups=new Map(),stories=[],loads=new Map(),persons=new Map()
 let missing=0,invalid=0
 for(const e of list){
  const a=persons.get(e.actor)||[];a.push(e);persons.set(e.actor,a)
  if(e.from!=null){
   const p=by.get(e.from)
   if(!p)missing++
   else if(e.id<=p.id||e.at<p.at)invalid++
   else{const out=next.get(p.id)||[];out.push(e);next.set(p.id,out)}
  }
  if(e.cargo){const l=loads.get(e.cargo.id)||[];l.push(e);loads.set(e.cargo.id,l)}
  if(e.peer!=null&&['Desacuerdo','Encuentro','Reencuentro','Cooperación','Recuperación','Memoria','Tema retomado'].includes(e.kind)){
   const k=[e.actor,e.peer].sort((a,b)=>a-b).join('/')
   const g=groups.get(k)||[];g.push(e);groups.set(k,g)
  }
 }
 function episode(type,seq,state,title,people){
  const first=seq[0],last=seq.at(-1),ids=new Set(seq.map(e=>e.id))
  let depth=0,links=0,deferred=0;const depths=new Map()
  for(const e of seq)if(ids.has(e.from)&&by.get(e.from).id<e.id){
    links++;const d=(depths.get(e.from)||0)+1;depths.set(e.id,d);depth=Math.max(depth,d)
    if(e.at-by.get(e.from).at>=D)deferred++
  }
  stories.push({id:type+first.id,type,title,people,state,first,last,seq,depth,links,deferred})
 }
 for(const e of list)if(e.kind==='Agenda'||e.kind==='Aplazamiento'&&!e.from){
  const seq=[e,...(next.get(e.id)||[])],last=seq.at(-1)
  episode('A',seq,['Resultado','Reanudación'].includes(last.kind)?'Cerrada':last.kind==='Vencimiento'?'Interrumpida':'Abierta',e.text,[e.actor])
 }
 for(const [id,seq] of loads)if(seq.length===2&&seq[0].actor===seq[1].peer&&seq[0].at===seq[1].at)
  episode('C',seq,'Cerrada','La entrega '+id+' · '+seq[0].cargo.n+' de '+seq[0].cargo.g,[seq[0].cargo.by,seq[0].cargo.helper])
 for(const [key,g]of groups){
  if(!g.some(e=>e.kind==='Desacuerdo'||e.kind==='Reencuentro'||e.kind==='Recuperación'||e.kind==='Memoria'))continue
  const conflict=g.findLast(e=>e.kind==='Desacuerdo')
  episode('R',g,conflict===g.at(-1)?'Interrumpida':'Abierta',g.some(e=>e.kind==='Reencuentro')?'Después de la ausencia':conflict?'Una ayuda rechazada':'Trato compartido',key.split('/').map(Number))
 }
 return {list,by,next,stories,persons,invalid,missing}
}
