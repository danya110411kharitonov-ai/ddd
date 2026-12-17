import {course,tier,stage} from './courses.js'
import {altitude,heading,radius,trailFrame} from './trails.js'
export const phase=d=>((d-100)%405+405)%405
export const grade=d=>stage?altitude(d):-.23*d+1.65*Math.sin(d/18)+.31*Math.sin(d/4.7)+.09*Math.sin(d*.69)
export const pitch=d=>Math.atan((grade(d+.7)-grade(d-.7))/1.4)
export const bridgeHalf=10
export function widening(d){
 if(stage)return radius(d)-7
 const t=phase(d),f=Math.max(0,Math.min(1,(t-84)/21,(157-t)/21))
 return (bridgeHalf-7)*f*f*(3-2*f)
}
export function width(d){
 if(stage)return radius(d)
 const t=Math.min(1,phase(d)/36)
 return 3.5+3.5*t*t*(3-2*t)+widening(d)
}
export function guide(s,dt){
 if(stage){
  s.bend=(heading(s.d)-heading(s.d-1))
  s.coinTime=Math.max(0,(s.coinTime||0)-dt)
  return
 }
 const t=phase(s.d)
 if(t<1&&s.lastFork!==Math.floor((s.d-100)/405)){
 s.lastFork=Math.floor((s.d-100)/405)
 s.prev=s.branch||1
 s.branch=Math.sign(s.x)||Math.sign(s.vx)||1
 s.x-=3.5*s.branch
 s.splitShift=3.5*s.branch
 }
 // Avoid an instant push away from the newly formed inner edge.
 const limit=width(s.d)-.48*Math.min(1,t/7)
 if(Math.abs(s.x)>limit){s.x=Math.sign(s.x)*limit;s.vx=0}
 const delta=s.v*dt
 const change=t>=delta?angle(t)-angle(t-delta):angle(t)
 s.bend=(s.branch||1)*change/Math.max(.001,delta)
 s.heading=(s.heading||0)+(s.branch||1)*change
 s.coinTime=Math.max(0,(s.coinTime||0)-dt)
}
// Integrate a single 405 m section once. Straight segments have constant heading.
function angle(t){
 let yaw=0
 for(const [a,b,amount] of course.turns){
 if(t<=a)break
 const u=Math.min(1,(t-a)/(b-a))
 yaw+=amount*u*u*(3-2*u)
 }
 return yaw*[1,.84,1,1.09][tier]
}
const xs=[0],zs=[0]
let end,cached
function rebuild(){
 cached=stage;end=angle(405)
for(let i=0;i<1620;i++){
 const a=angle((i+.5)/4)
 xs[i+1]=xs[i]+.25*Math.sin(a);zs[i+1]=zs[i]-.25*Math.cos(a)
}
}
function sample(t,side,prior){
 const u=t<0?405+t:t,i=Math.floor(u*4),f=u*4-i
 const x=xs[i]+(xs[i+1]-xs[i])*f,z=zs[i]+(zs[i+1]-zs[i])*f
 if(t>=0)return {x:side*(3.5+x),z,yaw:angle(u)*side}
 const dx=x-xs[1620],dz=z-zs[1620],c=Math.cos(end),b=Math.sin(end)
 return {x:prior*(dx*c+dz*b),z:dz*c-dx*b,yaw:prior*(angle(u)-end)}
}
export function prepare(s){
 if(stage)return trailFrame(s)
 if(cached!==stage)rebuild()
 const origin=100+405*Math.round((s.d-100)/405)
 const prior=(s.d<origin?s.branch:s.prev)||1
 const chosen=s.branch||1
 const base=sample(s.d-origin,chosen,prior)
 const c=Math.cos(base.yaw),b=Math.sin(base.yaw)
 s.path=(d,side=chosen)=>{
 const p=sample(d-origin,side,prior),dx=p.x-base.x,dz=p.z-base.z
 const yaw=p.yaw-base.yaw
 return {x:c*dx+b*dz,z:c*dz-b*dx,y:grade(d)-grade(s.d),yaw,c:Math.cos(yaw),b:Math.sin(yaw)}
 }
 s.origin=origin
}
export function surface(x,d){
 if(stage)return .04*Math.sin(x*1.2+d*.47)+.07*(x/radius(d))**4
 const t=phase(d),fade=Math.min(1,t/7,(405-t)/7)
 const snow=Math.min(1,Math.max(0,105-t,t-136)/7)
 return snow*fade*(.055*Math.sin(x*1.28+d*.38)+.031*Math.sin(x*2.35-d*.73)+.16*Math.sin(d*.094)*x/7+.13*(x/7)**4)
}
export function point(out,s,x,d,y=0,side){
 const p=s.path(d,side)
 out.set(p.x+x*p.c,p.y+surface(x,d)+y,p.z+x*p.b)
 return -p.yaw
}

