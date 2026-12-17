import assert from 'node:assert/strict'
import {choose,line,region} from './courses.js'
import {populate} from './trails.js'
import {prepare,width} from './route.js'
import {step} from './physics.js'
import {recover} from './contest.js'
const patterns=new Set()
for(let id=1;id<=12;id++){
 choose(id)
 const s={d:0,rows:[]},kinds=new Set(),curve=[]
 for(let d=0;d<line;d+=12){
  s.d=d;prepare(s)
  curve.push(Math.round(s.path(d+20).x*10))
  assert(Number.isFinite(s.path(d+120).z))
  populate(s,(x,d,kind)=>{
   assert(Number.isFinite(d)&&Math.abs(x)<width(d),JSON.stringify({x,d,kind,region}))
   kinds.add(kind)
   s.rows.push({x,d,kind})
  },'ramp')
 }
 patterns.add(curve.join())
 assert(kinds.has(['','glacier','gate','lava','van'][region]))
 assert(!s.rows.some(o=>o.d>line))
 console.log(id,s.rows.length,'objects')
}
assert.equal(patterns.size,12)
function ride(kind,x,air=0){
 const s={x,vx:0,v:20,air,elapsed:0,d:50,rows:[{kind,d:50,origin:0,x:0}],energy:0,gates:0,land:0}
 return [step(s,0,.005),s]
}
choose(4)
assert.equal(ride('gate',0)[1].gates,1)
assert.equal(ride('gate',2)[1].gates,0)
assert(!ride('banner',0)[0])
choose(7)
assert(ride('lava',3,.5)[0])
const [ok,s]=ride('lava',3)
assert(!ok);recover(s);assert(step(s,0,.005))
choose(10)
assert(!ride('van',0)[0])
assert(!ride('snowvan',0)[0])
assert(ride('van',2.2)[0])
