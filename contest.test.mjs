import assert from 'node:assert/strict'
import {compete,grid,line,place,recover} from './contest.js'
import {step,height,turbo,perform} from './physics.js'
import {width} from './route.js'
assert.equal(2*width(210),20)
assert.equal(width(260),7)
for(const side of [-1,1]){
 const skier={...start(),d:211,x:side*8.4,branch:side,routePlay:true,edge:0}
 assert(perform(skier))
 while(skier.d<235){
  assert(step(skier,0,1/120))
  assert(Math.abs(skier.x)>7)
 }
}
function start(){
 return {d:0,x:0,v:14,vx:0,air:0,land:0,energy:100,tricks:0,j:0,rows:[],racers:grid(),elapsed:0,knocks:0,passes:0}
}
for(const fast of [true,false]){
 const s=start(),r=s.racers[0]
 Object.assign(r,{x:0,d:.65,v:fast?12:26})
 compete(s,.01,0)
 assert.equal(s.knocks,fast?1:0)
 if(fast)assert(r.down>0)
 else{assert.equal(s.crash,'rival');recover(s);assert(s.safe>0&&!s.crash)}
}
for(const [boost,falls] of [[true,0],[false,0],[false,20]]){
 const s=start()
 let crashes=0
 while(s.d<line){
  if(boost)turbo(s)
  if(crashes<falls&&s.d>(crashes+1)*line/(falls+1)){
   s.elapsed+=1.88;recover(s);crashes++
  }
  s.elapsed+=1/60
  assert(step(s,0,1/60))
 }
 console.log({boost,falls,seconds:s.elapsed})
 assert(s.elapsed>180&&s.elapsed<300)
}
const run=start()
Object.assign(run,{routePlay:true,edge:0,escapes:0,falls:0})
while(run.d<line){
 const dt=1/60
 run.elapsed+=dt
 if(run.d>10000||run.elapsed>350)throw Error('timeout')
 if(run.energy>=100)turbo(run)
 if(run.chase&&run.danger>.52||((run.d-100)%405)>111&&((run.d-100)%405)<114)perform(run)
 compete(run,dt,height(run))
 if(run.crash||!step(run,0,dt)){
  run.falls++
  for(let i=0;i<113;i++){run.elapsed+=dt;compete(run,dt,0)}
  recover(run)
 }
}
console.log('race',run.elapsed,run.falls,place(run),run.racers.map(r=>r.time||r.d))
assert(run.elapsed>=180&&run.elapsed<=300)
import {choose,award,tier} from './courses.js'
const account={stars:0}
for(let id=1;id<=12;id++){
 choose(id)
 const a=start()
 while(a.d<line){
  a.elapsed+=1/60
  assert(step(a,0,1/60))
 }
 assert(a.elapsed>=180&&a.elapsed<=300)
 if(tier>1)assert.equal(award(account,4,a.elapsed,10).won,false)
 assert.equal(award(account,1,a.elapsed,100).reward,tier*5)
 assert.equal(award(account,1,a.elapsed,110).reward,0)
 console.log(id,line,Math.round(a.elapsed),'seconds')
}
assert.equal(account.stars,120)
choose(0)
