import * as T from 'three'
import {identity} from './Identity'
import {h} from './Ground'
import {bodies} from './WorldBodies'
export function visitor(scene,el,get,who,keys){
 const style={quality:2,hero:130,range:1,lod:0},rig=bodies(scene,style)
 const button=el('presence12'),note=el('stamp12')
 let active=false,x,z,yaw=0,hello=0,t=0,me
 button.insertAdjacentHTML('afterend','<button id=eyes13 hidden>Vista del visitante</button>')
 const eye=el('eyes13')
 let first=false
 button.addEventListener('click',()=>{
  active=!el('greet12').hidden;eye.hidden=!active;first=false;eye.textContent='Vista del visitante'
  if(!active){rig.clear();note.textContent='Observador invisible';return}
  const j=who()
  me={...j,partner:null,cargo:null,stage:'idle',goal:null,day:{...j.day,job:'Registro',started:false,inside:false},a:{p:{...identity(130),cloth:7},moving:false},id:130}
  let best=-Infinity
  for(let i=0;i<20;i++){
   const angle=i*Math.PI/10,u=Math.sin(angle),v=Math.cos(angle),X=j.a.u+u*1.94,Z=j.a.v+v*1.94
   let score=0
   for(const p of get().jobs)if(p!==j){
    const du=p.a.u-j.a.u,dv=p.a.v-j.a.v
    if(du*u+dv*v>0&&du*u+dv*v<5.8)score-=Math.max(0,1.1-Math.abs(du*v-dv*u))
   }
   if(get().regions.some(r=>Math.abs(X-r.x)<4.1&&Math.abs(Z-r.z+7.5)<2.68))score-=99
   if(score>best){best=score;x=X;z=Z;yaw=angle+Math.PI}
  }
  note.textContent='Visita experimental · W/S caminar · A/D girar · saludo a menos de 3 m'
 })
 eye.onclick=()=>{first=!first;eye.textContent=first?'Ver cuerpo completo':'Vista del visitante'}
 el('greet12').addEventListener('click',e=>{
  if(Math.hypot(who().a.u-x,who().a.v-z)>3){e.stopImmediatePropagation();note.textContent='Acércate a menos de tres metros.'}
  else hello=t+2.4
 },true)
 return {get active(){return active},clear(){if(active)button.click();rig.clear()},draw(cam,dt){
  if(!active)return
  t+=dt;yaw+=(+keys.has('KeyA')-keys.has('KeyD'))*dt*1.85
  const move=(+keys.has('KeyW')-keys.has('KeyS'))*dt*1.45,u=Math.sin(yaw),v=Math.cos(yaw),w=get()
  let X=x+u*move,Z=z+v*move
  if(!w.jobs.some(j=>Math.hypot(j.a.u-X,j.a.v-Z)<.46)&&!w.regions.some(r=>Math.abs(X-r.x)<4.1&&Math.abs(Z-r.z+7.5)<2.68)&&Math.max(Math.abs(X),Math.abs(Z))<42){x=X;z=Z}
  me.a.heading=yaw;me.a.moving=!!move;style.action=t<hello?'Saludar':'Reposo'
  const a=rig.pose(w,me,x,z,dt,t,2),y=h(x,z)
  a.faces[0].group.visible=!first
  if(first){cam.position.set(x+.14*u,y+1.58*a.root.scale.x,z+.14*v);cam.lookAt(x+u,y+1.54*me.a.p.height/173,z+v)}
  else{cam.position.set(x-u*3.5,y+1.89,z-v*3.5);cam.lookAt(x+u*.6,y+1.05,z+v*.6)}
 }}
}
