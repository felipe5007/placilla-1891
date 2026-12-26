import {setLevel,level} from './HumanCharacterSystem'
import * as T from 'three'
import {population,defaults} from './HumanPopulationSystem'
import {land,randomState} from './TerrainManager'
import {h} from './Ground'
import {measure,costs,download} from './Benchmark9'
const fmt=n=>Number(n).toFixed(1),clock=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).join('∶')
const fields={
 size:['Personas',9,24,48,96],mode:['Simulación','adaptive','stable','full'],seed:['Semilla',0,17,71,103],full:['Cupo L0',1,4,8,12,24],reduced:['Cupo L1',0,4,8,12,16],resources:['Víveres y material','scaled','fixed'],density:['Separación inicial',.76,1,1.25],nav:['Rutas / s',6,12,24],rate:['Intervalo cognitivo ×',.5,1,2],psych:['Intervalo afectivo ×',.5,1,2],social:['Intervalo social (s)',1,3,6],scans:['Consultas / paso',2,4,8],teams:['Grupos simultáneos',2,4,6],quality:['Detalle gráfico',0,1,2]}
const dict={stable:'Permanencia 4 s',adaptive:'Adaptativa',full:'Completa',scaled:'Proporcionales',fixed:'Fijos',0:'Alto',1:'Medio',2:'Bajo'}
export function openPopulation(){
 const root=document.createElement('div');root.id='popLab';document.body.append(root)
 root.innerHTML=`<style>
 #popLab{display:grid;grid-template-columns:min(355px,44vw) 1fr;position:fixed;inset:0;background:#122427;color:#ede8d7;z-index:10000;font:14px/1.5 Arial}
 #popLab [hidden]{display:none!important}#popLab *{box-sizing:border-box}#popLab canvas{position:static;display:block;width:100%;height:100%}
 #popLab article{width:100%;max-height:100vh;padding:16px;overflow-y:auto;min-width:0;background:linear-gradient(160deg,#193238,#101d20);scrollbar-width:thin}
 #popLab h2{font:27px Georgia;margin:4px 0 12px}
 #popLab small{font:700 10px Arial;color:#efc88a;letter-spacing:1.7px}
 #popLab button,#popLab select{width:auto;padding:7px 8px;background:#263e41;border:1px solid #547071;border-radius:4px;margin:0;transform:none;max-width:100%;font-size:13px}
 #popLab button:hover,#popLab button:focus-visible{background:#365356}#popLab button.gold{background:#e4c08a;color:#16292a;font-weight:bold}
 #popLab nav,#popLab label{display:flex;align-items:center;gap:5px;margin:7px 0;flex-wrap:wrap}
 #popLab label{justify-content:space-between}
 #popLab section{position:relative;min-width:0;overflow:hidden}
 #popLab summary{cursor:pointer;padding:9px 0;color:#ebcb94}
 #popLab details,#popLab hr{border:0;border-top:1px solid #486061;margin:10px 0}
 #popLab .glass{position:absolute;left:4%;right:4%;background:#112526e8;padding:11px 16px;border-left:3px solid #e7bf82;pointer-events:none;border-radius:2px}
 #popLab #read9{white-space:pre-line;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;margin:10px 0}
 #popLab #map9{height:auto;background:#0a191a;border-radius:5px}
 #popLab #who9,#popLab #tab9{width:100%}#popLab #tab9{color:#a8e6d4;font-weight:bold}
 #popLab #numbers9{font:18px Georgia;color:#a8e6d4;margin:8px 0}
 #popLab #scene9{touch-action:none}
 </style>
 <article><small>PLACILLA 1891　 /　 V0.9</small><h2>Campamento Vivo 6.0</h2>
 <nav><button id=stop9>Pausa</button><button id=jump9>+30 s</button><select aria-label=Velocidad id=rate9><option value=1>1×</option><option value=3>3×</option><option value=8>8×</option></select><button id=exit9>Salir</button></nav>
 <div id=numbers9></div>
 <select id=who9 aria-label=Persona></select>
 <nav><button class=gold id=follow9>Activar y seguir</button><button id=free9>Vista libre</button><button id=group9>Grupo</button></nav>
 <select id=tab9 aria-label=Observador>${['Population Inspector','NPC Life Observer','Society Observer','Mapa de densidad','Abastecimiento','Transiciones','Costes y memoria','Transcripción'].map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')}</select>
 <nav id=layers9 hidden><select id=layer9 aria-label=Capa><option value=visits>Tránsito</option><option value=wait>Filas</option><option value=jam>Bloqueos</option></select></nav>
 <canvas id=map9 width=560 height=380 hidden></canvas><div id=read9></div>
 <details id=settings9><summary>Population Lab · Configurar ensayo</summary>
 <nav><button id=low9>Modesto</button><button id=high9>Alta capacidad</button></nav>
 ${Object.entries(fields).map(([k,[label,...options]])=>'<label>'+label+'<select id="opt'+k+'">'+options.map(v=>'<option value="'+v+'">'+((typeof v==='string'||k==='quality')?dict[v]:v)+'</option>').join('')+'</select></label>').join('')}
 <button class=gold id=reset9>Reiniciar con estos ajustes</button></details>
 <details id=performance9><summary>Benchmark · 2,5 + 12 segundos</summary>
 <nav><button id=measure9>Medir</button><button id=json9>JSON</button><button id=csv9>CSV</button></nav><div id=result9></div></details>
 <nav><button id=save9>Guardar archivo</button><button id=load9>Recuperar</button></nav><input type=file accept=".json,.gz" hidden id=file9>
 <div id=msg9></div><small>Ficción · Sectores independientes</small>
 </article><section><canvas id=scene9></canvas><div class=glass style="top:4%" id=banner9></div><div class=glass style="bottom:4%" id=cap9></div></section>`
 const el=id=>root.querySelector('#'+id),cv=el('scene9'),r=new T.WebGLRenderer({canvas:cv,antialias:true}),cam=new T.PerspectiveCamera(45,1,.03,550)
 let p,focus='free',team=null,paused=false,az=2.91,elv=.62,radius=20,last=0,carry=0,stamp=-1,frame,bench,result,visible=0
 const selected=()=>p.registry.get(+el('who9').value),sector=()=>p.zones[p.state.sector]
 function settings(cfg){for(let k in fields)el('opt'+k).value=cfg[k]}
 function adopt(q){
  p?.dispose();p=q;settings(p.cfg);carry=0;stamp=-1;bench=result=null;el('result9').textContent=''
  r.setPixelRatio([1,.83,.62][p.cfg.quality])
  el('msg9').textContent='';el('who9').replaceChildren(...[...p.registry.values()].map(j=>new Option('S'+(j.region+1)+' · '+j.psy.bio.name+'  #'+j.id,j.id)))
  if(p.state.target!=null)el('who9').value=p.state.target
  focus=p.state.target!=null?'follow':'free';radius=focus==='free'?20:4
  el('settings9').open=false;root.querySelector('article').scrollTop=0
 }
 adopt(population())
 el('low9').onclick=()=>settings({...defaults,quality:2,size:24,full:1,reduced:4})
 el('high9').onclick=()=>settings({...defaults,quality:0,full:12,reduced:12})
 el('reset9').onclick=()=>adopt(population(Object.fromEntries(Object.keys(fields).map(k=>[k,typeof defaults[k]==='number'?+el('opt'+k).value:el('opt'+k).value]))))
 el('exit9').onclick=()=>{cancelAnimationFrame(frame);p.dispose();r.dispose();r.forceContextLoss();root.remove();removeEventListener('keydown',move)}
 root.addEventListener('click',e=>{if(bench&&['stop9','jump9','follow9','free9','group9','load9'].includes(e.target.id)){bench=null;el('result9').textContent='Medición interrumpida por cambio de estado'}},true)
 el('rate9').onchange=()=>{if(bench){bench=null;el('result9').textContent='Velocidad modificada. Vuelve a medir.'}}
 el('stop9').onclick=()=>{paused=!paused;el('stop9').textContent=paused?'Reanudar':'Pausa'}
 el('jump9').onclick=()=>{for(let i=0;i<300;i++)p.step();p.check();stamp=-1}
 el('follow9').onclick=()=>{p.select(selected().id);focus='follow';radius=4;elv=.21;stamp=-1}
 el('free9').onclick=()=>{focus='free';Object.assign(p.state,{target:null,x:0,z:22});radius=20;elv=.62;p.assign()}
 el('group9').onclick=()=>{
   const w=sector(),groups=w.society.groups.filter(g=>g.members.some(id=>id!=null))
   if(!groups.length){el('msg9').textContent='Sin grupos activos en el sector';return}
   team=groups[(groups.findIndex(g=>g.id===team)+1)%groups.length].id
   focus='team';p.state.target=null;radius=12;elv=.6;el('tab9').value=2;el('msg9').textContent=''
 }
 function move(e){
  if(e.target.tagName==='SELECT'||!['w','a','s','d'].includes(e.key))return
  focus='free';p.state.target=null
  let b=az+Math.PI/2*'sawd'.indexOf(e.key)
  p.state.x+=Math.sin(b);p.state.z+=Math.cos(b)
 }
 addEventListener('keydown',move)
 cv.onpointerdown=e=>cv.setPointerCapture(e.pointerId)
 cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)){az-=.006*e.movementX;elv=T.MathUtils.clamp(elv+.006*e.movementY,.08,1.49)}}
 cv.onwheel=e=>radius=T.MathUtils.clamp(radius*Math.exp(e.deltaY*.001),1.5,42)
 el('save9').onclick=async()=>{
   p.check();let b=new Blob([JSON.stringify(p.snapshot())]),zip=typeof CompressionStream!=='undefined'
   if(zip)b=await new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob()
   download('Placilla-poblacion.json'+(zip?'.gz':''),b)
 }
 el('load9').onclick=()=>el('file9').click()
 el('file9').onchange=async e=>{
   let f=e.target.files[0];if(!f)return
   e.target.value=''
   try{
    let d=JSON.parse(await (f.name.endsWith('.gz')?new Response(f.stream().pipeThrough(new DecompressionStream('gzip'))):f).text())
    if(Object.keys(d.cfg).length!==Object.keys(fields).length||!Object.entries(fields).every(([k,v])=>v.slice(1).includes(d.cfg[k])))throw Error()
    const q=population(d.cfg)
    if(!q.restore(d)){q.dispose();throw Error()}
    adopt(q);el('msg9').textContent='Partida recuperada'
   }catch{el('msg9').textContent='Archivo incompatible o dañado'}
 }
 el('measure9').onclick=()=>{
   el('performance9').open=true;el('measure9').scrollIntoView({block:'nearest'})
   if(paused)el('stop9').click()
   el('rate9').value=1
   result=null;bench=measure(p,r,data=>{result=data;bench=null})
 }
 el('json9').onclick=()=>result&&download('benchmark90.json',JSON.stringify(result,null,2))
 el('csv9').onclick=()=>result&&download('benchmark90.csv',Object.keys(result).join(',')+'\n'+Object.values(result).map(v=>'"'+String(v).replaceAll('"','""')+'"').join(','))
 function map(w){
  const g=el('map9').getContext('2d'),layer=el('layer9').value,X=x=>280+21*x,Z=z=>190-21*(z-21)
  g.clearRect(0,0,560,380)
  const max=Math.max(1,...Object.values(w.heat).map(a=>a[layer]))
  for(let [key,c] of Object.entries(w.heat)){
    let [x,z]=key.split(',').map(Number)
    if(!c[layer])continue
    g.fillStyle='rgba(241,125,59,'+Math.sqrt(c[layer]/max)+')'
    g.fillRect(X(x),Z(z+1),20,20)
  }
  g.fillStyle='#bcffec'
  for(let j of w.jobs){g.beginPath();g.arc(X(j.a.u),Z(j.a.v),6,0,Math.PI*2);g.fill()}
  g.font='bold 19px Arial';g.fillStyle='#ffe4b5'
  for(let st of w.stations)g.fillText(st.id,X(st.x),Z(st.z))
  return max
 }
 function panel(){
   const w=sector(),j=selected(),a=[...p.registry.values()],s=p.state,v=+el('tab9').value,u=w.society,
     l=[0,1,2,3].map(i=>a.filter(j=>j.level===i).length),
     sum=f=>p.zones.reduce((n,z)=>n+f(z),0),bio=j.psy.bio,avg=k=>fmt(a.reduce((n,x)=>n+x.n[k],0)*100/a.length),
     counts={}
   for(let x of w.jobs)counts[x.goal||'Sin tarea']=(counts[x.goal||'Sin tarea']||0)+1
   el('banner9').textContent='Sector '+(w.region+1)+' / '+p.zones.length+'　 ·　 '+visible+' en cuadro　 /　 '+a.length+' registrados　 ·　 '+clock(s.time)
   el('numbers9').title='L0 completa, L1 reducida, L2 individual simplificada, L3 agregada';el('numbers9').textContent=l.map((n,i)=>'L'+i+'　'+n).join('   ·   ')
   el('cap9').textContent=w.caption&&w.time<=w.until?w.caption:focus==='follow'?selectedLabel(p.registry.get(s.target)):'Arrastra para girar　·　Rueda para acercar　·　W A S D para mover'
   function selectedLabel(x){return x.psy.bio.name+'　 /　 '+(x.goal||'Entre tareas')+'　 ·　 '+(x.abstract?'En curso':x.stage)}
   el('layers9').hidden=el('map9').hidden=v!==3
   let lines=[]
   if(v===0)lines=[selectedLabel(j),'Sector '+(j.region+1)+' · L'+j.level+' · '+bio.job,'','POBLACIÓN　 /　 '+a.length,'Individual '+(a.length-l[3])+' · Agregada '+l[3],'Ambientales 0 · Exploración conserva 84','Esqueletos residentes '+a.filter(j=>j.a.mesh).length+' · En escena '+w.jobs.length,'Tareas '+sum(z=>z.stats.completed)+' · Fallos '+sum(z=>z.stats.failed),'Bloqueos ≥ 0,5 s　'+s.blocks+' · '+fmt(s.blockedSeconds)+' s','Espera acumulada　'+fmt(s.wait)+' s','Sed '+avg('sed')+' % · Hambre '+avg('hambre')+' %','Cansancio '+avg('cansancio')+' %','Vínculos dirigidos '+sum(z=>z.jobs.reduce((n,j)=>n+Object.keys(j.psy.net.edges).length,0)),'Grupos '+sum(z=>z.society.groups.length)+' · Conversaciones '+sum(z=>z.stats.soc.chats),'','SECTOR '+(w.region+1)+'　 /　 AHORA',...Object.entries(counts).map(([k,n])=>n+'  '+k)]
   if(v===1)lines=[bio.name+' · '+bio.age+' años',bio.origin+' · '+bio.job,bio.story+' · '+bio.family,'Ficción · Semilla '+j.a.p.seed,'','Sector '+(j.region+1)+' · L'+j.level+' · '+(j.goal||'Sin tarea'),'Sed '+fmt(j.n.sed*100)+' % · Ánimo '+fmt(j.psy.mood),'Vínculos '+Object.keys(j.psy.net.edges).length+' · Equipo '+(j.psy.net.group??'—'),'','MEMORIA　 /　 '+j.psy.episodes.length,...j.psy.episodes.slice(0,6).map(e=>clock(e.at)+'  '+e.cause+(e.goal&&!e.cause.includes(e.goal)?' · '+e.goal:''))]
   if(v===2)lines=['SECTOR '+(w.region+1)+'　 /　 '+w.stats.soc.chats+' conversaciones',w.stats.soc.sent+' mensajes · '+w.stats.soc.success+' encargos cumplidos',w.stats.soc.communities+' comunidades detectadas','Entre niveles en la población',s.mixedMail+' mensajes · '+s.mixedTeams+' equipos al completar','','EQUIPOS　 /　 '+u.groups.length,...u.groups.map(g=>(g.id===team?'◆ ':'')+'#'+g.id+' · '+g.members.filter(id=>id!=null).map(id=>p.registry.get(id).psy.bio.name.split(' ')[0]).join(', ')),'','SUCESOS DE FICCIÓN',...u.journal.slice(0,4).map(e=>clock(e.at)+' · '+e.type+'\n'+e.detail)]
   if(v===3)lines=['Puntos verdes · personas ahora','Naranja · hasta '+map(w)+' muestras por m²','Muestreo aprox. 1 s · sector activo','',...w.stations.map(st=>st.id+' '+st.name+' · '+st.uses+' usos · fila '+st.queue.length)]
   if(v===4)lines=['SECTOR '+(w.region+1)+'　 /　 RESERVAS',...Object.entries(w.supply.goods).map(([k,r])=>k+'　'+r.left+' / '+r.capacity+' · '+r.reserved+' en uso\nEntradas '+r.in+' · Consumo '+r.out),'Denegaciones '+w.supply.denied,'Entrega exterior cada 900 s',...w.supply.last.slice(0,3).map(e=>clock(e.at)+' · +'+e.incoming+' '+e.name),'',...w.stations.map(st=>st.name+' · '+(st.owner==null?'Libre':'#'+st.owner))]
   if(v===5)lines=[s.switches+' cambios de nivel',...s.log.slice(0,12).map(e=>clock(e.time)+' · #'+e.id+' · L'+e.from+' → L'+e.to+' · '+(e.goal||'—'))]
   if(v===6)lines=['Acumulado en ms · incluye solapamientos',...Object.entries(costs(p)).map(([k,n])=>k+'　'+fmt(n)),'Heap JS '+(performance.memory?fmt(performance.memory.usedJSHeapSize/1048576)+' MiB':'sin medición'),r.info.render.calls+' llamadas · '+r.info.render.triangles+' triángulos']
   if(v===7)lines=['SECTOR '+(w.region+1)+' · Últimas 30 líneas',...w.transcript.slice(-30).reverse().map(e=>clock(e.at)+' '+e.text)]
   el('read9').textContent=lines.join('\n')
 }
 function draw(t){
  let begin=performance.now(),speed=+el('rate9').value
  if(last&&!paused)carry+=Math.min(.25,(t-last)/1000)*speed
  last=t
  while(carry>=.0999999){p.step();carry-=.1}
  let middle=performance.now(),w=sector(),s=p.state
  if(!w.env){
    w.scene.background=new T.Color(0xcdd3cb);w.scene.fog=new T.Fog(0xcdd3cb,14,55)
    const sun=new T.DirectionalLight(0xffead0,2.1);sun.position.set(-5,7,3)
    w.scene.add(sun,new T.HemisphereLight(0xfff5e5,0xa49783,1.68))
    const seed=randomState();w.env=land(w.scene,()=>{});randomState(seed)
    const circle=new T.CircleGeometry(.29,20),shade=new T.MeshBasicMaterial({color:0x221709,transparent:true,opacity:.24,depthWrite:false})
    for(let j of w.jobs){j.shade=new T.Mesh(circle,shade);j.shade.rotation.x=-Math.PI/2;w.scene.add(j.shade)}
  }
  const width=cv.clientWidth,height=cv.clientHeight
  if(width!==r.getSize(new T.Vector2()).x||height!==r.getSize(new T.Vector2()).y){r.setSize(width,height,false);cam.aspect=width/height;cam.updateProjectionMatrix()}
  if(focus==='follow'){let a=p.registry.get(s.target).a;s.x=a.u;s.z=a.v}
  if(focus==='team'){
    const ids=w.society.groups.find(g=>g.id===team)?.members.filter(id=>id!=null)
    if(ids?.length){s.x=s.z=0;for(let id of ids){let a=p.registry.get(id).a;s.x+=a.u/ids.length;s.z+=a.v/ids.length}}
    else focus='free'
  }
  const center=new T.Vector3(s.x,h(s.x,s.z)+.88,s.z)
  cam.position.setFromSphericalCoords(radius,Math.PI/2-elv,az).add(center);cam.lookAt(center)
  cam.updateMatrixWorld();visible=0
  for(let j of w.jobs){
   let a=j.a
   const d=cam.position.distanceTo(a.root.position)
   const graphic=level(d,p.cfg.quality===2,a.lod)
   if(graphic!==a.lod)setLevel(a,graphic)
   j.shade.position.set(a.u,h(a.u,a.v)+.014,a.v)
   let pt=j.shade.position.clone();pt.y+=.9;pt.project(cam)
   if(Math.max(Math.abs(pt.x),Math.abs(pt.y),Math.abs(pt.z))<=1)visible++
  }
  w.env(w.time,cam,true);r.render(w.scene,cam)
  if(bench)el('result9').textContent=bench(t,visible,performance.now()-middle,middle-begin,speed)+(result?' · '+result.frames+' cuadros · '+result.gpu:'')
  if(stamp<0||t-stamp>=200){panel();stamp=t}
  frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
}
