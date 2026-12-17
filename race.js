import * as T from 'three'
import {point,pitch,phase,bridgeHalf} from './route.js'
import {bake} from './alpine.js'
import {profile} from './club.js'
import {compete,line} from './contest.js'
import {stage,region} from './courses.js'
import {width} from './route.js'
let replay=[],key
export function loadReplay(){
 key=stage?'rush-replay-v2-'+stage:'rush-replay-v1'
 replay=[]
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(saved)&&saved.length<=12000&&saved.every(a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite)))replay=saved
 }catch{}
}
export function finish(s,score){
 profile.xp=(profile.xp||0)+Math.floor(s.d)+s.tricks*15+s.escapes*100
 if((!replay.length||score>(stage?profile.courses?.[stage]?.score||0:profile.ghostBest||0))&&s.record.length){
  replay=s.record;if(!stage)profile.ghostBest=score
  try{localStorage.setItem(key,JSON.stringify(replay))}catch{}
 }
}
export function advance(s,dt,h){
 s.elapsed+=dt
 if(s.elapsed>=s.record.length*.1&&s.record.length<12000)
  s.record.push([Math.round(s.d*10),Math.round(s.x*100),Math.round(h*100),s.branch||0])
 compete(s,dt,h)
}
export function race(scene,box,mesh,rivals){
 const lit=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
 function packed(g,material=lit){
  const m=new T.Mesh(bake(g),material);scene.add(m);return m
 }
 scene.add(...rivals)
 function ghost(c){
  const g=new T.Group()
  for(const k of [-1,1]){
   box(g,c,k*.21,.04,0,.13,.07,2.1)
   box(g,c,k*.21,.108,-1.1,.13,.07,.2).rotation.x=.53
   box(g,0x112540,k*.18,.164,.03,.22,.21,.34)
   box(g,0xffffff,k*.18,.205,.03,.24,.051,.365)
   mesh(g,new T.SphereGeometry(.119,8,6),c,k*.19,.457,-.101)
   mesh(g,new T.SphereGeometry(.098,8,6),0x183154,k*.337,.792,-.075)
   box(g,0x182955,k*.18,.45,0,.19,.82,.22).rotation.x=.18
   box(g,c,k*.31,1,.06,.15,.57,.17).rotation.x=.49
   box(g,0x334169,k*.39,.46,.54,.035,1.43,.035).rotation.x=-.91
  }
  box(g,c,0,1.03,-.08,.54,.67,.4).rotation.x=-.35
  box(g,0x22698a,0,1.123,.126,.371,.449,.163).rotation.x=-.35
  box(g,0xffffff,0,1.08,.14,.48,.12,.08)
  mesh(g,new T.SphereGeometry(.246,10,8),c,0,1.48,-.25)
  box(g,0x163252,0,1.47,-.28,.51,.1,.38)
  return packed(g,new T.MeshBasicMaterial({color:c,vertexColors:true,transparent:true,opacity:.38,depthWrite:false}))
 }
 const bots=[...rivals,ghost(0x97ffff)]
 const offset=new T.Vector3()
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xf2fbff}),54)
 spray.frustumCulled=false;scene.add(spray)
 const gate=new T.Group()
 for(const sign of [-1,1])box(gate,0xff3756,sign*6.6,3,0,.32,6.6,.38)
 for(const k of [-1,1]){
  box(gate,0x132344,k*6.6,.71,0,.73,1.58,.81)
  box(gate,0x132344,k*5.91,4.69,0,.21,1.81,.32).rotation.z=k*.81
  for(let i=0;i<7;i++)box(gate,0xffd559,k*6.6,1.48+i*.56,.22,.34,.16,.09)
  box(gate,0xff3756,0,5.9+k*.72,0,13.7,.16,.31)
 }
 for(let i=0;i<32;i++)for(let j=0;j<3;j++)
  box(gate,(i+j)%2?0x132344:0xffffff,(i-15.5)*.42,5.48+j*.42,0,.42,.42,.2)
 const finishGate=packed(gate)
 const structures=[]
 function repeat(g,n,start,step,side,deck=false){
  const geometry=bake(g)
  if(deck){
   const pos=geometry.attributes.position,uv=[]
   for(let j=0;j<pos.count;j++)uv.push(pos.getX(j)/5+.5,pos.getZ(j)+pos.getY(j)*.25+.5)
   geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  const m=new T.InstancedMesh(geometry,deck?wood:lit,n)
  if(deck)for(let i=0;i<n;i++)m.setColorAt(i,new T.Color().setScalar(.8+.19*Math.sin(i*17+start)))
  m.frustumCulled=false;m.receiveShadow=deck;scene.add(m);structures.push({m,n,start,step,side,deck})
 }
 // Generate grain once, shared by every plank and rail.
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#ffefd8';ctx.fillRect(0,0,512,128)
 for(let j=0;j<100;j++){
  ctx.strokeStyle=j%4?'#70270628':'#ffffff77'
  ctx.lineWidth=j%7?.85:2
  ctx.beginPath()
  for(let x=0;x<=512;x+=4){
   const y=j*1.35-4+2*Math.sin(x*Math.PI/128+j*.13)+.6*Math.cos(x*Math.PI/32+j)
   ctx.lineTo(x,y+Math.sign(y-61)*9*Math.exp(-((x-177)**2/2300+(y-61)**2/95)))
  }
  ctx.stroke()
 }
 for(let i=1;i<=5;i++){
  ctx.beginPath();ctx.ellipse(177,61,i*5,i*1.65,.06,0,Math.PI*2);ctx.strokeStyle='#64280899';ctx.stroke()
 }
 const grain=new T.CanvasTexture(canvas)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.colorSpace=T.SRGBColorSpace;grain.anisotropy=4
 const wood=new T.MeshLambertMaterial({vertexColors:true,map:grain})
 const board=new T.Group()
 box(board,0x613621,0,-.23,0,2*bridgeHalf,.25,1.22)
 for(let j=0;j<3;j++){
  const z=(j-1)*.34
  box(board,[0xd99051,0xefaf6d,0xc98248][j],0,-.055,z,2*bridgeHalf,.15,.326)
  for(const x of [-8,-3,3,8])box(board,0x43312b,x,.024,z,.067,.014,.067)
 }
 for(const k of [-1,1]){
  const edge=k*(bridgeHalf-.22)
  box(board,0x955328,edge,.36,0,.31,1.73,.32)
  box(board,0xc97a3b,edge,.46,0,.19,.16,1.32)
  box(board,0xe29b56,edge,1.04,0,.32,.2,1.32)
  box(board,0xe8f7ff,edge,1.25,0,.35,.064,.37)
  for(const y of [.3,.97])box(board,0x263855,edge,y,0,.365,.105,.38)
  box(board,0xffbd36,edge,1.08,.2,.17,.14,.046)
  box(board,0x76401d,k*7.9,-.44,0,.48,.44,1.32)
 }
 repeat(board,12,105.5,1,0,true);repeat(board,13,123.5,1,0,true)
 for(const k of [-1,1]){
  const g=new T.Group(),ice=k<0
  for(const side of [-1,1]){
   box(g,ice?0x477bbb:0x503445,side*7.4,3.8,0,1.5,9,3.2)
   box(g,ice?0x7efaff:0xc78750,side*6.63,3.5,0,.38,7.5,.4)
   box(g,ice?0xc1ffff:0xffbc47,side*6.3,3,0,.36,.95,.43)
   box(g,ice?0xc7f9ff:0x9d542c,side*5.86,6.73,0,.41,2.73,.46).rotation.z=side*.84
   for(let j=0;j<3;j++)box(g,ice?0x3677c1:0x342539,side*6.58,1.29+j*2.57,0,.57,.15,.57)
   for(const y of [2.5,3.5])box(g,0x324066,side*6.3,y,0,.48,.12,.52)
   if(ice)mesh(g,new T.ConeGeometry(.54,2,6),0x92fbff,side*4,7.4,0).rotation.x=Math.PI
  }
  box(g,ice?0x689edd:0x38283d,0,8.35,0,15,.9,3.6)
  box(g,ice?0x98faff:0xba7741,0,7.7,0,14,.48,.48)
  repeat(g,12,42,3,k)
 }
 const section=new T.Object3D(),flake=new T.Object3D()
 const street=new T.Group()
 for(const sign of [-1,1])box(street,0x6593b2,sign*2.2,0,0,.14,.035,2.55)
 for(const lane of [-4.4,0,4.4])for(const k of [-1,1])
  box(street,0xd7e9fc,lane+k*.894,-.029,0,.162,.024,5.01)
 const tower=new T.Group()
 box(tower,0x423858,0,6,0,5,16,6)
 box(tower,0xfcfaff,0,14,0,5.3,.4,6.35)
 for(let j=-2;j<=2;j++){
  box(tower,0x352945,0,6.5,j*1.149,5.14,13.75,.189)
  box(tower,0x352945,j*.98,6.5,0,.122,13.75,6.16)
 }
 box(tower,0x372d50,.83,14.61,.39,2.14,.94,2.3)
 box(tower,0x87eeff,0,13.61,0,5.21,.087,6.23).material.emissive.setHex(0x23edff)
 for(let j=0;j<6;j++){
  box(tower,j%2?0xffba57:0x68eaff,0,2+j*2,0,5.08,.81,6.1)
  box(tower,0x443353,0,2+j*2,0,5.15,.85,.58)
 }
 const vent=new T.Group()
 for(let k=0;k<4;k++){
  const y=2+Math.cos(k*5)*1.6
  mesh(vent,new T.CylinderGeometry(.8,1.3,2*y+2,6),0x402c44,0,y-1,k*1.6-2)
  mesh(vent,new T.CylinderGeometry(.84,.9,.29,6),0xff6914,0,y*2-.25,k*1.6-2)
  for(let j=0;j<3;j++){
   const z=k*1.6-2
   box(vent,0xff6327,(j%2?1:-1)*.92,y*.81,z+.28*Math.sin(j),.068,y*.57,.045).rotation.x=.48*Math.sin(k+j)
   mesh(vent,new T.IcosahedronGeometry(.46),0x653750,(j%2?1:-1)*1.01,.31,z+Math.cos(j*3)).scale.y=1.6
  }
  mesh(vent,new T.CylinderGeometry(.71,.71,.043,6),0xff972d,0,2*y+.023,k*1.6-2).material.emissive.setHex(0xff4816)
 }
 const decor=[street,tower,vent].map(g=>{
  const m=new T.InstancedMesh(bake(g),lit,32)
  m.frustumCulled=false;scene.add(m);return m
 })
 const prop=new T.Object3D()
 function put(m,s,x,d,y,w,h){
  const yaw=point(prop.position,s,x,d,y)
  prop.rotation.set(m===decor[0]?pitch(d):0,yaw,0,'YXZ')
  prop.scale.set(w,h,1);prop.updateMatrix();m.setMatrixAt(m.count++,prop.matrix)
 }
 return (s,live,dt,compact=false)=>{
  for(const m of decor)m.count=0
  if(region===4)for(let i=-2;i<19;i++)put(decor[0],s,0,(Math.floor(s.d/5)+i)*5,.07,1,1)
  if(region===3||region===4)for(let i=-1;i<(compact?10:13);i++){
   const d=(Math.floor(s.d/8)+i)*8
   for(const k of [-1,1])put(decor[region===3?2:1],s,k*(width(d)+(region===3?1.8:4.7)),d,-.48,1,1+.36*Math.sin(d*1.7+k))
  }
  for(const m of decor)if(m.count)m.instanceMatrix.needsUpdate=true
  finishGate.visible=live&&line-s.d<92
  if(finishGate.visible)finishGate.rotation.y=point(finishGate.position,s,0,line)
  const t=phase(s.d),base=s.d-t+(t>305?405:0)
  for(const {m,n,start,step,side,deck} of structures){
   m.count=0
   if(!live||stage||side&&side!==s.branch)continue
   for(let i=0;i<n;i++){
    const d=base+start+i*step,z=d-s.d
    if(z>85||z< -12)continue
    const drop=deck?Math.max(0,-z-.9):0
    const yaw=point(section.position,s,0,d,.012-drop*drop*.19)
    section.rotation.set(pitch(d)+drop*.24,yaw,drop*.1*(i%2?1:-1),'YXZ')
    section.updateMatrix();m.setMatrixAt(m.count++,section.matrix)
   }
   m.instanceMatrix.needsUpdate=true
  }
  spray.count=0
  bots.forEach((bot,i)=>{
   bot.visible=false
   if(!live)return
   let d,x,h=0,side=s.branch||1
   if(i===3){
    const f=s.elapsed*10,j=Math.floor(f),a=replay[j],b=replay[j+1]
    if(!a||!b||a[3]!==b[3]||a[3]&&a[3]!==s.branch)return
    const at=k=>T.MathUtils.lerp(a[k],b[k],f-j)
    d=at(0)/10;x=at(1)/100;h=at(2)/100
   }else{
    const r=s.racers[i]
    if(r.time||r.d>=s.origin&&s.d>=s.origin+31&&r.branch!==s.branch)return
    d=r.d;x=r.x;h=r.h;side=r.branch||1
   }
   if(d<s.d-3.5||d>s.d+68)return
   bot.visible=true
   const yaw=point(bot.position,s,x,d,h,side)
   if(i===3){bot.rotation.set(pitch(d),yaw,Math.cos(d*.14+i)*.14,'YXZ');return}
   const r=s.racers[i],lean=r.vx/7,air=Math.min(1,h/2.5)
   bot.userData.pose(r,lean,s.elapsed,dt)
   bot.rotation.set(pitch(d)+.21*air*Math.cos(r.air*Math.PI),yaw-Math.atan2(r.vx,Math.max(10,r.v))+.36*air*(i-1),-.23*lean+air*(i===0?-.38:.19),'YXZ')
   if(r.down){
    const u=1-r.down/1.25,f=T.MathUtils.smoothstep(u,0,.32)-T.MathUtils.smoothstep(u,.59,1)
    bot.rotation.z+=f*(i===1?-1.49:1.49)
    bot.rotation.y+=f*.65
    bot.position.y+=.8-.51*f+.19*Math.sin(Math.PI*Math.min(1,u*2.7))
    bot.position.sub(offset.set(0,.8,0).applyQuaternion(bot.quaternion))
   }
   if(h<.08&&d-s.d<31){
    const force=Math.min(1,.13+Math.abs(lean)*.6+r.land+(r.down?.85:r.turbo?.27:0))
    for(let n=0;n<(compact?10:18);n++){
     const f=(r.d*.29+n*.618)%1,k=n%2?1:-1
     const a=point(flake.position,s,x+k*(.19+force*f*.66)-lean*f*.88,d-.64-f*2.7,.06+force*f*(1-f)*(1.3+n%5*.42),side)
     flake.rotation.set(0,a,0)
     flake.scale.setScalar((.032+force*.06)*(1-f))
     flake.updateMatrix();spray.setMatrixAt(spray.count++,flake.matrix)
    }
   }
  })
  spray.instanceMatrix.needsUpdate=true
 }
}
