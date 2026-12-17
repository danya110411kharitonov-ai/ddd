// Produce one portable HTML file without changing the Yandex distribution.
import {readFileSync,writeFileSync} from 'node:fs'
import {build} from 'vite'

function inline(path,mime='application/octet-stream'){
 const data=readFileSync('public/'+path).toString('base64')
 return JSON.stringify('data:'+mime+';base64,'+data)
}
const {output}=await build({
 mode:'mobile',
 define:{
  'import.meta.env.SKIER_URL':inline('skier.bin'),
  'import.meta.env.MASK_URL':inline('body.bin'),
  'import.meta.env.JACKET_URL':inline('skier.png','image/png')
 },
 build:{write:false,copyPublicDir:false,modulePreload:false,rollupOptions:{
  input:'game.js',output:{inlineDynamicImports:true}
 }}
})
const script=output.find(item=>item.isEntry)
if(!script||script.imports.length||script.dynamicImports.length)throw Error('Standalone game needs one bundled script')
const page=readFileSync('index.html','utf8')
const license=readFileSync('public/three-license.txt','utf8')
const marker='<script type="module" src="./game.js"></script>'
if(!page.includes(marker))throw Error('Game entry missing')
const html=page.replace(marker,()=>'<!-- '+license+' -->\n<script type="module">'+script.code.replaceAll('</script','<\\/script')+'</script>')
writeFileSync('snow-rush-mobile.html',html)
console.log('snow-rush-mobile.html',Buffer.byteLength(html))
