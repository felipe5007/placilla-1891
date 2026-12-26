import {fuse,dress,cart,disposeExtra} from './HistoricalDesign'
import * as T from 'three'
import {human,release,level,setLevel} from './HumanCharacterSystem'
import {motion} from './HumanMotionSystem'
import {prepare,perform,disposeHuman} from './DigitalHumanSystem'
import {cloth} from './Garment'
export function bodies(scene,settings=null){
 const actors=new Map()
 function pose(w,j,x,z,dt,time,d=14){
  let a=actors.get(j.id)
  if(!a){
   a=Object.assign(human(scene,j.id,j.a.p,2,settings?"digital":"normal"),{id:j.id,present:true})
   const crate=new T.Mesh(new T.BoxGeometry(.36,.36,.24),new T.MeshLambertMaterial({color:0x805126}))
   crate.position.set(0,1.12,-.23);a.root.add(crate);a.crate=crate
   a.job=j.day.job;if(w.hist){if(settings)cloth(a,j);else dress(a,j)
    if(w.life&&!settings){
     if(['Porte','Huerta'].includes(j.day.job)){a.extra.scale.set(w.edition?.89:.91,.86,w.edition?1.1:1.06);a.extra.position.y=.033}
     else if(j.day.job==='Registro'){a.extra.position.set(-.045,.022,.026)}
     else a.extra.position.z=w.edition?.036:.026
     fuse(a.extra)
    }
   }actors.set(j.id,a)
  }
  let lod=level(d,!!w.life&&w.mode!=="full"&&j.id!==w.focus,a.lod)
  if(settings){
    const near=j.id===settings.hero||j.id===w.jobs[settings.hero]?.partner
    lod=settings.lod??(near&&d<8?0:level(d/settings.range,true,a.lod))
    if(!near&&settings.quality<2&&settings.lod==null)lod=Math.max(1,lod)
  }
  if(a.lod!==lod)setLevel(a,lod)
  a.root.visible=true;a.crate.visible=!!j.cargo&&(!w.hist||w.before)
  if(w.hist){
   if(j.cargo&&!a.cart){cart(a);if(w.life)fuse(a.cart)}
   if(a.cart)a.cart.visible=!!j.cargo&&!w.before
   a.extra.visible=!w.before&&lod<3&&!settings?.simple
  }
  a.u=x;a.v=z;a.heading=j.a.heading;a.state=j.a.moving?'camino':'espera'
  const action=w.hist&&j.day.started?(['Sueño','Reposo'].includes(j.goal)?'Descansar':j.goal==='Observar'?'Observar':'Manipular'):j.cargo?'Transportar':j.stage==='pair'?'Conversar':j.stage==='use'?({Reposo:'Descansar',Agua:'Beber',Comer:'Manipular',Revisión:'Manipular'})[j.goal]:j.stage==='assist'?'Ayudar':j.psy.body>.42?'Cruzar brazos':'Observar'
  if(w.life&&a.extra&&['Taller','Cocina','Cuidados'].includes(j.day.job)){
    a.extra.rotation.x=j.day.inside?-.24:j.a.moving?-.12:0
  }
  const cfg=settings?prepare(a,j,w,time,dt,settings,settings.action||action):{}
  const settle=settings&&(settings.hero===j.id||j.day.started)&&!settings.action&&(a.rendered==null||Math.abs(time-a.rendered)>8)
  for(let i=settle?4:0;i>=0;i--)motion(a,{x,z,t:time,dt:i?.14:dt,yaw:a.heading,moving:j.a.moving,action,tension:j.psy.body,arms:1-.2*w.sky.wind,expression:j.psy.body>.44?'Preocupación':'Neutral',lookAround:j.stage==='roam',...cfg})
  if(settings){
   perform(a,j,w,time,dt,settings)
   a.mat.color.setScalar(1-.24*(w.sky?.rain||0))
   if(a.cart){
     if(j.cargo){a.cart.userData.shipment=j.cargo.id;a.cart.userData.owner=j.id}
     if(!j.cargo&&a.cart.userData.shipment!=null){
       const c=w.ledger?.find(v=>v.id===a.cart.userData.shipment&&v.by===j.id)
       if(c&&w.time>=c.arrival&&w.time<c.arrival+1){a.cart.visible=true;a.cart.position.z=-.32*(time-c.arrival)}
     }else a.cart.position.z=0
   }
  }
  if(w.hist){a.root.rotation.x=j.goal==="Sueño"&&j.day.started?1.43:0;if(a.root.rotation.x){a.root.position.z-=.72;a.root.position.y+=.13;if(settings){a.root.rotation.x=-1.51;a.root.position.y+=.095;a.root.position.z+=1.48}}}
  return a
 }
 function remove(id){
  const a=actors.get(id);a.crate.geometry.dispose();a.crate.material.dispose();disposeHuman(a);disposeExtra(a);release(a);actors.delete(id)
 }
 return {actors,pose,remove,clear(){for(let id of actors.keys())remove(id)}}
}
