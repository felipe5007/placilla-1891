import {population} from './HumanPopulationSystem'
for(let size of [9,24,48,96]){
 let p=population({size})
 for(let i=0;i<6000;i++){p.step();if(i%100===0)p.check()}
 let d=p.snapshot(),ok=p.restore(d)
 console.log(size,p.state.time,p.zones.map(w=>[w.stats.completed,w.stats.failed,w.time]),p.state.blocks,ok)
 if(!ok)throw Error('restore')
 p.dispose()
}
