import fs from 'node:fs'
import {zipSync,unzipSync} from 'fflate'
const files={}
for(const path of fs.readdirSync('dist',{recursive:true})){
 if(fs.statSync('dist/'+path).isFile())files[path.replaceAll('\\','/')]=fs.readFileSync('dist/'+path)
}
const zip=zipSync(files),entries=unzipSync(zip)
if(!entries['index.html']||Object.keys(entries).some(k=>/[^a-zA-Z0-9._/-]/.test(k))||Object.values(entries).reduce((s,a)=>s+a.length,0)>1e8)throw Error('ZIP')
fs.writeFileSync('snow-rush.zip',zip)
console.log(Object.keys(entries),zip.length)
