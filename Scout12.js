import {world} from './WorldStateManager'
const w=world(96,0,'adaptive','cotidiano',false,'story')
for(let i=1;i<=87000;i++){
 w.step()
 if([60,600,4800,4860,5100,15720,37320,51240,70200].includes(i))console.log(i,[0,27,59,69,71].map(n=>w.jobs[n].goal),w.jobs.find(j=>j.goal==='Ordenar'&&j.day.inside)?.id)
}
