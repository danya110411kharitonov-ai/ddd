import {phase,width} from './route.js'
import {line,tier,stage} from './courses.js'
export {line}
export const colors=['#ff4759','#85ef49','#ffbe22','#64f7ff']
export function grid(){
 return [4,8,12].map((d,i)=>({d,x:(i-1)*2.5,v:16+i,h:0,down:0,immune:0,branch:0,vx:0,land:0,air:0,duration:1}))
}
export function place(s){return 1+s.racers.filter(r=>r.time||r.d>s.d).length}
export function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
export function recover(s){
 if(s.crash==='gap')s.d+=124-phase(s.d)
 Object.assign(s,{x:0,vx:0,v:11,edge:0,air:0,land:0,steer:0,danger:.04,
  crash:null,tumble:false,safe:1.55,immune:2.4,trick:0,flying:false,manual:false,
  turbo:0,turboGuard:false,freeze:0,ballTime:0,boost:0,slow:false,roofTime:0,
  superJump:false,double:false,duration:1.1,trickDuration:0,takeoff:0,launchHeight:null})
}
export function compete(s,dt,h){
 s.immune=Math.max(0,(s.immune||0)-dt)
 s.contact=Math.max(0,(s.contact||0)-dt)
 for(const [i,r] of s.racers.entries()){
  if(r.time)continue
  const gap=r.d-s.d,local=phase(r.d)
  const turn=Math.sin(r.d*.062+i*4)
  const attackRange=gap<0&&gap> -18&&!r.immune&&!s.immune&&!s.crash
  const sprint=(s.elapsed+3.7*i)%12<2.9||attackRange||line-r.d<54+i*12
  r.turbo=sprint&&!r.down
  const pace=14+14*Math.min(1,r.d/900)+1.15+i*.39+turn*1.24+(sprint?5.8:0)+[0,-2.8,-1,.3][tier]
  // Keep the pack competitive but let the final straight decide the result.
  const target=pace-Math.min(9,Math.max(-4,gap*.145))*Math.min(1,(line-r.d)/75)
  const tick=dt*(s.freeze?.25:s.slow?.55:1)
  r.down=Math.max(0,r.down-tick);r.immune=Math.max(0,r.immune-tick)
  r.v+=((r.down?3:target)-r.v)*(1-Math.exp(-4*tick))
  r.d+=r.v*tick
  if(r.d>=line){r.time=s.elapsed;r.d=line;continue}
  const t=phase(r.d)
  if(!stage&&t<local){r.branch=Math.sign(r.x)||1;r.x-=3.5*r.branch}
  const same=stage||r.branch===(s.branch||0)&&Math.floor((r.d-100)/405)===Math.floor((s.d-100)/405)
  const attack=same&&attackRange
  let lane=attack?s.x+s.vx*.12:(i-1)*2.3+2.35*turn
  if(!attack&&!r.down){
   let nearest=19
   for(const o of s.rows){
    const ahead=o.d-r.d
    if(ahead<2||ahead>=nearest||o.used||o.side&&o.side!==r.branch||o.ramp||['gate','lava','star','pad','shield','magnet','can'].includes(o.kind))continue
    if(Math.abs(lane-o.x)<1.55){
     nearest=ahead
     lane=o.x+(o.x>3||o.x>=-3&&r.x<o.x?-2.25:2.25)
    }
   }
  }
  const limit=width(r.d)-.48
  const speed=attack?7.3:6.25
  const goal=Math.max(-speed,Math.min(speed,(lane-r.x)*5))
  r.vx+=((r.down?0:goal)-r.vx)*(1-Math.exp(-11*tick))
  r.x=Math.max(-limit,Math.min(limit,r.x+r.vx*tick))
  const oldHeight=r.h
  const jump=(t-112)/16
  r.h=!stage&&jump>0&&jump<1?9*jump*(1-jump):0
  for(const o of s.rows)if(!o.used&&!o.ramp&&(!o.side||o.side===r.branch)&&(o.kind==='lava'||Math.abs(o.x-r.x)<1.5)&&Math.abs(o.d-r.d)<6&&!['gate','star','pad','shield','magnet','can'].includes(o.kind))r.h=Math.max(r.h,2.6*(1-((o.d-r.d)/6)**2))
  if(r.down)r.h=0
  r.air=r.h?(.5+Math.sign(r.h-oldHeight)*.5*Math.sqrt(Math.max(0,1-r.h/2.6))):0
  r.land=oldHeight>0&&!r.h?1:r.land*Math.exp(-9*tick)
  if(!r.passed&&s.d>r.d){r.passed=true;s.passes++}
  if(!same||s.crash||s.immune||s.safe||r.immune||Math.abs(r.d-s.d)>1.12||Math.abs(s.x-r.x)>.81||Math.abs(h-r.h)>.75)continue
  s.contact=1.2;s.immune=2.1;r.immune=3.3
  s.wonHit=!!(s.ballTime||s.turboGuard||s.shield||s.v>=r.v||Math.abs(s.vx)>4.8)
  if(s.wonHit){
   if(!s.ballTime){
    if(s.turboGuard)s.turboGuard=false
    else if(s.shield&&s.v<r.v)s.shield=false
   }
   r.down=1.25;r.v=4;s.knocks++;s.burst=0xffce52
  }else{
   s.crash='rival';s.burst=0xebffff
  }
 }
}
export function radar(canvas,s,ru){
 const g=canvas.getContext('2d')
 g.setTransform(2,0,0,2,0,0)
 g.clearRect(0,0,128,154)
 g.font='bold 13px system-ui';g.fillStyle='white'
 g.fillText(place(s)+'/4   '+clock(s.elapsed),10,16)
 g.fillStyle='#98e8ff';g.font='bold 11px system-ui'
 g.fillText('⚑ '+Math.ceil(line-s.d)+(ru?' м':' m'),10,32)
 g.fillStyle='#44637d';g.fillRect(10,40,108,4)
 g.fillStyle=colors[3];g.fillRect(10,40,108*s.d/line,4)
 const all=[...s.racers,s]
 for(const [i,r] of all.entries()){
  g.fillStyle=colors[i];g.fillRect(9+106*r.d/line,37+i*2,4,4)
 }
 g.fillStyle='#294962';g.fillRect(9,53,50,92)
 g.fillStyle='#577189';g.fillRect(33,53,1,92)
 for(const [i,r] of all.entries()){
  const diff=Math.round(r.d-s.d)
  g.fillStyle=colors[i]
  const offset=r.branch&&s.branch&&r.branch!==s.branch?21*r.branch:r.x*3
  g.beginPath();g.arc(34+offset,105-Math.max(-35,Math.min(47,diff)),i===3?5:3.5,0,Math.PI*2);g.fill()
  g.fillText('● '+(i===3?(ru?'ТЫ':'YOU'):r.time?'⚑':(diff>0?'+':'')+diff),65,68+i*22)
 }
}
