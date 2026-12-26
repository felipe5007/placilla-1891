import {audit,evidence,sources} from './HistoricalReconstructionSystem'
const fs=require('fs'),lines=JSON.parse(fs.readFileSync('data11/dialog.json')).flatMap(x=>x.text.split('\n'))
console.log(JSON.stringify({count:lines.length,unique:new Set(lines.map(l=>l.split(' · ')[1])).size,flags:audit(lines),positive:audit(['Un teléfono celular']),refs:sources.length,items:evidence.length}))
