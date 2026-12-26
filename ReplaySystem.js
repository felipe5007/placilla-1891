import {world} from './WorldStateManager'
import {events} from './HumanStorySystem'
// Instancia independiente. No copia estados finales hacia atrás.
export async function reconstruct(source,event,progress,stop){
 const sim=world(source.size,source.seed,source.mode,source.scenario,source.single,'story')
 while(sim.time<event.at){
  if(stop())return null
  const limit=performance.now()+42
  do{sim.step()}while(sim.time<event.at&&performance.now()<limit)
  progress(sim.time/event.at)
  await new Promise(done=>setTimeout(done,0))
 }
 const replay=events(sim).find(x=>x.id===event.id)
 return {sim,replay,equal:JSON.stringify(replay)===JSON.stringify(event)}
}
