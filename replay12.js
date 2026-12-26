import {world,restore} from './WorldStateManager'
import {reconstruct} from './ReplaySystem'
import {archive} from './HumanStorySystem'
import {direct} from './StoryDirector'
const fs=require('fs'),hash=x=>require('crypto').createHash('sha256').update(x).digest('hex')
const w=restore(require('zlib').gunzipSync(fs.readFileSync('r12/embedded.gz')).toString()),initial=hash(w.snapshot())
const a=archive(w),picks=direct(a,w,12)
async function test(){
 const cuts=[]
 for(const id of [156,214,532,4260]){
  const e=a.by.get(id),r=await reconstruct(w,e,()=>{},()=>false)
  cuts.push({id,t:e.at,equal:r.equal,source:hash(JSON.stringify(e)),replayed:hash(JSON.stringify(r.replay))})
 }
 const bad=await reconstruct(w,{...a.by.get(156),text:'dato incompatible'},()=>{},()=>false)
 const final=hash(w.snapshot())
 const res={initial,final,independent:final===initial,cuts,rejected:!bad.equal,rank:picks.map(x=>x.id)}
 fs.writeFileSync('r12/recon.json',JSON.stringify(res,null,1))
 if(!res.rejected||!res.independent||cuts.some(x=>!x.equal))throw Error('Replay')
 console.log('PASS')
}
test()
