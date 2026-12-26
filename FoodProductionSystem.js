import {goods,balance} from './ResourceNetworkSystem'
export function kitchen(w,r){
 const b=r.goods.Comer
 return !r.kettle&&r.dry>=10&&r.goods.Agua.left>=3&&b.left+b.reserved+b.inbound<=b.cap-10
}
export function cook(w,j,r){
 r.kettle=null
 const ok=kitchen(w,r),a=r.goods.Agua,b=r.goods.Comer
 if(ok){a.left-=3;a.used+=3;r.dry-=10;r.cooked+=10;b.external+=10;b.left+=10}
 const batch={at:w.time,seconds:w.time-j.day.start,person:j.id,region:r.id,pot:r.id,water:ok?3:0,dry:ok?10:0,expected:10,made:ok?10:0,left:b.left}
 w.life.batches.push(batch)
 w.log('Cocina',j.name+(ok?' · diez raciones preparadas':' · faltaron insumos o espacio'),j.id)
 return ok
}
export function provision(w){
 const t=w.time,stop=w.scenario==='escasez temporal'&&t>=21600&&t<108000
 for(const r of w.regions){
  const h=r.house
  if(!r.goods.Comer.left)h.empty++
  if(!r.goods.Agua.left)h.thirst++
  if(t%3600!==0||w.scenario==='sin entradas')continue
  for(const k of ['seco','Agua','Revisión']){
   const a=r.goods[k],stock=a?a.left:r.dry
   const target=k==='seco'?130:k==='Agua'?98:42
   if(!h.orders[k]&&stock<target*.58)h.orders[k]={requested:t,due:t+7200,n:target-stock}
   const o=h.orders[k]
   if(stop||!o||t<o.due)continue
   const n=Math.min(o.n,a?a.cap-a.left-a.reserved-a.inbound:target-stock,h.reserve[k])
   if(n>0){
    h.reserve[k]-=n
    if(a){a.external+=n;a.left+=n}else{r.dry+=n;h.supplied+=n}
    w.life.entries.push({...o,at:t,n,k,to:r.id,from:'Depósito civil exterior'})
    w.log('Abastecimiento',r.name+' · depósito civil +'+n+' '+k)
   }
   delete h.orders[k]
  }
 }
}
export function checkStores(w){
 for(const r of w.regions){
  const h=r.house
  if(!Number.isSafeInteger(r.dry)||r.dry<0||r.dry+r.cooked!==120+h.supplied||r.goods.Comer.external!==r.cooked||r.kettle&&w.jobs[r.kettle-1]?.goal!=='Cocina')throw Error('Balance de cocina')
  for(const k of ['seco','Agua','Revisión'])if(h.reserve[k]<0||h.reserve[k]+(k==='seco'?h.supplied:r.goods[k].external)!==h.origin[k])throw Error('Depósito exterior')
 }
}
export function inventory(w){
 const raw={g:'seco',initial:120*w.regions.length,external:0,left:0,reserved:0,inbound:0,used:0,shipped:0,received:0,diff:0}
 for(const r of w.regions){raw.left+=r.dry;raw.external+=r.house.supplied;raw.used+=r.cooked}
 return [...balance(w),raw]
}
export function closeStock(w){
 const now=inventory(w)
 const daily=now.map((a,i)=>{
  const b=w.life.stock[i],start=b.left+b.reserved+b.inbound,end=a.left+a.reserved+a.inbound
  const produced=a.g==='Comer'?a.external-b.external:0,external=a.external-b.external-produced,used=a.used-b.used
  const diff=start+produced+external-used-end
  if(diff!==0)throw Error('Saldo diario')
  return {g:a.g,start,produced,external,sent:a.shipped-b.shipped,received:a.received-b.received,used,lost:0,end,available:a.left,reserved:a.reserved,transit:a.inbound,diff}
 })
 w.life.stock=now;return daily
}
