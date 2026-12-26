import {h} from './Ground'
import {createNavigation} from './NavigationSystem'
export const places=[['Posta',-16,-16],['Bodega',16,-16],['Quinta',16,16],['Refugio',-16,16]]
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const nav=createNavigation()
export function roads(n){
 return [[0,1],[1,2],[2,3],[3,0],[0,2],[1,3]].filter(([a,b])=>b<n&&a<n).map(([a,b],id)=>{
   const [,x,z]=places[a],[,u,v]=places[b],length=Math.hypot(x-u,z-v)
   const slope=Math.abs(h(x,z)-h(u,v))/length
   return {id,a,b,length,slope,capacity:id>=4?3:6,closed:false}
 })
}
export function links(w,i){return w.connected?w.roads.filter(e=>e.a===i||e.b===i):[]}
export const other=(e,i)=>i===e.a?e.b:e.a
export const traffic=(w,e)=>w.flows[e.id]||0
export function speed(w,e){
 const wet=(w.regions[e.a].wet+w.regions[e.b].wet)*.5
 return (1.05+.34*w.sky.visibility)/(1+e.slope*3+wet*(e.id>=4?1.1:.5)+w.sky.wind*.12)
}
export function walk(j,x,z,d){
 const a=j.a,dx=x-a.u,dz=z-a.v,len=Math.hypot(dx,dz),f=Math.min(1,d/(len||1))
 a.moving=len>.01
 if(a.moving)a.heading=Math.atan2(dx,dz)
 a.u+=dx*f;a.v+=dz*f
 return len<=d
}
export function move(w,j){
 let t=j.trip,e=w.roads[t.road],r=w.regions[t.to],from=w.regions[t.from]
 if(e.closed){
  if(!t.paused){t.paused=true;w.metrics.interrupted++;w.log('Interrupción',j.name,j.id,t.id)}
  w.metrics.blocked++;j.a.moving=false;return
 }
 if(t.paused){t.paused=false;w.metrics.recovered++;w.log('Reanudación',j.name,j.id,t.id)}
 t.elapsed++
 const v=speed(w,e)*j.traits.ritmo*(j.cargo?.87:1)
 if(!t.departed){
  if(!walk(j,from.x,from.z,v))return
  if(traffic(w,e)>=e.capacity){w.metrics.blocked++;return}
  t.departed=w.time;w.flows[e.id]++;j.region=null;w.metrics.departures++
 }
 const step=Math.min(v,e.length-t.done)
 t.done+=step
 const f=t.done/e.length,side=Math.sin(Math.PI*f)*((j.id%7)-3)*.26
 const x=from.x+(r.x-from.x)*f+side*(r.z-from.z)/e.length,z=from.z+(r.z-from.z)*f-side*(r.x-from.x)/e.length
 if(!nav.passable(j.a.u,j.a.v,x,z,.2)){t.done-=step;w.metrics.blocked++;j.a.moving=false;return}
 walk(j,x,z,5)
 if(t.done<e.length-.000001)return
 w.flows[e.id]--;j.region=r.id;j.trip=null;j.stage='idle';w.metrics.arrivals++
 j.trail.unshift({at:w.time,from:t.from,to:r.id,id:t.id,why:t.why});j.trail.length=Math.min(12,j.trail.length)
 j.visits[r.id]=(j.visits[r.id]||0)+1
 if(t.why==='Regreso')w.metrics.returns++
 w.log('Llegada',j.name+' · '+r.name,j.id,t.id);w.feel(j,'Llegada a '+r.name,.48)
 j.goal=null;j.until=w.time+1;j.lastTravel=w.time
 if(w.settle&&j.home!==r.id&&j.visits[r.id]>=4&&j.psy.traits.autonomía>.56&&!j.psy.bio.care&&r.goods.Agua.left>r.goods.Agua.cap*.4&&Object.values(j.psy.net.edges).some(a=>w.jobs[a.id].home===r.id&&a.n>=2)){
   j.home=r.id;w.log('Residencia',j.name+' · '+r.name,j.id)
 }
}
export function depart(w,j,e,why){
 const to=other(e,j.region)
 j.goal=why;j.stage='journey';j.trip={id:++w.serial,road:e.id,from:j.region,to,why,start:w.time,done:0,elapsed:0,departed:null,paused:false}
 w.metrics.started++;w.log('Salida',j.name+' → '+w.regions[to].name+' · '+why,j.id,j.trip.id)
}
