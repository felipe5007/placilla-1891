import {record} from './HumanSocialSystem'
import {goods,labels} from './ResourceNetworkSystem'
export function observe(w,j,r){
 if(!r)return
 for(const g of goods){
  const a=r.goods[g]
  j.news[r.id+g]={region:r.id,g,at:w.time,ratio:a.left/a.cap,path:[j.id],confidence:1,expires:w.time+(w.hist?14400:450)}
 }
}
function relay(w,j,b){
 const m=Object.values(j.news).filter(m=>m.region!==j.region&&m.expires>w.time&&m.path.length<4&&!m.path.includes(b.id)&&(!b.news[m.region+m.g]||b.news[m.region+m.g].at<m.at)).sort((a,b)=>a.ratio-b.ratio)[0]
 if(!m)return
 const copy={...m,path:[...m.path,b.id],confidence:m.confidence*.86,heard:w.time}
 b.news[m.region+m.g]=copy
 w.metrics.messages++
 if(m.path.length>1)w.metrics.relays++
 w.mail.unshift(copy);w.mail.length=Math.min(64,w.mail.length)
 w.log('Información',j.name+' → '+b.name+' · '+labels[m.g]+' en '+w.regions[m.region].name,b.id)
}
export function contact(w,j,b,work){
 const label=work?'Encargo conjunto':'Conversación'
 if(j.region==null||j.region!==b.region||Math.hypot(j.a.u-b.a.u,j.a.v-b.a.v)>2.55)throw Error('Encuentro incompatible')
 if(j.home!==b.home)w.metrics.crossMeet++
 if(!j.psy.net.edges[b.id])w.log('Encuentro',j.name+' · '+b.name,j.id)
 for(const [x,y]of [[j,b],[b,j]]){
  record(w,x,y.id,label,work?.14:.05)
  w.feel(x,label+' con '+y.name,work?.59:.38,y.id)
  x.n.social*=.19
  relay(w,x,y)
 }
 if(work){w.metrics.pledges++;if(j.home!==b.home)w.metrics.crossWork++}
 else w.metrics.talks++
}
