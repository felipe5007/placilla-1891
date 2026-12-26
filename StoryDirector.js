// Lectura pura. Todas las estructuras que se ordenan pertenecen al observador.
export function components(s,w){
 const rel=Math.max(0,...s.seq.map(e=>e.before?Math.abs(e.edge.f-e.before.f)+Math.abs(e.edge.trust-(e.before.trust??e.edge.trust)):0))
 return {continuidad:Math.min(3,(s.last.at-s.first.at)/86400),evidencia:Math.min(s.depth,3),
  variación:Math.min(2,4*rel),ánimo:Math.min(1,Math.abs(s.last.mood-s.first.mood)),
  compromiso:s.type==='A'?s.state==='Abierta'?2:1:0,cooperación:s.seq.some(e=>e.cargo)?1.4:0,
  alcance:s.people.length>1?.5:0,visible:s.people.some(i=>w.jobs[i].region===s.last.region)?.45:0,
  continuidadDiferida:s.deferred?1:0}
}
export function direct(a,w,n=8,filter=()=>true){
 const pool=a.stories.filter(filter).map(s=>{const parts=components(s,w);return {...s,parts,base:Object.values(parts).reduce((x,y)=>x+y,0)}})
 const chosen=[],seen=new Set(),areas=new Set(),types=new Set(),jobs=new Set()
 while(pool.length&&chosen.length<n){
  let top=-Infinity,at=0,delta
  pool.forEach((s,i)=>{
   const d=(areas.has(s.first.region)?0:2)+(types.has(s.type)?0:10)+(jobs.has(w.jobs[s.people[0]].psy.bio.job)?0:1)-s.people.filter(p=>seen.has(p)).length*4
   if(s.base+d>top){top=s.base+d;at=i;delta=d}
  })
  const pick=pool.splice(at,1)[0];pick.parts.diversidad=delta;pick.score=top;chosen.push(pick)
  pick.people.forEach(p=>seen.add(p));areas.add(pick.first.region);types.add(pick.type);jobs.add(w.jobs[pick.people[0]].psy.bio.job)
 }
 return chosen
}
