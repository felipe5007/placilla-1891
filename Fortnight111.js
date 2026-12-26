import {world,restore} from './WorldStateManager'
import {balance} from './ResourceNetworkSystem'
const fs=require('fs'),hash=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex')
function sig(w){
 const {physical,abstract,transitions,...metrics}=w.metrics
 const {physical:p,abstract:a,transitions:t,...prev}=w.life.prev
 return hash({...w,mode:null,focus:null,costs:null,metrics,stats:null,life:{...w.life,prev},jobs:w.jobs.map(j=>({...j,level:null}))})
}
const [n,seed,mode,days,scenario='cotidiano',one='0']=process.argv.slice(3)
const file='results111/'+[n,seed,mode,scenario,one].join('-')
const w=restore(require("zlib").gunzipSync(fs.readFileSync(file+".gz")).toString()),t=performance.now()
const early=fs.readFileSync(file+".jsonl","utf8");if(sig(w)!==JSON.parse(early.trim().split("\n").at(-1)).signature)throw Error("Restauración semanal");fs.writeFileSync(file+"-14.jsonl",early)
const ids=hash(w.jobs.map(j=>[j.psy.bio,j.psy.traits,j.psy.temp,j.a.p]))
for(let i=w.time+1;i<=Math.round(+days*86400);i++){
 w.step()
 if(i%86400===0||i===3600){
 if(ids!==hash(w.jobs.map(j=>[j.psy.bio,j.psy.traits,j.psy.temp,j.a.p])))throw Error('Identidad')
 let d=i===3600?{}:w.life.days.at(-1)
 const s={n:+n,seed:+seed,mode,scenario,regions:w.regions.length,ms:performance.now()-t,heap:process.memoryUsage().heapUsed,time:i,signature:sig(w),costs:w.costs,metrics:w.metrics,...d}
 fs.appendFileSync(file+'-14.jsonl',JSON.stringify(s)+'\n')
 console.log(file,i,Math.round(s.ms),d.bins,d.supply?.map(x=>x.ready),d.stats?.hungry,d.stats?.completed)
 }
}
if(+days>=1&&mode==='adaptive')fs.writeFileSync(file+'-14.gz',require('zlib').gzipSync(w.snapshot()))
