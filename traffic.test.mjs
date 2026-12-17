import assert from 'node:assert/strict'
import {choose,region} from './courses.js'
import {populate} from './trails.js'
import {step,perform,height} from './physics.js'
choose(10)
assert.equal(region,4)
const s={d:0,x:0,v:20,vx:0,air:0,land:0,rows:[],elapsed:2,energy:0,boost:0,roofTime:0,safe:0,turbo:0}
populate(s,(x,d,kind)=>s.rows.push({x,d,origin:x,kind,obj:{},used:false}),{})
const car=s.rows.find(o=>o.kind==='snowvan'&&o.x===0)
assert(car)
const cars=s.rows.filter(o=>o.kind.endsWith('van'))
const start=cars.map(o=>o.d)
s.v=14;s.tricks=0
const tick=()=>assert(step(s,0,1/120))
while(car.d-s.d>4.5)tick()
for(const [i,o] of cars.entries()){
 assert(o.d>start[i]);assert.equal(o.x,o.origin)
}
assert(perform(s))
for(let i=0;i<130&&!car.bounced;i++)tick()
assert(car.bounced);assert.equal(s.boost,2.5);assert.equal(height(s),1.48)
assert.equal(s.tricks,1);assert.equal(s.air,1.1)
tick()
assert(height(s)>1.48);assert(s.boost<2.5)
for(let i=0;i<135;i++)tick()
assert.equal(height(s),0);assert.equal(s.tricks,1);assert(s.boost>0)
assert(!car.used)
for(let i=136;i<301;i++)tick()
assert.equal(s.boost,0);assert.equal(height(s),0)
console.log('city traffic and snow-roof boost OK',car.d)
