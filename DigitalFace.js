// Local coordinates in millimetres about the legacy head joint.
import * as T from 'three'
const {abs,sin,cos,exp,sqrt,PI,max,min,pow}=Math, clamp=(x,l=0,h=1)=>min(h,max(l,x)), bell=(x,y)=>exp(-x*x-y*y)
const skin=[0xbb7956,0x986146,0xdaa080,0xc48963,0xac6b4a],hair=[0x211b18,0x462c20,0x302322,0x59402b]
export function face(a,low){
 const p=a.p, female=p.female, base=new T.Color(skin[p.tone]),age=clamp((p.age-26)/32),dark=new T.Color(hair[p.hair]).lerp(new T.Color(0x938379),age*age*.52)
 let seed=p.seed|0;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const F=p.face/100,W=(female?.952:1)*F,J=1+(p.jaw-1)*.84, nose=p.nose*(female?.93:1),eyeY=64+4*(rnd()-.5),eyeX=31.7*F+2*(rnd()-.5),lipY=1+5*(rnd()-.5),lipW=(21+rnd()*5)*(female?1.04:1),offset=rnd()*3-1.5,slant=rnd()*3-1,facialWidth=12.4+rnd()*1.9
 const rows=[[-53,4,14,39],[-50,20,38,32],[-45,32,52,26],[-37,43,61,19],[-28,50,73,9],[-16,55,79,2],[-5,59,82,0],[11,62,86,-1],[29,66,88,-3],[46,70,91,-4],[63,71,92,-6],[81,72,94,-6],[106,71,94,-7],[126,65,89,-9],[144,51,72,-10],[157,32,45,-10],[164,1,1,-10]]
 function profile(y){
  let i=1;while(i<rows.length-1&&y>rows[i][0])i++
  const a=rows[i-1],b=rows[i],f=clamp((y-a[0])/(b[0]-a[0])),l=rows[max(0,i-2)],r=rows[min(rows.length-1,i+1)]
  function val(k){return a[k]+(b[k]-a[k])*f*f*(3-2*f)+f*(1-f)*(b[0]-a[0])*((1-f)*(b[k]-l[k])/(b[0]-l[0])-f*(r[k]-a[k])/(r[0]-a[0]))}
  return [val(1)*W*(1+(J-1)*clamp((35-y)/70)),val(2),val(3)]
 }
 function relief(x,y){
  let u=abs(x),e=u-eyeX,n=x-offset*.6
  return 5.4*bell(e/26,(y-40)/19)+2.1*bell((u-50)/16,(y-38)/16)-6*bell(e/18,(y-eyeY)/12)+4.4*bell(e/22,(y-80)/9)
    +nose*(11*bell(n/9.9,(y-49)/27)+18*bell(n/10,(y-32)/10)+8*bell((abs(n)-10)/6,(y-27)/6))
    +6*bell(x/27,(y-lipY)/16)+1.6*bell((u-5)/4,(y-13)/10)-2*bell(x/3,(y-13)/8)
    +4*bell(x/22,(y+32)/13)-1.8*bell(x/17,(y+14)/7)
    -(1.4+age)*bell((u-19+.37*(y-17))/3,(y-10)/16)-3*bell((u-49)/11,(y-6)/23)
 }
 function Z(x,y){let [w,d,c]=profile(y);return c+d*pow(max(0,1-(x/w)**2),.42)+relief(x,y)}
 const pos=[],rgb=[],idx=[],dynamic=[],group=new T.Group()
 group.scale.setScalar(.001);a.joint('head').add(group)
 const col=new T.Color()
 function patch(n,m,fn,reverse=false){
  let start=pos.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const [x,y,z,c,s=1,k]=fn(i/n,j/m,i,j)
   if(k)dynamic.push([pos.length,k])
   pos.push(x,y,z);col.set(c).multiplyScalar(max(.06,s));rgb.push(col.r,col.g,col.b)
   const h=start+i+j*(n+1)
   if(i&&j){const a=h-n-2,b=h-n-1,d=h-1;reverse?idx.push(a,d,b,b,d,h):idx.push(a,b,d,d,b,h)}
  }
 }
 const meshDone=(dynamicSurface=false)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals()
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide})
  const o=new T.Mesh(g,m);group.add(o);o.castShadow=true;o.receiveShadow=true
  pos.length=idx.length=rgb.length=0
  return g
 }
 const baseC=base.clone()
 patch(low?52:144,low?42:106,(u,v,i,j)=>{
  const y=-53+217*v,[w,d,c]=profile(y),q=(u-.5)*2*PI,theta=q-.53*sin(q),f=cos(theta),x=w*sin(theta),X=abs(x),e=X-eyeX,Y=y-eyeY
  const front=clamp(f*3),z=c+d*Math.sign(f)*pow(abs(f),.84)+relief(x,y)*front
  const blush=bell(e/23,(y-35)/13)+.45*bell(x/12,(y-30)/12)
  let shade=1-.24*bell(e/20,Y/11)-.22*bell(x/14,(y-22)/5)-.09*bell(x/25,(y+12)/6)-.09*bell((X-21+.36*(y-10))/3,(y-9)/18)
  shade-=.08*bell((X-45)/22,(y-60)/37)+age*.14*bell(e/17,(Y+10)/5)
  const hue=baseC.copy(base).lerp(new T.Color(0xa34836),front*blush*.22)
  if(p.beard&&front&&y<22-15*bell(x/25,0)&&X>12)hue.lerp(dark,.14)
  const pore=.97+.055*rnd();return [x+offset*bell(y/58,0),y,z,hue,pore*(.76+.24*clamp((y+48)/23))*(1+front*(shade-1)),front&&y<53?'skin':null]
 })
 const pale=new T.Color(0xeee2d5),lip=new T.Color(female?0xab5d56:0x965c4d).lerp(base,.31)
 function oval(x,y,z,w,h,d,c,n=10,angle=0){
  patch(n,Math.ceil(n*.62),(u,v)=>{let r=cos((v-.5)*PI),q=2*PI*u,t=w*r*sin(q);return [x+t,y+h*sin((v-.5)*PI)+t*angle,z+d*r*cos(q),c,.93+.07*v]})
 }
 function stroke(points,r,c,steps=8,k=null){
  if(low&&r<.65)return
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  patch(4,steps,(u,v)=>{const t=path.getPoint(v),s=path.getTangent(v),o=new T.Vector3().crossVectors(s,new T.Vector3(0,0,1)).normalize(),j=o.clone().cross(s).normalize()
   const radius=r*(.14+.86*pow(sin(v*PI),.5))
   t.addScaledVector(o,sin(u*PI*2)*radius).addScaledVector(j,cos(u*PI*2)*radius)
   return [t.x,t.y,t.z,c,1,k]},true)
 }
 const animEyes=[]
 for(const sign of [-1,1]){
  const x0=sign*eyeX+offset*.33,y0=eyeY+sign*.55,scale=facialWidth
  const corner=t=>y0+slant*t-1.1*t*t
  const depth=(t,y)=>Z(x0+t*scale*sign,y)+.65+(1-t*t)*max(.4,6.2-.048*(y-y0)**2)
  // Independent curved ocular surfaces. Upper/lower lid borders converge over each eye.
  const iris=new T.Color([0x4b3120,0x38261e,0x625333,0x453126][(p.seed>>4)%4])
  const N=low?18:48,M=low?6:18
  patch(N,M,(u,v,i,j)=>{
   const t=2*u-1,b=pow(max(0,1-t*t),.72),x=x0+t*scale*sign,y=corner(t)+b*(-4.1+v*10.1),z=depth(t,y)
   const k={type:'eye',t,v,b,sign,x0,y0}
   animEyes.push([pos.length,k,iris])
   return [x,y,z,pale,1,k]
  },sign<0)
  for(const upper of [1,-1]){
   patch(N,6,(u,v)=>{
    const t=u*2-1,b=pow(max(0,1-t*t),.72),x=x0+t*scale*sign,edge=corner(t)+(upper>0?6:-4.1)*b
    let y=edge+v*upper*(upper>0?8:6)*b,z=depth(t,edge)*(1-v)+(Z(x,y)+.35)*v+sin(v*PI)*1.25*b
    return [x,y,z+.16,base,(upper>0?.87:.96)-.19*sin(v*PI)**6,{type:'lid',upper,v,b,sign,t,y0}]
   },sign*upper<0)
   const line=[]
   for(let i=0;i<=12;i++){
    const t=i/6-1,b=pow(max(0,1-t*t),.72),x=x0+t*scale*sign,y=corner(t)+b*(upper>0?6:-4.1)
    line.push([x,y,depth(t,y)+.57])
   }
   if(upper===1)stroke(line,.69,dark,20,{type:'lash',x0,y0})
  }
  for(let k=0;k<(low?3:10);k++){
   const path=[]
   for(let i=0;i<=6;i++){
    const t=i/6,x=sign*(12+43*t+(k%3)*1.35)+offset*.29,y=eyeY+12+5*sin(t*3.35)-3*t+sign*.8+(k-4)*(low?1:.53)*(1-.8*t)*(.37+.63*sin(Math.PI*t)**.4)
    path.push([x,y,Z(x,y)+1.5])
   }
   stroke(path,(low?1.5:.6)*p.brow,dark,12,{type:'brow'})
  }
  const x=sign*8.7+offset*.65
  oval(x,25.4,Z(x,25.4)+.5,3.8,1.36,1.35,0x4e271e,12,.28*sign)
  const X=sign*70*W
  oval(X,43,0,9,26,13,base,16,sign*.12)
  oval(X+sign*3,44,9,5.5,15,4,lip,12)
  stroke([[X+sign*4,26,10],[X+sign*8,45,10],[X+sign*6,65,9],[X-sign*2,64,11],[X-sign*3,49,12]],2.35,base)
  if(!low&&age>.49){
   for(let k=0;k<2;k++)stroke([0,1,2,3,4].map(i=>{const x=sign*(20+i*6),y=eyeY-8-k*2-3*sin(i*PI/4);return [x,y,Z(x,y)+.32]}),.11+.17*age,base.clone().multiplyScalar(.58))
  }
 }
 for(const l of [1,-1,0]){
  patch(low?20:48,5,(u,v)=>{
   const t=u*2-1,b=pow(max(0,1-t*t),.78),x=t*lipW+offset,y=lipY+1.35*t*t-.48*cos(t*PI*2)+b*(l===1?.36+v*(3.7+1.4*sin(abs(t)*5)):l===-1?-v*5.4-.5:.55-1.25*v)
   return [x,y,Z(x,y)+b*(l===0?1.4:1.7+1.28*sin(v*PI))+.45,l===0?0x452522:lip,l===1?.74+.12*v:1,{type:'lip',b,t,l,v}]
  },l!==1)
 }
 if(age>.53&&!low)for(let j=0;j<3;j++)stroke(Array.from({length:9},(_,i)=>{let x=(i-4)*9,y=92+j*5+1.3*sin(i*1.4+j);return [x,y,Z(x,y)+.22]}),.18*age,base.clone().multiplyScalar(.58))
 const skinMesh=meshDone(),attr=skinMesh.attributes.position,colors=skinMesh.attributes.color,orig=attr.array.slice()
 function scalp(q,v){
  const f=cos(q),line=54+(female?54:60)*f+8*sin(3*q+p.hair)*max(0,f)+7*cos(4*q)+age*9+8*sin(q*2+p.hair)
  const y=line+(164-line)*v,[w,d,c]=profile(y),lift=(female?13:7)+p.hair*1.35
  return [(w+lift*(1-v))*sin(q),y+lift*v+10*sin(q*2+p.hair)*sin(PI*v)+4*sin(q*7)*sin(PI*v),c+(d+lift*(1-v))*Math.sign(f)*pow(abs(f),.84)]
 }
 patch(54,16,(u,v)=>[...scalp(u*PI*2,v),dark,.82+.18*sin(u*67+v*8)])
 for(let i=0;i<(low?32:158);i++){
  const q=i*2.4,r=.82+rnd()*1.76
  stroke([0,.12,.32,.57,.8,1].map(v=>{const [x,y,z]=scalp(q+(female?.58:.88)*v*(p.hair%2?-1:1),v);return [x*1.025,y+v*1.45-3*rnd(),z*1.024]}),r,dark.clone().multiplyScalar(.74+rnd()*.68),9)
 }
 if(female)for(let side of [-1,1])for(let k=0;k<(low?4:16);k++){
  const i=k*.69
  stroke([[side*(16+i),127,78],[side*(52+i),109,66],[side*(68+i),81,42],[side*(72+i),66,-3],[side*58,47,-68],[side*31,47,-101]],2.2,dark.clone().multiplyScalar(.65+rnd()*.96),16)
 }
 if(female)oval(0,50,-101,43,43,39,dark,24)
 for(const s of [-1,1]){
  if(!female&&p.beard){
   for(let i=0;i<(low?12:42);i++){
    const f=rnd(),d=dark.clone().multiplyScalar(.68+rnd()*.73)
    stroke([0,.27,.55,.8,1].map(t=>{const x=s*(.6+26*t)+offset,y=19-11*f-14*t*t-(p.beard===3?4*t:0);return [x,y,Z(x,y)+3+2*sin(PI*t)]}),low?2.1:1.38,d,9)
   }
   if(p.beard>1)for(let i=0;i<(low?24:110);i++){
    const h=rnd(),x=s*(1+54*h),y=-16+37*h*h
    stroke([0,.3,.6,1].map(t=>{const xx=x*(1-.34*t),yy=y-(29+28*h)*t;return [xx,yy-7*t*t,Z(xx,max(-40,yy))+2+4*t]}),low?2.45:1.65,dark.clone().multiplyScalar(.68+.74*rnd()),6)
   }
  }
 }
 if(!female&&p.seed%4!==0&&a.job!=='Cuidados'){
  const straw=p.cloth===6||a.job==='Huerta',hat=straw?0xb5905d:p.seed%2?0x4b4038:0x3c3732
  const rings=[[111,82,99],[112,straw?172:133,straw?185:145],[116,straw?172:133,straw?185:145],[118,91,110],[132,89,108],[134,89,108],[169,84,100],[180,79,96],[184,70,89],[182,1,1]]
  patch(48,rings.length-1,(u,v,i,j)=>{const [y,x,z]=rings[j],t=u*PI*2;return [sin(t)*x,y+(j<3?7*sin(t)**2-5*cos(t):0),cos(t)*z-7,j===4||j===3?0x291e19:hat,1+.045*cos(t*44)]})
 }
 meshDone()
 const c0=new T.Color(),pupil=new T.Color(0x171415)
 function update(m){
  const {blink,smile,fear,sad,effort,fatigue,open,gaze,pitch}=m
  const aperture=clamp(1+.23*fear-.23*smile-.39*fatigue-.16*effort,.22,1.24)*(1-blink)
  for(const [i,k]of dynamic){
   const x=orig[i],y=orig[i+1],z=orig[i+2],d=attr.array
   if(k==='skin'||k.type==='lip'){
    const t=clamp(abs(x-offset)/lipW),lip=k!=='skin',b=lip?k.b:bell(x/24,(y+15)/24)
    d[i]=x+Math.sign(x)*2.6*smile*bell((abs(x)-lipW)/13,(y-lipY)/14)
    d[i+1]=y+(6*smile-4*sad)*t**1.7*bell((abs(x)-lipW)/18,(y-lipY)/15)-open*(lip?b*8*(k.l===1?0:k.l===0?k.v:1):clamp((lipY-y)/12)*7)
    d[i+2]=z+(lip?0:smile*2*bell((abs(x)-30)/15,(y-40)/15))
   }else if(k.type==='brow')d[i+1]=y+fear*5+sad*(7-abs(x)*.18)-effort*(5-abs(x)*.092)
   else if(k.type==='lash')d[i+1]=y-(1-aperture)*7*clamp(1-((x-k.x0)/facialWidth)**2)**.72
   else{
    const change=k.type==='eye'?1.1-k.v*10.1:(k.upper>0?-7:3.1)*(1-k.v)
    d[i+1]=y+(1-aperture)*k.b*change
    d[i+2]=z+.64*(1-aperture)*k.b*(k.type==='eye'?1:1-k.v)
   }
  }
  for(const [i,k,iris]of animEyes){
   const x=orig[i]-k.x0-gaze*5+k.sign*.65,y=attr.array[i+1]-k.y0+pitch*4,r=Math.hypot(x,y)
   c0.copy(r<2.36?pupil:r<5.35?iris:r<5.88?dark:pale)
   c0.multiplyScalar((.41+.54*(1-k.v))*(r<6?1.15:.84))
   if((x+1.5)**2+(y-1.45)**2<1.12)c0.set(0xfff5dd)
   c0.toArray(colors.array,i)
  }
  attr.needsUpdate=colors.needsUpdate=true
 }
 return {group,update,dispose(){group.removeFromParent();for(const o of group.children){o.geometry.dispose();o.material.dispose()}}}
}
