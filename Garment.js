import * as T from 'three'
import {dress} from './HistoricalDesign'
export function cloth(a,j){
 const job=j.day.job
 if(job==='Registro')return dress(a,j)
 const g=new T.Group();a.extra=g;a.joint('chest').add(g)
 const mantle=job==='Porte'||job==='Huerta',tint=mantle?(job==='Huerta'?0x344e56:0x7a4134):job==='Cuidados'?0xdfdac1:job==='Cocina'?0xb4a583:0x925c40
 function patch(n,m,at){
  const pos=[],cols=[],idx=[]
  for(let y=0;y<=m;y++)for(let x=0;x<=n;x++){
   const [X,Y,Z,C,V=1]=at(x/n,y/m)
   pos.push(X,Y,Z);cols.push(...new T.Color(C).multiplyScalar(V).toArray())
   let k=pos.length/3-1
   if(x&&y)idx.push(k-n-2,k-1,k-n-1,k-1,k,k-n-1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(idx);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.95,vertexColors:true}));mesh.castShadow=true;g.add(mesh)
 }
 const W=a.p.build/100,{sin,cos,PI}=Math
 if(mantle){
  patch(60,36,(u,v)=>{
   const q=u*PI*2,d=sin(q*11+v)*.011+sin(q*19-v)*.004,s=Math.sin(q),f=cos(q)
   return [s*(.097+(.246+d)*Math.pow(v,.44)),.211-(.4+.21*Math.abs(f))*v+.011*sin(q*4)*v,f*(.093+.116*v**.54+d*v)*W,v>.92||v>.83&&v<.86?0xd0ac73:v>.875?0x392d29:tint,.92+9*d]
  })
 }else{
  const fabric=(u,v)=>.008*sin(u*20+v*2)+.004*cos(u*44-v*4)
  patch(25,21,(u,v)=>[(u-.5)*(.236+.18*v),.108-.679*v,.176*W+.013+.053*v*v-.028*(2*u-1)**2+fabric(u,v),v>.95||v>.412&&v<.48?0x664535:tint,.88+fabric(u,v)*11])
  for(let s of [-1,1])patch(5,12,(u,v)=>[s*(.072+v*.051)+.036*(u-.5),.088+.113*sin(v*PI),.195*W*cos(v*PI),tint,.86+.16*sin(u*PI)])
  patch(16,8,(u,v)=>[(u-.5)*.173,-.244-v*.125,.224*W+.012*sin(u*3.14)+.006*cos(12*u),v<.12?0x634227:tint,.85+.08*sin(u*PI)])
 }
}
