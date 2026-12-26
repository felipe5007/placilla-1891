import * as T from 'three'
import {face} from './DigitalFace'
import {h} from './Ground'
const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(n,h)),{sin,cos,PI}=Math
export const presets=['Natural','Neutral','Atención','Alegría','Preocupación','Tristeza','Incomodidad','Sorpresa','Miedo','Cansancio','Alivio','Desconfianza','Concentración']
export function state(j,t,override){
 const tr=j.psy.traits,e=j.psy.em,v=k=>e[k]?.v||0,pair=j.stage==='pair',work=['Ordenar','Cocina','Oficio','Entrega','Agua'].includes(j.goal)
 const speaker=pair&&((j.id<j.partner)===(Math.floor(t/4)%2===0)),beat=t%4
 const smile=clamp(v('alegría')+.6*v('gratitud')+.5*v('alivio')+Math.max(0,j.psy.mood)*.32)
 const fear=clamp(v('miedo')+.25*v('incomodidad')),sad=clamp(v('tristeza')+.73*v('preocupación')),effort=clamp(v('frustración')+.45*v('incomodidad')+(work?.33:0)+(pair?.23*(1-tr.confianza):0))
 const fatigue=clamp(j.n.cansancio**1.4),attention=clamp(v('curiosidad')+.35*pair+.42*work)
 const rest=j.goal==='Sueño'&&j.day.started
 const factors=[smile,fear,sad,effort,fatigue,attention]
 const row=[factors,[0,0,0,0,0,0],[0,.23,0,.3,0,1],[1,0,0,0,0,.55],[0,.22,.83,.4,0,.6],[0,0,1,0,.44,0],[0,.05,.2,.92,.2,.2],[0,1,0,0,0,1],[0,.94,.76,.35,0,.85],[0,0,.12,0,1,0],[.61,0,0,0,.34,0],[0,0,0,1,.25,.4],[0,0,0,.65,0,1]][override||0]
 const m={speaker,rest,work,pair}
 ;['smile','fear','sad','effort','fatigue','attention'].forEach((k,i)=>m[k]=row[i]*(.8+.34*tr.sensibilidad))
 m.open=clamp((speaker&&beat<3.2?.21+.52*Math.abs(sin(t*10)*cos(t*3)):0)+.52*m.fear+.08*m.fatigue)
 return m
}
export function prepare(a,j,w,t,dt,settings,action){
 const m=state(j,t,settings.expression),tr=j.psy.traits
 const b=a.affect??={...m}
 for(let k of Object.keys(m))b[k]=typeof m[k]==='boolean'?m[k]:b[k]+(m[k]-b[k])*(1-Math.exp(-dt*(k==='open'?20:4)))
 const u=t+j.id*.712,other=w.jobs[j.partner]
 const aversion=sin(u*1.5)>.58+.24*tr.confianza
 const glance=sin(u*1.65)*.21+sin(17*u)*.022+(aversion?.53:0)
 b.gaze=settings.gaze??clamp(glance+(a.motor?.look||0)*.35,-1,1)
 b.pitch=b.work?.73:b.fatigue*.42+.065*cos(u*1.3)
 b.blink=b.rest?1:clamp(1-Math.abs(((u+.16*sin(u*.7))%(3.1+tr.paciencia*2))-.33)*9)
 let target=other?[other.a.u,h(other.a.u,other.a.v)+1.6*other.a.p.height/173,other.a.v]:undefined
 if(j.goal==='Reposo'&&j.day.started)action='Sentarse'
 if(action==='Sentarse'&&!a.bench){
  const bench=a.bench=new T.Group();a.root.add(bench)
  for(const [x,y,z,w,height,d] of [[0,.421,-.04,.51,.046,.41],[-.185,.2,-.04,.05,.4,.32],[.185,.2,-.04,.05,.4,.32]]){
   const block=new T.Mesh(new T.BoxGeometry(w,height,d),new T.MeshStandardMaterial({color:0x815837}))
   block.position.set(x,y,z);bench.add(block)
  }
 }
 if(a.bench)a.bench.visible=action==='Sentarse'
 if(m.pair)action=m.speaker?'Conversar':'Escuchar'
 const prop=action==='Manipular'&&settings.action?'tool':j.day.started&&j.goal==='Cocina'?'spoon':action==='Beber'?'cup':j.goal==='Oficio'&&j.day.started&&j.day.job==='Taller'?'tool':null
 a.prop=prop
 const lift=(.5-.5*cos(u*1.8))**.65
 let grasp
 if(prop){
  const v=prop==='cup'?new T.Vector3(.17-.14*lift,1.14+.365*lift,.37-.19*lift):new T.Vector3(.17+.065*sin(u*3),1.04+.085*cos(u*3),.4)
  grasp={1:{v,k:1}}
  if(prop!=='cup')grasp[-1]={v:new T.Vector3(-.15,1.03,.35),k:.82}
 }
 if(j.cargo&&j.a.moving)grasp=Object.fromEntries([-1,1].map(s=>[s,{v:new T.Vector3(.225*s,.88,.36),k:.9}]))
 if(prop==='spoon'){grasp[1].v.set(.06+.1*sin(u*2),.94+.05*cos(u*3),.49)}
 a.lift=lift
 return {action,seat:action==='Sentarse'?{y:h(j.a.u??0,j.a.v??0)+.444*a.root.scale.x}:null,target,grasp,stride:1-.12*b.fatigue+.045*b.fear+.04*(tr.impulsividad-.5),turn:1-.17*b.fatigue+.15*b.attention,fatigue:b.fatigue*.57,arms:(.8+.24*tr.impulsividad+.32*b.fear-.26*b.fatigue),tension:clamp(j.psy.body+.31*b.effort),look:settings.gaze==null?undefined:settings.gaze*.65}
}
export function perform(a,j,w,t,dt,settings){
 const m=a.affect,J=a.joint,u=t+j.id*.712,tr=j.psy.traits
 const factors=.7+.45*tr.sociabilidad
 J('spine').rotation.x+=.115*m.fatigue+.052*m.sad-.036*m.attention
 J('chest').rotation.x+=(.009+.012*m.fear)*sin(u*(2+.75*m.effort))+.038*m.effort
 J('head').rotation.x+=.17*m.fatigue+.09*m.sad-.066*m.fear+(m.work?.13:0)+(m.pair&&!m.speaker?.065*sin(t*4.3)*Math.max(0,sin(1.5*t)):0)
 J('head').rotation.z+=.052*m.effort*sin(.91*u)
 J('jaw').rotation.x=.15*m.open
 for(const s of [-1,1]){
  J('clavicle'+s).position.y+=.014*m.effort+.017*m.fear-.013*m.fatigue
  J('shoulder'+s).rotation.z+=s*(.025*m.fear+.023*tr.autonomía)
  if(m.speaker)J('elbow'+s).rotation.x-=.17*factors*(1+sin(u*3+s))
  if(a.prop&&s>0)J('grip'+s).rotation.z=-.79
 }
 if(a.lod<2){
  if(!a.faces)a.faces=[]
  if(!a.faces[a.lod])a.faces[a.lod]=face(a,a.lod===1)
  a.faces[a.lod].update(m)
 }
 a.faces?.forEach((f,i)=>f.group.visible=i===a.lod)
 if(a.prop&&!a.tools){
  a.tools={}
  const add=(k,geo,c,x,y,z)=>{
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.7,side:T.DoubleSide}));mesh.position.set(x,y,z);mesh.castShadow=true
   if(!a.tools[k]){a.tools[k]=new T.Group();J('wrist1').add(a.tools[k])}
   a.tools[k].add(mesh);return mesh
  }
  add('cup',new T.CylinderGeometry(.042,.033,.095,18,1,true),0xa4744a,0,0,0)
  add('cup',new T.CylinderGeometry(.039,.038,.003,18),0x504838,0,.032,0)
  add('cup',new T.TorusGeometry(.041,.003,6,16),0x643822,0,.047,0).rotation.x=PI/2
  for(let k of ['spoon','tool'])add(k,new T.CylinderGeometry(.012,.008,.31,8),0x754325,0,-.032,0)
  add('spoon',new T.SphereGeometry(.035,10,7),0x996942,0,-.2,0).scale.set(1,1.5,.46)
  add('tool',new T.BoxGeometry(.13,.046,.04),0x514b45,0,.119,0)
 }
 for(const [k,g]of Object.entries(a.tools||{})){
  g.visible=k===a.prop;g.position.set(k==='cup'?-.052:-.023,-.068,.015)
  if(!g.visible)continue
  a.root.updateMatrixWorld(true)
  g.quaternion.copy(J('wrist1').getWorldQuaternion(new T.Quaternion())).invert().multiply(a.root.quaternion)
  g.rotateX(k==='cup'?-a.lift*.66:k==='spoon'?-.71+.14*sin(u*3):.52+.18*sin(u*3))
 }
}
export function disposeHuman(a){
 a.bench?.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
 a.faces?.forEach(f=>f.dispose())
 for(const g of Object.values(a.tools||{}))g.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
}
