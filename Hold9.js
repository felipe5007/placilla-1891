import {population} from './HumanPopulationSystem'
import assert from 'node:assert/strict'
for(let mode of ['adaptive','stable']){
 const p=population({size:24,mode})
 let levels=new Map(),min=Infinity
 for(let i=0;i<6000;i++){
   p.step()
   if(i%100===0)p.check()
   for(let j of p.registry.values()){
     let prev=levels.get(j.id)
     if(prev&&prev.level!==j.level)min=Math.min(min,p.state.time-prev.at)
     if(!prev||prev.level!==j.level)levels.set(j.id,{at:p.state.time,level:j.level})
   }
 }
 let w=p.zones[0]
 if(mode==='stable')assert(min>=3.999)
 console.log(JSON.stringify({mode,min,switches:p.state.switches,completed:w.stats.completed,failed:w.stats.failed,blocks:p.state.blocks,checks:p.state.checks,load:p.restore(p.snapshot())}))
}
