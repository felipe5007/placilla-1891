import {identity} from './Identity'
export function visual(id){
 const p=identity(id)
 if(id>=24){
  const f=id%4<2
  Object.assign(p,{female:f,beard:f?0:p.beard,cloth:f?(id%8===0?1:0):[6,7,8,5][(id>>2)%4]})
 }
 return p
}
const names=['Elena','Clara','Emilia','Luisa','Mercedes','Matilde','Ester','Jacinta','Leonor','Isabel','Sara','Antonia']
const men=['Marcos','Diego','Pascual','Raimundo','Baltasar','Guillermo','Juan','Santiago','Jacobo','Leandro','Ignacio','Ricardo']
const last='Carvajal Espinoza Ramos Briones Cabezas Poblete Santos Castro Vera Fuentes Núñez Palma Arce Aravena Parra Sáez Morales Guzmán Lagos Reyes'.split(' ')
const jobs={0:['lavandera|lavaba ropa para varias familias','panadera|amasaba pan junto a su tía','costurera|zurcía ropa para los vecinos'],1:['auxiliar sanitaria|aprendió a preparar vendajes'],5:['corresponsal|tomaba notas para un periódico'],6:['arriero|llevaba cargas por caminos de tierra','hortelano|trabajaba en una quinta'],7:['carpintero|reparaba bancos y mesas','estibador|descargaba fardos en el puerto'],8:['ayudante sanitario|ordenaba los útiles del botiquín']}
export function biography(id,p){
 const k=id-24,t=k>>2,i=2*t+k%2,n=(p.female?names:men)[i%12]+' '+last[(Math.floor(i/12)+7*i)%last.length]
 let [job,story]=jobs[p.cloth][i%jobs[p.cloth].length].split('|'),place=['Quillota','Placilla','Limache','Valparaíso','San Felipe','Santiago','Quilpué'][p.seed%7]
 return [n,place,job,['vive con su familia','ayuda a su madre','sostiene a sus hermanos','comparte casa con parientes','mantiene el hogar'][p.seed%5],story].join('|')
}
export function fingerprint(j){return JSON.stringify([j.id,j.a.p.seed,j.name,j.psy.bio,j.psy.traits,j.psy.temp])}
