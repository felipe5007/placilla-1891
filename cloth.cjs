const fs = require('fs'),
  path = require('path')
const root = path.resolve(process.argv[2] || '.')
require('esbuild')
  .build({
    stdin: { contents: fs.readFileSync('cloth.js', 'utf8'), resolveDir: root },
    platform: 'node',
    bundle: true,
    write: false,
    plugins: [
      {
        name: 'trace',
        setup(b) {
          b.onLoad({ filter: /Tailor\.js$/ }, (args) => ({
            contents: fs
              .readFileSync(args.path, 'utf8')
              .replace('const pos = []', 'const trace=[],pos = []')
              .replace(
                'let start = pos.length',
                'trace.push({b,c,start:pos.length/3,n,len:n*rows.length});let start = pos.length',
              )
              .replace(
                'g.setIndex(idx)',
                'g.userData.trace=trace;g.setIndex(idx)',
              ),
          }))
        },
      },
    ],
  })
  .then((r) => new Function('require', r.outputFiles[0].text)(require))
