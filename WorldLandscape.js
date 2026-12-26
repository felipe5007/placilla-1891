import {house,fuse} from './HistoricalDesign'
import * as T from 'three'
import {h} from './Ground'
import {grain,random} from './Surface'
import {hour} from './ClimateSystem'
import {lighting,furnish,finishMaterial} from './CinematicLightingSystem'
export function landscape(scene,w,settings=null){
 const start=performance.now()
 const group=new T.Group(),rand=random(1891)
 scene.add(group)
 const batches=new Map(),box=new T.BoxGeometry(),stem=new T.CylinderGeometry(.8,1,1,8),leaf=new T.DodecahedronGeometry(1,0)
 function put(geo,x,y,z,sx,sy,sz,col,rz=0,ry=0){
  if(!batches.has(geo))batches.set(geo,[])
  const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(0,ry,rz);o.updateMatrix()
  batches.get(geo).push([o.matrix,new T.Color(col)])
 }
 const ground=new T.PlaneGeometry(160,160,146,146),a=ground.attributes.position,col=[]
 ground.rotateX(-Math.PI/2)
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i);a.setY(i,h(x,z))
  let c=new T.Color(0x989555).lerp(new T.Color(0xab844d),.5+.45*Math.sin(.23*x+.31*z)).multiplyScalar(.82+rand(.31))
  col.push(c.r,c.g,c.b)
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(col,3));ground.computeVertexNormals()
 const textureStart=performance.now(),tex=grain();tex.repeat.set(48,48)
 const textureMs=performance.now()-textureStart
 const soil=new T.Mesh(ground,new T.MeshLambertMaterial({map:tex,vertexColors:true}));group.add(soil)
 const lines=[]
 for(const e of w.roads){
  const A=w.regions[e.a],B=w.regions[e.b],dx=(B.x-A.x)/e.length,dz=(B.z-A.z)/e.length
  let pts=[],idx=[],colors=[]
  for(let i=0;i<=90;i++){
   for(let k of [-1.46,-.84,-.67,.67,.84,1.46]){
    let x=A.x+dx*e.length*i/90+dz*k,z=A.z+dz*e.length*i/90-dx*k
    pts.push(x,h(x,z)+.045+e.id*.003,z)
    colors.push(...new T.Color(Math.abs(k)===.84?0x92714a:0xc9ab79).multiplyScalar(.92+rand(.15)).toArray())
   }
   if(i<90)for(let j=0;j<5;j++){let n=i*6+j;idx.push(n,n+6,n+1,n+1,n+6,n+7)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals()
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));group.add(m);lines.push(m)
 }
 const interiorStart=performance.now(),homes=[],lamps=[],covers=[]
 for(let r of w.regions){
  let x=r.x,z=r.z
  const timber=0x543823,roof=[0x884433,0x774633,0x935839,0x8d583f][r.id]
  let yy=h(x,z-7)
  if(w.hist){
    const walls=new T.Group()
    function wall(g,x,y,z,sx,sy,sz,c,...rest){
     if(sy!==3.35)return put(g,x,y,z,sx,sy,sz,c,...rest)
     const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.96}))
     m.receiveShadow=true;m.position.set(x,y,z);m.scale.set(sx,sy,sz);walls.add(m)
    }
    const home=house(group,r,settings?wall:put,box,stem,leaf,rand)
    if(settings){group.add(walls);home.walls=walls}
    homes.push(home)
  }else{
  put(box,x,yy+1.18,z-7,7.2,2.9,3.8,0xf1d59c)
  for(let k of [-1,1]){
   put(box,x+k*1.95,yy+3.05,z-7,4.25,.19,4.45,roof,-k*.26)
   for(let i=0;i<23;i++)put(box,x+k*1.95,yy+3.15,z-9.1+i*.19,4.25,.07,.055,0xa35d43,-k*.26)
   put(box,x+2.28*k,yy+1.48,z-5.07,1.14,1.12,.12,timber)
   for(let n of [-1,1])put(box,x+2.28*k+.23*n,yy+1.5,z-4.99,.35,.93,.09,0x485254)
  }
  put(box,x,yy+1,z-5.04,1.25,2.25,.15,timber)
  put(box,x+2.6,yy+2.94,z-8,.52,1.55,.54,0x99644e)
  }
  let dx=x-4,dz=z+4,y=h(dx,dz)
  for(let k of [-1,1])for(let q of [-1,1])put(box,dx+2.55*k,y+1.25,dz+1.3*q,.12,2.85,.12,timber)
  const cover=new T.Mesh(new T.BoxGeometry(5.6,.16,3.2),new T.MeshLambertMaterial({color:roof}))
  cover.position.set(dx,y+2.62,dz);cover.rotation.x=.1;group.add(cover);covers.push(cover)
  for(let n=0;n<3;n++)put(box,dx-1.5+n*1.5,y+.22,dz+.59,1.43,.43,.54,0x845733)
  for(let j of [-4,4]){
   let z1=z-4.1
   for(let i=-1;i<=1;i++){
    put(stem,x+j+i,h(x+j+i,z1)+.48,z1,.37,.96,.37,0x835638)
    for(let k of [.2,.72])put(stem,x+j+i,h(x+j+i,z1)+k,z1,.4,.08,.4,0x464344)
   }
  }
  for(let n=0;n<5;n++)put(box,x+4+n%3-.6,h(x+4,z+5)+.38+Math.floor(n/3)*.79,z+5,.95,.77,.88,0x916436)
  let lamp=new T.Mesh(new T.SphereGeometry(.15),new T.MeshBasicMaterial({color:0xffb65e}))
  lamp.position.set(x+1,yy+2,w.hist?z-5.2:z-4.8);group.add(lamp);lamps.push(lamp)
  let light=new T.PointLight(0xff9044,1,8);light.position.copy(lamp.position);group.add(light);lamp.userData.light=light
 }
 const mergeStart=performance.now()
 if(w.life)for(let home of homes)fuse(home.front)
 const vegetation=performance.now()
 for(let i=0;i<320;i++){
  const x=rand(116)-58,z=rand(116)-58,y=h(x,z),s=1+rand(1.9)
  if(Math.max(Math.abs(x),Math.abs(z))<25)continue
  put(stem,x,y+s*.69,z,.12*s,s*1.6,s*.12,0x523b27)
  for(let k=0;k<4;k++)put(leaf,x+rand(s)-s/2,y+s*(1.3+rand(.6)),z+rand(s)-s/2,s*.8,s*.63,s*.85,[0x525e31,0x6b713e,0x414e2c,0x657342][k])
 }
 for(let i=0;i<3200;i++){
   const x=rand(80)-40,z=rand(80)-40
   if(Math.abs(Math.abs(x)-16)<6||Math.abs(Math.abs(z)-16)<6||Math.abs(Math.abs(x)-Math.abs(z))<2)continue
   put(leaf,x,h(x,z),z,.1+rand(.4),rand(.33),.14+rand(.35),0x78773f)
 }
 if(settings)furnish(w,put,box,stem,leaf);const batch=performance.now()
 for(let [g,b]of batches){
  const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),b.length)
  if(settings&&g===box)finishMaterial(mesh.material);b.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});group.add(mesh)
 }
 const sun=new T.DirectionalLight(0xffe3bc),hemi=new T.HemisphereLight(0xe2edff,0xae8b67)
 group.add(sun,hemi);scene.background=new T.Color();scene.fog=new T.Fog(0xc5cdcf,16,68)
 const direct=settings?lighting(group,w,sun,hemi,soil,settings):null;const rain=new T.BufferGeometry(),p=[]
 for(let i=0;i<950;i++){let x=rand(52)-26,y=rand(22),z=rand(52)-26;p.push(x,y,z,x+.06,y-.46,z)}
 rain.setAttribute('position',new T.Float32BufferAttribute(p,3))
 let drops=new T.LineSegments(rain,new T.LineBasicMaterial({transparent:true,depthWrite:false,color:0xdcf1fe}));group.add(drops)
 return {setup:{terrainMs:interiorStart-start,textureMs,roomsMs:mergeStart-interiorStart,mergeMs:vegetation-mergeStart,vegetationMs:batch-vegetation,buffers:performance.now()-batch},draw(w,t,x,z){
  homes.forEach(({front,fire},i)=>{
    const a=w.regions[i];front.visible=!(Math.abs(x-a.x)<4.2&&Math.abs(z-a.z+7.5)<3)
    const cam=settings?.camera,walls=homes[i].walls
    if(walls)walls.visible=true
    if(cam&&walls)for(let k=0;k<=24;k++){
     const u=Math.abs(x+(cam.x-x)*k/24-a.x),v=z+(cam.z-z)*k/24-a.z+7.5
     if(u<4.2&&Math.abs(v)<2.77&&cam.y*k/24<4.2){
       front.visible=false
       if(u>3.48||v< -2.06)walls.visible=false
     }
    }
    fire.visible=!!a.kettle;fire.scale.y=1+.32*Math.sin(t*6)
  })
  let sky=w.sky,ang=hour(w)*Math.PI/12
  scene.background.set(0x203247).lerp(new T.Color(0xc3dce1),sky.light).lerp(new T.Color(0x829097),.55*sky.cloud)
  scene.fog.color.copy(scene.background);scene.fog.far=25+55*sky.visibility
  sun.position.set(Math.sin(ang)*8,2+sky.light*8,-3);sun.intensity=sky.light*2.1*(1-.68*sky.cloud)
  hemi.intensity=.48+sky.light*1.28
  if(direct){direct(w,t,x,z,ang,homes);scene.fog.near=10;scene.fog.far=26+47*sky.visibility;scene.background.lerp(new T.Color(0xffc894),.19*sky.light*(1-sky.cloud));scene.fog.color.copy(scene.background)}
  drops.visible=sky.rain>.02;drops.material.opacity=sky.rain*.68;drops.position.set(x,3-(t*8)%10,z)
  soil.material.color.setScalar(1-w.regions[0].wet*.34)
  lines.forEach((m,i)=>m.material.color.set(w.roads[i].closed?0xbc6658:0xffffff).multiplyScalar(1-.43*w.regions[w.roads[i].a].wet))
  lamps.forEach((l,i)=>{l.userData.light.intensity=(1-sky.light)*11;if(w.hist)l.visible=homes[i].front.visible;covers[i].visible=w.regions[i].cover>0})
 },dispose(){sun.shadow.dispose();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});tex.dispose();scene.remove(group)}}
}
