import assert from 'node:assert/strict'
import {step,turbo,perform} from './physics.js'
import {height,special} from './physics.js'
const fresh=()=>({d:0,x:0,v:14,vx:0,air:0,land:0,shield:false,energy:0,boost:0,turbo:0,safe:0,smash:0,rows:[]})
function hit(s,kind){
 s.rows=[{kind,x:s.x,origin:s.x,d:s.d+.1}]
 return step(s,0,1/120)
}
const s=fresh()
for(const ability of [0,1,2]){
 const a={...fresh(),ability,demolished:0,tricks:0}
 assert(special(a));assert(!special(a))
 if(ability===0)assert.equal(a.freeze,4)
 if(ability===1){
  for(let i=0;i<120;i++)step(a,0,1/120)
  assert(height(a)>3.9)
  const y=height(a);assert(perform(a));assert.equal(height(a),y);assert(!perform(a))
 }
 if(ability===2){assert(hit(a,'crate'));assert(hit(a,'ice'));assert.equal(a.demolished,2)}
}
for(const jump of [false,true]){
 const a={...fresh(),routePlay:true,d:213,branch:1,edge:0,tricks:0}
 if(jump)perform(a)
 let alive=true
 while(a.d<225&&alive)alive=step(a,0,1/120)
 assert.equal(alive,jump)
 if(!alive)assert.equal(a.crash,'gap')
}
console.log('powers, double jump and bridge OK')
const bonuses={...fresh(),coins:0}
assert(hit(bonuses,'magnet'))
bonuses.rows=[{kind:'star',x:5,d:bonuses.d+.1}]
assert(step(bonuses,0,1/120));assert.equal(bonuses.coins,1)
import {climate} from './biomes.js'
for(let d=150;d<=750;d+=150){
 assert.equal(climate(d).mix,.5)
 assert.equal(climate(d-36).mix,0)
 assert.equal(climate(d+36).mix,1)
 assert(Math.abs(climate(d-.01).night-climate(d+.01).night)<.001)
}
for(const k of ['snowman','stump','sled','cones','hut']){
 assert(!hit(bonuses,k));assert(!hit(fresh(),k))
}
for(const jump of [false,true]){
 const a={...fresh(),routePlay:true,d:278,edge:0,escapes:0,tricks:0}
 let alive=true
 while(a.d<404&&alive){
 if(jump&&a.d>312&&!a.tricks&&!a.air)perform(a)
 alive=step(a,0,1/120)
 }
 assert.equal(alive,jump)
 if(jump)assert.equal(a.escapes,1)
 else assert.equal(a.crash,'avalanche')
}
console.log('magnet, biome transitions, extra hazards and avalanche OK')
const canRun={...fresh(),turbo:2,energy:12}
assert(hit(canRun,'can'))
assert.equal(canRun.energy,62)
step(canRun,0,1/120)
assert.equal(canRun.energy,62)
assert(hit(canRun,'can'))
assert.equal(canRun.energy,100)
assert.equal(canRun.smash,0)
assert(hit(s,'pad'));assert(s.boost>2);assert(s.energy>=30)
s.rows=[]
for(let i=0;i<120;i++)step(s,0,1/120)
assert(s.v>19&&s.v<21)
assert(hit(s,'shield'));assert(s.shield)
assert(hit(s,'ice'));assert(!s.shield)
assert(!turbo(s))
s.rows=[]
for(let i=0;i<2400;i++)step(s,0,1/120)
assert(turbo(s));assert(!turbo(s))
for(const kind of ['tree','ice','rock','ball','log','crate','fence']){
 const ride={...fresh(),energy:100}
 assert(turbo(ride));assert(hit(ride,kind))
 assert(ride.rows[0].broken&&ride.rows[0].used)
 assert(!ride.turboGuard&&ride.turbo>0)
 assert(!hit(ride,'rock'));assert.equal(ride.smash,1)
 assert(ride.rows[0].broken)
}
assert(s.turboGuard)
const stacked={...fresh(),energy:100,shield:true}
assert(turbo(stacked));assert(hit(stacked,'ice'));assert(stacked.shield)
assert(hit(stacked,'tree'));assert(!stacked.shield)
s.rows=[]
for(let i=0;i<490;i++)step(s,0,1/120)
assert(!hit(s,'log'))
console.log('boost, charge, shield, turbo expiry and all obstacles OK')
const rider={...fresh(),tricks:0,j:0}
for(const id of [1,2,3,1]){
 assert(perform(rider));assert.equal(rider.trick,id);assert(!perform(rider))
 for(let i=0;i<135;i++)step(rider,0,1/120)
 assert(!perform(rider));assert.equal(rider.j,0)
 for(let i=0;i<151;i++)step(rider,0,1/120)
}
assert.equal(rider.tricks,4)
console.log('tricks, landing and cooldown OK')
import {newRun,updateRun} from './run.js'
const run=newRun(),skier={...fresh(),j:0,tricks:0}
function advance(dt,change){
 const before={...skier}
 Object.assign(skier,change)
 return updateRun(run,skier,dt,before)
}
advance(1,{tricks:1})
assert(advance(3,{tricks:2}))
assert.equal(run.points,950)
advance(6,{d:210})
assert.equal(run.combo,0)
advance(.1,{smash:1})
assert.equal(run.progress,0)
assert(advance(12,{d:510}))
advance(2,{j:1});assert(advance(2,{j:2}))
for(let i=3;i<=8;i++)advance(3,{tricks:i})
assert.equal(run.combo,5);assert.equal(run.done,4)
for(let i=2;i<=4;i++)advance(.6,{smash:i})
assert.equal(run.done,5)
console.log('mission cycle, timing, combo cap and points OK')
for(let x=0;x<=2.8;x+=.05){
 const pair=fresh()
 pair.x=x;pair.rows=[{kind:'rock',d:.1,x:0},{kind:'tree',d:.1,x:2.8}]
 assert(!step(pair,0,1/120))
}
for(const side of [-1,1]){
 const forkRun={...fresh(),d:99,x:3.2*side,rows:[{kind:'star',x:0,side,d:103},{kind:'star',x:0,side:-side,d:103}]}
 while(forkRun.d<106)step(forkRun,0,1/120)
 assert.equal(forkRun.coins,1)
 while(forkRun.d<195){step(forkRun,-side,1/120);assert.equal(forkRun.branch,side)}
 while(forkRun.d<201)step(forkRun,-side,1/120)
 assert.equal(forkRun.branch,side)
}
import {prepare} from './route.js'
const preview={d:100,branch:1,prev:1}
prepare(preview)
const left=preview.path(136,-1),right=preview.path(136,1)
assert(right.x-left.x>35&&right.yaw-left.yaw>2)
console.log('obstacle seams, separate roads, opposite headings and pickup OK')
const steering={...fresh(),energy:100}
for(let i=0;i<70;i++)step(steering,1,1/120)
const release=steering.x
for(let i=0;i<60;i++)step(steering,0,1/120)
assert(steering.x-release<.3&&steering.vx===0)
assert(turbo(steering))
for(let i=0;i<240;i++)step(steering,0,1/120)
assert(steering.v>21&&steering.v<24)
for(const side of [-1,1]){
 const track={d:150,branch:side,prev:1}
 prepare(track)
 assert.equal(track.path(205).yaw,0)
 assert(track.path(250).yaw*side<-.4)
 track.d=313;prepare(track)
 assert.equal(track.path(290).yaw,0)
}
console.log('straight runs, reverse bends, turbo speed and release OK',steering.x-release)
for(const x of [-2.8,0,2.8]){
 const crossing={...fresh(),d:99.98,x}
 step(crossing,0,1/120)
 assert(Math.abs(crossing.x+crossing.splitShift-x)<.02,'unexpected movement at fork')
}
