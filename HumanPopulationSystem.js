import * as T from 'three'
import {human,release} from './HumanCharacterSystem'
import {cognition} from './HumanCognitiveSystem'
import {createNavigation} from './NavigationSystem'
import {visual,fingerprint} from './PersistentIdentitySystem'
import {supply,audit,restock} from './PopulationResourceSystem'
import {schedule,batch} from './PopulationScheduler'
import {valid} from './PersistenceSystem'
import {h} from './Ground'
export const defaults={size:48,seed:0,full:4,reduced:8,mode:'adaptive',nav:12,scans:4,rate:1,psych:1,social:3,resources:'scaled',density:1,quality:1,teams:6}
export function population(opts={}){
 const cfg={...defaults,...opts},zones=[],registry=new Map(),prints=new Map()
 if(![9,24,48,96].includes(cfg.size))throw Error('Configuración no evaluada')
 let state={time:0,sector:0,target:null,x:0,z:22,next:0,switches:0,log:[],mixedTalk:0,mixedTeams:0,mixedMail:0,wait:0,blocks:0,blockedSeconds:0,long:0,checks:0}
 for(let k=0;k<Math.ceil(cfg.size/24);k++){
  const scene=new T.Scene(),actors=[]
  for(let i=0;i<(cfg.size===9?9:24);i++){
   const id=cfg.size===9?14+i:k*24+i,p=visual(id),root=new T.Group()
   root.scale.setScalar(p.height/173)
   actors[id]={id,p,root}
  }
  const w=cognition(scene,actors,createNavigation())
  w.seed=cfg.seed;w.reset();w.rate=cfg.rate;w.society.budget=cfg.social;w.society.limit=cfg.teams
  w.supply=supply(w.jobs.length,cfg.resources==='fixed'?Math.min(1,24/cfg.size):1)
  w.region=k;w.scene=scene;w.live=k===0||cfg.mode==='full';w.heat={};w.carry=0
  zones.push(w)
  for(const j of w.jobs){
    if(registry.has(j.id))throw Error('ID duplicada')
    registry.set(j.id,j);prints.set(j.id,fingerprint(j))
    j.region=k;j.level=w.live?0:k===1?2:3;j.changed=-100
    if(cfg.density!==1){
      const a=j.a,x=a.u*cfg.density,z=21+(a.v-21)*cfg.density
      if(w.nav.clear(x,z,.26)&&!w.jobs.some(b=>b!==j&&Math.hypot(b.a.u-x,b.a.v-z)<.6)){a.u=x;a.v=z}
    }
  }
  w.schedule=schedule(w,cfg)
  w.observer=(type,m)=>{
    if(type==='mensaje'&&registry.get(m.from)?.level!==registry.get(m.to)?.level)state.mixedMail++
    if(type==='equipo'&&m.state==='cumplido'&&new Set(m.members.map(id=>registry.get(id).level)).size>1)state.mixedTeams++
  }
  w.adapt.observe=e=>{if(e.result==='Completada'&&e.goal==='Conversar'&&e.peer!=null&&registry.get(e.npc).level!==registry.get(e.peer).level&&e.npc<e.peer)state.mixedTalk++}
  if(w.live)mount(w)
  else batch(w,k===1?2:3,0)
 }
 function mount(w){
  for(let j of w.jobs){
    const a=j.a
    if(!a.mesh){
      Object.assign(a,human(w.scene,j.id,a.p,cfg.quality))
      a.root.position.set(a.u,h(a.u,a.v),a.v)
    }
  }
  w.live=true;w.sampleAt=Math.floor(w.time)+1
 }
 function set(j,l){
  if(j.level===l)return
  state.log.unshift({id:j.id,from:j.level,to:l,time:state.time,goal:j.goal,ticket:j.ticket?.id,team:j.psy.net.group})
  state.log.length=Math.min(48,state.log.length);state.switches++
  j.level=l;j.changed=state.time
 }
 function assign(){
  const rank=j=>j.id===state.target?-100:Math.hypot(j.a.u-state.x,j.a.v-state.z)-(j.level===0?1.4:j.level===1?.6:0)-(j.peer||j.stage==='carry'?1.3:0)-(state.time-j.changed<4&&j.level<2?15:0)
  for(const w of zones){
   if(!w.live)continue
   let list=w.jobs.slice().sort((a,b)=>rank(a)-rank(b))
   if(cfg.mode==='stable'&&w.region===state.sector){
    // Lock changes between ranking passes. Observer selection takes precedence.
    const slots=[cfg.full,cfg.reduced,Infinity],fixed=new Set()
    if(state.target!=null){
      const focus=registry.get(state.target)
      set(focus,0);slots[0]--;fixed.add(focus)
    }
    for(const j of list)if(!fixed.has(j)&&state.time-j.changed<4&&j.level<3&&slots[j.level]>0){
      fixed.add(j);slots[j.level]--
    }
    for(const j of list)if(!fixed.has(j)){
      let l=slots.findIndex(n=>n>0)
      slots[l]--;set(j,l)
    }
    continue
   }
   list.forEach((j,i)=>set(j,cfg.mode==='full'?0:w.region!==state.sector?2:i<cfg.full?0:i<cfg.full+cfg.reduced?1:2))
  }
  state.next=state.time+1
 }
 function select(id){
  let j=registry.get(id);if(!j)return false
  const w=zones[j.region]
  if(!w.live){batch(w,j.level,w.carry);w.carry=0;mount(w)}
  state.sector=w.region;state.target=id;state.x=j.a.u;state.z=j.a.v
  assign();return true
 }
 assign()
 if(cfg.mode==='stable')for(const j of registry.values())if(j.region===state.sector)j.changed=0
 function step(dt=.1){
  state.time+=dt
  if(state.time>=state.next)assign()
  for(const w of zones){
   if(!w.live){
     w.carry+=dt
     let l=w.jobs[0].level
     if(w.carry+1e-7>=(l===3?5:2)){batch(w,l,w.carry);w.carry=0}
     continue
   }
   restock(w)
   w.update(dt)
   for(let j of w.jobs){
    if(j.stage==='queue'||j.goal==='Esperar')state.wait+=dt
    if(j.stuck>0){
      j.jam=(j.jam||0)+1
      if(j.jam===5){state.blocks++;state.blockedSeconds+=.5}
      if(j.jam>5)state.blockedSeconds+=dt
      if(j.jam===20)state.long++
    }else j.jam=0
    if(state.time>=(j.mapAt||0)){
      j.mapAt=state.time+1
      const key=Math.floor(j.a.u)+','+Math.floor(j.a.v),p=w.heat[key]??={visits:0,wait:0,jam:0}
      p.visits++;if(j.stage==='queue')p.wait++;if(j.jam>=5)p.jam++
    }
   }
  }
 }
 function check(){
  const ids=new Set()
  for(const w of zones){
   audit(w)
   for(const j of w.jobs){
    if(registry.get(j.id)!==j||ids.has(j.id)||!Number.isFinite(j.a.u+j.a.v+j.n.sed)||fingerprint(j)!==prints.get(j.id))throw Error('Continuidad '+j.id)
    ids.add(j.id)
   }
  }
  if(ids.size!==cfg.size)throw Error('Pérdida')
  state.checks++
 }
 function snapshot(){
  return JSON.parse(JSON.stringify({version:90,cfg,state,zones:zones.map(w=>({data:w.snapshot(),live:w.live,supply:w.supply,heat:w.heat,carry:w.carry,cohort:w.cohort,load:w.schedule.load,window:w.schedule.window,routes:w.schedule.routes}))}))
 }
 function restore(d){
  try{
   if(d.version!==90||JSON.stringify(d.cfg)!==JSON.stringify(cfg)||d.zones.length!==zones.length||!zones[d.state.sector]||d.state.target!=null&&!registry.has(d.state.target))return false
   const st=d.state
   if(!d.zones[st.sector].live||![st.time,st.x,st.z,st.next].every(Number.isFinite)||st.time<0||!Array.isArray(st.log)||st.log.length>48||st.log.some(e=>!registry.has(e.id)))return false
   if(st.target!=null&&registry.get(st.target).region!==st.sector)return false
   for(let [i,r] of d.zones.entries()){
    let w=zones[i]
    if(typeof r.live!=='boolean'||!Number.isFinite(r.carry)||r.carry<0||r.carry>5.01||Math.abs(r.data.time+r.carry-st.time)>.01||r.live&&r.carry!==0||!Number.isFinite(r.load)||r.load<1||r.load>2)return false
    if(Object.keys(r.supply.goods).length!==3)return false
    for(let [key,stock] of Object.entries(w.supply.goods)){
      let a=r.supply.goods[key]
      if(a.initial!==stock.initial||a.capacity!==stock.capacity||a.location!==stock.location||!Number.isInteger(a.deliveries)||a.deliveries<0||a.next!==900*(1+a.deliveries)||Math.abs(a.next-r.data.time)>900.01||a.in>a.deliveries*Math.ceil(.85*a.capacity))return false
    }
    if(r.data.jobs.some(j=>(j.goods!=null&&!Object.hasOwn(r.supply.goods,j.goods))||(!r.live&&(!j.abstract||j.level!==(i===1?2:3)))||(j.abstract&&(j.goal!==j.abstract.goal||!Number.isFinite(j.abstract.until)||j.abstract.until<r.data.time-1e-5||j.abstract.until>r.data.time+21))))return false
    if(r.live)mount(w)
    if(!valid(w,r.data)||r.data.jobs.some(j=>j.region!==i||fingerprint({...j,a:registry.get(j.id).a})!==prints.get(j.id)||![0,1,2,3].includes(j.level)))return false
    audit({...r.data,supply:r.supply})
   }
   for(let [i,r] of d.zones.entries()){
    let w=zones[i]
    if(!w.restore(r.data))throw Error('Región incompatible')
    Object.assign(w,structuredClone({live:r.live,carry:r.carry,cohort:r.cohort,supply:r.supply,heat:r.heat}))
    w.schedule=schedule(w,cfg);Object.assign(w.schedule,{load:r.load,window:r.window,routes:r.routes})
   }
   Object.assign(state,structuredClone(d.state));check();return true
  }catch(e){return false}
 }
 function dispose(){for(let w of zones){for(let j of w.jobs)if(j.a.mesh)release(j.a);w.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()})}}
 return {cfg,registry,state,zones,step,select,assign,check,snapshot,restore,dispose}
}
