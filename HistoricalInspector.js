import {sources,evidence,classes,wardrobe} from './HistoricalReconstructionSystem'
import {degree} from './HumanTimeCalibrationSystem'
export function inspector(root,el,get,look,person,initial){
 const pane=document.createElement('div');pane.id='hist11'
 el('field10').after(pane)
 const menu=document.createElement('nav')
 menu.innerHTML=`<button class=primary10 id=gallery11>Galería</button><button id=inspect11>Inspector</button><button id=muse11>Museo</button><button id=archive11>Fuentes</button><button id=talk11>Diálogos</button><button id=plus11>+30 min</button><button id=type11>A+</button><button id=dark11>Contraste</button>
 <style>#hist11{position:absolute;right:3%;top:14%;width:min(395px,80%);max-height:70%;overflow:auto;padding:20px;background:#f4e9d2;color:#30271f;box-shadow:0 10px 38px #0006;border-top:4px solid #bc653d;line-height:1.5}
 #hist11 h2{color:#613420;font-size:1.8em;margin:12px 0}#hist11 a{color:#23524e;text-decoration:underline}#hist11 p{color:#30271f;font-size:1em;margin:9px 0 16px}#hist11 details{border-color:#997652}#hist11 summary{color:#704229}
 #hist11 select,#hist11 button{color:#fff}#hist11 b{color:#784224}
 #atlas.hc #side10,#atlas.hc .plate10{background:black;color:white}#atlas.hc #hist11{background:white;color:black}
 #atlas.big,#atlas.big button,#atlas.big select{font-size:18px}
 #atlas #bottom10{white-space:pre-line}
 #atlas #hist11.photo11{width:min(300px,43%);top:16%;right:2%}
 #atlas #map10{max-height:166px}
 </style>`
 el('map10').before(menu)
 pane.hidden=true
 const clean=()=>{pane.hidden=true;get().before=false;look('off')}
 el('type11').onclick=()=>root.classList.toggle('big')
 el('dark11').onclick=()=>root.classList.toggle('hc')
 function card(f){return `<p><b>${f.id} · ${f.title}</b><br>${f.author} · ${f.date}<br>${f.type}</p>${f.excerpt}<p>${f.limit}</p>Confianza · ${f.confidence}<br>${f.rights}<p><a rel="noopener" target="_blank" href="${f.url}">Abrir referencia ↗</a></p><b>En la escena</b> · ${f.items.map(k=>evidence[k-1].name).join(' / ')}`}
 function open(title,html){
  pane.className='';pane.hidden=false;pane.innerHTML='<button id=hide11 style="float:right">Cerrar ×</button><b>PLACILLA　/　1891</b><h2>'+title+'</h2>'+html
  pane.scrollTop=0;el('hide11').onclick=clean
 }
 function choose(title,arr,render,i){
  open(title,'<select id=select11 aria-label="Elemento">'+arr.map((s,k)=>'<option value="'+k+'">'+s+'</option>').join('')+'</select><div id=item11></div>')
  const a=el('select11');a.value=i;a.onchange=()=>{el('item11').innerHTML=render(+a.value);pane.scrollTop=0};a.onchange()
 }
 function museum(i=0,inspect=false){
  clean()
  choose(inspect?'Historical Inspector':'Museo documental',evidence.map(a=>a.name),k=>{
   const a=evidence[k]
   if(inspect)look([3,6,7,12,13,15,16].includes(k)?k:'off')
   return '<p><b>'+classes[a.level.charCodeAt(0)-65]+'</b></p>'+a.note+a.refs.map(id=>card(sources.find(f=>f.id===id))).join('')
  },i)
 }
 el('muse11').onclick=()=>museum()
 el('archive11').onclick=()=>{clean();choose('Archivo de fuentes',sources.map(f=>f.id+' · '+f.title),i=>card(sources[i]),0)}
 el('inspect11').onclick=()=>museum(({Cocina:3,Sueño:6,Reposo:6,Oficio:4,Transporte:12})[person().goal]??6,true)
 el('gallery11').onclick=()=>{
  clean()
  const j=person(),b=j.psy.bio
  look('portrait')
  open('Galería histórica',`<b>${j.name} · ${b.age} años</b><br>Ficción · ${b.origin} · ${b.job}<p>${b.story}. Actualmente ${b.family}.</p>
  <button id=before11>Ver ropa V0.10</button><p id=dress11></p>
  <details><summary>Referencias y límites</summary>${card(sources[6])}${card(sources[13])}</details>`)
  pane.className='photo11'
  const refresh=()=>{el('before11').textContent=get().before?'Ver ropa V0.11':'Ver ropa V0.10';el('dress11').textContent=get().before?'Indumentaria base · mismo personaje y postura.':wardrobe(j)+' · '+(wardrobe(j).includes('Manta')?'B · Paño listado, F7':'C · Cuero o tela de labor, F7 y F14')+'. Corte y color interpretativos.'}
  refresh();el('before11').onclick=()=>{get().before=!get().before;refresh()}
 }
 el('talk11').onclick=()=>{
  clean();const d=get().dialog
  open('Conversaciones','Ficción · registro al abrir · segundos simulados<div id=lines11 style="white-space:pre-line"></div>')
  el('lines11').textContent=d.length?d.slice().reverse().map(x=>'\n\n+'+x.at+' s\n'+x.text).join(''):'\nAún no hay encuentros completados.'
 }
 if(initial==='museum')museum()
 return {clean,museum}
}
export function diary(w,j){
 const ds=j.day,dist=Array(7).fill(0)
 for(let k of w.jobs)if(j!==k)dist[degree(w,j,k.id)]++
 return [j.name+' · '+ds.job,(j.goal||'Libre')+' · '+(ds.inside?'Interior':ds.started?'En actividad':'Exterior'),wardrobe(j),'Ficción · '+j.psy.bio.job,'Tiempo en minutos',...Object.entries(ds.seconds).map(([k,s])=>k+'   '+(s/60).toFixed(1)),'','Grados de relación · 0 a 6',dist.join('  /  '),'Desconocido · visto · superficial · habitual · colaborador · significativo · consolidado','','REGISTRO PERSONAL',...ds.record.slice(0,6).map(a=>a.g+'  '+Math.round(a.seconds/60)+' min')]
}
