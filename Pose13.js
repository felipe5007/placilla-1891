import {world} from './WorldStateManager'
import {state} from './DigitalHumanSystem'
const w=world(96,0,'adaptive','cotidiano',false,'story')
for(let i=0;i<60;i++)w.step()
const j=w.jobs[0],rows=[]
for(const [key,value] of [['alegría',1],['preocupación',1],['cansancio',1]]){
 const x=structuredClone(j);x.psy.em={};x.psy.mood=0;x.n.cansancio=0
 if(key==='cansancio')x.n.cansancio=value
 else x.psy.em[key]={v:value}
 rows.push({key,pose:state(x,60)})
}
if(!(rows[0].pose.smile>0&&rows[1].pose.sad>0&&rows[2].pose.fatigue>0))throw Error()
require('fs').writeFileSync('r13/pose.json',JSON.stringify({controlled:rows,live:[1,3,6,26].map(i=>({name:w.jobs[i].name,goal:w.jobs[i].goal,pose:state(w.jobs[i],60)}))},null,1))
