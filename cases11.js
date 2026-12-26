import {world,restore} from './WorldStateManager'
import {degree} from './HumanTimeCalibrationSystem'
import {evidence,sources,audit,wardrobe} from './HistoricalReconstructionSystem'
import {exposure} from './ClimateSystem'
import assert from 'node:assert/strict'
const w=world(96,0,'adaptive','cotidiano',false,true)
const step=t=>{while(w.time<t)w.step()}
const ids=w.jobs.map(j=>({...j.psy.bio,outfit:wardrobe(j)}))
assert.equal(new Set(ids.map(j=>j.name)).size,96);assert(ids.every(j=>j.age>=18&&j.fiction&&j.job&&j.outfit))
step(60)
const j=w.jobs[4],r=w.regions[0]
assert(j.day.inside)
const sheltered=exposure(w,j,r);j.day.inside=false;const outside=exposure(w,j,r);j.day.inside=true
assert(sheltered<outside)
const q=restore(w.snapshot());assert.deepEqual(q.jobs[25].day,w.jobs[25].day)
assert.equal(q.jobs[25].goal,'Cocina')
for(const bad of [x=>x.regions[0].dry++,x=>x.jobs[0].day.job='Teléfono',x=>x.jobs[0].a.p.seed++,x=>x.regions[1].goods.Agua.left++,x=>x.version=100]){const x=JSON.parse(w.snapshot());bad(x);assert.throws(()=>restore(JSON.stringify(x)))}
step(4800);assert(!j.day.inside);assert(w.regions[1].cooked>=6)
assert(w.regions.some(r=>r.goods.Revisión.used>0))
assert(audit(['teléfono celular']).length===1)
const flags=audit([...ids.map(x=>Object.values(x).join(' ')),...w.dialog.map(x=>x.text)])
const info={sheltered,outside,kitchen:w.regions[1].cooked,individual:w.jobs[25].day.record,flags,ids,evidence,sources}
console.log(JSON.stringify(info,null,2))
