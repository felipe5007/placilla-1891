const fs = require('fs'),
  path = require('path')
const code = require('esbuild').buildSync({
  stdin: {
    contents: fs.readFileSync('audit.js', 'utf8'),
    resolveDir: path.resolve(process.argv[2] || '.'),
  },
  platform: 'node',
  bundle: true,
  write: false,
}).outputFiles[0].text
new Function('require', code)(require)
