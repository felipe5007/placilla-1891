import {inventory} from './CollectivePlanningSystem'
const routes={Agua:'agua',Comer:'alimentos',Revisión:'materiales'}
export function supply(size,scale){
 const goods={}
 for(let [key,rate,location] of [['agua',16,1],['alimentos',12,5],['materiales',13,8]]){
  let capacity=Math.max(1,Math.ceil(size*rate*scale))
  goods[key]={location,capacity,initial:capacity,left:capacity,in:0,out:0,reserved:0,source:'almacén exterior',next:900,deliveries:0}
 }
 return {goods,scale,denied:0,last:[]}
}
export function restock(w){
 const s=w.supply
 for(const [name,r] of Object.entries(s.goods))while(w.time+1e-7>=r.next){
  const incoming=Math.min(r.capacity-r.left-r.reserved,Math.ceil(.85*r.capacity))
  r.left+=incoming;r.in+=incoming;r.deliveries++
  s.last.unshift({at:r.next,name,incoming,source:r.source});s.last.length=Math.min(12,s.last.length);r.next+=900
 }
}
export function reserve(w,j,goal){
 const key=routes[goal]
 if(!key||goal==='Comer'&&j.psy.net.food>0)return true
 const s=w.supply,r=s.goods[key]
 if(!r.left){s.denied++;return false}
 r.left--;r.reserved++;j.goods=key
 return true
}
export function releaseGoods(w,j,ok){
 if(!j.goods)return
 const r=w.supply.goods[j.goods]
 r.reserved--
 if(ok&&!(j.goods==='alimentos'&&j.psy.net.food))r.out++
 else r.left++
 j.goods=null
}
export function audit(w){
 const units=inventory(w)
 if(units.balance!==0||units.available<0)throw Error('fondo compartido')
 for(let [k,r] of Object.entries(w.supply.goods)){
  if(![r.left,r.in,r.out,r.reserved].every(x=>Number.isSafeInteger(x)&&x>=0)||r.initial+r.in!==r.left+r.reserved+r.out||r.left+r.reserved>r.capacity||w.jobs.filter(j=>j.goods===k).length!==r.reserved)throw Error('balance '+k)
 }
 for(let [i,s] of w.stations.entries()){
  if(s.owner!=null&&!w.jobs.some(j=>j.id===s.owner&&(j.st===s||j.st===i)))throw Error('reserva huérfana')
  if(s.queue.some(id=>!w.jobs.some(j=>j.id===id&&j.ticket?.resource===i)))throw Error('fila huérfana')
 }
 return units
}
