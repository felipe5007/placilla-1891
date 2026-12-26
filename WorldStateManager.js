import * as L from './HumanLifeContinuitySystem'
import * as S from './SocialContinuitySystem'
import * as F from './FoodProductionSystem'
import * as H from './HumanTimeCalibrationSystem'
import {mind,evolve,outcome} from './DecisionSystem'
import {visual,fingerprint} from './PersistentIdentitySystem'
import {initP,affect} from './HumanPsychologySystem'
import {initSociety} from './HumanSocialSystem'
import {climate,exposure,clamp} from './ClimateSystem'
import {places,roads,links,other,move,depart,walk,speed,traffic} from './TerritorialTravelSystem'
import {stores,supply,goods,balance,load,deliver} from './ResourceNetworkSystem'
import {observe,contact} from './CrossRegionSocialSystem'
const zeros=s=>Object.fromEntries(s.split(' ').map(k=>[k,0]))
export const stations={Agua:[-4,-3,3,7],Comer:[4,-3,3,10],Reposo:[-4,4,5,18],Revisión:[4,4,2,11]}
const now=()=>performance.now()
import * as Trace from './CausalEventSystem'
export function world(size=96,seed=0,mode='adaptive',scenario='cotidiano',single=false,hist=false){
 if(![9,24,48,96].includes(size)||!Number.isSafeInteger(seed)||!['adaptive','full'].includes(mode))throw Error('Configuración')
 const n=single?1:size<=24?2:size===48?2:4
 const regions=places.slice(0,n).map(([name,x,z],id)=>({name,x,z,id,wet:0,cold:0,goods:stores(id,scenario==='escasez'),queues:Object.fromEntries(Object.keys(stations).map(g=>[g,[]])),cover:5}))
 const w={version:100,size,seed,mode,scenario,single,regions,roads:roads(n),connected:scenario!=='aislado',settle:false,time:0,serial:0,control:{hour:8},jobs:[],events:[],ledger:[],mail:[],flows:[],focus:null,camera:0,stats:zeros('appraisals emotional summaries grouped memories consolidated forgotten encounters memoryMs psyMs'),metrics:zeros('started departures arrivals returns interrupted recovered blocked weather influenced loads delivered units crossMeet messages relays pledges crossWork talks wait attempts failed completed needs transitions physical abstract observed newsChoices checks'),costs:zeros('world population navigation cognition psychology society travel environment animation')}
 for(let e of w.roads)w.flows.push(0)
 for(let id=0;id<size;id++){
  const i=Math.floor(id*n/size),r=regions[i],a={id,p:visual(id),u:r.x+((id%6)-2.5)*1.35,v:r.z+((Math.floor(id/6)%4)-1.5)*1.2,moving:false,heading:0}
  let j=mind(a);initP(j)
  Object.assign(j,{region:i,home:i,family:i,work:i,level:mode==='full'?0:i===0?1:2,goal:null,until:id%4,news:{},trail:[],visits:{},trip:null,cargo:null,partner:null,lastTravel:-230,choices:[],pledge:null})
  if(seed){let k=(seed^Math.imul(id+1,2654435761))>>>0;for(const key of ['hambre','sed','cansancio','deber','social'])j.n[key]=.12+.68*((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296)}
  w.jobs.push(j)
 }
 initSociety(w);if(hist)H.setup(w);climate(w)
 for(let j of w.jobs)observe(w,j,regions[j.region])
 const prints=w.jobs.map(fingerprint)
 w.log=(type,text,id=null,ref=null)=>{w.events.unshift({time:w.time,type,text,id,ref});if(w.events.length>180)w.events.pop()}
 w.feel=(j,c,val,b=null)=>affect(j,w,c,val,j.goal,'r'+j.region+'-'+j.goal,b)
 if(hist==='story'){w.edition=12;w.faults={}};if(w.edition||hist==='life')L.init(w)
 w.step=()=>tick(w)
 w.check=()=>{audit(w,prints);if(hist){
 if(w.life)F.checkStores(w);else for(let r of w.regions)if(r.cooked+r.dry!==120||r.dry<0||r.kettle&&w.jobs[r.kettle-1]?.goal!=='Cocina')throw Error('Fogón')
 for(let j of w.jobs)if(j.day.job!==H.occupation(j)||j.day.inside&&j.region==null)throw Error('Rutina')
 }}
 w.focusOn=id=>{w.focus=id;levels(w)}
 w.snapshot=()=>JSON.stringify(w)
 return w
}
function levels(w){
 for(const j of w.jobs){
  const l=w.mode==='full'||j.id===w.focus?0:j.region===w.camera?(j.id%3===0?0:1):j.trip||j.partner!=null?2:3
  if(l!==j.level){j.level=l;w.metrics.transitions++}
 }
}
function pair(w,j,b,work){
 const goal=work?'Entrega':'Conversar';if(w.life){S.recall(w,j,b);S.recall(w,b,j)}
 for(const [a,d]of [[j,b],[b,j]]){
  a.stage='pair';a.partner=d.id;a.goal=goal;if(w.hist){a.day.start=w.time;a.day.started=false};a.until=w.time+(w.hist?H.duration(j,goal):work?7:5);a.a.heading=Math.atan2(d.a.u-a.a.u,d.a.v-a.a.v);a.a.moving=false
 }
 w.metrics.attempts+=2
}
const dwell=(j,w)=>j.stage==='idle'&&j.until<=w.time
function choose(w,j,r,peers){
 const n=j.n,p=j.psy,t=p.traits,m=w.metrics,s=w.sky
 if(w.life&&j.cargo&&w.time-j.cargo.at>1200&&r.cover){
  const h=(w.time/3600+w.control.hour)%24,night=Math.floor((w.time/3600+w.control.hour+4)/24)
  if((h>=21.3+t.autonomía*1.9||h<4)&&j.day.night!==night&&!j.cargo.deferred){
   j.cargo.deferred=S.event(w,j,'Aplazamiento','Carga #'+j.cargo.id+' en custodia hasta despertar')
   j.life.today.postponed++;j.goal='Sueño';m.attempts++;H.start(w,j,r,{g:'Sueño',night});return
  }
 }
 observe(w,j,r)
 const nearby=peers.filter(b=>b!==j&&(dwell(b,w)||w.hist&&b.goal==="Observar"&&b.day.started)&&!b.cargo&&Math.hypot(j.a.u-b.a.u,j.a.v-b.a.v)<2.5)
 const b=w.life?nearby.sort((a,b)=>S.preference(w,j,b)-S.preference(w,j,a))[0]:nearby.sort((a,b)=>(b.home!==j.home)-(a.home!==j.home)+(p.net.edges[b.id]?.f||0)-(p.net.edges[a.id]?.f||0))[0]
 if(w.hist&&j.cargo&&w.time-j.cargo.at>180&&!b){
 const helper=peers.find(x=>x!==j&&!x.cargo&&(x.goal==='Observar'||x.goal==='Oficio')&&x.day.started)
 if(helper){if(w.life)L.interrupted(w,helper);helper.day.started=false;j.stage=helper.stage='assist';j.goal=helper.goal='Recepción';j.partner=helper.id;helper.partner=j.id;return}
 }
 if(j.cargo&&b){pair(w,j,b,true);return}
 if(j.cargo&&(w.hist||Math.max(n.hambre,n.sed)<.94)){
   j.stage='unload';j.goal='Descarga';j.until=w.time+36;return
 }
 const waiter=peers.find(x=>x.stage==='unload'&&x.cargo&&Math.hypot(j.a.u-x.a.u,j.a.v-x.a.v)<10*w.sky.visibility+3)
 if(w.life&&waiter&&!j.cargo&&Math.hypot(j.a.u-waiter.a.u,j.a.v-waiter.a.v)<2.5&&(n.sed>=.97||t.cooperación<=.17))S.decline(w,waiter,j)
 if(waiter&&!j.cargo&&n.sed<.97&&t.cooperación>.17){
   j.stage='assist';waiter.stage='assist';j.goal=waiter.goal='Recepción';j.partner=waiter.id;waiter.partner=j.id;return
 }
 let opts=[]
 function add(g,v,env=0,data={}){
  if(w.hist){
 if(g==='Revisión')return
 if(g==='Reposo')env*=.28
 if(g==='Conversar')v+=.19+(w.life&&b?.id!=null?.16*S.preference(w,j,b):0)
 if(w.life&&g==='Oficio')v+=.07*j.life.habit
 if(w.life&&g==='Regreso'&&j.life.task?.state==='pendiente')v+=.14
 if(data.road!=null){v+=g==='Regreso'?.32:g==='Transporte'&&j.day.job==='Porte'?.4:-.06;env*=.36}
 }
 let memory=p.episodes.find(e=>e.goal===g&&e.at>w.time-200)
  v+=.055*(p.motives[g]||0)+.035*(memory?.result||0)+(p.learn[g]?.value||0)*.04
  opts.push({g,v,env,total:v+env,...data})
 }
 const risk=exposure(w,j,r),cost=(1-s.visibility)*.44+r.wet*.17+s.wind*.14
 for(let [g,v]of [['Agua',n.sed*1.32],['Comer',n.hambre*1.3],['Reposo',.68*n.cansancio+.43*n.descanso],['Revisión',n.deber*(.6+.23*t.responsabilidad)]]){
   if(g==='Reposo'?!r.cover:r.goods[g].left===0)continue
   add(g,v-.052*r.queues[g].length,g==='Reposo'?risk*(.46+t.prudencia*.37)+.22*(1-s.light):g==='Revisión'?-cost*.5:0)
 }
 if(b&&(!w.life||n.social>.28&&w.time-(p.net.edges[b.id]?.met??-1e5)>1800))add('Conversar',n.social*(.7+.45*t.sociabilidad)+.14*(p.net.edges[b.id]?.f||0),-.13*risk)
 if(!j.cargo&&w.time-j.lastTravel>(w.hist?(j.home===r.id?(j.day.job==="Porte"?4200:10500):2400):55))for(let e of links(w,r.id)){
   if(e.closed||traffic(w,e)>=e.capacity)continue
   const to=other(e,r.id),eta=e.length/speed(w,e),penalty=cost*(.38+t.prudencia)+.14*(eta-e.length/1.39)/50
   let familiarity=0
   for(let edge of Object.values(p.net.edges))if(w.jobs[edge.id].home===to)familiarity=Math.max(familiarity,edge.f)
   const visit=to===j.home?.66+t.familiaridad*.16+.21*(w.time-j.lastTravel>150):.35+.39*t.curiosidad+.23*familiarity+.21*n.actividad
   add(to===j.home?'Regreso':familiarity?'Visita':'Explorar',visit-(j.visits[to]||0)*.001+(w.scenario==='visitas'?.23:0),-penalty,{road:e.id})
   for(let g of goods){
    let a=r.goods[g],msg=j.news[to+g]
    if(!msg||msg.expires<w.time)continue
    if(msg.ratio<.34&&a.left>a.cap*.37){
     add('Transporte',.62+.34*t.cooperación+.15*n.deber+.27*msg.confidence+(w.scenario==='intercambio'?.18:0),-penalty*.6,{road:e.id,load:g,source:msg.path})
    }else if(msg.ratio>.3&&a.left<3&&g!=='Revisión'){
     add('Buscar '+g,(g==='Agua'?n.sed:n.hambre)*1.54*msg.confidence,-penalty*.4,{road:e.id,source:msg.path})
    }
   }
 }
 if(w.life)L.plan(w,j,r,add);if(w.hist)H.agenda(w,j,r,add)
 add('Observar',.22+.19*t.curiosidad+.2*n.actividad,.07*s.light)
 opts.sort((a,b)=>b.total-a.total)
 const o=opts[0],g=o.g
 if(w.life)L.choose(w,j,r,o);j.choices=opts.slice(0,4)
 if(opts.some(a=>a.v>o.v+1e-6)){m.influenced++;j.impact={at:w.time,goal:g,without:opts.reduce((a,b)=>a.v>b.v?a:b).g};if(m.influenced%15===1)w.log('Ambiente',j.name+' · '+j.impact.without+' → '+g,j.id)}
 if(o.road!=null){
  const e=w.roads[o.road]
  if(o.source)m.newsChoices++
  if(o.load&&!load(w,j,other(e,r.id),o.load,7)){
    if(w.edition)Trace.failed(w,j,"Carga sin cupo "+o.load);m.failed++;m.attempts++;j.lastTravel=w.time;j.until=w.time+5;w.feel(j,'Reserva de carga rechazada',-.33);return
  }
  j.pledge={to:other(e,r.id),why:g,at:w.time}
  depart(w,j,e,g);m.attempts++;return
 }
 if(g==='Conversar'){if(w.probe)w.probe(j,b,nearby,opts);pair(w,j,b,false);return}
 j.goal=g;m.attempts++
 if(w.hist&&H.start(w,j,r,o))return
 if(g==='Observar'){
   j.stage='roam';j.until=w.time+8
   let angle=(j.count+1)*2.4+j.id
   j.target=[r.x+Math.cos(angle)*2,r.z+Math.sin(angle)*2]
   return
 }
 const stock=r.goods[g]
 if(stock){stock.left--;stock.reserved++}
 r.queues[g].push(j.id);j.stage='queue';j.since=w.time
}
function finish(w,j,ok=true){
 const g=j.goal,m=w.metrics;if(w.hist)H.closed(w,j,ok)
 if(ok){
  m.completed++;j.count++;j.last=g
  if(j.level<2)m.physical++;else m.abstract++
  if(['Agua','Reposo','Comer'].includes(g))m.needs++
  outcome(j)
  if(j.pledge&&j.region===j.pledge.to&&(g==='Entrega'||!j.cargo&&(!j.pledge.why.startsWith('Buscar')||j.pledge.why.endsWith(g))))j.pledge=null
 }else {if(w.edition)Trace.failed(w,j,g);m.failed++}
 if(j.stage!=='pair')w.feel(j,(ok?'Completada · ':'Turno cancelado · ')+g,ok?.23:-.4)
 let l=j.psy.learn[g]??={value:0};l.value=.88*l.value+.12*(ok?1:-1)
 j.stage='idle';j.goal=null;j.partner=null;j.a.moving=false;j.until=w.time+1
}
function local(w,j,r){
 const g=j.goal,q=r.queues[g],a=r.goods[g],s=stations[g],v=(1.23-.37*r.wet)*j.traits.ritmo
 if(j.stage==='roam'){if(w.hist)return H.domestic(w,j,r,walk,v,finish)
  walk(j,...j.target,v)
  if(w.time>=j.until)finish(w,j)
  return
 }
 if(j.stage==='queue'){
  const idx=q.indexOf(j.id),cap=g==='Reposo'?r.cover:s[2]
  if(idx<0)throw Error('Cola')
  const available=idx<cap
  if(!available)w.metrics.wait++
  if((!available&&w.time-j.since>(w.hist?7200:26+38*j.psy.traits.paciencia))||!cap){
    q.splice(idx,1);if(a){a.reserved--;a.left++}finish(w,j,false);return
  }
  const taken=q.map(k=>w.jobs[k]).filter(b=>b.stage==='use').map(b=>b.slot)
  let slot=0;while(taken.includes(slot))slot++
  const x=r.x+s[0]+(available?slot-(s[2]-1)/2:((idx-cap)%4)-1.5)
  const z=r.z+s[1]+(available?0:(s[1]>0?-1:1)*(1+Math.floor((idx-cap)/4)))
  if(walk(j,x,z,v)&&available&&slot<cap){
   j.stage='use';if(w.hist)j.day.start=w.time;j.until=w.time+(w.hist?H.duration(j,g):s[3]);j.slot=slot;j.a.moving=false
  }
 }else if(j.stage==='use'&&w.time>=j.until){
   q.splice(q.indexOf(j.id),1)
   if(a){a.reserved--;a.used++}
   finish(w,j)
 }
}
function tick(w){
 const t=now(),c=w.costs,m=w.metrics
 w.time++;climate(w)
 if(w.life){const rt=now();F.provision(w);c.resources=(c.resources||0)+now()-rt}
 else if(w.time%(w.hist?21600:300)===0&&w.scenario!=='sin entradas')supply(w)
 c.environment+=now()-t
 let t1=now()
 levels(w)
 for(const j of w.jobs){
  let r=w.regions[j.region??j.trip.from]
  if(w.hist)H.monitor(w,j);evolve(j,w.hist?(j.goal==='Sueño'?.001:.006):.35);let e=exposure(w,j,r)
  j.n.cansancio=clamp(j.n.cansancio+(w.hist?.000009:.0012)*e)
  j.n.sed=clamp(j.n.sed+(w.hist?.000001:.00018)*Math.max(0,w.sky.temp-16))
  if(w.time%5===j.id%5){
   const p=j.psy;p.mood+=.035*(j.n.bienestar-.65-e*.26-p.mood)
   for(const k in p.em)p.em[k].v*=Math.exp(-5*p.em[k].decay)
   p.body=clamp(e*.59+p.em.preocupación.v*.3+j.n.cansancio*.25)
  }
 }
 c.population+=now()-t1
 const sets=w.regions.map(()=>[])
 for(let j of w.jobs)if(j.region!=null)sets[j.region].push(j)
 for(let j of w.jobs){
  if(w.life&&j.until>w.time&&(j.stage==='idle'||j.stage==='pair'||j.stage==='use'||j.stage==='roam'&&j.day.started))continue
  const start=now(),r=w.regions[j.region]
  if(j.trip){
    const origin=j.trip.from;move(w,j)
    if(!j.trip){
     if(w.life){j.life.today.visits++;S.event(w,j,"Viaje",w.regions[origin].name+" → "+w.regions[j.region].name)}
     observe(w,j,w.regions[j.region]);m.completed++;j.count++;if(j.level<2)m.physical++;else m.abstract++
    }
    c.travel+=now()-start
  }else if(j.stage==='unload'){
    if(w.time>=j.until){j.stage='idle';j.goal=null;j.until=w.time+1}
  }else if(j.stage==='assist'){
    const b=w.jobs[j.partner]
    if(!j.cargo){
     if(Math.hypot(j.a.u-b.a.u,j.a.v-b.a.v)<=1.6)pair(w,b,j,true)
     else walk(j,b.a.u,b.a.v,1.05)
    }
  }else if(j.stage==='pair'){
    if(w.time>=j.until){
      const b=w.jobs[j.partner],owner=j.cargo?j:b
      const work=j.goal==='Entrega'
      if(work){
       if(owner.cargo.deferred){owner.life.today.resumed++;S.event(w,owner,'Reanudación','Entrega tras descanso #'+owner.cargo.id,owner.cargo.deferred)}
       deliver(w,owner,owner===j?b:j)
      }
      const prev=w.edition&&[Trace.before(w,j,b),Trace.before(w,b,j)];contact(w,j,b,work);if(w.hist){const t=now();if(w.life)S.converse(w,j,b,work);else H.talk(w,j,b,work);if(prev){Trace.social(w,j,b,prev[0]);Trace.social(w,b,j,prev[1])}w.costs.dialogue=(w.costs.dialogue||0)+now()-t};finish(w,j);finish(w,b)
    }
    c.society+=now()-start
  }else if(j.stage==='idle'){
    if(j.until<=w.time)choose(w,j,r,sets[r.id])
    c.cognition+=now()-start
  }else{
   local(w,j,r);c.navigation+=now()-start
  }
 }
 c.psychology=w.stats.psyMs
 if(w.time%10===0)w.check()
 if(w.life&&w.time%L.DAY===0)L.closeDay(w)
 c.world+=now()-t
}
function audit(w,prints){
 const ids=new Set(),cargo=new Set(),flows=w.roads.map(()=>0)
 if(w.flows.length!==w.roads.length||w.jobs.length!==prints.length||w.metrics.started-w.metrics.arrivals!==w.jobs.filter(j=>j.trip).length||w.metrics.loads-w.metrics.delivered!==w.jobs.filter(j=>j.cargo).length)throw Error('Continuidad mundial')
 for(let [i,j]of w.jobs.entries()){
   if(j.id!==i||j.a.id!==i||ids.has(i)||fingerprint(j)!==prints[i]||!Number.isFinite(j.a.u+j.a.v+j.n.sed))throw Error('Identidad')
   ids.add(i)
   if(!w.regions[j.home]||!w.regions[j.family]||!w.regions[j.work])throw Error('Residencia')
   if(j.trip){
    let t=j.trip,e=w.roads[t.road]
    if(t.from===t.to||![e.a,e.b].includes(t.from)||other(e,t.from)!==t.to||j.region!==(t.departed?null:t.from)||!(t.done>=0&&t.done<e.length)||t.start>w.time||j.stage!=='journey')throw Error('Trayecto')
    if(t.departed)flows[e.id]++
   }else if(!w.regions[j.region]||j.stage==='journey')throw Error('Ubicación')
   if(j.region!=null){
    let r=w.regions[j.region]
    if(Math.abs(j.a.u-r.x)>9||Math.abs(j.a.v-r.z)>10)throw Error('Fuera de región')
   }else{
    const t=j.trip,from=w.regions[t.from],to=w.regions[t.to],f=t.done/w.roads[t.road].length
    if(Math.hypot(j.a.u-from.x-(to.x-from.x)*f,j.a.v-from.z-(to.z-from.z)*f)>.81)throw Error('Fuera de camino')
   }
   if(j.cargo){
    let a=j.cargo
    if(cargo.has(a.id)||a.by!==i||!w.regions[a.from]||a.from===a.to||!w.regions[a.to]||!(a.n>0)||!goods.includes(a.g)||(j.trip?j.trip.to!==a.to||j.trip.from!==a.from:a.to!==j.region))throw Error('Carga')
    cargo.add(a.id)
   }
   if(j.partner!=null&&(j.partner===i||w.jobs[j.partner]?.partner!==i||w.jobs[j.partner]?.region!==j.region||!['assist','pair'].includes(j.stage)))throw Error('Pareja')
   if(['assist','pair'].includes(j.stage)&&j.partner==null)throw Error('Interacción')
   if((j.stage==='use'||j.stage==='queue')&&!w.regions[j.region].queues[j.goal]?.includes(i))throw Error('Sin turno')
   for(let k in j.psy.net.edges)if(!w.jobs[k]||+k===i)throw Error('Vínculo')
  }
 if(ids.size!==w.size||w.flows.some((x,i)=>x!==flows[i]||x>w.roads[i].capacity))throw Error('Tráfico')
 for(let r of w.regions)for(let [g,q] of Object.entries(r.queues)){
   if(new Set(q).size!==q.length||q.some(i=>w.jobs[i].region!==r.id||w.jobs[i].goal!==g||!['use','queue'].includes(w.jobs[i].stage)))throw Error('Cola incompatible')
   const slots=q.map(i=>w.jobs[i]).filter(j=>j.stage==='use').map(j=>j.slot)
   if(new Set(slots).size!==slots.length||slots.length>stations[g][2])throw Error('Aforo')
   const a=r.goods[g]
   if(a&&(q.length!==a.reserved||a.inbound!==w.jobs.reduce((n,j)=>n+(j.cargo?.g===g&&j.cargo.to===r.id?j.cargo.n:0),0)))throw Error('Reserva')
 }
 balance(w);w.metrics.checks++
}
export function restore(text){
 const d=JSON.parse(text),w=world(d.size,d.seed,d.mode,d.scenario,d.single,d.edition===12?"story":d.version===111?"life":d.version===110)
 if(d.version!==w.version||!!d.hist!==!!w.hist||!Number.isSafeInteger(d.time)||d.time<0||d.regions.length!==w.regions.length||d.roads.length!==w.roads.length)throw Error('Esquema')
 if(w.hist&&(d.selected!=null&&!d.jobs[d.selected]||!Array.isArray(d.dialog)||d.dialog.some(x=>x.at>d.time||!x.who.every(k=>d.jobs[k])||typeof x.text!=='string')))throw Error('Transcripción')
 if(!Array.isArray(d.jobs)||d.jobs.length!==w.size||!d.regions[d.camera]||d.focus!==null&&!d.jobs[d.focus]||d.events.length>180||d.ledger.length>80||d.mail.length>64||!Object.values(d.sky).every(Number.isFinite))throw Error('Metadatos')
 for(const c of d.ledger)if(!d.jobs[c.by]||!d.jobs[c.helper]||!d.regions[c.from]||!d.regions[c.to]||c.from===c.to||c.arrival<c.at||c.arrival>d.time||!goods.includes(c.g))throw Error('Registro de entrega')
 for(const m of d.mail)if(!d.regions[m.region]||!m.path.every(i=>d.jobs[i])||m.heard<m.at||m.heard>d.time)throw Error('Mensaje')
 for(let e of w.roads){let x=d.roads[e.id];if(JSON.stringify({...x,closed:false})!==JSON.stringify(e))throw Error('Camino')}
 for(let r of w.regions){
  let x=d.regions[r.id]
  if(x.id!==r.id||x.x!==r.x||x.z!==r.z||!(x.wet>=0&&x.wet<=1)||!Number.isInteger(x.cover)||x.cover<0||x.cover>5)throw Error('Región')
  for(let g of goods)if(x.goods[g].cap!==r.goods[g].cap||x.goods[g].initial!==r.goods[g].initial)throw Error('Origen')
 }
 for(let j of d.jobs){
  if(JSON.stringify(j.a.p)!==JSON.stringify(w.jobs[j.id].a.p)||!Number.isInteger(j.level)||j.level<0||j.level>3||!Array.isArray(j.psy.episodes)||j.psy.episodes.some(e=>e.at>d.time||e.peer!=null&&!d.jobs[e.peer]))throw Error('Perfil')
  if(!['journey','idle','unload','assist','pair','queue','use','roam'].includes(j.stage)||!Object.values(j.n).every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw Error('Estado')
  for(let x of Object.values(j.news))if(!d.regions[x.region]||x.path.some(i=>!d.jobs[i])||x.at>d.time||x.path.at(-1)!==j.id)throw Error('Procedencia')
 }
 for(let k of Object.keys(w))if(typeof w[k]!=='function')w[k]=d[k]
 if(w.life){
 if(w.life.days.length!==Math.floor(w.time/L.DAY)||w.life.graphs.length!==w.life.days.length+1)throw Error('Calendario')
 for(const j of w.jobs){
 for(let k of ['task','resume','deferred'])if(j.life[k]){
 let q=j.life.agenda.find(q=>q.id===j.life[k].id)
 if(!q||JSON.stringify(q)!==JSON.stringify(j.life[k]))throw Error('Agenda')
 j.life[k]=q
 }
 if(Object.values(j.life.today.seconds).reduce((a,b)=>a+b,0)!==w.time%L.DAY)throw Error('Tiempo')
 }
 }
 if(w.hist&&d.selected!=null)w.selected=d.selected;w.check();w.metrics.checks--;return w
}
