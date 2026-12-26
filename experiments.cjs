const fs = require('fs')
const code = require('esbuild').buildSync({
  stdin: {
    contents: fs.readFileSync('experiments.js', 'utf8'),
    resolveDir: process.cwd(),
  },
  platform: 'node',
  bundle: true,
  write: false,
}).outputFiles[0].text
new Function('require', code)(require)
