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
for(let n=0;n<120;n++)tick(.05)
function read(){return c.jobs.map(j=>[j.id,j.n,j.known,j.goal,j.a.u,j.a.v])}
let before=JSON.stringify(read())
press('KeyG');let data=decodeSnapshot(localStorage.getItem('placilla.explore90'))
for(let n=0;n<90;n++)tick(.05)
press('KeyL')
let prev=JSON.parse(before),now=read()
let results={saved:data.data.time,loaded:c.time,needs:0,positions:0,knowledge:0,goals:0,holders:0}
prev.forEach(([id,n,k,g,u,v],i)=>{
 if(JSON.stringify(n)===JSON.stringify(now[i][1]))results.needs++
 if(JSON.stringify(k)===JSON.stringify(now[i][2]))results.knowledge++
 if(g===now[i][3])results.goals++
 if(u===now[i][4]&&v===now[i][5])results.positions++
})
results.holders=c.stations.filter(s=>s.owner!==null&&c.jobs[s.owner].st===s).length
return results}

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
    'local-test.html',
    fs
      .readFileSync('index.tpl', 'utf8')
      .replace('COVER', fs.readFileSync('cover.jpg').toString('base64'))
      .split('<script>')[0],
  )
  await p.goto('file://' + process.cwd() + '/local-test.html')
  await p.addScriptTag({ content: s })
  const report = await p.evaluate(() => window.verify())

  console.dir(report, { depth: null })
  await b.close()
})().catch((e) => {
  console.log(e)
  process.exit(1)
})
