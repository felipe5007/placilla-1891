const fs = require('fs'),
  path = require('path'),
  { chromium } = require('playwright')
const root = path.resolve(process.argv[2] || '.'),
  label = process.argv[3] || '03'
const poses = [
  ['Camino', 0, 17, 0, -0.055],
  ['Encuentro', 0, 3, 0, -0.1],
  ['Ladera', 13, 17, -0.66, -0.04],
  ['Campamento',0,17,Math.PI,-.12],
  ['Tomas', 2, 14.35, 0, -0.26],
]
let source =
  fs.readFileSync(root + '/main.js', 'utf8') +
  `
window.begin=()=>{low=${process.argv[4] === 'low'};start(true);document.querySelector('#panel button').click()}
window.view=(u,v,y,p)=>{
 x=u;z=v;yaw=y;pitch=p;sway=false
 let gl=render.getContext(),times=[],pix=new Uint8Array(4)
 for(let i=0;i<5;i++){
 let before=performance.now()
 tick(1/60)
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix)
 if(i>=2)times.push(performance.now()-before)
 }
 const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 let objects=0;scene.traverseVisible(o=>{if(o.isMesh||o.isSprite||o.isPoints){if(!o.frustumCulled||(o.isSprite?fr.intersectsSprite(o):fr.intersectsObject(o)))objects++}})
 const ms=times.reduce((a,b)=>a+b)/times.length
 return {objects,x,z,yaw,pitch,ms,fps:1000/ms,times,calls:render.info.render.calls,triangles:render.info.render.triangles,...render.info.memory,active:actors.filter(a=>a.present).length,visible:actors.filter(a=>a.root.visible&&fr.containsPoint(new T.Vector3(a.u,h(a.u,a.v)+1,a.v))).length,heap:performance.memory?.usedJSHeapSize,free:world.navigation.clear(x,z),png:canvas.toDataURL()}
}`
let code = require('esbuild').buildSync({
  stdin: { contents: source, resolveDir: root },
  define: { __TEST__: 'false' },
  bundle: true,
  write: false,
}).outputFiles[0].text
;(async () => {
  let b = await chromium.launch({
    executablePath: await (
      await import('@sparticuz/chromium')
    ).default.executablePath(),
    args: [
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--enable-precise-memory-info',
    ],
  })
  let p = await b.newPage({ viewport: { width: 960, height: 600 } })
  p.on('pageerror', (e) => console.error(e))
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(-850))
  })
  await p.setContent(
    fs
      .readFileSync(root + '/index.tpl', 'utf8')
      .split('<script>')[0]
      .replace(
        'COVER',
        fs.readFileSync(root + '/cover.jpg').toString('base64'),
      ),
  )
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0
    HTMLCanvasElement.prototype.requestPointerLock = () => {}
  })
  await p.addScriptTag({ content: code })
  await p.evaluate(() => window.begin())
  let data = []
  for (let [name, ...pose] of poses) {
    let { png, ...stats } = await p.evaluate((a) => window.view(...a), pose)
    fs.writeFileSync(
      label + '-' + name + '.png',
      Buffer.from(png.split(',')[1], 'base64'),
    )
    console.log(name, stats)
    data.push({ name, ...stats })
    fs.writeFileSync(label + '.json', JSON.stringify(data, null, 2))
  }
  await b.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
