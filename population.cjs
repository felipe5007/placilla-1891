const fs = require('fs')
const code = require('esbuild').buildSync({
  stdin: {
    contents: fs.readFileSync('population.js', 'utf8'),
    resolveDir: require('path').resolve(process.argv[4]||'.'),
  },
  platform: 'node',
  bundle: true,
  write: false,
}).outputFiles[0].text
new Function('require', code)(require)
