const fs=require('fs'),src=fs.readFileSync('WorldStateManager.js','utf8')
for(const mode of ['life','story']){
 const text=src.replace('if(!available)w.metrics.wait++','if(!available){w.metrics.wait++;counts[g]=(counts[g]||0)+1;let k=r.name;byRegion[k]=(byRegion[k]||0)+1}')+`
 const counts={},byRegion={},sample=world(96,0,'adaptive','cotidiano',false,'${mode}')
 for(let n=0;n<86400;n++)sample.step()
 if(Object.values(counts).reduce((a,b)=>a+b,0)!==sample.metrics.wait)throw Error()
 require('fs').writeFileSync('r13/queue-${mode}.json',JSON.stringify({counts,byRegion,metrics:sample.metrics,faults:sample.faults},null,2))`
 new Function('require','module',require('esbuild').buildSync({stdin:{contents:text,resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(require,{})
}
