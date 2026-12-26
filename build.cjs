const fs = require('fs'),
  read = (f) => fs.readFileSync(f, 'utf8'),
  jpeg = (f) => fs.readFileSync(f + '.jpg').toString('base64')
let js = require('esbuild').buildSync({
  entryPoints: ['main.js'],
  define: { __TEST__: 'false' },
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text
fs.writeFileSync(
  'Placilla-1891-V0.13.html',
  read('index.tpl')
    .replace('COVER', jpeg('cover'))
    .replace('CODE', () =>
      js
        .replace("STORYWEEK",fs.readFileSync("r12/embedded.gz").toString("base64"))
        .replace("WEEKDATA" ,fs.readFileSync("results111/96-0-adaptive-cotidiano-0.gz").toString("base64"))
        .replace('PHOTO', jpeg('68904'))
        .replace(
          'LICENSETEXT',
          read('node_modules/three/LICENSE')
            .replaceAll(String.fromCharCode(34), '&quot;')
            .replaceAll('\n', ' '),
        )
        .replace(/<\/script/gi, '<\\/script'),
    ),
)
const html=read('Placilla-1891-V0.13.html')
fs.writeFileSync('Placilla-1891-V0.13-benchmark.html',html+`<script>
addEventListener('load',()=>{for(let s of ['#world13','#measure10'])document.querySelector(s).click()})
</script>`)
