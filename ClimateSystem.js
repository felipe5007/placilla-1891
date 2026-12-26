export const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
export const hour=w=>(w.time/3600+w.control.hour)%24
export function climate(w,advance=true){
 const t=w.time,c=w.control,phase=(t+31*w.seed)/760,light=clamp(.5+.75*Math.sin((hour(w)-6)*Math.PI/12))
 const cloud=c.cloud??clamp(.49+.47*Math.sin(phase))
 const rain=c.rain??clamp((cloud-.68)*3)
 const wind=c.wind??(.32+.22*Math.cos(phase*2))
 const humidity=c.humidity??(.45+.5*cloud)
 const temp=c.temp??(7+10*light-3*cloud)
 const visibility=c.visibility??clamp((.45+.55*light)*(1-.48*rain-.44*clamp((humidity-.75)*4)),.15,1)
 const old=w.sky?.rain
 w.sky={cloud,rain,wind,humidity,temp,visibility,light}
 for(const r of w.regions){
  if(advance)r.wet=clamp(r.wet+rain*.012*(1+r.id*.045)-(.0006+.002*light+.001*wind)*(1-humidity*.6))
  r.cold=clamp((13-temp)/12+.42*wind+.23*rain)
 }
 if(old!=null&&(old>.2)!==(rain>.2)){w.metrics.weather++;w.log('Clima',rain>.2?'Comienza la lluvia':'Cede la lluvia')}
}
export function exposure(w,j,r){
 let k=w.sky
 return clamp(.64*k.rain+.24*r.cold+.19*r.wet+.15*(1-k.light))*(j.day?.inside?.1:j.stage==='use'&&j.goal==='Reposo'?.12:1)
}
