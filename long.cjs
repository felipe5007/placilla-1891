const fs = require('fs'),
  assert = require('node:assert')
let code = fs.readFileSync('main.js', 'utf8')
code += '\n' + fs.readFileSync('regression.js', 'utf8') + '\n'
code += '\n' + fs.readFileSync('physical.js', 'utf8') + '\n'
code += `
window.verify=()=>{
role=0;start(true);$('panel').querySelector('button').click()
let c=world.npcs.camp,begin=performance.now(),heap=[],maxAge=0,collisions=0,minDistance=99,obstructions=0
for(let n=0;n<3600;n++){
 tick(.05)
 if(n%360===0)heap.push(performance.memory?.usedJSHeapSize)
 for(const j of c.jobs){
 if(j.stage!=='idle')maxAge=Math.max(maxAge,j.age)
 const a=j.a
 if(!world.navigation.clear(a.u,a.v,.22))obstructions++
 for(const b of actors)if(b!==a&&b.present){
 let d=Math.hypot(a.u-b.u,a.v-b.v);if(d<.45)collisions++;minDistance=Math.min(minDistance,d)
 }
 if(!Number.isFinite(a.root.position.y))throw Error('nonfinite')
 }
}
return {elapsed:(performance.now()-begin)/1000,sim:c.time,stats:c.stats,heap,maxAge,collisions,minDistance,obstructions,states:c.jobs.map(j=>[j.stage,j.last])}}
`
let s = require('esbuild').buildSync({
  stdin: { contents: code, resolveDir: process.cwd() },
  define: { __TEST__: 'true' },
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text
const { chromium } = require('playwright')
;(async () => {
  let b = await chromium.launch({
    executablePath: await (
      await import('@sparticuz/chromium')
    ).default.executablePath(),
    args: [
      '--no-sandbox',
      '--enable-precise-memory-info',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
    ],
  })
  let p = await b.newPage({ viewport: { width: 960, height: 600 } })
  p.on('pageerror', (e) => console.log('ERR', e))
  p.on('console', (m) => console.log(m.text().slice(0, 300)))
  await p.setContent(
    fs
      .readFileSync('index.tpl', 'utf8')
      .replace('COVER', fs.readFileSync('cover.jpg').toString('base64'))
      .split('<script>')[0],
  )
  await p.addScriptTag({ content: s })
  const report = await p.evaluate(() => window.verify())

  console.dir(report, { depth: null })
  await b.close()
})().catch((e) => {
  console.log(e)
  process.exit(1)
})
