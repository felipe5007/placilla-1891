import {graph} from './HumanLifeContinuitySystem'
const time=s=>Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min'
const label=t=>'J'+(1+Math.floor(Math.max(0,t-1)/86400))+' · '+String((Math.floor(t/3600)+8)%24).padStart(2,'0')+'∶'+String(Math.floor(t/60)%60).padStart(2,'0')
const grades=['Desconocido','Visto','Superficial','Habitual','Colaborador','Significativo','Consolidado']
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const tag=(a,b)=>'<div class=tag111><small>'+safe(a)+'</small><br><strong>'+safe(b)+'</strong></div>'
const fact=(a,b)=>'<div class=line111><span>'+safe(a)+'</span><b>'+safe(b)+'</b></div>'
const bars=d=>Object.entries(d.seconds).sort((a,b)=>b[1]-a[1]).map(([k,s])=>fact(k,time(s))+'<i style="width:'+s/864+'%"></i>').join('')
const opt=(v,k)=>'<option value="'+v+'">'+safe(k)+'</option>'
export function atlas(root,el,get,inspect,follow,readSample){
 const wrap=document.createElement('div');wrap.id='folio111';root.append(wrap);wrap.hidden=true
 let mode=0,day=-1,other=1,ref=null
 wrap.innerHTML=`<style>
 #folio111{position:absolute;inset:4% 4% 4% 4%;padding:2% 3%;background:#f7f1e4;color:#232e2b;overflow:auto;z-index:6;border-radius:6px;box-shadow:0 13px 52px #000b;border-top:5px solid #b46539}
 #folio111 h2{font:2.15em Georgia;color:#253d3b;margin:6px 0}#folio111 h3{font:1.48em Georgia;color:#7c4129;margin:14px 0 9px}
 #folio111 small{color:#804425;letter-spacing:1.2px;font-size:.8em}#folio111 button,#folio111 select{color:white;padding:8px 11px}
 #folio111 .sel111{background:#ad512b}#folio111 .col111{display:grid;grid-template-columns:1fr 1fr;gap:4%}
 #folio111 .line111{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:5px 0;border-bottom:1px solid #d5cebe}#folio111 .line111 b{text-align:right;font-weight:500}
 #folio111 i{display:block;background:#3d786e;height:5px;margin-top:-3px}
 #folio111 .tag111{background:#e9e1cf;padding:9px 12px;flex:1}#folio111 strong{font:1.3em Georgia}#folio111 .strip111{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}
 #folio111 svg{width:100%;height:auto;max-height:290px;background:#153033;border-radius:6px}
 #atlas.hc #folio111{background:white;color:black}
 @media(max-width:760px){#folio111 .col111{display:block}#folio111{inset:1%}}
 </style><button id=back111 style="float:right">Cerrar ×</button><small>PLACILLA　 /　 NPC LIFE OBSERVER　 ·　 FICCIÓN</small><h2>Human Life Atlas</h2><nav id=filters111></nav><nav id=pages111></nav><div id=content111></div>`
 const tabs=['Jornada','Diario','Agenda','Red social','Comparar','Despensa','Causas']
 function show(k=0){
  mode=k;inspect.clean();wrap.hidden=false;wrap.scrollTop=0
  const w=get(),j=w.jobs[+el('person10').value],a=j.life,L=w.life
  const choices=w.jobs.map(x=>opt(x.id,x.name)).join('')
  if(day>L.days.length||day>0&&!a.days.some(x=>x.day===day))day=-1
  if(other===j.id||!w.jobs[other])other=(j.id+1)%w.size
  const d=a.days.find(x=>x.day===day)||a.today
  const lg=day===0?L.graphs[0]:day===-1?graph(w):L.graphs[day]
  const info=L.days[day-1]
  const mine=lg.edges.filter(e=>e[0]===j.id)
  el('filters111').innerHTML='<select aria-label="Persona" id=actor111>'+choices+'</select><select aria-label="Día" id=date111>'+opt(-1,'En curso · J'+(1+L.days.length))+(mode===3?opt(0,'Estado inicial'):'')+a.days.map(x=>opt(x.day,'Jornada '+x.day)).join('')+'</select><button id=look111>Seguir en 3D</button><span>Semilla '+w.seed+' · '+w.size+' personas · '+safe(w.scenario)+'</span>'
  const pick=el('actor111'),date=el('date111')
  pick.value=j.id;date.value=day
  pick.onchange=()=>{el('person10').value=pick.value;show(mode)}
  date.onchange=()=>{day=+date.value;show(mode)}
  el('look111').onclick=()=>{wrap.hidden=true;follow(j.id)}
  el('pages111').innerHTML=tabs.map((t,i)=>'<button data-i="'+i+'" class="'+(i===mode?'sel111':'')+'">'+t+'</button>').join('')
  for(let btn of el('pages111').children)btn.onclick=()=>{if(day===0&&+btn.dataset.i!==3)day=-1;show(+btn.dataset.i)}
  let s='',bio=j.psy.bio
  const log=day===-1?a.log:d.log||[]
  const events=ls=>ls.slice().reverse().map(e=>fact(label(e.at)+' · '+e.kind,e.text+'  #'+e.id+(e.from?' ← '+e.from:''))).join('')||'Sin registros en este período.'
  function profile(x,t){
   return '<h3>'+safe(x.name)+'</h3>'+fact('Oficio',x.psy.bio.job)+fact('Viajes · faenas domésticas',t.visits+' · '+t.chores)+fact('Recuerdos · reencuentros',t.recalled+' · '+t.returns)+fact('Metas cumplidas',t.completed)+fact('Preferencia de oficio',Number(t.after?.preference??x.psy.learn.Oficio?.value??0).toFixed(2))+bars(t)
  }
  if(mode===0)s='<div class=strip111>'+tag('Sueño',time(d.seconds.Sueño||0))+tag('Oficio',time(d.seconds.Oficio||0))+tag('Trayectos',d.visits)+tag('Reencuentros',d.returns)+'</div><div class=col111><div><h3>'+safe(j.name)+' · '+bio.age+'</h3>'+safe(bio.origin+' · '+bio.job+'. '+bio.story+'. '+bio.family+'.')+fact('Residencia',w.regions[d.after?.home??j.home].name)+fact('Ubicación actual',w.regions[j.region]?.name||'En camino')+fact('Ánimo al comenzar',d.physical.mood.toFixed(3))+fact('Ánimo al cierre o ahora',(d.after?.mood??j.psy.mood).toFixed(3))+fact('Accesos al interior',d.entries)+fact('Actividades terminadas',d.actions)+fact('Percepciones simultáneas',d.secondary)+'<h3>Pausas</h3>'+Object.entries(d.pauses).map(([k,v])=>fact(k,time(v))).join('')+'</div><div><h3>Distribución de tiempo</h3>'+bars(d)+'</div></div>'
  if(mode===0)s+='<h3>Recursos y memoria</h3>'+fact('Comidas registradas',log.filter(e=>e.kind==='Actividad'&&e.text.startsWith('Comer')).length)+fact('Tandas de cocina',L.batches.filter(z=>z.person===j.id&&Math.ceil(z.at/86400)===(day===-1?L.days.length+1:day)&&z.made).length)+fact('Consultas sociales',d.recalled)+fact('Necesidad elevada de agua',time(d.thirsty))+fact('Hambre elevada',time(d.hungry))
  if(mode===1)s='<h3>Experiencias de '+safe(j.name)+'</h3>'+events(log)
  if(mode===2)s='<h3>Responsabilidades · estado actual</h3>'+fact('Oficio',a.task?.g||j.day.job)+fact('Carga comprometida',j.pledge?.why||'Ninguna')+fact('Pendientes al corte elegido',d.pending?.length??a.agenda.filter(q=>q.state==='pendiente').length)+a.agenda.map(q=>fact(label(q.created)+' · '+q.g+' · '+q.source,q.condition+' · prioridad '+q.priority+' · '+(q.result||q.state)+' · '+(q.at?label(q.at):'vence '+label(q.expires)))).join('')+'<h3>Decisiones en el período</h3>'+events(log.filter(e=>['Agenda','Aplazamiento','Proyecto','Resultado','Vencimiento'].includes(e.kind)))
  if(mode===3){
   const prior=L.graphs[Math.max(0,day===-1?L.days.length:day-1)]
   const gr=mine.sort((x,y)=>y[3]-x[3]),top=gr.slice(0,14)
   let svg='<svg viewBox="0 0 480 270" role="img" aria-label="Contactos más familiares">'
   top.forEach((e,i)=>{let angle=i*Math.PI*2/top.length,u=240+165*Math.cos(angle),v=135+108*Math.sin(angle)
    svg+='<path stroke="'+(e[7]?'#e29a63':'#90d3bf')+'" stroke-width="'+(.5+e[3]*5)+'" d="M240 135 L'+u+' '+v+'"/><circle cx="'+u+'" cy="'+v+'" r="13" fill="#f8e7c2"/><text text-anchor="middle" x="'+u+'" y="'+(v+4)+'">'+e[1]+'</text>'})
   svg+='<circle cx="240" cy="135" r="19" fill="#db995e"/><text text-anchor="middle" x="240" y="140">'+j.id+'</text></svg>'
   s='<div class=col111><div><h3>'+safe(j.name)+' · '+gr.length+' contactos</h3>'+svg+'Máximo 14 en el dibujo. Grosor por familiaridad. Color cobre para otra residencia.'+lg.bins.map((n,i)=>fact('Población · '+grades[i],n)).join('')+'</div><div><h3>Vínculos dirigidos</h3>'+gr.map(e=>{
    const before=prior.edges.find(v=>v[0]===e[0]&&v[1]===e[1])
    return fact('#'+e[1]+' '+w.jobs[e[1]].name+' · '+(e[8]?'previo':'emergente'),grades[e[2]]+(before?e[2]>before[2]?' ↑':e[2]<before[2]?' ↓':'':' · nuevo')+' · confianza '+e[4]+' · '+e[5]+' colaboraciones · '+e[6]+' reencuentros')
   }).join('')+'</div></div>'
  }
  if(mode===3){
   const groups=w.regions.map(r=>[r.name,mine.filter(e=>w.jobs[e[1]].family===r.id).length])
   s+='<h3>Contactos por comunidad de origen</h3>'+groups.map(([k,n])=>fact(k,n)).join('')
  }
  if(mode===4){
   let b=w.jobs[other],db=b.life.days.find(x=>x.day===day)||b.life.today
   const alt=ref?.jobs[other],dx=alt?.life.days.find(x=>x.day===day)
   s='<nav><select id=twin111 aria-label="Comparar con">'+choices+'</select><button id=alt111>Comparar otra partida</button><input hidden id=ref111 type=file accept=".gz,.json"><span id=refmsg111></span></nav>'+(ref?'Segunda partida · semilla '+ref.seed+(dx?'':' · elige un día cerrado común'):'Misma partida y período')+'<div class=col111><div>'+profile(j,d)+'</div><div>'+(!ref?profile(b,db):dx?profile(alt,dx):'')+'</div></div>'
  }
  if(mode===5){
   s='<h3>Balance mundial · '+(info?'jornada '+day:'existencias actuales')+'</h3>'
   if(info)s+=info.balances.map(z=>fact(z.g,'Inicio '+z.start+' · entradas '+z.external+' · cocina '+z.produced+' · uso '+z.used+' · final '+z.end+' · diferencia '+z.diff)).join('')
   s+=(info?.supply||w.regions.map(r=>({name:r.name,dry:r.dry,ready:r.goods.Comer.left,empty:r.house.empty,care:r.house.care}))).map(z=>fact(z.name,z.ready+' raciones · '+z.dry+' secas · '+time(z.empty)+' sin ración libre · '+z.care+' mejoras acumuladas')).join('')
   s+='<h3>Tandas de cocina</h3>'+L.batches.filter(b=>Math.ceil(b.at/86400)===(day===-1?L.days.length+1:day)).map(b=>fact(label(b.at)+' · '+w.jobs[b.person].name,w.regions[b.region].name+' · '+b.dry+' secas + '+b.water+' agua → '+b.made+' preparadas')).join('')
  }
  if(mode===6){
   const eventsById=new Map(w.jobs.flatMap(x=>[...x.life.days.flatMap(d=>d.log),...x.life.log]).map(x=>[x.id,x]))
   s='<h3>Dependencias explícitas</h3>Se muestra la experiencia consultada y el resultado que la referencia. Una preferencia puede contribuir junto a otros factores.'
   s+=log.filter(e=>e.from).map(e=>{let p=eventsById.get(e.from);return fact('#'+e.from+' · '+(p?.text||'Anterior a la ventana'),'→ #'+e.id+' · '+e.text)}).join('')||'<br>Sin dependencias en esta jornada.'
  }
  el('content111').innerHTML=s
  if(mode===4){
   el('twin111').value=other;el('twin111').onchange=e=>{other=+e.target.value;show(4)}
   if(ref)el('alt111').textContent='Volver a esta partida';el('alt111').onclick=()=>{if(ref){ref=null;show(4)}else el('ref111').click()}
   el('ref111').onchange=async e=>{try{ref=await readSample(e.target.files[0]);show(4)}catch{el('refmsg111').textContent='Archivo incompatible'}}
  }
 }
 el('back111').onclick=()=>wrap.hidden=true
 return ()=>{day=get().life.days.length||-1;show()}
}
