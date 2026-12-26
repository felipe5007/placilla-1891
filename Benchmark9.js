export function costs(p){
 const out={thinkMs:0,psyMs:0,memoryMs:0,motorMs:0,navMs:0,collisionMs:0,perceptionMs:0,utilityMs:0,turnMs:0,communityMs:0,relationsMs:0,groupsMs:0,infoMs:0,talkMs:0}
 for(const w of p.zones)for(let k in out)out[k]+=w.stats[k]??w.stats.soc[k]??0
 return out
}
export function download(name,text){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export function measure(p,r,done){
 const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'sin identificar'
 let last,base,from,times=[],sum={calls:0,triangles:0,visible:0,renderSubmitMs:0,updateMs:0},initial
 return (t,visible,renderSubmitMs,updateMs,speed)=>{
   if(!initial)initial=t
   if(t-initial<2500)return 'Calentamiento'
   if(!last){last=from=t;base=costs(p);return 'Midiendo'}
   times.push(t-last);last=t
   for(let [k,v] of Object.entries({calls:r.info.render.calls,triangles:r.info.render.triangles,visible,renderSubmitMs,updateMs}))sum[k]+=v
   if(t-from<12000)return 'Midiendo · '+Math.ceil((12000-t+from)/1000)+' s'
   times.sort((a,b)=>a-b)
   const n=times.length,x=costs(p)
   for(const k in sum)sum[k]/=n
   for(const k in x)x[k]=(x[k]-base[k])/n
   const jobs=[...p.registry.values()]
   const result={...p.cfg,gpu,software:/swiftshader|llvmpipe/i.test(gpu),width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,scale:r.getPixelRatio(),speed,warmupMs:from-initial,durationMs:t-from,frames:n,fps:n*1000/(t-from),frameMs:(t-from)/n,p50:times[Math.floor(n*.5)],p95:times[Math.floor(n*.95)],p99:times[Math.floor(n*.99)],individual:jobs.filter(j=>j.level<3).length,rigs:jobs.filter(j=>j.a.mesh).length,heap:performance.memory?.usedJSHeapSize??null,...sum,...x}
   done(result)
   return result.fps.toFixed(1)+' FPS · p95 '+result.p95.toFixed(1)+' ms'
 }
}
