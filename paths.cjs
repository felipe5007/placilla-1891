const fs = require('fs'),
  assert = require('node:assert')
let code = fs.readFileSync('main.js', 'utf8')
code += '\n' + fs.readFileSync('regression.js', 'utf8') + '\n'
code += '\n' + fs.readFileSync('physical.js', 'utf8') + '\n'
code += `
window.verify=()=>{
let results=[]
function press(k){window.dispatchEvent(new KeyboardEvent('keydown',{code:k}));window.dispatchEvent(new KeyboardEvent('keyup',{code:k}))}
for(role=0;role<5;role++)for(let j=0;j<3;j++){
start(false);$('panel').querySelector('button').click();tick(.04)
keys.add('ControlLeft');tick(.09);keys.clear();if(eye>1.2)throw Error('crouch')
let y=yaw;drag=true;document.dispatchEvent(new MouseEvent('mousemove',{movementX:50}));drag=false;if(yaw===y)throw Error('look')
for(let i=0;i<5;i++){
let [u,v]=sites[target]
let route=[[u,v]]
if(i===4)route=[[0,-11],[-7,-11],[-7,-16],[u,v]]
if(i===3&&j===0)route=[[0,-14],[u,v]]
if(i===1&&role===1)route=[[0,-7],[u,v]]
if(i===2&&role===2)route=[[-1,2],[u,v]]
if(i===2&&role===3)route=[[-9.7,3],[-9.7,-6],[-2,-6],[u,v]]
if(i===1&&role===3)route=[[-7,6],[u,v]]
for(let [a,b] of route){
keys.add('KeyW')
for(let n=0;n<230&&dist(a,b)>(a===u&&b===v?2.65:.5);n++){
yaw=Math.atan2(x-a,z-b);tick(.06)}
keys.clear()}
tick(.06);if(near!==target)throw Error([role,j,i,near,target,x,z,u,v].join(' / '));press('KeyE');if(i===3&&stage===3||i===4&&page!=='end'){for(let wait=0;wait<205;wait++)tick(.06);press('KeyE')}
if(i===2)$('panel').querySelectorAll('button')[j].click()
}
if(page!=='end')throw Error(page);results.push([role,choice,stage]);home()}
role=1;start(false);$('panel').querySelector('button').click()
x=-4;z=2;tick(.05);actors[2].p.height=189;press('KeyF');if(letter!==1||page!=='station')throw Error('letter pickup')
$('panel').querySelector('button').click();home();actors[2].p.height=155;stored=decodeSave(JSON.stringify(stored));restore();if(actors[2].p.height!==189)throw Error('profile restore');console.log('APPEARANCE RESTORE PASS');if(letter!==1||x!==-4)throw Error('letter save')
x=-2;z=6;tick(.05);press('KeyF');if(letter!==2)throw Error('letter delivery');press('KeyM');if(page!=='map')throw Error('map');press('KeyM')
advance(1);advance(2);tick(.05);decide('help');x=1.52;z=-15;tick(.05);press('KeyE');if(stage!==3)throw Error('early finish')
for(let i=0;i<220;i++)tick(.06)
press('KeyE');if(stage!==4)throw Error('wait for rescue')
home();role=0;start(true);$('panel').querySelector('button').click();tick(.06);if(!playing||!free)throw Error('free')
let physical=territoryChecks();home();role=0;start(true);$("panel").querySelector("button").click();tick(.06);return {results,physical,checks:regression()}}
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
  assert.strictEqual(report.results.length, 15)
  console.dir(report, { depth: null })
  await b.close()
})().catch((e) => {
  console.log(e)
  process.exit(1)
})
