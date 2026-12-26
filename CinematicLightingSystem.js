import * as T from 'three'
import {h} from './Ground'
export function lighting(group,w,sun,hemi,ground,settings){
 const rim=new T.DirectionalLight(0xffebc7,.7)
 group.add(rim,sun.target)
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-11,right:11,bottom:-11,top:11,near:.1,far:60})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.021;sun.shadow.bias=-.0003;sun.shadow.radius=2.4
 ground.receiveShadow=true
 group.traverse(m=>{if(m.isMesh&&m!==ground){m.receiveShadow=true;m.castShadow=m.isInstancedMesh&&m.geometry.type==='BoxGeometry'||m.geometry.type==='BufferGeometry'&&m.parent!==group}})
 const doors=w.regions.map(r=>{
   const pivot=new T.Group();group.add(pivot)
   pivot.position.set(r.x-.76,h(r.x,r.z-7.5),r.z-4.96)
   for(let i=0;i<8;i++){
    let m=new T.Mesh(new T.BoxGeometry(.188,2.28,.08),new T.MeshLambertMaterial({color:i%2?0x784931:0x67412f}));m.position.set(.095+i*.19,1.08,0);m.castShadow=true;pivot.add(m)
   }
   for(let i of [.24,1.82]){const m=new T.Mesh(new T.BoxGeometry(1.5,.103,.06),new T.MeshLambertMaterial({color:0x472f24}));m.position.set(.75,i,.053);pivot.add(m)}
   return pivot
 })
 return (w,t,x,z,ang,homes)=>{
  const sky=w.sky,s=sky.light,a=sky.cloud,warm=Math.min(1,(1-s)**.72*1.25)*(1-.5*a),focus=w.jobs[settings.hero]
  const X=focus?.a.u??x,Z=focus?.a.v??z
  sun.target.position.set(X,h(X,Z),Z);sun.position.set(X-15*Math.cos(ang-.78),6+s*12,Z+13*Math.sin(ang+.5))
  sun.color.setHex(0xfff3de).lerp(new T.Color(0xffa160),warm)
  sun.intensity=s*(3.15-2.19*a);hemi.color.setHex(0xaac9f4);hemi.groundColor.setHex(0xe6b88b);hemi.intensity=.56+s*(1.07+.22*a)
  rim.position.set(7,5,-9);rim.intensity=(.2+s*.72)*(1-.5*a)
  sun.castShadow=settings.quality>=2
  doors.forEach((o,i)=>{
    const r=w.regions[i]
    o.visible=homes[i].front.visible
    const open=w.jobs.some(j=>j.region===i&&Math.abs(j.a.u-r.x)<1.15&&Math.abs(j.a.v-r.z+5)<1.88)
    o.rotation.y+=((open?-1.47:0)-o.rotation.y)*.24
  })
 }
}
export function furnish(w,put,box,stem,leaf){
 let k=147
 const rand=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296)
 for(const r of w.regions){
  const X=r.x,Z=r.z
  for(let i=0;i<4;i++){
   const u=X+(i-1.5)*1.56,z=Z+6.8,y=h(u,z)
   put(box,u,y+.91,z,1.39,.084,.56,0x82583a)
   for(const a of [-1,1])for(const b of [-1,1])put(box,u+.58*a,y+.45,z+.21*b,.079,.91,.074,0x61412a)
   for(let n=0;n<5;n++)put(box,u-.49+rand(),y+.97,z-.16+rand()*.32,.21,.04,.06,0xb88352,0,rand())
  }
  for(let i=0;i<420;i++){
   const x=X+(rand()-.5)*28,z=Z+(rand()-.5)*26,y=h(x,z)
   if(Math.abs(x-X)<6&&Math.abs(z-Z)<9)continue
   const size=.02+.1*rand()
   put(leaf,x,y,z,size,size*.47,size*.84,i%3?0x977659:0x807454,rand(),rand())
   if(i%2)for(let j=-1;j<=1;j++)put(stem,x+.057*j,y+.08,z,.008,.12+rand()*.2,.015,j?0x909249:0x968653,j*.35,rand())
  }
 }
}
export function finishMaterial(mat){
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 wood13;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwood13 = (instanceMatrix * vec4(position,1.0)).xyz;')
 s.fragmentShader='varying vec3 wood13;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p13=wood13;
 float noise13=fract(sin(dot(floor(p13*87.),vec3(12.9898,78.233,39.425)))*43758.5453);
 float fibre13=sin((p13.x+p13.z)*104.+3.*sin(8.*p13.y)+sin(p13.y*3.));
 diffuseColor.rgb*=.95+.13*noise13+.047*fibre13;`)
 }
}
