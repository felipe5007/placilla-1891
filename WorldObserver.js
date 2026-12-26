import {longitudinalObserver as atlas} from './LifeObserver'
import {costs as poseCosts} from './HumanMotionSystem'
import {inspector,diary} from './HistoricalInspector'
import * as T from 'three'
import {world,restore} from './WorldStateManager'
import {bodies} from './WorldBodies'
import {landscape} from './WorldLandscape'
import {hour,clamp,climate} from './ClimateSystem'
import {balance,goods,labels} from './ResourceNetworkSystem'
import {speed} from './TerritorialTravelSystem'
import {h} from './Ground'
import {download} from './Benchmark9'
const f=n=>Number(n).toFixed(1),pct=n=>Math.round(n*100)+'%',stamp=n=>[Math.floor(n/3600),Math.floor(n/60)%60,Math.floor(n)%60].map(x=>('0'+x).slice(-2)).join('∶')
const options=ls=>ls.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')
const fields={hour:['Inicio del día',0,23,1,8],temp:['Temperatura °C',0,32,1,12],wind:['Viento',0,1,.05,.35],cloud:['Nubosidad',0,1,.05,.5],rain:['Precipitación',0,1,.05,0],humidity:['Humedad',0,1,.05,.6],visibility:['Visibilidad',.15,1,.05,.8]}
const scenarios=['cotidiano','intercambio','visitas','escasez','sin entradas','aislado','lluvia','un sector']
const cards=['World Observer','Viajes y memoria','Environment Inspector','Resource Network Viewer','Comunidad y mensajes','World Timeline','Rendimiento']
const layers=['Población','Viajes','Recursos','Actividad y colas','Humedad','Comunidades','Sucesos','Relieve']
const stateNames={idle:'Libre',pair:'Encuentro',journey:'En ruta',queue:'Espera',use:'En uso',roam:'Paseo',assist:'Reunión',unload:'Espera ayuda'}
function circles(w){
 const out=[]
 for(const j of w.jobs){
  let a=Object.values(j.psy.net.edges).filter(e=>e.n>=2&&w.time-e.last<1800&&e.id>j.id).sort((x,y)=>y.f-x.f).slice(0,6)
  for(let e of a)for(let b of a)if(e.id<b.id){
    const link=w.jobs[e.id].psy.net.edges[b.id]
    if(link?.n>=2&&w.time-link.last<1800)out.push([j.id,e.id,b.id])
  }
 }
 return out
}
import {stories} from './StoryAtlas'
import {cameraDirector} from './CinematicDirector'
import {visitor} from './Participant13'
import {studio} from './Studio13'
let savedStory=null
let savedHistorical=null,savedLife=null
export function openWorld(initial){
 const digital=initial==='cine',narrative=digital||initial==='story',cinema=cameraDirector();let guide;const life=narrative||initial==='life'||Number.isInteger(initial),hist=life||initial===true||initial==='museum'||Number.isInteger(initial),role=Number.isInteger(initial)?initial:-1;let lens=null,ui,advance=0,steps=0
 if(document.getElementById('atlas'))return
 const scenarios=life?['cotidiano','establecida','rutinas','abastecimiento','escasez temporal','evolución interpersonal','visitas','vida libre','intercambio','escasez','sin entradas','aislado','lluvia','un sector']:['cotidiano','intercambio','visitas','escasez','sin entradas','aislado','lluvia','un sector']
 const root=document.createElement('div');root.id='atlas';document.body.append(root)
 root.innerHTML=`<style>
 #atlas{position:fixed;inset:0;z-index:9999;display:grid;grid-template-columns:min(356px,43vw) 1fr;background:#0e2225;color:#f1ece0;font:14px/1.46 Arial}
 #atlas [hidden]{display:none!important}
 #atlas section{min-width:0;position:relative;overflow:hidden}
 #atlas canvas{position:static;width:100%;height:100%;display:block;touch-action:none}
 #atlas #map10{height:auto;background:#203838;cursor:crosshair;border-radius:5px}
 #atlas #side10{padding:16px;overflow:auto;scrollbar-width:thin;border-top:3px solid #dcad70;background:linear-gradient(160deg,#1a3538,#102125)}
 #atlas h2{font:26px Georgia;margin:4px 0 12px}#atlas small{color:#eac68a;font-size:10px;letter-spacing:1.7px}
 #atlas nav,#atlas label{display:flex;gap:6px;align-items:center;margin:6px 0;flex-wrap:wrap}
 #atlas label{justify-content:space-between}
 #atlas button,#atlas select{background:#254347;padding:6px 8px;border:1px solid #4c6667;border-radius:4px;font:13px Arial;transform:none;max-width:100%}
 #atlas button:hover{background:#386264}#atlas button.primary10{background:#eaca92;color:#172522;font-weight:bold}
 #atlas #person10,#atlas #view10{width:100%;margin:6px 0}
 #atlas #view10{color:#a2e0cd;font-weight:bold}
 #atlas #log10{white-space:pre-line;overflow-wrap:anywhere;line-height:1.53;padding:6px 0 12px}
 #atlas details{border-top:1px solid #527070;margin-top:6px}#atlas summary{color:#e8c588;padding:8px 0}
 #atlas .plate10{position:absolute;left:4%;right:4%;padding:11px 15px;background:#102427e8;border-left:3px solid #e9be81;pointer-events:none;border-radius:3px}
 #atlas #bottom10{bottom:4%}#atlas #top10{top:4%;font:17px Georgia}
 #atlas input[type=range]{width:100px;accent-color:#e1bc83}
 #atlas #out10{color:#f3ce96}
 @media(max-width:700px){#atlas{grid-template-columns:1fr;grid-template-rows:52% 48%}#atlas section{grid-row:1}}
 </style><div id=side10><small>PLACILLA 1891　/　 ${hist?"SOCIEDAD HISTÓRICA · FICCIÓN":"MUNDO CONECTADO"}</small><h2>Campamento Vivo ${digital?"10.0":narrative?"9.0":life?"8.1":hist?"8.0":"7.0"}</h2>
 <nav><button id=pause10>Pausa</button><button id=skip10>+60 s</button><select id=speed10 aria-label=Velocidad><option value=1>1×</option><option value=4>4×</option><option value=16>16×</option><option value=60>60×</option></select><button id=exit10>Salir</button></nav>
 ${digital?'<nav><button class=primary10 id=digital13>Digital Human Studio</button><select id=quality13 aria-label=Calidad><option>Rendimiento</option><option selected>Equilibrado</option><option>Alta calidad</option><option>Cinematográfico</option></select></nav>':''}
 <nav id=controls111 ${life?'':'hidden'}><button class=primary10 id=open111>Human Life Atlas</button><select id=span111 aria-label="Duración"><option value=3600>1 hora</option><option value=86400 selected>1 día</option><option value=259200>3 días</option><option value=604800>7 días</option><option value=1209600>14 días</option></select><button id=run111>Avanzar</button><button id=week111>Semana de ejemplo</button><span id=progress111 aria-live=polite></span></nav>
 <nav><small>World Map</small><select id=layer10 aria-label=Capa>${options(layers)}</select></nav>
 <canvas id=map10 width=640 height=384 aria-label="Mapa interpretativo"></canvas>
 <nav><select id=region10 aria-label=Región></select><button id=go10>Ir a región</button><button id=all10>General</button></nav>
 <select id=person10 aria-label=Persona></select>
 <nav><button class=primary10 id=follow10>Seguir</button><button id=trip10>Viajero</button><button id=cargo10>Con carga</button><button id=walk10>Caminar</button></nav>
 <select id=view10 aria-label=Inspector>${options(hist?[...cards,"Jornada y relaciones"]:cards)}</select>
 <div id=environment10 hidden>${Object.entries(fields).map(([k,[label,min,max,step,value]])=>'<label>'+label+'<input id="ctrl'+k+'" type=range min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><output id="val'+k+'">auto</output></label>').join('')}
 <nav><button id=clear10>Automático</button><button id=rain10>Lluvia</button><button id=night10>Noche</button></nav>
 <nav><button id=cover10>Alternar cubierta</button><select id=road10 aria-label=Camino></select><button id=close10>Abrir o cerrar camino</button></nav></div>
 <div id=log10></div>
 <details id=config10><summary>Configurar ensayo</summary>
 <label>Población<select id=size10><option>9</option><option>24</option><option>48</option><option selected>96</option></select></label>
 <label>Modo<select id=mode10><option value=adaptive>Adaptativo</option><option value=full>Completo</option></select></label>
 <label>Semilla<select id=seed10><option>0</option><option>17</option><option>71</option></select></label>
 <label>Escenario<select id=case10>${options(scenarios)}</select></label>
 <label>Mudanza experimental<input type=checkbox id=settle10></label>
 <button class=primary10 id=reset10>Iniciar un mundo nuevo</button></details>
 <details id=bench10><summary>Benchmark mundial</summary><nav><button id=measure10>Medir</button><button id=json10>JSON</button><button id=csv10>CSV</button></nav><div id=score10></div></details>
 <nav><button id=save10>Guardar mundo</button><button id=load10>Recuperar</button></nav>
 <input id=file10 type=file accept=".json,.gz" hidden><div id=out10></div><small>Simulación ficticia · Territorio interpretativo</small></div>
 <section><canvas id=field10></canvas><div class=plate10 id=top10></div><div class=plate10 id=bottom10></div></section>`
 const el=id=>root.querySelector('#'+id),cv=el('field10'),map=el('map10'),g=map.getContext('2d')
 let guest,studioActive=false;const settings=digital?{hero:0,quality:1,range:1}:null;const scene=new T.Scene(),rig=bodies(scene,settings),cam=new T.PerspectiveCamera(49,1,.04,190),r=new T.WebGLRenderer({canvas:cv,antialias:true})
 r.setPixelRatio(.85)
 if(digital){
   r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.16;r.shadowMap.type=T.PCFSoftShadowMap
   const nav=el('digital13').parentElement
   nav.insertAdjacentHTML('afterend','<label>Exposición<input id=expose13 type=range min=55 max=185 value=116></label><label>Ángulo de visión<input id=fov13 type=range min=28 max=72 value=47></label>')
   el('expose13').oninput=()=>r.toneMappingExposure=+el('expose13').value/100
 }
 let w,land,x,z,radius,az=.3,elev=.56,previous=[],paused=false,walk=false,last,frac=0,frame,display=-1,bench,result,visible=0,animation=0,submit=0,keys=new Set(),shade=new Map(),selectedGroup=[]
 const shadow=new T.CircleGeometry(.33,16),ink=new T.MeshBasicMaterial({color:0x211910,transparent:true,opacity:.28,depthWrite:false})
 const ring=new T.Mesh(new T.RingGeometry(.43,.49,36),new T.MeshBasicMaterial({color:0xffd98d,side:T.DoubleSide}))
 scene.add(ring);ring.rotation.x=-Math.PI/2
 const who=()=>w.jobs[+el('person10').value],region=()=>w.regions[+el('region10').value],focus=()=>w.jobs[w.focus]
 function clearRig(){rig.clear();for(let m of shade.values())scene.remove(m);shade.clear()}
 function adopt(next,resuming=false){
  advance=0;guest?.clear();if(ui){const original=w.before;ui.clean();if(narrative){if(original===undefined)delete w.before;else w.before=original}}w=next;if(!resuming)w.focusOn(w.focus);clearRig();land?.dispose();land=landscape(scene,w,settings)
  x=w.regions[w.camera].x;z=w.regions[w.camera].z;radius=21;elev=.58;walk=false;frac=0;previous=[];display=-1;result=bench=null
  if(life)el('view10').value=7
  el('score10').textContent='';el('config10').open=false;el('side10').scrollTop=0
  el('person10').replaceChildren(...w.jobs.map(j=>new Option('#'+j.id+'　'+j.name+' · '+j.psy.bio.job,j.id)))
  el('region10').replaceChildren(...w.regions.map(a=>new Option(a.name,a.id)))
  el('road10').replaceChildren(...w.roads.map(a=>new Option(w.regions[a.a].name+' – '+w.regions[a.b].name,a.id)))
  el('region10').value=w.camera;el('person10').value=w.focus??w.selected??0
  el('settle10').checked=w.settle;el('size10').value=w.size;el('mode10').value=w.mode;el('seed10').value=w.seed;el('case10').value=scenarios.indexOf(w.scenario)
  for(let k in fields){el('ctrl'+k).value=w.control[k]??fields[k][4];el('val'+k).value=w.control[k]??'auto'}
 }
 adopt(narrative?(savedStory||world(96,0,'adaptive','cotidiano',false,'story')):life&&savedLife?savedLife:!life&&hist&&savedHistorical?savedHistorical:world(96,0,'adaptive','cotidiano',false,life?'life':hist))
 if(hist){
  el('view10').value=7
  ui=inspector(root,el,()=>w,k=>{
   lens=k;display=-1
   if(k==='off'){lens=null;return}
   if(['portrait',7,13,16].includes(k)){follow(who().id);el('view10').value=7;return}
   const a=w.regions[who().region]||region();el('region10').value=a.id;w.camera=a.id;w.focusOn(null);walk=false
   x=a.x+(k===3?4:0);z=a.z+(k===3?-.65:k===6?-7.4:0);az=.04;elev=k===6?.57:.3;radius=k===6?8:k===3?5:12
  },who,initial)
  el('plus11').onclick=()=>{for(let i=0;i<1800;i++)w.step();display=-1;previous=[]}
  if(role>=0){
    follow([5,16,1,9,0][role]);el('view10').value=7
    el('out10').textContent=['La espera de noticias','Trabajo y suministros','Cuidado cotidiano','Registro de información','Familia y oficio'][role]+' · observación civil independiente de la campaña.'
  }
 }
 if(life){
  const pause=()=>{if(!paused)el('pause10').click()}
  const read=async file=>{
   const data=await (file.name.endsWith('.gz')?new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))):file).text()
   const x=restore(data);if(!x.life)throw Error('Versión');return x
  }
  const show=atlas(root,el,()=>w,ui,follow,read)
  el('open111').onclick=()=>{pause();advance=0;show()}
  el('run111').onclick=()=>{pause();advance=advance?0:+el('span111').value;steps=advance}
  el('week111').onclick=async()=>{
    pause()
    if(w.time>0&&!confirm('¿Sustituir la sesión actual por una partida de siete días? Guarda primero si deseas conservarla.'))return
    const raw=atob('WEEKDATA')
    const sample=await read(new File([Uint8Array.from(raw,a=>a.charCodeAt(0))],'semana.gz'))
    adopt(sample);el('view10').value=7;show()
  }
  el('speed10').append(new Option('300×','300'))
 }
 function follow(id){
   el('person10').value=id;w.focusOn(id);walk=false;radius=6.7;elev=.32;el('view10').value=1;display=-1
   const j=w.jobs[id]
   if(j.trip){const a=w.regions[j.trip.from],b=w.regions[j.trip.to];az=Math.atan2(a.x-b.x,a.z-b.z)+.65;el('road10').value=j.trip.road}
 }
 el('reset10').onclick=()=>{
  let scenario=scenarios[+el('case10').value],size=+el('size10').value
  if(scenario==='un sector'&&size>24){el('out10').textContent='El control de un sector admite 9 o 24 personas.';return}
  const next=world(size,+el('seed10').value,el('mode10').value,scenario,scenario==='un sector',narrative?'story':life?'life':hist)
  next.settle=el('settle10').checked;if(scenario==='lluvia'){next.control.rain=1;climate(next,false)}
  adopt(next)
 }
 el('exit10').onclick=()=>{if(hist){w.selected=who().id;w.before=false;if(narrative)savedStory=w;else if(life)savedLife=w;else savedHistorical=w}guest?.clear();cancelAnimationFrame(frame);clearRig();land.dispose();shadow.dispose();ink.dispose();ring.material.dispose();ring.geometry.dispose();r.dispose();r.forceContextLoss();root.remove();removeEventListener('keydown',down,true);removeEventListener('keyup',up,true)}
 el('pause10').onclick=()=>{paused=!paused;el('pause10').textContent=paused?'Reanudar':'Pausa'}
 el('skip10').onclick=()=>{for(let i=0;i<60;i++)w.step();previous=[];display=-1}
 el('person10').onchange=()=>{ui?.clean();w.focusOn(null);el('view10').value=1;display=-1}
 el('follow10').onclick=()=>follow(who().id)
 for(let id of ['trip10','cargo10'])el(id).onclick=()=>{
  const found=w.jobs.filter(j=>j.trip&&(id==='trip10'||j.cargo))
  if(found.length)follow(found[(found.indexOf(focus())+1)%found.length].id)
  else el('out10').textContent='Sin viajes de este tipo en curso.'
 }
 el('go10').onclick=()=>{const a=region();x=a.x;z=a.z;w.camera=a.id;w.focusOn(null);walk=false;radius=20;elev=.6;display=-1}
 el('all10').onclick=()=>{x=z=0;radius=61;az=0;elev=1.28;walk=false;w.focusOn(null)}
 el('walk10').onclick=()=>{walk=true;w.focusOn(null);radius=.15;elev=.06}
 const down=e=>{if(['KeyW','KeyS','KeyA','KeyD'].includes(e.code)){keys.add(e.code);w.focusOn(null);e.stopImmediatePropagation()}},up=e=>keys.delete(e.code)
 addEventListener('keydown',down,true);addEventListener('keyup',up,true)
 cv.onpointerdown=e=>cv.setPointerCapture(e.pointerId)
 cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)){az-=.006*e.movementX;elev=clamp(elev+.006*e.movementY,-.08,1.49)}}
 cv.onwheel=e=>{walk=false;radius=clamp(radius*Math.exp(.001*e.deltaY),2,70)}
 for(const k in fields)el('ctrl'+k).oninput=e=>{w.control[k]=+e.target.value;el('val'+k).value=e.target.value;climate(w,false);display=-1}
 el('clear10').onclick=()=>{w.control={hour:8};for(let k in fields)el('val'+k).value='auto';climate(w,false)}
 el('rain10').onclick=()=>{for(let [k,v]of Object.entries({rain:1,cloud:.95,wind:.78,temp:7})){el('ctrl'+k).value=v;el('ctrl'+k).oninput({target:el('ctrl'+k)})}}
 el('night10').onclick=()=>{w.control.hour=(46-w.time/3600%24)%24;el('valhour').value=f(w.control.hour);climate(w,false)}
 el('cover10').onclick=()=>{const a=region();a.cover=a.cover?0:5;w.log('Cubierta',a.name+' · '+a.cover+' plazas')}
 el('close10').onclick=()=>{const a=w.roads[+el('road10').value];if(a){a.closed=!a.closed;w.log('Camino',el('road10').selectedOptions[0].text+(a.closed?' · cerrado':' · abierto'))}}
 el('save10').onclick=async()=>{
  if(hist)w.selected=who().id;w.check();w.metrics.checks--;let b=new Blob([w.snapshot()]),zip=typeof CompressionStream!=='undefined'
  if(zip)b=await new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob()
  download('Placilla-mundo.json'+(zip?'.gz':''),b)
 }
 el('load10').onclick=()=>el('file10').click()
 el('file10').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value=''
  try{
   let data=await(file.name.endsWith('.gz')?new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))):file).text()
   const next=restore(data);if(!!next.edition!==narrative||!!next.life!==life||!!next.hist!==hist||!next.regions[next.camera]||next.focus!=null&&!next.jobs[next.focus])throw Error()
   adopt(next);el('out10').textContent='Mundo recuperado'
  }catch{el('out10').textContent='Partida incompatible o dañada'}
 }
 const X=v=>320+v*12,Z=v=>192+v*7.5
 map.onclick=e=>{
  let u=(e.offsetX/map.clientWidth*640-320)/12,v=(e.offsetY/map.clientHeight*384-192)/7.5
  const d=j=>Math.hypot(j.a.u-u,j.a.v-v)
  let nearest=w.jobs.slice().sort((a,b)=>d(a)-d(b))[0]
  if(d(nearest)<1.35)follow(nearest.id)
  else{x=u;z=v;walk=false;radius=16;elev=.8;w.focusOn(null)}
 }
 function paint(){
  const layer=+el('layer10').value
  g.fillStyle='#10292c';g.fillRect(0,0,640,384)
  if(layer===7)for(let a=-27;a<=27;a++)for(let b=-26;b<=26;b++){g.fillStyle='hsl(81,23%,'+clamp(31+7*h(a,b),12,66)+'%)';g.fillRect(X(a),Z(b),13,8)}
  function line(a,b,color,width){g.beginPath();g.strokeStyle=color;g.lineWidth=width;g.moveTo(X(a.x),Z(a.z));g.lineTo(X(b.x),Z(b.z));g.stroke()}
  for(let e of w.roads)line(w.regions[e.a],w.regions[e.b],e.closed||!w.connected?'#b6604e':'#7c8c79',4)
  for(let r of w.regions){
    g.fillStyle='#466b6566';g.fillRect(X(r.x)-89,Z(r.z)-48,178,96)
    const n=w.jobs.filter(j=>j.region===r.id).length
    g.font='bold 20px Arial';g.fillStyle='#ffe1ae';g.textAlign='center'
    const stat=layer===2?'A '+r.goods.Agua.left:layer===3?'Fila '+Object.values(r.queues).reduce((s,q)=>s+q.filter(id=>w.jobs[id].stage==='queue').length,0):layer===4?pct(r.wet):n
    g.fillText(r.name+' · '+stat,X(r.x),Z(r.z)+(r.z<0?-51:65))
  }
  if(layer===5)for(let ids of selectedGroup.slice(0,35))for(let i=0;i<3;i++){
    const p=ids.map(id=>({x:w.jobs[id].a.u,z:w.jobs[id].a.v}));line(p[i],p[(i+1)%3],'#92cdff66',2)
  }
  for(const t of who().trail.slice(0,4))line(w.regions[t.from],w.regions[t.to],'#f7cc7999',3)
  for(let j of w.jobs){
   if(layer===1&&!j.trip||layer===6&&!w.events.slice(0,15).some(e=>e.id===j.id))continue
   g.beginPath();g.fillStyle=j.cargo?'#ffa758':j.trip?'#f4dea0':j.stage==='queue'?'#dd8776':'#a8dbcc'
   g.arc(X(j.a.u),Z(j.a.v),j.cargo?6:4,0,Math.PI*2);g.fill()
  }
  const a=who().a;g.strokeStyle='white';g.lineWidth=3;g.beginPath();g.arc(X(a.u),Z(a.v),11,0,Math.PI*2);g.stroke()
 }
 function panel(){
  const m=w.metrics,j=who(),a=region(),v=+el('view10').value,s=w.sky,p=j.psy,t=j.trip,loc=i=>w.regions[i]?.name??'En tránsito'
  el('environment10').hidden=v!==2
  el('top10').textContent=(life?'J'+(w.life.days.length+1)+' · ':'')+stamp(Math.round(hour(w)*3600)%86400)+'　 ·　 '+w.size+' personas　 /　 '+visible+' en cuadro　 ·　 '+(s.rain>.2?'Lluvia':s.cloud>.55?'Nublado':'Despejado')+'  '+f(s.temp)+' °C'
  let curr=focus(),line=curr?curr.name+'   /   '+(curr.goal||'Libre')+'   ·   '+(curr.trip?loc(curr.trip.from)+' → '+loc(curr.trip.to)+'   '+pct(curr.trip.done/w.roads[curr.trip.road].length):loc(curr.region)):'WASD para recorrer　·　Arrastra para girar　·　Rueda para acercar'
  if(hist){
   const a=w.dialog.at(-1)
   if(a&&w.time-a.at<22)line='Diálogo ficticio · '+a.text
   else if(curr)line+=' · '+(curr.day.inside?'Interior protegido':curr.day.job)
   else line+=' · Escala experimental'
  }
  el('bottom10').textContent=line
  let L=[]
  if(v===0)L=['Tiempo simulado　'+stamp(w.time),'En tránsito '+w.jobs.filter(x=>x.region==null).length+' · Llegadas '+m.arrivals,'Entregas '+m.delivered+' · Unidades '+m.units,'Conversaciones '+m.talks+' · Reenvíos '+m.relays,'Tareas '+m.completed+' · Fallos '+m.failed,'L0 / L1 / L2 / L3　'+[0,1,2,3].map(i=>w.jobs.filter(x=>x.level===i).length).join(' / '),'','Menta · presentes　Coral · fila','Dorado · viaje　Naranja · carga','Anillo · selección　Línea · ruta reciente']
  if(v===1)L=[j.name+' · L'+j.level+' · '+p.bio.age+' años',p.bio.origin+' · '+p.bio.job,'Residencia '+loc(j.home)+' · '+loc(j.region),(j.goal||'Libre')+' · '+(hist&&j.stage==='roam'?(j.day.started?'En actividad':'En acceso'):stateNames[j.stage]),t?loc(t.from)+' → '+loc(t.to)+' · '+(t.paused?'Interrumpido':f(t.done)+' / '+f(w.roads[t.road].length)+' m'):'Última tarea · '+j.last,j.cargo?'Carga #'+j.cargo.id+' · '+j.cargo.n+' '+labels[j.cargo.g]:'Sin carga','Sed '+pct(j.n.sed)+' · Fatiga '+pct(j.n.cansancio),'','RECUERDOS PERSONALES',...p.episodes.slice(0,4).map(e=>stamp(e.at)+'  '+e.cause),'','TRAYECTOS',...j.trail.slice(0,5).map(t=>stamp(t.at)+'  '+loc(t.from)+' → '+loc(t.to))]
  if(v===2)L=['Humedad del terreno · '+a.name+' '+pct(a.wet),'Plazas cubiertas '+a.cover+' · Viento '+pct(s.wind),'Visibilidad '+pct(s.visibility)+' · Luz '+pct(s.light),'Decisiones alteradas '+m.influenced,...w.roads.map(e=>loc(e.a)+' → '+loc(e.b)+' · '+(e.closed?'Cerrado':f(e.length/speed(w,e))+' s base')),...w.events.filter(e=>e.type==='Ambiente').slice(0,5).map(e=>stamp(e.time)+' '+e.text)]
  if(v===3)L=['DEPÓSITO　 /　 '+a.name,...goods.map(k=>labels[k]+' '+a.goods[k].left+' disponibles · '+a.goods[k].reserved+' en reserva'),'','RED　 /　 '+m.delivered+' entregas',...balance(w).map(b=>labels[b.g]+' · balance '+b.diff+'\nInicio '+b.initial+' · Entradas '+b.external+' · Uso '+b.used+'\nDisponibles '+b.left+' · Reservas '+b.reserved+' · Envíos pendientes '+b.inbound),'',...w.ledger.slice(0,6).map(c=>'#'+c.id+' '+loc(c.from)+' → '+loc(c.to)+' · '+c.n+' '+labels[c.g]+'\n'+w.jobs[c.by].name+' y '+w.jobs[c.helper].name)]
  if(v===4)L=['Encuentros entre residencias '+m.crossMeet,'Entregas entre residencias '+m.crossWork,'Avisos '+m.messages+' · Reenvíos '+m.relays,'Decisiones con avisos '+m.newsChoices,'','CÍRCULOS RECIENTES　 /　 '+selectedGroup.length,...selectedGroup.slice(0,3).map(ids=>ids.map(i=>w.jobs[i].name.split(' ')[0]).join(' · ')),'','MENSAJES',...w.mail.slice(0,6).map(t=>loc(t.region)+' · '+labels[t.g]+' · '+pct(t.confidence)+'\n'+t.path.map(i=>w.jobs[i].name.split(' ')[0]).join(' → ')+' · '+stamp(t.heard))]
  if(v===5)L=w.events.slice(0,40).map(e=>stamp(e.time)+' · '+e.type+'\n'+e.text)
  if(v===6)L=['Acumulado en ms · hay solapamientos',...Object.entries(w.costs).map(([k,n])=>k+'　'+f(n)),rig.actors.size+' esqueletos · '+r.info.render.calls+' llamadas','Triángulos '+r.info.render.triangles]
  if(hist&&v===0)L[4]='Participaciones y viajes '+m.completed+' · Fallos '+m.failed;if(v===7)L=diary(w,j);if(life&&v===7)L.unshift("Alojamiento · "+loc(j.region)+" · J"+(1+w.life.days.length));if(life&&v===3)L.unshift("Depósito exterior · secos "+a.house.reserve.seco+" · agua "+a.house.reserve.Agua,"Pedidos en curso · "+Object.keys(a.house.orders).join(" · "));if(hist&&v===3)L.unshift('Despensa · '+a.dry+' porciones secas · '+a.cooked+' cocinadas',a.kettle?'Fogón encendido':'Fogón apagado');el('log10').textContent=L.join('\n');paint()
 }
 function measure(t,dt){
   if(!bench)return
   let b=bench
   if(!b.start)b.start=t
   if(t-b.start<3000){el('score10').textContent='Calentamiento';return}
   if(!b.base){b.base=b.prev=t;b.bones=poseCosts.skin;b.initial={...w.costs};b.sim=w.time;return}
   b.frames.push(t-b.prev);b.prev=t
   b.calls+=r.info.render.calls;b.tris+=r.info.render.triangles;b.visible+=visible;b.rigs+=rig.actors.size
   let duration=t-b.base
   el('score10').textContent='Midiendo · '+f(duration/1000)+' s'
   if(duration<12000||b.frames.length<12)return
   const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'sin identificar'
   let list=b.frames.sort((a,b)=>a-b),n=list.length
   result={soleSampleMs:(poseCosts.skin-b.bones)/n,shadowMap:r.shadowMap.enabled,...land.setup,geometries:r.info.memory.geometries,textures:r.info.memory.textures,lab:digital?130:w.edition?120:w.version,size:w.size,seed:w.seed,mode:w.mode,scenario:w.scenario,regions:w.regions.length,resident:w.regions.length,unloaded:0,gpu,software:/SwiftShader|llvmpipe/i.test(gpu),width:cv.width,height:cv.height,scale:r.getPixelRatio(),warmup:b.base-b.start,frames:n,duration,fps:n*1000/duration,mean:duration/n,p50:list[Math.floor(n*.5)],p95:list[Math.floor(n*.95)],p99:list[Math.floor(n*.99)],calls:b.calls/n,triangles:b.tris/n,inFrame:b.visible/n,rigs:b.rigs/n,heap:performance.memory?.usedJSHeapSize??null,simSeconds:w.time-b.sim}
   for(let k in w.costs)result[k+'Ms']=(w.costs[k]-(b.initial[k]||0))/n
   el('score10').textContent=f(result.fps)+' FPS · p95 '+f(result.p95)+' ms · '+gpu;bench=null
 }
 root.addEventListener('click',e=>{
  if(bench&&['pause10','skip10','close10','clear10','rain10','night10','cover10','go10','follow10','all10','trip10','cargo10','walk10'].includes(e.target.id)){
    bench=null;el('score10').textContent='Cambio de estado. Vuelve a medir.'
  }
 },true)
 el('measure10').onclick=()=>{
   if(paused)el('pause10').click()
   result=null;bench={frames:[],calls:0,tris:0,visible:0,rigs:0}
   el('speed10').value=1;el('bench10').open=true;el('measure10').scrollIntoView({block:'nearest'})
 }
 el('json10').onclick=()=>result&&download('world.json',JSON.stringify(result,null,2))
 el('csv10').onclick=()=>result&&download('world.csv',Object.keys(result).join(',')+'\n'+Object.values(result).map(x=>'"'+String(x).replaceAll('"','""')+'"').join(','))
 if(narrative){
 guide=stories(root,el,()=>w,who,follow,()=>{advance=0;if(!paused)el('pause10').click()},adopt,async file=>restore(await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text()))
 for(const k of ['all10','walk10','go10'])el(k).addEventListener('click',()=>el('cam12').value='')
 cv.addEventListener('pointerdown',()=>el('cam12').value='')
 el('map10').addEventListener('click',()=>el('cam12').value='')
 }
 if(digital){
  guest=visitor(scene,el,()=>w,who,keys)
  el('digital13').onclick=()=>{advance=0;if(!paused)el('pause10').click();studioActive=true;studio(root,w,who().id,()=>{studioActive=false;last=null})}
  el('quality13').onchange=()=>{const i=el('quality13').selectedIndex;r.shadowMap.enabled=i>=2;settings.quality=i;settings.range=[.66,1,1.28,1.7][i];r.setPixelRatio([.65,.85,1,1.18][i])}
 }
 function draw(t){
  if(studioActive){frame=requestAnimationFrame(draw);return}
  if(settings)settings.hero=who().id
  let dt=last==null?0:Math.min(.35,(t-last)/1000);last=t
  if(life){
   if(advance&&!paused)advance=0
   if(advance){
    const limit=performance.now()+65
    try{do{w.step();advance--}while(advance&&performance.now()<limit)}
    catch(e){advance=0;el('out10').textContent='Error de integridad · '+e.message}
    previous=[];display=-1
   }
   el('progress111').textContent=advance?'Progreso '+pct(1-advance/steps):'Jornada '+(w.life.days.length+1)+' · '+w.life.days.length+' cerradas'
   el('run111').textContent=advance?'Detener':'Avanzar'
  }
  if(!paused&&!advance)frac+=dt*(+el('speed10').value)
  while(frac>=1){previous=w.jobs.map(j=>[j.a.u,j.a.v]);w.step();frac--}
  const start=performance.now()
  const pts=w.jobs.map((j,i)=>{let p=previous[i]||[j.a.u,j.a.v];return [p[0]+frac*(j.a.u-p[0]),p[1]+frac*(j.a.v-p[1])]})
  if(focus()){[x,z]=pts[w.focus];w.camera=focus().region??focus().trip.from}
  else if(keys.size&&!guest?.active){
   let dx=+keys.has('KeyD')-keys.has('KeyA'),dz=+keys.has('KeyS')-keys.has('KeyW')
   x=clamp(x+(Math.cos(az)*dx+Math.sin(az)*dz)*dt*5,-39,39);z=clamp(z+(Math.cos(az)*dz-Math.sin(az)*dx)*dt*5,-39,39)
   const dist=a=>Math.hypot(a.x-x,a.z-z)
   w.camera=w.regions.slice().sort((a,b)=>dist(a)-dist(b))[0].id
  }
  const center=new T.Vector3(x,h(x,z)+(walk?1.6:1),z)
  cam.position.setFromSphericalCoords(radius,Math.PI/2-elev,az).add(center);cam.lookAt(center)
  const portrait=lens==='portrait'||[7,13,16].includes(lens)
  if(portrait){
    const j=who(),[u,v]=pts[j.id],ang=j.a.heading+.33
    cam.position.set(u+Math.sin(ang)*2.63,h(u,v)+1.22,v+Math.cos(ang)*2.63)
    cam.lookAt(u,h(u,v)+.94,v);cam.translateX(.58)
  }else if(lens!=null)cam.translateX(radius*.225)
  if(guide){const mark=performance.now();cinema(guide.mode,w,cam,pts,dt,who().id,guide.peer,settings);w.costs.camera=(w.costs.camera||0)+performance.now()-mark;guide.frame(w,who(),guide.mode)}
  if(settings){
   const desired=+el('fov13').value+(guide.mode==='face'?-13:guide.mode==='pair'?-5:0)
   cam.fov=T.MathUtils.clamp(desired,23,75);cam.updateProjectionMatrix()
   if(guide.mode){x=who().a.u;z=who().a.v}
   if(guest?.active)el('caption12').textContent='PARTICIPANTE  /  Visitante ficticio · W/S caminar · A/D girar　 ·　 Cerca de '+who().name+(w.dialog.at(-1)?.topics?.[0]==='visita'?'\n'+w.dialog.at(-1).text:'')
  }
  guest?.draw(cam,dt)
  let W=cv.clientWidth,H=cv.clientHeight
  if(W!==r.getSize(new T.Vector2()).x||H!==r.getSize(new T.Vector2()).y){r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
  cam.updateMatrixWorld();visible=0
  let time=w.time+frac
  if(settings)settings.camera=guide.mode?cam.position:null
  land.draw(w,time,x,z)
  for(let j of w.jobs){
   let [u,v]=pts[j.id],pt=new T.Vector3(u,h(u,v)+.86,v),d=cam.position.distanceTo(pt)
   pt.project(cam)
   const facePoint=digital?new T.Vector3(u,h(u,v)+1.59*j.a.p.height/173,v).project(cam):null
   const faceVisible=facePoint&&Math.max(Math.abs(facePoint.x),Math.abs(facePoint.y),Math.abs(facePoint.z))<=1
   const visibleNow=(Math.max(Math.abs(pt.x),Math.abs(pt.y),Math.abs(pt.z))<=1||faceVisible)&&d<scene.fog.far&&!(digital&&guide.mode==='first'&&j===who())
   if(visibleNow&&(!portrait||j===who()))visible++
   const near=faceVisible||digital&&j===who()&&!!guide.mode||Math.max(Math.abs(pt.x),Math.abs(pt.y))<1.2&&pt.z<=1&&d<scene.fog.far+3
   let old=rig.actors.get(j.id)
   if(!guest?.active&&guide?.mode==='first'&&j===who()||!near&&w.mode!=='full'||portrait&&j!==who()){
    if(old){old.root.visible=false;shade.get(j.id).visible=false;if(d>57){rig.remove(j.id);scene.remove(shade.get(j.id));shade.delete(j.id)}}
    continue
   }
   let a=old
   if(digital&&j===who()||!life||w.mode==='full'||!old||!old.root.visible||j.id===w.focus||j.a.moving||!old.rendered||time<old.rendered||time-old.rendered>(d>15?.32:.11)||old.lastGoal!==j.goal){
    a=rig.pose(w,j,u,v,paused?.001:dt,time,d);a.rendered=time;a.lastGoal=j.goal
   }
   if(!shade.has(j.id)){let m=new T.Mesh(shadow,ink);m.rotation.x=-Math.PI/2;scene.add(m);shade.set(j.id,m)}
   const shadeT=performance.now();let m=shade.get(j.id);m.visible=true;m.position.set(u,h(u,v)+.078,v);m.scale.y=.58+.35*w.sky.light;w.costs.discs=(w.costs.discs||0)+performance.now()-shadeT
  }
  ring.visible=!guide?.mode&&!portrait;let [u,v]=pts[who().id];ring.position.set(u,h(u,v)+.091,v)
  let end=performance.now();w.costs.animation+=end-start
  r.render(scene,cam);w.costs.render=(w.costs.render||0)+performance.now()-end
  if(display<0||t-display>=(life?350:200)){const begin=performance.now();selectedGroup=circles(w);panel();display=t;w.costs.ui=(w.costs.ui||0)+performance.now()-begin}
  measure(t,dt);frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
}
