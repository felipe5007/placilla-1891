const build=require('esbuild').buildSync({entryPoints:[process.argv[2]+'.js'],platform:'node',bundle:true,write:false})
new Function('require',build.outputFiles[0].text)(require)
