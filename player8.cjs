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
function greet(){x=c.jobs[0].a.u;z=c.jobs[0].a.v;press('KeyT')}
greet();for(let n=0;n<130;n++)tick(.05);greet()
press('Digit5');let promised=c.jobs[0].psy.net.pledge
x=-3;z=22;tick(.05);greet();press('Digit4')
if(!promised||c.jobs[0].psy.net.pledge||!c.jobs[0].psy.net.edges[-1].thanks)throw Error('no se confirmó el aviso')
return {promised,edge:c.jobs[0].psy.net.edges[-1],lines:c.transcript.filter(e=>e.listener===-1),recognition:c.jobs[0].psy.social[-1]}}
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
