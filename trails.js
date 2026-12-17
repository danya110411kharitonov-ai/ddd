import {stage,region,tier,line} from './courses.js'

// Each leg gives distance, heading change in radians, half-width and descent.
const routes=[null,
 [[94,0,8,.17],[80,1.05,5,.31],[52,0,4,.27],[99,-1.7,7,.13],[62,.48,5,.32],[84,0,8,.17],[71,-.68,4.6,.24],[90,1.25,8,.19]],
 [[55,.58,7,.22],[46,-.91,6,.25],[59,1.17,7,.17],[49,-1,6,.24],[82,0,8,.31],[52,.82,6,.2],[73,-1.22,7,.14],[58,.56,7,.23]],
 [[76,0,8,.22],[92,.82,7,.37],[72,0,8,.16],[105,-1.49,6,.29],[118,0,9,.35],[80,.95,6,.13],[96,-.41,8,.28]],
 [[94,0,9,.12],[68,1.21,7,.22],[122,0,9,.24],[65,-1.21,7,.14],[85,0,9,.31],[72,-1.08,7,.16],[66,0,9,.2],[68,1.08,8,.26]]
]
let built=-1
const data=Array.from({length:5},()=>new Float64Array(7000))
const [xs,zs,angles,heights,widths]=data
function build(){
 built=stage
 const legs=routes[region]
 let i=0,heading=0,w=7,grade=.22
 xs[0]=zs[0]=heights[0]=angles[0]=0;widths[0]=w
 for(let j=0;i<6999;j++){
  const lap=Math.floor(j/legs.length)
  const [length,turn,target,slope]=legs[(j+lap*3+(tier-1)*2)%legs.length]
  const n=Math.round(length*(1+.11*Math.sin(lap*7+j*.8+tier)))
  const delta=turn*(lap%2?-1:1)*(.84+tier*.065)
  for(let k=1;k<=n&&i<6999;k++){
   const t=k/n,f=t*t*(3-2*t),a=heading+delta*f
   xs[i+1]=xs[i]+Math.sin(a);zs[i+1]=zs[i]-Math.cos(a)
   angles[i+1]=a;widths[i+1]=w+(target-w)*f
   heights[i+1]=heights[i]-grade-(slope-grade)*f
   i++
  }
  heading+=delta;w=target;grade=slope
 }
}
function read(a,d){
 if(built!==stage)build()
 if(d<0)return a===zs?-d:a===heights?-.22*d:a[0]
 const i=Math.floor(d)
 return a[i]+(a[i+1]-a[i])*(d-i)
}
export const radius=d=>read(widths,d)
export const altitude=d=>read(heights,d)
export const heading=d=>read(angles,d)
export function trailFrame(s){
 const x=read(xs,s.d),z=read(zs,s.d),a=heading(s.d),y=altitude(s.d)
 const c=Math.cos(a),b=Math.sin(a)
 s.origin=Infinity;s.heading=a
 s.path=d=>{
  const dx=read(xs,d)-x,dz=read(zs,d)-z,yaw=heading(d)-a
  return {x:c*dx+b*dz,z:c*dz-b*dx,y:altitude(d)-y,yaw,c:Math.cos(yaw),b:Math.sin(yaw)}
 }
}
export function populate(s,add,ramp){
 if(region===4){
  // Each lane moves as a convoy. Spawn at the far end of the visible road.
  s.traffic??=[1,18,4]
  s.carIndex??=[0,0,0]
  for(let lane=0;lane<3;lane++){
   while(s.traffic[lane]<Math.min(line-12,s.d+112)){
    const n=s.carIndex[lane]++
    const snowy=(n+lane)%3===1
    add((lane-1)*4.4,s.traffic[lane],snowy?'snowvan':'van')
    s.traffic[lane]+=34-3*tier+((n*7+lane*11)%13)
   }
  }
  let at=s.nextLeg||32
  while(at<s.d+95&&at<line-12){
   const k=Math.round(at/32)
   add(k%2?-2.2:2.2,at,['pad','star','can','star','magnet'][k%5])
   if(k%3===0)add(k%2?2.2:-2.2,at+7,'star')
   at+=32
  }
  s.nextLeg=at
  return
 }
 let i=s.section||0,d=s.nextLeg||36
 while(d<s.d+96&&d<line-38){
  const sign=(i+tier)%2?1:-1,w=radius(d),side=Math.min(3.35,w-2)
  const x=sign*side,pattern=(i+Math.floor(i/7)+tier-1)%6
  let gap=44-3*tier
  if(region===1){
   if(pattern===2||pattern===5){
    add(0,d,'glacier');add(x,d,'can');add(-x,d,'star')
   }else{
    for(let k=0;k<Math.floor((w+1)/2.8);k++)add(sign*(w-1.1-k*2.7),d,'spire')
    add(-x,d,'pad')
    if(pattern===3)add(-x,d+9,ramp)
   }
  }else if(region===2){
   const mid=2.65*Math.sin(i*1.41+tier*.8)
   add(mid,d,'gate')
   for(const k of [-1,1])add(mid+k*2.05,d,'banner')
   if(pattern===4)add(-Math.sign(mid)*4.7,d,'drum')
   if(i%4===2)add(mid*.5,d+12,'can')
   gap=40-tier*3
  }else if(region===3){
   if(pattern%2===0){
    add(x,d-6,ramp);add(0,d,'lava');add(x,d+4,'star');gap=59
   }else{
    add(x,d,'basalt');add(-x,d,'ember');add(0,d,pattern===3?'shield':'can')
   }
  }
  if(i%5===1)add(0,d+gap*.53,'magnet')
  if(i%6===4&&region!==3)add(0,d+gap*.56,ramp)
  const verge=(p,k,kind)=>{
   const at=Math.min(line-1,d+p*gap)
   add(kind==='ember'?0:k*sign*(radius(at)-1.2),at,kind)
  }
  if(region===1){verge(.25,-1,'spire');verge(.78,1,'spire')}
  if(region===2){verge(.25,-1,'banner');verge(.78,1,'banner')}
  if(region===3){verge(.34,-1,'basalt');verge(.7,1,'ember')}
  d+=gap+Math.round(4*Math.sin(i*3.71+tier));i++
 }
 s.nextLeg=d;s.section=i
}
