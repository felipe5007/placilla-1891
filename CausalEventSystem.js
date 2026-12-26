// Se conserva el número de serie del núcleo. Los detalles viven dentro de su registro.
const round=x=>Math.round(x*1000)/1000
export function before(w,a,b){
 const e=a.psy.net.edges[b.id]
 return {f:round(e?.f||0),trust:e?round(e.trust):null,mood:round(a.psy.mood),social:round(a.n.social)}
}
export function capture(w,j,e){
 if(!w.edition)return
 const k=e.kind,b=w.jobs[e.peer],r=w.regions[j.region]
 Object.assign(e,{actor:j.id,region:r?.id??null,x:round(j.a.u),z:round(j.a.v),previous:j.last||null,goal:j.goal,needs:[j.n.hambre,j.n.sed,j.n.cansancio,j.n.deber].map(round),mood:round(j.psy.mood)})
 if(b)e.edge=before(w,j,b)
 if(k==='Proyecto'||k==='Resultado'&&e.text==='Taller acondicionado')e.stock={materialDisponible:r.goods.Revisión.left}
 if(k==='Cooperación')e.cargo=w.ledger[0]
 if(k==='Actividad'&&j.goal==='Cocina')e.batch=w.life.batches.at(-1)
 if(k==='Recuperación')e.anchorUsed=e.from
}
export function social(w,j,b,old){
 const e=j.life.log.findLast(e=>e.id===j.psy.net.edges[b.id].anchor)
 if(!e)return
 e.before=old;e.edge=before(w,j,b)
 e.message=w.mail.slice(0,2).find(m=>m.heard===w.time&&m.path.at(-1)===j.id&&m.path.at(-2)===b.id)
 e.words=w.dialog.at(-1).text
 e.memory=j.psy.episodes.find(x=>x.at===w.time&&x.peer===b.id)?.id??null
}
export function failed(w,j,g){
 const f=w.faults;f[g]=(f[g]||0)+1
}
