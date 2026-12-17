import {guide,phase,width,widening} from './route.js'
import {stage} from './courses.js'
export function perform(s){
 if(s.air&&s.trick&&!s.double&&(s.trickDuration||s.duration)-s.air>.16){
  s.launchHeight=height(s);s.double=true;s.air=s.duration=s.trickDuration=1.1;s.burst=0x8befff;return true
 }
 if(s.trick||(!s.air&&s.cool>0))return false
 if(!s.air){
 s.air=s.duration=1.1;s.flying=true;s.manual=true
 }else if(s.air<.55)return false
 // A trick may start after takeoff. Keep the ballistic arc intact.
 s.trickDuration=s.air;s.trick=1+s.tricks%3
 return true
}
export function height(s){
 if(!s.air)return 0
 const f=s.air/(s.duration||1.1)
 return f*((s.launchHeight??s.takeoff??0)+(s.superJump?16:s.manual?6.6:9.2)*(1-f))
}
export function special(s){
 if(s.recharge||s.ability===1&&s.air)return false
 if(s.ability===0)s.freeze=4
 else if(s.ability===1){s.superJump=true;s.flying=s.manual=true;s.air=s.duration=s.trickDuration=2;s.trick=2}
 else s.ballTime=4
 s.recharge=16;s.burst=0x91edff
 return true
}
export function turbo(s){
 if(s.energy<100||s.turbo)return false
 s.energy=0;s.turbo=4;s.turboGuard=true;s.burst=0x44faff;return true
}
function land(s){
 if(s.chase)s.danger=Math.max(.04,s.danger-.31)
 if(!s.manual){s.j++;s.energy=Math.min(100,s.energy+25)}
 if(s.trick){s.lastTrick=s.trick;s.tricks++;s.trickDuration=0;s.trick=0;s.cool=1.25;s.burst=0xffbc22}
 s.manual=false;s.flying=false;s.land=1;s.takeoff=0;s.double=s.superJump=false;s.duration=1.1;s.launchHeight=null
}
const lanePace=[.84,.61,.74]
export function step(s,dir,dt){
 for(let key of ['turbo','boost','safe','magnet','noteTime','roofTime'])s[key]=Math.max(0,(s[key]||0)-dt)
 if(!s.turbo){s.turboGuard=false;s.energy=Math.min(100,s.energy+dt*5)}
 let base=14+14*Math.min(1,s.d/900)
 const before=height(s)
 if(s.traffic){
  const distance=base*dt
  for(let i=0;i<3;i++)s.traffic[i]+=distance*lanePace[i]
  for(const o of s.rows)if(o.kind==='van'||o.kind==='snowvan')o.d+=distance*lanePace[Math.round(o.origin/4.4)+1]
 }
 s.v+=((s.turbo?base+8:s.boost?base+6:base)-s.v)*(1-Math.exp(-3.8*dt))
 const grip=!dir?24:dir*s.vx<0?19:s.air?5:7
 s.steer=(s.steer||0)+(dir-(s.steer||0))*(1-Math.exp(-16*dt))
 s.vx+=(dir*(s.air?5.4:7.15)-s.vx)*(1-Math.exp(-grip*dt))
 if(!dir&&Math.abs(s.vx)<.08)s.vx=0
 // A bend pushes the rider towards the outside. Steering counters this drift.
 const drift=s.routePlay&&!s.air?Math.max(-2.6,Math.min(2.6,(s.bend||0)*s.v*2.7)):0
 const limit=6+widening(s.d)
 s.x=Math.max(-limit,Math.min(limit,s.x+(s.vx-drift)*dt))
 if(Math.abs(s.x)===limit)s.vx=0
 s.land*=Math.exp(-10*dt)
 s.d+=s.v*dt
 guide(s,dt)
 if(s.routePlay){
 const t=phase(s.d)
 const edge=Math.abs(s.x)>Math.min(limit-.15,width(s.d)-.57)
 s.edge=edge&&!s.turboGuard?Math.min(1.6,s.edge+dt):0
 if(s.edge>=1.55){s.crash='bank';return false}
 if(!stage&&t>=176&&t<302){
 if(!s.chase){s.chase=true;s.danger=.16}
 s.danger=Math.max(.04,s.danger+s.v*dt*(s.turbo||s.boost?-.009:.008))
 if(s.danger>=1){s.crash='avalanche';return false}
 }else if(s.chase){s.chase=false;s.escapes++;s.danger=0}
 }
 s.air=Math.max(0,s.air-dt)
 s.cool=Math.max(0,(s.cool||0)-dt)
 if(!s.air&&s.flying)land(s)
 if(!stage&&s.routePlay&&phase(s.d)>=117&&phase(s.d)<123&&!s.air){s.crash='gap';return false}
 if(s.gateTime)s.gateTime=Math.max(0,s.gateTime-dt)
 for(let o of s.rows){
 if(o.used||o.side&&o.side!==s.branch)continue
 if(o.kind==='ball'){
 const shift=Math.sin((s.d-o.d)*.12)*1.15
 const adjacent=s.rows.some(n=>n!==o&&n.d===o.d&&!n.used&&Math.abs(n.x-o.origin)<2.81&&(n.x-o.origin)*shift<0)
 o.x=o.origin+(adjacent?shift*.1:shift)
 }
 if(o.kind==='glacier'||o.kind==='ember'){
  const speed=o.kind==='ember'?1.85:.95
  o.x=o.origin+Math.sin(s.elapsed*speed+o.d)*Math.max(0,width(o.d)-2)
 }
 if(Math.abs(o.d-s.d)>2.35)continue
 let z=o.d-s.d,dx=Math.abs(o.x-s.x)
 const car=o.kind==='van'||o.kind==='snowvan'
 if(car){
  if(o.bounced||Math.abs(z)>2.35||dx>1.31)continue
  const top=o.kind==='snowvan'?1.48:1.38
  if(height(s)>top)continue
  if(o.kind==='snowvan'&&s.air&&before>=top&&dx<=1&&Math.abs(z)<=2){
   // Finish the incoming trick and start the rebound in the same physics tick.
   land(s)
   o.bounced=true;s.roofs=(s.roofs||0)+1;s.launchHeight=top;s.air=s.duration=1.1
   s.flying=s.manual=true;s.roofTime=s.boost=2.5
   s.burst=0x9feaff;continue
  }
 }
 if(o.kind==='gate'){
  if(z<=0){
   o.used=true
   if(dx<1.53&&!s.air){s.gates++;s.gateTime=.55;s.burst=0x65ffde;s.energy=Math.min(100,s.energy+8)}
  }
  continue
 }
 if(o.kind==='lava'){
  if(Math.abs(z)<2.2&&!s.air&&!s.safe){s.crash='lava';return false}
  continue
 }
 if(o.kind==='magnet'){
 if(Math.abs(z)<1.15&&dx<1.28){
 o.used=true;s.magnet=8;s.burst=0x70ffde
 }
 continue
 }
 if(o.kind==='can'){
 if(Math.abs(z)<1&&dx<1.17){
 o.used=true;s.energy=Math.min(100,s.energy+50)
 s.cans=(s.cans||0)+1;s.burst=0x22edff
 }
 continue
 }
 if(o.kind==='star'){
 if(Math.abs(z)<1&&dx<(s.magnet?14:1.17)){o.used=true;s.coins=(s.coins||0)+1;s.coinTime=.55;s.burst=0xffc329;s.energy=Math.min(100,s.energy+5)}
 continue
 }
 if(o.kind==='pad'||o.kind==='shield'){
 if(Math.abs(z)<1.1&&dx<1.24&&s.air<.22){
 o.used=true
 if(o.kind==='pad'){s.boost=2.4;s.energy=Math.min(100,s.energy+30);s.burst=0x36ff99}
 else{s.shield=true;s.burst=0xbb44ff}
 }
 continue
 }
 if(o.ramp&&z<=0&&!o.used){
 o.used=true
 if(dx<=1.25&&!s.air){s.air=s.duration=1.1;s.flying=true}
 }else if(car||!o.ramp&&Math.abs(z)<(o.kind==='island'?1.7:1.17)&&dx<(o.kind==='banner'?.5:o.kind==='island'?1.13:1.48)&&s.air<.22){
 o.used=true;o.broken=true
 // Two overlapping hitboxes in one gate count as a single impact.
 if(s.ballTime){s.demolished++;s.burst=0xc6faff;continue}
 if(s.guardRow===o.d||s.safe)continue
 if(s.turboGuard){s.turboGuard=false;s.guardRow=o.d;s.smash++;s.burst=0xffb72a}
 else if(s.shield){s.shield=false;s.safe=1;s.burst=0xe069ff}
 else{s.crash=o.kind;return false}
 }
 }
 return true
}
