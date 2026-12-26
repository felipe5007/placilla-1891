const fs = require('fs'),
  assert = require('node:assert')
let code = fs.readFileSync('main.js', 'utf8')
code += '\n' + fs.readFileSync('regression.js', 'utf8') + '\n'
code += '\n' + fs.readFileSync('physical.js', 'utf8') + '\n'
code += `
window.verify=()=>{
role=0;start(true);$('panel').querySelector('button').click()
let c=world.npcs.camp
function press(code){window.dispatchEvent(new KeyboardEvent('keydown',{code}));window.dispatchEvent(new KeyboardEvent('keyup',{code}))}
let log=[]
for(let i=0;i<3;i++){
 for(let n=0;n<1500;n++)tick(.1)
 log.push({time:c.time,contacts:c.stats.soc.first,completed:c.stats.completed,groups:c.stats.soc.formed,success:c.stats.soc.success,relays:c.stats.soc.relays,observers:c.jobs.filter(j=>j.psy.net.edges[-1]).length})
}
let stations=c.stations.map(s=>[s.name,s.enabled,s.uses,s.group.parent!=null])
let before=JSON.stringify(c.society)
press('KeyG')
for(let n=0;n<30;n++)tick(.1)
press('KeyL')
if(before!==JSON.stringify(c.society)||!c.stats.soc.formed||!c.stats.soc.sent)throw Error('sin continuidad')
return {log,stations,restored:true,held:c.stations.filter(s=>s.owner!=null).length}}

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
  fs.writeFileSync(
    'explore-test.html',
    fs
      .readFileSync('index.tpl', 'utf8')
      .replace('COVER', fs.readFileSync('cover.jpg').toString('base64'))
      .split('<script>')[0],
  )
  await p.goto('file://' + process.cwd() + '/explore-test.html')
  await p.addScriptTag({ content: s })
  const report = await p.evaluate(() => window.verify())

  console.dir(report, { depth: null })
  await b.close()
})().catch((e) => {
  console.log(e)
  process.exit(1)
})
