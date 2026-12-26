import {evolve,outcome} from './DecisionSystem'
import {affect} from './HumanPsychologySystem'
import {record} from './HumanSocialSystem'
import {dialogue} from './ConversationSystem'
import {reserve,releaseGoods,restock} from './PopulationResourceSystem'
import {h} from './Ground'
const cell=(x,z)=>Math.floor(x/3)*200+Math.floor(z/3)
export function schedule(w,cfg){
 const cells=new Map(),locations=new Map()
 function move(j){
  const k=cell(j.a.u,j.a.v),prev=locations.get(j.id)
  if(k===prev)return
  cells.get(prev)?.delete(j)
  if(!cells.has(k))cells.set(k,new Set())
  cells.get(k).add(j);locations.set(j.id,k)
 }
 for(let j of w.jobs)move(j)
 let api={
  move,psy:cfg.psych,load:1,routes:0,checks:0,calls:0,deferred:0,animated:0,
  near(j){
    let k=locations.get(j.id),list=[]
    for(let dx of [-200,0,200])for(let dz of [-1,0,1]){
      const bucket=cells.get(k+dx+dz)
      if(bucket)for(let b of bucket)list.push(b)
    }
    api.calls++;api.checks+=list.length
    return list
  },
  within(j,r){
    const x=j.a.u,z=j.a.v
    return w.jobs.filter(b=>Math.abs(b.a.u-x)<=r&&Math.abs(b.a.v-z)<=r)
  },
  begin(){
   api.credits=cfg.scans
   if(w.time>=(api.window||0)){
    api.load=cfg.mode==='full'?1:Math.max(1,Math.min(2,api.load+(api.routes>cfg.nav?.15:-.05)))
    api.routes=0;api.window=w.time+1
   }
  },
  admit(j){
   if(cfg.mode==='full'||j.level===0||w.time-j.scan>.35||api.credits-->0)return true
   api.deferred++;return false
  },
  animate(j){
   let a=j.a
   if(!a.mesh)return false
   const hands=j.st&&['use','carry','raise','lower','recover'].includes(j.stage)
   if(!hands&&j.level>0&&w.time-(j.lastPose??-1)<(j.level===1?.195:.495)){
    a.root.position.set(a.u,h(a.u,a.v),a.v)
    return false
   }
   api.animated++
   return true
  },
  bridge(w,j){
    if(w.time+1e-7>=j.abstract.until){
     advanceNeeds(j,w.time);complete(w,j)
     j.scan=w.time;j.next=w.time
    }
  }
 }
 return api
}
function advanceNeeds(j,t){
 const dt=t-j.abstract.at
 j.abstract.at=t
 evolve(j,dt)
 j.psy.mood+=(j.n.bienestar-.55-j.psy.mood)*Math.min(1,dt/65)
 for(const e of Object.values(j.psy.em))if(e.v)e.v*=Math.exp(-dt*e.decay)
 j.psy.last=t
}
function complete(w,j){
 const g=j.abstract.goal
 releaseGoods(w,j,true)
 if(g==='Comer'&&j.psy.net.food){j.psy.net.food--;w.stats.soc.meals++}
 outcome(j)
 w.stats.completed++;w.stats.goals[g]=(w.stats.goals[g]||0)+1
 j.count++;j.last=g
 if(j.abstract.level===2&&['Agua','Reposo','Comer'].includes(g)){
   affect(j,w,'Actividad a distancia · '+g,.18,g,'distante-'+g)
 }
 j.goal=null;j.abstract=null;j.a.moving=false
}
function plan(w,j,l,priority){
 const n=j.n
 const scores=[['Agua',n.sed*1.3],['Reposo',n.cansancio*.6+n.descanso*.5],['Comer',n.hambre*1.2],['Revisión',n.deber*.45],['Observar',.22]]
 if(l===2){
  for(let a of scores)a[1]+=(j.psy.motives[a[0]]||0)*.1
  scores.sort((a,b)=>b[1]-a[1])
 }else scores.sort((a,b)=>(b[0]===priority&&b[1]>.3?2:b[1])-(a[0]===priority&&a[1]>.3?2:a[1]))
 let g=scores.find(([goal])=>reserve(w,j,goal))[0]
 j.goal=g;j.uid=++w.stats.participants;j.openToTalk=false
 j.abstract={goal:g,level:l,at:w.time,until:w.time+(l===3?15:7+Math.floor(j.traits.ritmo*5))+(g==='Reposo'?5:0)}
}
export function batch(w,l,dt){
 w.time+=dt;restock(w)
 const summary={sed:0,hambre:0,cansancio:0,actividad:{},at:w.time}
 for(let j of w.jobs){
  if(j.abstract){advanceNeeds(j,w.time);if(j.abstract.until<=w.time+1e-6)complete(w,j)}
  for(let key of ['sed','hambre','cansancio'])summary[key]+=j.n[key]/w.jobs.length
 }
 let pri=summary.sed>summary.hambre?'Agua':'Comer'
 if(summary.cansancio>.6)pri='Reposo'
 for(let j of w.jobs){
  if(!j.abstract){
    if(l===2&&j.n.social>.6&&j.psy.traits.sociabilidad>.3){
      let b=w.schedule.near(j).find(b=>b!==j&&!b.abstract&&b.n.social>.5&&Math.hypot(b.a.u-j.a.u,b.a.v-j.a.v)<2.6)
      if(b){
        j.uid=++w.stats.participants;b.uid=++w.stats.participants
        dialogue(j,w,0,b);dialogue(b,w,1,j)
        record(w,j,b.id,'Intercambio de sector',.05);record(w,b,j.id,'Intercambio de sector',.05)
        j.n.social*=.3;b.n.social*=.3;w.stats.soc.chats++
        if(w.transcript.length>900)w.society.archived+=w.transcript.splice(0,120).length
      }
    }
    plan(w,j,l,pri)
  }
  summary.actividad[j.goal]=(summary.actividad[j.goal]||0)+1
 }
 w.cohort=summary
}
