import assert from 'node:assert/strict'
import {step,height,perform} from './physics.js'
import {newRun,updateRun} from './run.js'
import {choose} from './courses.js'
import {medals,profile} from './club.js'
import {prepare} from './route.js'
import {slope} from './slope.js'
import {Scene,Texture} from 'three'

const dt=1/120
const fresh=()=>({d:0,v:14,x:0,vx:0,land:0,energy:0,air:0,j:0,tricks:0,rows:[]})
const ride=fresh()
ride.rows.push({ramp:true,d:.05,x:0})
for(let i=0;i<42;i++)assert(step(ride,0,dt))
const high=height(ride),left=ride.air
assert(high>1.8)
assert(perform(ride))
assert.equal(height(ride),high,'A trick started in midair must preserve altitude')
assert.equal(ride.air,left)
for(let i=0;i<100;i++)assert(step(ride,0,dt))
assert.equal(ride.j,1)
assert.equal(ride.tricks,1)

const run={...newRun(),done:1,progress:299,combo:2,comboTime:2}
assert(!updateRun(run,{...fresh(),crash:'tree',d:2},dt,fresh()))
assert.equal(run.progress,0)
assert.equal(run.combo,0)
assert.equal(run.done,1)
const city={...newRun(true),done:2}
assert(!updateRun(city,{...fresh(),roofs:1},dt,{...fresh(),roofs:0}))
assert(updateRun(city,{...fresh(),roofs:2},dt,{...fresh(),roofs:1}))
assert.equal(city.done,3)
const tricks=newRun()
for(const n of [1,2])updateRun(tricks,{...fresh(),lastTrick:2,tricks:n},dt,{...fresh(),tricks:n-1})
assert.equal(tricks.progress,1)
assert(updateRun(tricks,{...fresh(),lastTrick:3,tricks:3},dt,{...fresh(),tricks:2}))
choose(10)
medals({...fresh(),stage:10,d:240},newRun(),true)
assert(!profile.medals.includes(7),'A city run cannot earn the bridge medal')
choose(0)
medals({...fresh(),stage:0,d:240},newRun(),true)
assert(profile.medals.includes(7))

// The incoming strip must span the full width right up to a fork.
const scene=new Scene(),draw=slope(scene,new Texture())
for(const d of [100,505,910]){
 const s={d:d-.1,branch:-1}
 prepare(s)
 const end=s.path(d,0),left=s.path(d,-1),right=s.path(d,1)
 assert(Math.abs(end.x-(left.x+right.x)/2)<1e-6)
 assert(Math.abs(right.x-left.x-7)<1e-6)
 draw(s)
 const [incoming,west,east]=scene.children.map(m=>m.geometry.attributes.position)
 const last=west.count-25
 assert(Math.abs(incoming.getX(4)-west.getX(last+4))<1e-4)
 assert(Math.abs(incoming.getX(20)-east.getX(last+20))<1e-4)
 assert(Math.abs(incoming.getX(12)-west.getX(last+20))<1e-4)
}
console.log('Midair trick, crash, medals and fork checks passed')
