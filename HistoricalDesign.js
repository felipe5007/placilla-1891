import * as T from 'three'
import {h} from './Ground'
function part(parent,g,c,x,y,z){
 const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}))
 parent.add(m);m.position.set(x,y,z);return m
}
function block(o,x,y,z,l,t,d,c){return part(o,new T.BoxGeometry(l,t,d),c,x,y,z)}
export function dress(a,j){
 const job=j.day.job,g=new T.Group();a.joint('chest').add(g);a.extra=g
 const light=0xe8cf93,brown=0x58351f
 if(['Porte','Huerta'].includes(job)){
  const red=job==='Porte'
  for(const [top,bot,y,d,c]of [[.11,.37,.078,.302,red?0x873920:0x254359],[.37,.382,-.085,.024,light],[.382,.394,-.11,.026,red?0x41231a:0x9a4829],[.394,.403,-.13,.015,light],[.403,.418,-.16,.048,red?0x893c28:0x21364a]]){
   const band=part(g,new T.CylinderGeometry(top,bot,d,18,1,true),c,0,y,0);band.scale.z=.57
  }
 }else if(job==='Registro'){
  block(g,0,.02,.15,.037,.56,.025,brown).rotation.z=.62
  block(g,.16,-.23,.15,.26,.22,.1,0x7b4427);block(g,.16,-.17,.205,.27,.105,.018,brown)
  block(g,.16,-.21,.218,.025,.03,.012,light)
 }else{
  const color=job==='Cuidados'?0xe4dfc4:job==='Cocina'?0xbcb395:0x8b5733
  for(let k of [-1,1])block(g,.092*k,.121,.119,.036,.207,.032,color).rotation.x=-.33
  block(g,0,-.075,.159,.282,.33,.024,color)
  block(g,0,-.35,.174,.328,.27,.024,color).rotation.x=-.1
  block(g,0,-.305,.196,.17,.105,.016,job==='Taller'?brown:0x988361)
 }
}
export function cart(a){
 const c=new T.Group();a.root.add(c);a.cart=c
 block(c,0,.5,-1,.89,.09,1.12,0x7b4626)
 for(const s of [-1,1]){
  block(c,.425*s,.66,-1,.06,.34,1.12,0x966442)
  block(c,.33*s,.655,-.37,.043,.055,1.5,0x57351f).rotation.x=-.31
  let wheel=part(c,new T.TorusGeometry(.32,.04,6,22),0x332921,s*.51,.36,-1);wheel.rotation.y=Math.PI/2
  for(let i=0;i<5;i++)block(c,.51*s,.36,-1,.027,.63,.03,0x654125).rotation.x=i*.628
 }
 for(let i=-1;i<=1;i++)block(c,0,.705,-1+i*.32,.66,.36,.3,0xab8c60)
}
export function disposeExtra(a){for(let p of [a.cart,a.extra])p?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
export function house(group,r,put,box,stem,leaf,rand){
 const x=r.x,z=r.z-7.5,y=h(x,z),wood=0x57351f
 const front=new T.Group();group.add(front)
 const wall=0xe0bd87
 put(box,x,y+1.05,z-2.45,7.9,3.35,.32,wall)
 for(let k of [-1,1]){
  put(box,x+k*3.84,y+1.07,z,.29,3.35,5,wall)
  block(front,x+k*2.35,y+1,z+2.48,3.16,3.27,.28,wall)
  block(front,x+k*2.26,y+1.5,z+2.64,1.22,1.12,.06,wood)
  for(let s of [-1,1])block(front,x+k*2.26+s*.25,y+1.5,z+2.69,.43,.93,.03,0x334047)
  for(let i=0;i<9;i++){
   let m=block(front,x,y+3.47-i*.088,z+k*(.19+i*.39),8.66,.14,.445,i%3===0?0x9f4b31:0x90412a);m.rotation.x=.22*k
  }
  for(let i=0;i<3;i++)block(front,x+k*(.91+i*1.42),y+1.27,z+3.22,.11,3.04,.11,wood)
  for(let i=0;i<5;i++)put(box,x+3.48*k,y+.2,z-1.7+i*.8,.43,.4,.72,0x775036)
 }
 block(front,x,y+2.4,z+2.48,1.6,.47,.31,wood)
 block(front,x,y+2.61,z+3.2,8.2,.14,.19,wood)
 for(let i=0;i<55;i++)put(box,x+rand(7.4)-3.7,y+rand(2.5),z-2.28,.035+rand(.24),.018+rand(.05),.022,0xb38b61)
 for(let i=0;i<5;i++)put(box,x,y+.04,z-1.65+i*.77,6.62,.05,.61,i%2?0x8e6b47:0x906449)
 const u=x+4,v=r.z-.76,b=h(u,v)
 for(let i=0;i<8;i++)put(leaf,u+Math.cos(i*.785)*.4,b+.12,v+Math.sin(i*.785)*.4,.2,.14,.19,0x766353)
 put(stem,u,b+.44,v,.37,.46,.36,0x2f2a24)
 put(stem,u,b+.68,v,.326,.024,.326,0x925939)
 for(let k of [-1,1])put(box,u+.39*k,b+.56,v,.18,.05,.08,wood)
 const fire=part(group,new T.IcosahedronGeometry(.21),0xff9b37,u,b+.19,v)
 fire.material.emissive.set(0xe84308)
 for(let i=0;i<26;i++){
 const u=x+((i%2)*2-1)*(7+rand(2)),v=r.z+rand(14)-7
 if(Math.abs(v-r.z)>2&&Math.abs(v-r.z)<6)put(leaf,u,h(u,v)+.17,v,.4+rand(.7),.27+rand(.55),.56,i%2?0x626434:0x595934)
 }
 return {front,fire}
}
// Batch local rigid parts once, preserving local space and vertex colours.
export function fuse(parent){
 const pos=[],normal=[],colors=[]
 for(const m of [...parent.children]){
  m.updateMatrix()
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(m.matrix)
  pos.push(...g.attributes.position.array);normal.push(...g.attributes.normal.array)
  for(let i=0;i<g.attributes.position.count;i++)colors.push(...m.material.color.toArray())
  g.dispose();m.geometry.dispose();m.material.dispose();parent.remove(m)
 }
 const g=new T.BufferGeometry()
 for(const [key,arr] of Object.entries({position:pos,normal,color:colors}))g.setAttribute(key,new T.Float32BufferAttribute(arr,3))
 parent.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
}
