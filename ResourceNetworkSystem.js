export const goods=['Agua','Comer','Revisión']
export const labels={Agua:'Agua',Comer:'Alimentos',Revisión:'Materiales'}
export function stores(i,scarce){
 return Object.fromEntries(goods.map((g,k)=>{
  const cap=[110,70,48][k],initial=scarce&&i===0&&k===0?1:Math.round(cap*(i===(k+1)%4?.98:i===k?.19:.58))
  return [g,{cap,initial,left:initial,inbound:0,reserved:0,used:0,external:0,shipped:0,received:0}]
 }))
}
export function supply(w){
 for(const r of w.regions)for(const [i,g] of goods.entries()){
  const a=r.goods[g],amount=Math.min(a.cap-a.left-a.reserved-a.inbound,Math.floor(a.cap*(r.id===(i+1)%4?.82:.24)))
  if(w.hist&&g==="Comer")continue; if(amount>0){a.left+=amount;a.external+=amount;w.log('Abastecimiento','Depósito exterior → '+r.name+' · '+amount+' '+labels[g])}
 }
}
export function load(w,j,to,g,amount){
 const a=w.regions[j.region].goods[g],b=w.regions[to].goods[g]
 const n=Math.min(amount,a.left,b.cap-b.inbound-b.left-b.reserved)
 if(n<1)return false
 a.left-=n;a.shipped+=n;b.inbound+=n
 j.cargo={id:++w.serial,g,n,from:j.region,to,by:j.id,at:w.time};w.metrics.loads++
 w.log('Carga',j.name+' · '+n+' '+labels[g],j.id,j.cargo.id)
 return true
}
export function deliver(w,j,b){
 const c=j.cargo,a=w.regions[j.region].goods[c.g]
 if(c.by!==j.id||j.region!==c.to||c.from===c.to||b.region!==j.region||a.inbound<c.n)throw Error('Entrega incompatible')
 a.inbound-=c.n;a.left+=c.n;a.received+=c.n;w.metrics.delivered++;w.metrics.units+=c.n
 w.ledger.unshift({...c,arrival:w.time,helper:b.id});w.ledger.length=Math.min(80,w.ledger.length)
 w.log('Entrega',j.name+' y '+b.name+' · '+c.n+' '+labels[c.g],j.id,c.id)
 j.cargo=null
}
export function balance(w){
 return goods.map(g=>{
  let sum={g,initial:0,external:0,left:0,used:0,reserved:0,inbound:0,shipped:0,received:0}
  for(const r of w.regions){
   const a=r.goods[g]
   for(let k in a)if(!Number.isSafeInteger(a[k])||a[k]<0)throw Error('Existencias')
   if(a.left+a.reserved+a.inbound>a.cap||a.initial+a.external+a.received!==a.left+a.reserved+a.used+a.shipped)throw Error('Balance regional')
   for(let k in sum)if(k!=='g')sum[k]+=a[k]
  }
  sum.diff=sum.initial+sum.external-sum.left-sum.reserved-sum.used-sum.inbound
  if(sum.diff||sum.shipped!==sum.received+sum.inbound)throw Error('Balance mundial')
  return sum
 })
}
