for(const f of ['main','Lab'])require('fs').writeFileSync(f+'.capture.js',require('fs').readFileSync(f+'.js','utf8').replaceAll("'./Lab'","'./Lab.capture'").replaceAll("'./CampView'","'./CampView.capture'"))
require('fs').writeFileSync('CampView.capture.js',require('fs').readFileSync('CampView.js','utf8').replace('const c = cognition','const c = window.watch = cognition'))
const fs = require('fs'),
  read = (f) => fs.readFileSync(f, 'utf8'),
  jpeg = (f) => fs.readFileSync(f + '.jpg').toString('base64')
let js = require('esbuild').buildSync({
  entryPoints: ['main.capture.js'],
  define: { __TEST__: 'false' },
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text
fs.writeFileSync(
  'test.html',
  read('index.tpl')
    .replace('COVER', jpeg('cover'))
    .replace('CODE', () =>
      js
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
