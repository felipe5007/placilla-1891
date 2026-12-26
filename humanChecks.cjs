const fs = require('fs')
const code = require('esbuild').buildSync({
  stdin: {
    contents: `
import * as T from 'three'
import {human,release,animateHuman,level,setLevel} from './HumanCharacterSystem'
import {identity} from './Identity'
import {h} from './Ground'
import {strict as assert} from 'node:assert'
const scene=new T.Scene(),v=new T.Vector3(),records=[],seeds=new Set()
let maxSlopeGap=0,poses=0,vertices=0,heights=[]
for(let i=0;i<24;i++){
 const a=human(scene,i,identity(i),0)
 seeds.add(a.p.seed)
 const lods=[]
 for(let l=0;l<=3;l++){
 setLevel(a,l)
 let g=a.mesh.geometry
 lods.push({tri:g.index.count/3,bytes:g.index.array.byteLength+Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)})
 for(let state of ['espera','miedo','rendición','paseo','herido']){
 a.state=state
 a.root.position.set(47,h(47,32),32)
 a.root.rotation.y=i
 animateHuman(a,{t:1,moving:state==='paseo',fallen:state==='herido'})
 a.root.updateMatrixWorld(true)
 let lo=Infinity,hi=-Infinity
 for(let k=0;k<g.attributes.position.count;k++){
 v.fromBufferAttribute(g.attributes.position,k)
 a.mesh.applyBoneTransform(k,v).applyMatrix4(a.mesh.matrixWorld)
 assert(Number.isFinite(v.length())&&v.distanceTo(a.root.position)<2.5)
 let gap=v.y-h(v.x,v.z)
 lo=Math.min(lo,gap);hi=Math.max(hi,v.y)
 vertices++
 }
 if(Math.abs(lo)>.0001)console.error(i,l,state,lo)
 maxSlopeGap=Math.max(maxSlopeGap,Math.abs(lo))
 if(l===0&&state==='espera')heights.push(hi-a.root.position.y)
 poses++
 }
 }
 records.push({i,p:a.p,lods});release(a)
}
assert.equal(seeds.size,24)
for(let low of [true,false]){
 let l=0,seq=[l]
 for(let d=0;d<90;d+=.1){
 let k=level(45-Math.abs(45-d),low,l)
 if(k!==l)seq.push(k)
 l=k
 }
 assert.deepEqual(seq,[0,1,2,3,2,1,0])
}
assert(maxSlopeGap<.002)
console.log(JSON.stringify({poses,vertices,maxSlopeGap,heights,records},null,2))
`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: 'node',
  write: false,
}).outputFiles[0].text
new Function('require', code)(require)
