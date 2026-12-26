import {world} from './WorldStateManager'
import {balance} from './ResourceNetworkSystem'
for(let n of [24,96]){
 let w=world(n),start=performance.now()
 for(let t=1;t<=86400;t++){
  w.step()
  if(t===3600||t===86400)console.log(JSON.stringify({n,time:t,ms:performance.now()-start,metrics:w.metrics,inventory:balance(w),stored:w.jobs.reduce((s,x)=>s+Object.keys(x.psy.net.edges).length,0)}))
 }
}
