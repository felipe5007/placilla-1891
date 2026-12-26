import * as T from 'three'
import {bodies} from './WorldBodies'
import {presets} from './DigitalHumanSystem'
import {h} from './Ground'
const opt=values=>values.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')
export function studio(root,w,initial,exit){
 const div=document.createElement('div');div.id='studio13';root.append(div)
 div.innerHTML=`<style>
 #studio13{position:absolute;inset:0;z-index:40;display:grid;grid-template-columns:294px 1fr;background:#0b1619;color:#eee4ce}
 #studio13 aside{padding:20px;background:#142428;overflow:auto;border-right:1px solid #536164}
 #studio13 #port13{position:relative;overflow:hidden}
 #studio13 h2{font:29px/1.08 Georgia;margin:9px 0 21px}
 #studio13 #lower13{position:absolute;bottom:0;left:0;right:0;padding:60px 4% 22px;background:linear-gradient(0deg,#071313f0,transparent);pointer-events:none}
 #studio13 #name13{font:30px Georgia;margin:4px 0;color:white}
 #studio13 #hud13{position:absolute;top:18px;left:4%;right:4%;display:flex;justify-content:space-between;color:white;font:12px monospace;pointer-events:none}
 #atlas #studio13 label{margin:9px 0;color:#d9d9ce;font-size:13px}
 #atlas #studio13 select{width:145px;color:white;background:#243b3e;border:1px solid #445759}
 #atlas #studio13 #person13{width:100%;padding:10px}
 #atlas #studio13 button{color:#e4e5dd}
 #atlas #studio13 #leave13{background:#e3bf88;color:#1c2929;font-weight:bold}
 #studio13 input[type=range]{width:133px;accent-color:#d0a366}
 #studio13 #note13{font-size:12px;color:#c8d4cd;border-top:1px solid #697676;padding-top:12px;line-height:1.6}
 </style><aside><small>PLACILLA　 /　 1891　 +　 13</small><h2>Digital Human<br>Studio</h2><select id=person13 aria-label=Identidad>${opt(w.jobs.map(j=>j.name))}</select>
 ${[['view13','Encuadre',['Retrato','Medio','Cuerpo','Manos']],['model13','Modelo',['V0.13','V0.12','En paralelo']],['emotion13','Expresión',presets],['pose13','Prueba',['Reposo','Marcha','Carrera','Conversar','Beber','Manipular','Señalar','Sentarse','Agacharse','Arrodillarse','Ajustar ropa','Escuchar']],['light13','Luz',['Ventana','Amanecer','Mediodía','Atardecer','Noche','Cubierto','Lluvia']],['detail13','Geometría',['LOD 0','LOD 1','LOD 2','LOD 3']],['material13','Superficie',['Vestuario','Sin accesorios','Normales','Malla','Esqueleto']]].map(([id,label,values])=>'<label>'+label+'<select id="'+id+'">'+opt(values)+'</select></label>').join('')}
 <label>Mirada<input type=range id=look13 min=-100 max=100 value=0></label>
 <label>Intensidad luz<input type=range id=expo13 min=40 max=160 value=100></label>
 <nav><button id=reset13>Centrar</button><button id=freeze13>Detener</button><button id=leave13>Volver</button></nav>
 <div id=note13></div></aside><div id=port13><canvas id=studioCanvas13></canvas><div id=hud13></div><div id=lower13><small id=job13></small><div id=name13></div><div id=status13></div></div></div>`
 const $=id=>div.querySelector('#'+id),cv=$('studioCanvas13'),port=$('port13')
 $('person13').value=initial
 const renderer=new T.WebGLRenderer({canvas:cv,antialias:true}),cam=new T.PerspectiveCamera(32,1,.025,70)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.setClearColor(0x243034)
 const settings={hero:initial,range:1,quality:3,lod:0}
 const views=[settings,null].map(s=>{
  const scene=new T.Scene(),light=new T.DirectionalLight(),rim=new T.DirectionalLight(),ambient=new T.HemisphereLight(0xfff6ec,0xad9184),rig=bodies(scene,s)
  light.position.set(-3,3,4);rim.position.set(3,2,-3)
  scene.add(light,rim,ambient)
  const bg=new T.Mesh(new T.SphereGeometry(24,32,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 q; void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 q;void main(){float k=smoothstep(-.35,.45,normalize(q).y);gl_FragColor=vec4(mix(vec3(.12,.16,.17),vec3(.34,.40,.39),k),1.);}' }))
  scene.add(bg)
  return {scene,rig,light,rim,ambient,bg}
 })
 let yaw=.22,elev=.025,zoom=1,stop=false,last,t=1.33,frame,dirty=true,token='',skeleton,sk,clock=0
 cv.onpointerdown=e=>cv.setPointerCapture(e.pointerId)
 cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)){yaw-=e.movementX*.009;elev=T.MathUtils.clamp(elev+.006*e.movementY,-1.3,1.3);dirty=true}}
 cv.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.38,3);dirty=true}
 $('reset13').onclick=()=>{yaw=.22;elev=.025;zoom=1;dirty=true}
 $('freeze13').onclick=()=>{stop=!stop;$('freeze13').textContent=stop?'Animar':'Detener'}
 div.oninput=()=>dirty=true
 const normal=new T.MeshNormalMaterial(),wire=new T.MeshBasicMaterial({color:0xbad5c4,wireframe:true})
 function clear(){if(skeleton){skeleton.removeFromParent();skeleton.dispose();skeleton=null}views.forEach(v=>v.rig.clear())}
 function draw(now){
  frame=requestAnimationFrame(draw)
  const val=id=>+$ (id+'13').value
  const id=val('person'),pose=val('pose'),shot=val('view'),model=val('model'),L=val('light'),mat=val('material'),dt=last==null?.05:Math.min(.12,(now-last)/1000)
  last=now
  const W=port.clientWidth,H=port.clientHeight
  const key=[id,pose,mat,model,val('detail'),W,H,val('emotion'),val('look'),shot,L,val('expo')].join()
  if(key!==token){clear();token=key;dirty=true;t=1.33;clock=0;renderer.setSize(W,H,false)}
  if(stop&&!dirty)return
  if(!stop){t+=dt;clock+=dt}
  const original=w.jobs[id],moving=pose===1||pose===2,x=0,z=moving?clock*(pose===1?1.28:3.44):0
  const j={...original,partner:null,trip:null,cargo:null,stage:'idle',goal:null,a:{...original.a,moving,heading:0},day:{...original.day,started:false,inside:false}}
  const action=$('pose13').selectedOptions[0].text
  Object.assign(settings,{hero:id,expression:val('emotion'),lod:val('detail'),simple:mat===1,gaze:val('look')/100,action:moving?'Reposo':action})
  const fake={hist:true,life:true,focus:id,mode:'adaptive',jobs:[],sky:{rain:L===6?.9:0}}
  fake.jobs[id]=j
  const start=performance.now()
  const scale=j.a.p.height/173,count=model===2?2:1,part=W/count
  renderer.setScissorTest(true)
  let tris=0,calls=0
  for(let i=0;i<count;i++){
   const ix=count===2?1-i:model,v=views[ix],{light,rim,ambient,rig,scene}=v
   const palette=[0xffe4c9,0xffbc86,0xfff8eb,0xffa660,0x829cd6,0xd3e1ec,0x9eb7cf]
   light.color.setHex(palette[L]);light.intensity=[3,2.4,3.4,2.9,1.05,1.45,1.18][L];light.position.set(L===3?4:-3,L===2?7:L===1?1:2,4)
   ambient.intensity=[1.13,1.1,1.18,.84,.33,1.6,1.22][L];rim.color.setHex(L===4?0xffa766:0xffefcb);rim.intensity=L===4?1:2.2
   renderer.toneMappingExposure=val('expo')/100
   let a
   for(let k=0;k<(dirty?6:1);k++)a=rig.pose(fake,j,x,z,dirty?.1:dt,t,1)
   if(ix===1&&a.lod!==val('detail'))setLevel(a,val('detail'))
   if(!ix&&mat===4&&!skeleton){skeleton=new T.SkeletonHelper(a.root);skeleton.material.depthTest=false;skeleton.renderOrder=99;scene.add(skeleton)}
   scene.overrideMaterial=mat===2?normal:mat===3?wire:null;v.bg.visible=!scene.overrideMaterial
   const target=new T.Vector3(0,h(x,z)+scale*[1.576,1.32,.905,.99][shot],z)
   if(shot===3){a.root.updateMatrixWorld(true);a.joint('wrist1').getWorldPosition(target)}
   const distance=[.73,1.79,3.53,.72][shot]*zoom*Math.max(1,.72*H/part)
   cam.aspect=part/H;cam.updateProjectionMatrix()
   cam.position.setFromSphericalCoords(distance,Math.PI/2-elev,yaw).add(target);cam.lookAt(target)
   v.bg.position.copy(target)
   renderer.setViewport(i*part,0,part,H);renderer.setScissor(i*part,0,part,H)
   renderer.render(scene,cam);tris+=renderer.info.render.triangles;calls+=renderer.info.render.calls
  }
  $('name13').textContent=j.name
  $('job13').textContent='IDENTIDAD FICTICIA　 /　 '+j.psy.bio.job.toUpperCase()
  $('status13').textContent='Semilla '+j.a.p.seed+'　·　'+j.a.p.height+' cm　·　'+$('emotion13').selectedOptions[0].text+'　·　Prueba visual'
  $('hud13').innerHTML=count===2?'<span>01　/　V0.12</span><span>02　/　V0.13</span>':'<span>PLACILLA　 /　 '+$('model13').selectedOptions[0].text+'</span><span>LOD '+val('detail')+'</span>'
  $('note13').textContent='Arrastra para girar. Usa la rueda para acercar. La prueba no altera la partida.　'+tris.toLocaleString('es-CL')+' triángulos · '+calls+' llamadas.'
  dirty=false
 }
 $('leave13').onclick=()=>{cancelAnimationFrame(frame);clear();normal.dispose();wire.dispose();for(const v of views){v.bg.geometry.dispose();v.bg.material.dispose()}renderer.dispose();renderer.forceContextLoss();div.remove();exit()}
 draw(0)
}
import {setLevel} from './HumanCharacterSystem'
