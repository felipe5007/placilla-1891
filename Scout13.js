import {world} from './WorldStateManager'
const w=world(96,0,'adaptive','cotidiano',false,'story'),list=[]
for(let t=1;t<55000;t++){
 w.step()
 if(t%60===0&&t<8000){
   for(const g of ['Agua','Cocina','Reposo','Ordenar','Sueño','Conversar']){
    const j=w.jobs.find(j=>j.goal===g&&(j.stage==='use'||j.stage==='pair'||j.day.started)&&j.until-t>10)
    if(j&&!list.includes(g)){list.push(g);console.log(g,j.name,j.id,t,j.stage,j.until,j.day.inside,j.a.heading,j.a.u,j.a.v)}
   }
 }
 if(t<=5300&&t>=4700&&(t%60===0||t===4830||t===5187)){const j=w.jobs[71];console.log(t,j.stage,j.goal,j.a.u.toFixed(1),j.a.v.toFixed(1),j.cargo?.id)}
 if(t===4800)console.log('3',w.jobs[3].goal,w.jobs[3].until)
 if(t===51240)console.log('0',w.jobs[0].goal,w.jobs[0].until)
}
