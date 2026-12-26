import {world,restore} from './WorldStateManager'
import {events,archive} from './HumanStorySystem'
import {preference} from './SocialContinuitySystem'
const fs=require('fs'),h=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),sig=w=>h({...w,costs:null,stats:null})
const start=()=>world(96,0,'adaptive','cotidiano',false,'story')
let w=start(),candidate,at,before,prior
w.probe=(j,b,others,opts)=>{
 if(candidate||others.length<2||!j.psy.net.edges[b.id]?.anchor)return
 const e=j.psy.net.edges[b.id],alt=others.slice(1).find(x=>preference(w,j,x)>.08*(j.home!==b.home))
 if(alt&&e.met&&w.time-e.met>1800)candidate={at:w.time,who:j.id,target:b.id,anchor:e.anchor,choices:others.map(x=>[x.id,preference(w,j,x)]),goal:opts[0]}
}
for(let i=0;i<86400&&!candidate;i++)w.step()
if(!candidate)throw Error('No contrast')
const a=start()
while(a.time<candidate.at-1)a.step()
const b=restore(a.snapshot()),same=sig(a)===sig(b)
b.omit=(j,k)=>j.id===candidate.who&&k.id===candidate.target
const old=archive(a).by.get(candidate.anchor)
a.step();b.step()
const j=a.jobs[candidate.who],k=b.jobs[candidate.who]
const contrast={candidate,old,same,actual:[j.goal,j.partner],without:[k.goal,k.partner],changed:j.goal!==k.goal||j.partner!==k.partner}
fs.writeFileSync('r12/contrast.json',JSON.stringify(contrast,null,1))
console.log(contrast.actual,contrast.without,same,candidate.at)
const p=start()
while(p.time<5000)p.step()
const initial=sig(p),open=p.jobs[0].life.task
const q=restore(p.snapshot()),equal=initial===sig(q)
while(p.time<100000){p.step();q.step()}
const final=sig(p),copy=sig(q),story=archive(p).stories.find(x=>x.first.id===open.id)
fs.writeFileSync('r12/resume.json',JSON.stringify({initial,equal,final,copy,story},null,1))
console.log(equal,final===copy,story.state)
