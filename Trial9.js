import {population} from './HumanPopulationSystem'
import {audit} from './PopulationResourceSystem'
let [n,t,s,mode='adaptive',resources='scaled']=process.argv.slice(3),p=population({size:+n,seed:+s,mode,resources}),start=performance.now(),samples=[],jobs=[...p.registry.values()],unmet=0
function result(i){
 let ms=performance.now()-start,sec=i/10,q=samples.slice().sort((a,b)=>a-b)
 console.log(JSON.stringify({cfg:p.cfg,sec,ms,speed:sec*1000/ms,agentSecondsPerSecond:n*sec*1000/ms,mem:process.memoryUsage(),stepQuantiles:[.5,.95,.99].map(k=>q[Math.floor(q.length*k)]),state:{...p.state,log:undefined},levels:[0,1,2,3].map(l=>jobs.filter(j=>j.level===l).length),unmetAgentSeconds:unmet,zones:p.zones.map(w=>({live:w.live,stats:w.stats,stock:w.supply.goods,denied:w.supply.denied,shared:audit(w),scheduler:w.schedule,relationships:w.jobs.reduce((a,j)=>a+Object.keys(j.psy.net.edges).length,0),episodes:w.jobs.reduce((a,j)=>a+j.psy.episodes.length,0),min:Math.min(...w.jobs.map(j=>j.count))}))}))
}
for(let i=1;i<=t*10;i++){
 let now=i%20?0:performance.now()
 p.step()
 if(now)samples.push(performance.now()-now)
 if(i%100===0){p.check();unmet+=10*jobs.filter(j=>Math.max(j.n.sed,j.n.hambre,j.n.cansancio)>.9).length}
 if(i===6000||i%36000===0||i===t*10)result(i)
}
