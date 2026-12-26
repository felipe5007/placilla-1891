import {archive,stamp} from './HumanStorySystem'
import {direct} from './StoryDirector'
import {sources} from './HistoricalReconstructionSystem'
import {reconstruct} from './ReplaySystem'
import {event} from './SocialContinuitySystem'
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const options=arr=>arr.map(([a,b])=>'<option value="'+a+'">'+esc(b)+'</option>').join('')
export function stories(root,$,get,who,follow,pause,adopt,read){
 const bar=document.createElement('div')
 $('controls111').before(bar)
 bar.innerHTML=`<style>
 #atlas #s12{background:#10272a;border:1px solid #436062;padding:10px;margin:9px 0;border-radius:6px}
 #atlas #s12 select{color:#f6ecda;flex:1}
 #atlas #sheet12{position:absolute;inset:0;overflow:auto;color:#223837;background:#f6f1e5;z-index:20;font:15px/1.5 Arial}
 #atlas #sheet12 p{color:#253b36} #atlas #sheet12 h1{position:static;font:40px Georgia;margin:4px 0;letter-spacing:-1px;color:#203a37;text-shadow:none}
 #atlas #sheet12 header{display:flex;justify-content:space-between;align-items:center;padding:20px 4%;background:#183a38;color:#fbedd6}
 #sheet12 b,#sheet12 strong{font-weight:650}
 #atlas #sheet12 small{color:#92522d;font-weight:bold}
 #atlas #sheet12 select,#atlas #sheet12 button{color:#fff;background:#28504d;padding:8px 11px}
 #atlas #sheet12 button:hover{background:#39645d}
 #atlas #sheet12 .paper{padding:2.3% 4%}
 #atlas #sheet12 .columns{display:grid;grid-template-columns:minmax(205px,30%) 1fr;gap:4%;margin-top:20px}
 #atlas #sheet12 .pick{width:100%;text-align:left;background:transparent;color:#203a37;border:0;border-bottom:1px solid #cec5b4;border-radius:0;padding:12px 10px}
 #atlas #sheet12 .active{background:#e5ddc9;border-left:4px solid #994e2e}
 #atlas #sheet12 .row12{border-left:1px solid #c8b896;padding:8px 14px;margin:5px 0;overflow-wrap:anywhere}
 #atlas #sheet12 .row12 button{background:transparent;border:1px solid #858d79;color:#24423f;padding:4px 8px}
 #atlas #sheet12 .row12 button:hover{background:#e8dfce}
 #atlas #sheet12 h3{font:25px Georgia;margin:6px 0;color:#1c3935}
 #atlas #sheet12 details{margin:10px 0}
 #atlas #sheet12 summary{color:#834021}
 #atlas #sheet12 a{color:#28504d}
 #atlas #sheet12 input{color:#243b37;background:white;width:90px}
 #atlas #sheet12 #items12{max-height:64vh;overflow:auto}
 #atlas #caption12{white-space:pre-line;background:#102626ed;border-left:4px solid #eac68a;position:absolute;left:4%;right:4%;bottom:3%;padding:13px 18px;line-height:1.5;color:white;pointer-events:none;font-size:16px}
 #atlas #doc12{position:absolute;inset:0;z-index:23;display:grid;place-content:center;background:#112927e8;color:white;font:23px Georgia}
 #atlas #doc12 button{justify-self:center;margin:20px;color:white}
 #atlas #stamp12{font-size:12px;color:#ffd49a}
 #atlas #s12 button{color:white}
 #atlas #s12 .primary10{color:#142c2a}
 @media(max-width:700px){#atlas #sheet12 .columns{grid-template-columns:1fr}#atlas #sheet12 #items12{max-height:25vh}}
 </style>
 <div id=s12><small>CRÓNICAS　 /　 FICCIÓN EMERGENTE</small>
 <nav><button id=open12 class=primary10>Story Atlas</button><button id=sample12>Ver semana</button><button id=docbtn12>Documental</button></nav>
 <nav><select id=mode12 aria-label=Modalidad>${options(['Sociedad autónoma','Vida de un personaje','Historias de una comunidad','Responsabilidades compartidas','Observador cinematográfico','Exploración multidía','Reconstrucción de acontecimientos','Modo documental'].map((v,i)=>[i,v]))}</select></nav>
 <nav><select id=cam12 aria-label=Plano>${options([['auto','Dirección automática'],['','Libre · sin dirección'],['first','Primera persona'],['follow','Tercera persona'],['eye','Altura de los ojos'],['sky','Ambiental'],['wide','General'],['mid','Plano medio'],['face','Primer plano'],['pair','Conversación']])}</select></nav>
 <nav><button id=presence12>Observador invisible</button><button hidden id=greet12>Saludar</button></nav>
 <div id=stamp12></div><nav id=backbar12 hidden><button id=back12>Volver a la partida</button><button id=next12>Siguiente hito</button></nav></div>`
 const sheet=document.createElement('div');sheet.id='sheet12';sheet.hidden=true;root.append(sheet)
 const cap=document.createElement('div');cap.id='caption12';$('bottom10').after(cap)
 const wait=document.createElement('div');wait.id='doc12';wait.hidden=true;root.append(wait)
 let a,sel,focusEvent,main,shot,participant=false,token=0,sequence=[],idx=0,cur,view,cache,sub='',until=0,heard,docTimer
 const status=t=>$('stamp12').textContent=t
 const names=s=>s.people.map(i=>esc(cur.jobs[i].name)).join(' y ')
 function index(){
   cur=get()
   if(cur!==cache||view!==cur.life.serial){const t=performance.now();a=archive(cur);cache=cur;view=cur.life.serial;cur.costs.index=(cur.costs.index||0)+performance.now()-t}
 }
 function rank(filter=()=>true,n=14){
  const t=performance.now(),p=direct(a,cur,n,filter)
  cur.costs.director=(cur.costs.director||0)+performance.now()-t
  return p
 }
 function open(filter='rank',person=who().id){
  pause();index();sheet.hidden=false;sheet.scrollTop=0
  sheet.innerHTML=`<header><b>PLACILLA　 /　 STORY ATLAS</b><span>${stamp(cur.time)}　 ·　 ${cur.jobs.length} vidas ficticias</span><button id=x12>Volver al mundo　×</button></header>
  <div class=paper><small>ARCHIVO DE LA SIMULACIÓN　 /　 SEMILLA ${cur.seed}</small><h1>Historias del campamento</h1>
  <div>${a.list.length.toLocaleString('es-CL')} registros · ${a.stories.length} líneas de historia · El título es una interpretación. Cada hito conserva su registro.</div>
  <nav><select id=filter12 aria-label=Filtro>${options([['rank','Selección del director'],['person','Vida individual'],['area','Comunidad'],['C','Entregas compartidas'],['A','Responsabilidades'],['R','Relaciones'],['Abierta','Abiertas'],['Cerrada','Cerradas'],['Interrumpida','Interrumpidas'],['log','Cronología personal']])}</select>
  <select id=actor12 aria-label=Protagonista>${options(cur.jobs.map(j=>[j.id,j.name]))}</select><select id=area12 aria-label=Comunidad>${options(cur.regions.map(r=>[r.id,r.name]))}</select>
  <label>Registro <input id=ref12 type=number min=1></label><button id=find12>Localizar</button><button id=sources12>Contexto histórico</button></nav>
  <div class=columns><div id=items12></div><div id=article12></div></div></div>`
  $('actor12').value=person;$('filter12').value=filter;$('area12').value=cur.jobs[person].home
  $('x12').onclick=()=>sheet.hidden=true
  $('find12').onclick=()=>inspect(+$('ref12').value)
  $('sources12').onclick=()=>{$('article12').innerHTML='<small>CLASIFICACIÓN DE EVIDENCIA</small><h3>Chile, 1891</h3>Hecho histórico documentado · F2<br>Contexto histórico respaldado · F1<br>Reconstrucción interpretativa · geografía y puesta en escena<br>Personaje ficticio · los habitantes del laboratorio<br>Acontecimiento emergente ficticio · los registros de esta partida'+sources.map(s=>'<p><a target=_blank rel=noopener href="'+s.url+'">'+esc(s.id+' · '+s.title)+'</a><br>'+esc(s.excerpt)+' '+esc(s.limit)+'</p>').join('')}
  $('actor12').onchange=()=>{if($('filter12').value!=='log')$('filter12').value='person';refresh()}
  $('area12').onchange=()=>{$('filter12').value='area';refresh()}
  $('filter12').onchange=refresh;refresh()
 }
 function refresh(){
  const f=$('filter12').value,p=+$('actor12').value,r=+$('area12').value
  const all=f==='log'?(a.persons.get(p)||[]).map(e=>({id:'E'+e.id,first:e,last:e,seq:[e],people:[p],title:e.kind,state:stamp(e.at)})):f==='rank'?rank():a.stories.filter(s=>f==='person'?s.people.includes(p):f==='area'?s.seq.some(e=>e.region===r):s.type===f||s.state===f)
  $('items12').innerHTML='<small>'+all.length+' EN ESTA VISTA</small>'
  let off=0
  function more(){
   $('more12')?.remove()
   for(const s of all.slice(off,off+45)){
    const b=document.createElement('button');b.className='pick';b.dataset.story=s.id
    b.innerHTML='<small>'+s.id+'　·　'+s.state+'</small><br><b>'+names(s)+'</b><br>'+esc(s.title)
    b.onclick=()=>{sheet.querySelector('.active')?.classList.remove('active');b.classList.add('active');article(s)}
    $('items12').append(b)
   }
   off+=45
   if(off<all.length){const b=document.createElement('button');b.id='more12';b.textContent='Ver más';b.onclick=more;$('items12').append(b)}
  }
  more()
  if(all.length)$('items12').querySelector('.pick').click()
  else $('article12').innerHTML='<h3>Sin casos en este corte</h3>Prueba otra categoría o avanza el tiempo. La semana guardada se abre desde «Ver semana».'
 }
 function record(e){
  return `<div class=row12><small>${stamp(e.at)}　 /　 ${esc(cur.regions[e.region]?.name||'En ruta')}　 /　 #${e.id}</small><br>
  <b>${esc(cur.jobs[e.actor].name)} · ${esc(e.kind)}</b><br>${esc(e.text)}<br>
  ${e.words?'<p style="white-space:pre-line">'+esc(e.words)+'</p>':''}
  ${e.from?'<button data-ref="'+e.from+'">← #'+e.from+'</button> ':''}
  <button data-ref="${e.id}">Evidencia</button> <button data-play="${e.id}">Ver en 3D</button>
  ${(a.next.get(e.id)||[]).map(k=>'<button data-ref="'+k.id+'">→ #'+k.id+'</button>').join(' ')}</div>`
 }
 function synopsis(s){
  const f=s.first,l=s.last,who=e=>esc(cur.jobs[e.actor].name),where=e=>esc(cur.regions[e.region]?.name)
  const cite=e=>'<button style="padding:2px 6px" data-ref="'+e.id+'">#'+e.id+'</button>'
  const cargo=f.cargo
  if(s.type==='C')return esc(cur.jobs[cargo.by].name)+' transportó '+cargo.n+' unidades de '+esc(cargo.g)+' desde '+esc(cur.regions[cargo.from].name)+' hasta '+where(f)+'. '+esc(cur.jobs[cargo.helper].name)+' participó en la recepción. '+cite(f)+' '+cite(l)
  if(s.type==='A')return who(f)+' · '+where(f)+' · '+esc(f.text)+' '+cite(f)+(s.seq.length>1?' El último registro dice «'+esc(l.text)+'». '+cite(l):' Sigue pendiente en este corte.')
  if(s.type==='R'){
   const meet=s.seq.findLast(e=>e.kind==='Reencuentro'),earlier=meet&&s.seq.findLast(e=>e.actor===meet.actor&&e.at<meet.at&&e.words)
   const recall=s.seq.findLast(e=>e.kind==='Recuperación')
   return (earlier?'Entre el encuentro en '+where(earlier)+' '+cite(earlier)+' y el reencuentro en '+where(meet)+' '+cite(meet)+' transcurrieron '+Math.floor((meet.at-earlier.at)/3600)+' horas completas. ':'')+(recall?who(recall)+' recuperó un antecedente del vínculo durante la interacción. '+cite(recall):'')+' La relación permanece en observación.'
  }
  return ''
 }
 function article(s){
  sheet.scrollTop=0
  sel=s
  $('article12').innerHTML=`<small>LECTURA NARRATIVA　 /　 ${s.state.toUpperCase()}</small><h3>${names(s)}</h3>${esc(s.title)} · ${s.seq.length} registros · ${s.links||0} enlaces internos
  <p style="font:19px/1.45 Georgia;color:#28504d">${synopsis(s)}</p><nav><button id=play12>Documental de esta historia</button><button id=watch12>Acompañar ahora</button></nav>
  ${s.parts?'<details><summary>Selección · '+s.score.toFixed(2)+' puntos</summary>'+Object.entries(s.parts).map(([k,v])=>k+' '+v.toFixed(2)).join(' · ')+'</details>':''}
  <p>Una referencia muestra continuidad de registro. Una preferencia puede contribuir sin decidir el resultado.</p>${s.seq.map(record).join('')}`
  $('watch12').onclick=()=>{follow(s.people[0]);sheet.hidden=true;$('cam12').value='auto'}
  $('play12').onclick=()=>documentary(s)
 }
 function inspect(id){
  sheet.scrollTop=0
  const e=a.by.get(id)
  if(!e){$('article12').textContent='Registro fuera del archivo activo.';return}
  const related=a.stories.filter(s=>s.seq.some(p=>p.id===id))
  $('article12').innerHTML='<button id=ret12>← Historia</button><h3>Explorador de consecuencias</h3>'+record(e)+
   '<p>Coordenadas '+e.x+' / '+e.z+' · Actividad previa '+esc(e.previous)+' · Objetivo '+esc(e.goal||'sin seleccionar')+'</p><p>Hambre, sed, cansancio y deber · '+esc(e.needs.join(' / '))+'</p><p>Sin testigos adicionales acreditados. Los mensajes adjuntos, si existen, describen suministros.</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(JSON.stringify(e,null,2))+'</pre>'+related.map(s=>'<button data-link="'+s.id+'">'+s.id+' · '+esc(s.title)+'</button>').join(' ')
  $('ret12').onclick=()=>sel?article(sel):refresh()
 }
 sheet.onclick=e=>{
  const d=e.target.dataset
  if(d.ref)inspect(+d.ref)
  if(d.play){sequence=[a.by.get(+d.play)];idx=0;play(sequence[0])}
  if(d.link)article(a.stories.find(s=>s.id===d.link))
 }
 function documentary(s){
  if(!s){status('Aún no hay historias. Abre «Ver semana» o avanza una jornada.');return}
  const unique=s.seq.filter((e,i,l)=>!i||l[i-1].at!==e.at)
  sequence=unique.length<=5?unique:[unique[0],unique[1],unique[Math.floor(unique.length/2)],unique.at(-2),unique.at(-1)]
  idx=0;play(sequence[0])
 }
 async function play(e){
  pause();clearTimeout(docTimer);const t=++token
  if(!main)main={w:get(),person:who().id,cam:$('cam12').value}
  const origin=main.w
  sheet.hidden=true;wait.hidden=false
  wait.innerHTML='<div>Reconstrucción en una copia · '+stamp(e.at)+'</div><p id=percent12></p><button id=cancel12>Cancelar</button>'
  $('cancel12').onclick=back
  try{
   const r=await reconstruct(origin,e,q=>$('percent12').textContent=Math.floor(q*100)+' % · reloj principal detenido',()=>token!==t||!root.isConnected)
   if(!r||token!==t)return
   if(!r.equal){back();status('No coincide el evento al repetir la semilla. Consulta el registro.');return}
   adopt(r.sim);follow(e.actor);$('cam12').value=e.peer!=null?'pair':'mid';shot=e
   $('backbar12').hidden=false;$('next12').hidden=idx+1>=sequence.length
   status('COPIA · Hito '+(idx+1)+' de '+sequence.length+' · #'+e.id+' verificado · imagen aproximada')
   wait.hidden=true
   if(idx+1<sequence.length)docTimer=setTimeout(()=>{if(root.isConnected&&main&&t===token)play(sequence[++idx])},8500)
  }catch(err){back();status('No fue posible verificar el evento · '+err.message)}
 }
 function back(){
  token++;clearTimeout(docTimer);wait.hidden=true;shot=null
  if(main){const old=main;main=null;pause();adopt(old.w,true);$('person10').value=old.person;$('cam12').value=old.cam}
  $('backbar12').hidden=true;status('Partida principal · en pausa')
 }
 $('back12').onclick=back
 $('next12').onclick=()=>{if(idx+1<sequence.length)play(sequence[++idx])}
 $('open12').onclick=()=>open()
 $('sample12').onclick=async()=>{
  pause()
  if(get().time>0&&!confirm('¿Abrir la semana de ejemplo en lugar de la partida actual? Guarda antes de continuar.'))return
  const raw=atob('STORYWEEK')
  const sample=await read(new File([Uint8Array.from(raw,c=>c.charCodeAt(0))],'semana.gz'))
  adopt(sample);open()
 }
 $('week111').onclick=$('sample12').onclick
 $('docbtn12').onclick=()=>{index();documentary(rank(s=>s.type==='A'&&s.seq.length>2,1)[0]||rank(()=>true,1)[0])}
 $('mode12').onchange=()=>{
  const k=+$('mode12').value
  if(k===0){$('all10').click();$('cam12').value=''}
  else if(k===1){follow(who().id);$('cam12').value='auto';$('view10').value=7}
  else if(k===4){$('cam12').value='auto';follow(who().id)}
  else if(k===7)$('docbtn12').click()
  else open(({2:'area',3:'C',5:'log',6:'rank'})[k])
 }
 $('presence12').onclick=()=>{participant=!participant;$('presence12').textContent=participant?'Participante · visita':'Observador invisible';$('greet12').hidden=!participant}
 $('greet12').onclick=()=>{
  const w=get(),j=who()
  if(!participant||j.trip||j.goal==='Sueño'||j.partner!=null||w.time-(j.lastVisitor??-1000)<300){status('No disponible para conversar ahora.');return}
  j.lastVisitor=w.time;w.feel(j,'Saludo de visitante',.18)
  const text='Visitante · Buen día.\n'+j.name+' · '+(j.n.sed>.7?'Ando buscando agua.':j.life.task?.state==='pendiente'?'Tengo trabajo pendiente.':'Buen día.')
  event(w,j,'Visita',text);w.dialog.push({at:w.time,who:[j.id],topics:['visita'],text});status('Visita registrada · efecto en el ánimo')
 }
 root.addEventListener('click',e=>{
  if(!main)return
  if(['back12','next12','cancel12','follow10'].includes(e.target.id))return
  if(e.target.id==='exit10'){back();return}
  if(e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation();status('Copia aislada · primero vuelve a la partida.')}
 },true)
 return {get peer(){return shot?.peer},frame(w,j,mode){
  const msg=w.dialog.slice(-16).findLast(m=>m.who.includes(j.id)&&w.time-m.at<=60)
  if(msg&&heard!==msg){heard=msg;sub=msg.who.includes(j.id)?msg.text:'';until=performance.now()+7000}
  $('bottom10').hidden=!!mode||!!shot;cap.hidden=!$('bottom10').hidden
  const txt=(shot?'RECONSTRUCCIÓN　 /　 '+stamp(shot.at)+'　·　#'+shot.id+'　·　':'')+j.name+'　 /　 '+(w.regions[j.region]?.name||'En ruta')+'　 ·　 '+j.psy.bio.job+'　 ·　 Ficción\n'+(shot?shot.text+(shot.words?'\n'+shot.words:''):performance.now()<until&&msg?.who.includes(j.id)&&sub||[j.goal||'Disponible',j.partner!=null?'con '+w.jobs[j.partner].name:'',j.day.inside?'Interior':'',j.life.task?.state==='pendiente'?'Taller pendiente':''].filter(Boolean).join(' · '))
  if(cap.textContent!==txt)cap.textContent=txt
 },get mode(){return $('cam12').value}}
}
