import * as T from 'three'
import {h} from './Ground'
export function cameraDirector(){
 let pos,aim,prior,offset=0
 return (mode,w,cam,pts,dt,id,peer,settings)=>{
  if(!mode){pos=aim=null;return}
  const j=w.jobs[id],a=j.a,[x,z]=pts[id],head=a.heading||0,inside=j.day.inside,b=peer??j.partner
  if(settings&&mode==='auto'&&b!=null&&!inside&&Math.floor(w.time/6)%4===2)mode='face'
  if(mode==='auto')mode=inside?'room':b!=null?'pair':j.trip?'follow':'mid'
  const key=mode+'-'+id+'-'+inside
  const scale=settings?j.a.p.height/173:1
  const center=new T.Vector3(x,h(x,z)+(j.goal==='Sueño'?.46:mode==='face'?(settings?1.555*scale:1.53):1.15*scale),z)
  const first=mode==='first'
  let theta=head+.38,distance=mode==='face'?(settings?.86:1.47):mode==='wide'?17:mode==='sky'?26:mode==='follow'?5.6:3.2
  let height=mode==='wide'?8:mode==='sky'?27:mode==='follow'?2.5:1.55*scale
  if(mode==='pair'&&b!=null){
    const [u,v]=pts[b];center.x=(x+u)/2;center.z=(z+v)/2;theta=Math.atan2(x-u,z-v)+Math.PI/2;distance=3.5
  }
  if(settings&&mode==='pair'&&b!=null){distance=Math.max(2.61,Math.hypot(x-pts[b][0],z-pts[b][1])*1.32);center.y+=.19;height=1.52}
  if(settings&&mode==='mid'){distance=2.12;center.y+=.095}
  if(mode==='follow')theta+=Math.PI
  if(inside&&!first&&(!settings||mode!=='face')){theta=0;distance=3.55;height=2.08}
  if(settings&&inside&&j.goal==='Sueño'){height=3.34;distance=2.66;center.z-=.16}
  if(settings&&j.goal==='Reposo'&&j.day.started)center.y-=.36
  if(mode==='eye')height=1.61
  if(first){center.set(x+Math.sin(head)*3,h(x,z)+1.53,z+Math.cos(head)*3)}
  const project=(ang,r)=>new T.Vector3(center.x+Math.sin(ang)*r,h(x,z)+height,center.z+Math.cos(ang)*r)
  function cost(end){
   let s=0
   for(let k=1;k<=10;k++){
    const t=k/10,X=center.x+(end.x-center.x)*t,Z=center.z+(end.z-center.z)*t,Y=center.y+(end.y-center.y)*t-h(X,Z)
    if(Y<.22)s+=70
    if(settings)for(const r of w.regions){
     const u=X-r.x,v=Z-r.z
     if(Math.abs(v-6.8)<.37&&Math.abs(u)<3.18&&Y<1.14)s+=24
     if(Math.abs(v+4.1)<.6&&Math.abs(Math.abs(u)-4)<1.45&&Y<1.1)s+=18
     if(Math.abs(v+4.32)<.16&&Math.abs(Math.abs(u)-.91)<.16&&Y<2.85)s+=16
    }
    for(const r of w.regions){
     const u=X-r.x,v=Z-r.z
     if(!inside&&Math.abs(u)<4.1&&v< -4.7&&v> -10&&Y<4.4)s+=35
     if(Math.abs(u+4)<2.9&&Math.abs(v-4)<1.8&&Y>2.35&&Y<3)s+=16
     if(Math.abs(u-3.8)<.85&&Math.abs(v+1.45)<.84&&Y<1.18)s+=15
    }
    if(Y<1.92)for(let i=0;i<pts.length;i++)if(i!==id&&i!==b&&(pts[i][0]-X)**2+(pts[i][1]-Z)**2<.143)s+=10
   }
   return s
  }
  if(key!==prior)offset=0
  let dest=first?new T.Vector3(x,h(x,z)+1.61,z):project(theta+offset,distance)
  if(!first&&!inside&&cost(dest)>0){
   let best=cost(dest)
   for(const angle of (settings?[0,.45,-.45,.95,-.95,1.55,-1.55,2,-2,3]:[0,1,-1,2,-2,3])){
    const p=project(theta+angle,distance),value=cost(p)+Math.abs(angle)
    if(value+(settings?.55:0)<best){offset=angle;dest=p;best=value}
   }
  }
  if(!pos||prior!==key||pos.distanceTo(dest)>9||first){pos=dest;aim=center}
  else{const k=1-Math.exp(-6*dt);pos.lerp(dest,k);aim.lerp(center,k);if(!inside&&cost(pos)>cost(dest)+15)pos=dest}
  prior=key;cam.position.copy(pos);cam.lookAt(aim)
 }
}
