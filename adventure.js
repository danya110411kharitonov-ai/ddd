import * as T from 'three'
import {profile} from './club.js'
import {climate} from './biomes.js'
import {point,width,pitch} from './route.js'
import {bake} from './alpine.js'
const white=0xf5fbff,navy=0x142947,red=0xff4125,blue=0x328dfa,green=0x56cc64,amber=0xffad15
export function additions(mesh,box){
 const group=()=>new T.Group()
 const magnet=group(),snowman=group(),sled=group(),stump=group(),cones=group(),hut=group()
 const ball=(p,c,x,y,z,r)=>mesh(p,new T.SphereGeometry(r,12,8),c,x,y,z)
 for(let k of [-1,1]){
 box(magnet,red,k*.36,.18,0,.26,.7,.25)
 box(magnet,white,k*.36,.5,0,.27,.25,.26)
 box(sled,navy,k*.73,.2,0,.13,.18,1.66)
 box(sled,amber,k*.73,.42,0,.11,.44,.93)
 box(snowman,navy,k*.12,1.62,.35,.07,.07,.08)
 box(snowman,0x844224,k*.77,1.12,0,.78,.09,.1).rotation.z=k*.57
 mesh(cones,new T.ConeGeometry(.53,1.54,10),0xff5816,k*.54,.76,0)
 mesh(cones,new T.CylinderGeometry(.2,.3,.28,10),white,k*.54,.81,0)
 box(cones,navy,k*.54,.07,0,1,.14,1)
 }
 mesh(magnet,new T.TorusGeometry(.36,.135,8,18,Math.PI),red,0,-.12,0).rotation.z=Math.PI
 mesh(magnet,new T.TorusGeometry(.88,.046,8,28),0x38ffde,0,0,-.12).material.emissive.setHex(0x009977)
 ball(snowman,white,0,.58,0,.71);ball(snowman,white,0,1.49,0,.45)
 box(snowman,red,0,1.19,0,.96,.16,.87)
 mesh(snowman,new T.CylinderGeometry(.31,.38,.45,10),navy,0,2,0)
 mesh(snowman,new T.ConeGeometry(.09,.38,8),amber,0,1.49,.53).rotation.x=Math.PI/2
 for(let i=0;i<5;i++)box(sled,red,0,.65,i*.28-.55,1.92,.17,.23)
 box(sled,red,0,.97,-.62,1.92,.61,.13)
 mesh(stump,new T.CylinderGeometry(.73,1,1.24,10),0x7d432b,0,.62,0)
 mesh(stump,new T.CylinderGeometry(.83,.78,.22,10),white,0,1.3,0)
 box(hut,0x8e452a,0,1,0,2,2,1.6);box(hut,amber,0,1,.82,.83,.77,.1)
 mesh(hut,new T.ConeGeometry(1.81,1.2,4),red,0,2.4,0).rotation.y=Math.PI/4
 return {magnet,snowman,sled,stump,cones,hut}
}
export function adventure(scene,hero,mesh,box,sun){
 const chest=hero.userData.chest
 const group=(parent=scene)=>{const g=new T.Group();parent.add(g);return g}
 function sphere(p,c,x,y,z,r){return mesh(p,new T.SphereGeometry(r,12,8),c,x,y,z)}
 const cone=(p,c,x,y,z,r,h)=>mesh(p,new T.ConeGeometry(r,h,8),c,x,y,z)
 const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
 function pack(g){const geo=bake(g);g.clear();g.add(new T.Mesh(geo,mat));return g}
 const pets=[null,...[navy,0xff8024,0x38cfe8].map((c,i)=>{
 const p=group()
 sphere(p,c,0,.34,0,.28).scale.y=1.2;sphere(p,c,0,.68,0,.3)
 sphere(p,white,0,.41,.13,.226)
 for(const k of [-1,1]){
 sphere(p,white,k*.106,.68,.236,.093)
 sphere(p,navy,k*.106,.69,.314,.048)
 sphere(p,white,k*.106-.014,.709,.357,.015)
 sphere(p,0xff816f,k*.185,.595,.232,.032).scale.set(1.3,.54,1)
 box(p,navy,k*.12,.105,0,.134,.069,.19)
 box(p,amber,k*.12,.097,.424,.137,.067,.137).rotation.x=-.57
 box(p,white,k*.12,.097,.303,.139,.014,.043)
 sphere(p,red,k*.287,.746,0,.077)
 sphere(p,amber,k*.322,.746,0,.049)
 if(i)cone(p,i===1?c:amber,k*.177,.94,0,.126,.31)
 if(i===2)cone(p,blue,k*.38,.48,0,.22,.52).rotation.z=-k*1.04
 else sphere(p,c,k*.276,.34,0,.106).scale.y=1.66
 box(p,amber,k*.12,.05,0,.138,.086,.79)
 }
 mesh(p,new T.TorusGeometry(.298,.024,6,16,Math.PI),navy,0,.728,0)
 sphere(p,i?navy:amber,0,.57,.292,.077)
 mesh(p,new T.CylinderGeometry(.243,.25,.074,14),red,0,.496,.04)
 box(p,red,-.154,.423,.271,.105,.2,.053).rotation.z=-.32
 box(p,white,-.174,.37,.302,.11,.029,.012).rotation.z=-.32
 for(const y of [.271,.365])sphere(p,navy,.018,y,.34,.021)
 if(i===1)sphere(p,c,.28,.26,-.23,.16).scale.y=1.8
 return pack(p)
 })]
 const suits=[null,...[0x498ed4,green,0x909db5,white].map((c,i)=>{
 const g=group(chest)
 if(i===2)box(g,c,0,.82,-.21,.41,.38,.43)
 else sphere(g,c,0,.81,-.21,.224)
 box(g,i===3?amber:navy,0,.81,-.397,.33,.15,.106)
 box(g,c,0,.32,.036,.48,.54,.42)
 box(g,c,0,.32,.244,.367,.46,.188)
 for(let j=0;j<3;j++)box(g,navy,0,.213+j*.052,.342,.166,.024,.011)
 box(g,white,0,.454,.346,.154,.043,.021)
 box(g,navy,0,.775,-.012,.29,.057,.058)
 if(i===0)cone(g,c,0,1.1,-.2,.119,.29)
 if(i===1)for(let j=0;j<5;j++)cone(g,amber,0,.12+j*.111,.39,.084,.2).rotation.x=1.57
 if(i===2){box(g,navy,0,1.07,-.2,.024,.22,.024);sphere(g,red,0,1.2,-.2,.06)}
 for(let k of [-1,1]){
 box(g,i===3?blue:amber,k*.113,.326,.344,.043,.31,.023)
 box(g,navy,k*.113,.336,.364,.074,.061,.023)
 box(g,white,k*.113,.336,.381,.043,.022,.019)
 sphere(g,amber,k*.167,.806,-.094,.045)
 if(i===0)cone(g,c,k*.3,.35,.02,.109,.32).rotation.z=-k*1.28
 if(i===3)sphere(g,red,k*.204,.81,-.21,.058)
 }
 return pack(g)
 })]
 for(const furry of [false,true]){
 const g=group(chest),c=furry?0xb7eaff:0xff9a32
 sphere(g,c,0,.8,-.2,.315);sphere(g,c,0,.32,.04,.39)
 sphere(g,white,0,.74,-.45,.16)
 for(const k of [-1,1]){
 cone(g,furry?white:c,k*.21,1.08,-.2,.115,furry?.34:.24).rotation.z=-k*.32
 sphere(g,navy,k*.105,.84,-.466,.039)
 sphere(g,white,k*.28,.36,.04,.17)
 }
 sphere(g,navy,0,.76,-.596,.043)
 sphere(g,c,0,.18,.41,.13).scale.z=furry?1:2.2
 sphere(g,white,0,.18,furry?.498:.611,.091)
 mesh(g,new T.CylinderGeometry(.317,.337,.086,14),furry?blue:red,0,.598,.012)
 for(let k of [-1,1])cone(g,0xffad9a,k*.21,1.08,-.138,.064,.175).rotation.z=-k*.32
 suits.push(pack(g))
 }
 const snowball=group()
 sphere(snowball,white,0,0,0,1)
 for(let i=0;i<21;i++){
 const y=(i-10)*.087,r=Math.sqrt(.88-y*y)
 mesh(snowball,new T.IcosahedronGeometry(.157),i%3?white:0xc9e7ff,r*Math.sin(i*2.4),y,r*Math.cos(i*2.4))
 }
 for(let k of [-1,1])box(snowball,red,k*.37,1,0,.145,1.48,.082).rotation.z=-k*.32
 pack(snowball)
 const cloud=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:white}),100)
 cloud.frustumCulled=false;scene.add(cloud)
 const dot=new T.Object3D(),v=new T.Vector3(),color=new T.Color()
 const trail=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial(),80)
 trail.frustumCulled=false;scene.add(trail)
 const scenery=[]
 // One shared glow layer for lanterns, lava, windows and hot cinders.
 const card=document.createElement('canvas')
 card.width=card.height=64
 const ctx=card.getContext('2d'),glow=ctx.createRadialGradient(32,32,0,32,32,32)
 glow.addColorStop(0,'#fff');glow.addColorStop(.34,'#ffffff70');glow.addColorStop(1,'#ffffff00')
 ctx.fillStyle=glow;ctx.fillRect(0,0,64,64)
 const lights=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  map:new T.CanvasTexture(card),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.64,fog:false
 }),150)
 lights.frustumCulled=false;scene.add(lights)
 function flare(pos,x,y,size,c){
  if(pos.z>3||pos.z< -54)return
  dot.position.set(pos.x+x,pos.y+y,pos.z+.68)
  dot.rotation.set(0,0,0);dot.scale.setScalar(size);dot.updateMatrix()
  lights.setColorAt(lights.count,color.setHex(c).multiplyScalar(Math.min(1,(54+pos.z)/19)))
  lights.setMatrixAt(lights.count++,dot.matrix)
 }
 for(let i=0;i<5;i++){
 const g=group()
 if(i===0)cone(g,green,0,2,0,1,4)
 if(i===1){
 cone(g,0x78edff,0,4.9,0,1.64,13)
 box(g,0x8dd9fa,-4.25,10.6,0,9.5,1.4,8.4)
 for(let j=0;j<5;j++){
 const a=j*2.4
 const crystal=mesh(g,new T.OctahedronGeometry(1),j%2?0x4da7ef:0xd9fcff,Math.sin(a),1.2,Math.cos(a))
 crystal.scale.set(.5,2+j*.25,.56);crystal.rotation.z=-Math.sin(a)*.32
 }
 for(const side of [-1,1]){
 box(g,0xd3ffff,-4.25,10.12,side*3.94,9.56,.31,.48)
 box(g,0x49a9ef,-1.34,8.35,side*1.07,.6,4.4,.61).rotation.z=.73
 }
 for(let j=0;j<5;j++)cone(g,0x59d0ff,-1.7*j,9.7,0,.57,1.5+j%3).rotation.x=Math.PI
 }
 if(i===2){
 box(g,navy,0,1.76,0,.15,3.52,.15)
 mesh(g,new T.CylinderGeometry(.31,.41,.83,8),0xffd268,0,3.62,0).material.emissive.setHex(0xffce70)
 mesh(g,new T.CylinderGeometry(.26,.41,.83,8),navy,0,.37,0)
 cone(g,navy,0,4.21,0,.64,.41)
 cone(g,white,0,4.29,0,.57,.38)
 for(const y of [1,3.19,4.02])mesh(g,new T.CylinderGeometry(.425,.42,.12,8),y===1?amber:navy,0,y,0)
 for(let j=0;j<4;j++)box(g,navy,Math.sin(j*1.57)*.345,3.63,Math.cos(j*1.57)*.345,.044,.85,.044)
 }
 if(i===3){
 cone(g,0x492844,0,1.5,0,1.86,5)
 for(let j=0;j<6;j++){
 const a=j*2.4
 cone(g,j%2?0xff4116:amber,.38*Math.sin(a),3.14,.42*Math.cos(a),.38,1.6+Math.cos(j*4)).material.emissive.setHex(0xff4200)
 const b=mesh(g,new T.IcosahedronGeometry(.78),0x603048,1.29*Math.sin(a),.48,1.32*Math.cos(a))
 b.scale.y=1+.39*Math.sin(a)
 }
 }
 if(i===4){
 box(g,0xa6436e,0,1.6,0,3.5,4.8,3.8)
 for(let j=0;j<2;j++)mesh(g,new T.ConeGeometry(3.24-j*.1,2.58,4),j?white:0x493787,0,5+j*.17,0).rotation.y=.7854
 for(const k of [-1,1]){
 for(const y of [1.32,2.99]){
 box(g,amber,k*1.76,y,0,.08,.91,2.94).material.emissive.setHex(0xff9f28)
 box(g,navy,k*1.81,y,0,.06,.073,3.12)
 box(g,white,k*1.84,y-.5,0,.27,.12,3.24)
 box(g,amber,k,y,1.91,.73,.96,.08).material.emissive.setHex(0xffb120)
 }
 for(let j=-1;j<=1;j++)box(g,navy,k*1.81,2.13,j*.83,.067,3.25,.126)
 box(g,red,k*1.98,2.18,0,.77,.13,3.64).rotation.z=-k*.23
 box(g,navy,k*1.995,1.98,0,.78,.26,3.64)
 for(let j=-3;j<=3;j++)box(g,j%2?white:red,k*2.38,1.98,j*.51,.056,.29,.51)
 }
 box(g,white,0,3.89,0,4.39,.16,4.48)
 box(g,navy,1.07,5.55,.61,.56,1.53,.57)
 box(g,white,1.07,6.37,.61,.72,.21,.76)
 }
 const batch=new T.InstancedMesh(bake(g),mat,32);batch.castShadow=i>1;batch.frustumCulled=false;scene.remove(g);scene.add(batch);scenery.push(batch)
 }
 const palette=values=>values.map(v=>new T.Color(v))
 const sky=palette([0x439dd7,0x77e8fc,0x0d1149,0xfa6532,0xa776e1])
 const fog=palette([0xd6e9fa,0x90dfff,0x303878,0xff9675,0xf5c1e8])
 const light=palette([0xffedd4,0x95eaff,0x5674fa,0xff8355,0xffc6ea])
 const horizon=palette([0xffe6d8,0xcefaff,0x24bcb1,0xffbb87,0xffe6d8])
 const main=document.querySelector('main')
 let last='',clock=0
 return function render(s,dt,fall,compact=false){
 clock+=dt
 const {from,to,mix,night}=climate(s.d)
 const key=from+':'+to+':'+mix
 if(last!==key){
 last=key
 const tint=p=>'#'+color.lerpColors(p[from],p[to],mix).getHexString()
 main.style.background='radial-gradient(circle at 29% 14%,#fffcf2 0 1.65%,'+tint(horizon)+'ad 1.85%,transparent 13%),linear-gradient('+tint(sky)+', '+tint(horizon)+' 42%,#deecff)'
 scene.fog.color.lerpColors(fog[from],fog[to],mix)
 sun.color.lerpColors(light[from],light[to],mix)
 sun.intensity=1.7-.88*night
 }
 for(const m of scenery)m.count=0
 lights.count=0
 for(let i=compact?2:0;i<(compact?24:28);i++){
 let d=Math.floor(s.d/8)*8+(Math.floor(i/2)-2)*8,k=i%2?1:-1
 const region=climate(d)
 // Stagger the two verges and keep the same objects as the camera moves.
 const threshold=((d/8*0.618034+(k>0?.5:0))%1+1)%1
 const b=region.mix>threshold?region.to:region.from
 if(!b||d<s.origin&&d>s.origin-8)continue
 const m=scenery[b],yaw=point(v,s,k*(width(d)+(b===4?3.2:1.6)),d,0,d>=s.origin&&s.d<s.origin?k:s.branch||1)
 const variation=.5+.5*Math.sin(d*1.351+k)
 if(b===2)flare(v,0,3.62,3.3,0xffbc47)
 if(b===3){
  flare(v,0,3.41,3.76+.4*Math.sin(d+clock*5),0xff6327)
  for(let n=0;n<(compact?2:4);n++){
   const f=(clock*.48+variation+n*.261)%1
   flare(v,Math.sin(d+n*17+f*3)*.52,3.4+f*3,.29*(1-f)+.08,0xffb03a)
  }
 }
 if(b===4)flare(v,-k*2,2.88,2.98,0xb96832)
 dot.position.copy(v);dot.rotation.set(0,yaw+(k<0?Math.PI:0),0);dot.scale.set(1,b===4?.94+.24*variation:1,1)
 if(b===4)m.setColorAt(m.count,color.setRGB(.62+.48*variation,.86+.13*variation,1.14-.41*variation))
 dot.updateMatrix();m.setMatrixAt(m.count++,dot.matrix)
 }
 for(const m of [...scenery,lights])if(m.count){
  m.instanceMatrix.needsUpdate=true
  if(m.instanceColor)m.instanceColor.needsUpdate=true
 }
 pets.forEach((p,i)=>{if(!p)return;p.visible=profile.wear[0]===i&&!fall
 p.position.set(s.x-1.02,hero.position.y+.18+Math.sin(clock*8)*.075,.67)
 p.rotation.set(0,.27+.16*Math.sin(clock*4),Math.sin(clock*6)*.13)})
 suits.forEach((g,i)=>{if(g)g.visible=profile.wear[1]===i})
 trail.count=0
 const suit=profile.wear[1],style=profile.wear[2]||suit
 if(style&&!fall)for(let i=0;i<64;i++){
 let f=i/64,k=i%2?1:-1
 dot.position.set(s.x+k*.21-s.vx*f*.17+(style===3?.065*Math.sin(clock*58+i):0),hero.position.y+.15+f*(1.22+.1*Math.sin(i+clock*5)),.44+f*4)
 if(suit)dot.position.x+=Math.sin(clock*10+f*14)*f*.47
 dot.scale.set(.074,.05,suit===4?.38:.143).multiplyScalar(1-f*.76);dot.updateMatrix()
 trail.setMatrixAt(trail.count++,dot.matrix)
 color.setHSL(style===1?(f+clock*.18)%1:style===2?.13-f*.126:.52,1,style===3?.6+.26*Math.sin(i+clock*12):.52)
 if(!profile.wear[2]&&suit)color.setHex([0,0x55eaff,0x75ff51,0xff463d,0xc996ff,0xffad27,0xd3ffff][suit])
 trail.setColorAt(i,color)
 }
 trail.instanceMatrix.needsUpdate=true;if(trail.instanceColor)trail.instanceColor.needsUpdate=true
 cloud.count=0
 if(s.chase)for(let i=0;i<54;i++){
 const side=i%2?1:-1
 dot.position.set(s.x+side*(1.9+Math.abs(Math.sin(i*2.7))*3),.15+s.danger*1.65+.36*Math.cos(i+clock*6),4.6-s.danger*2.15+Math.sin(i)*.8)
 dot.scale.setScalar(.54+.45*s.danger+.13*Math.cos(i*8+clock*3));dot.updateMatrix();cloud.setMatrixAt(cloud.count++,dot.matrix)
 }
 if(s.chase)for(let i=0;i<46;i++){
 const x=(i%23-11)*.85
 dot.position.set(x,.44+(i>22?1.2:0)+Math.abs(x)*.25+Math.sin(clock*6+i)*.37,6.6-3*s.danger+Math.cos(i*13+clock*3)*.51)
 dot.scale.setScalar(.91+.24*Math.cos(i+clock*5));dot.updateMatrix();cloud.setMatrixAt(cloud.count++,dot.matrix)
 }
 cloud.instanceMatrix.needsUpdate=true
 hero.visible=true;snowball.visible=false
 if(s.ballTime&&!fall){
 hero.visible=false;snowball.visible=true
 snowball.position.copy(hero.position);snowball.position.y+=1
 snowball.rotation.x=-s.d;snowball.scale.setScalar(1)
 }
 if(fall){
 const a=Math.min(1,fall/1.26),wave=Math.sin(Math.PI*a)
 if(['bank','avalanche'].includes(s.crash)){
 hero.visible=a<.22;snowball.visible=true
 snowball.position.set(s.x,1+wave*.61,a*1.66);snowball.rotation.x=2*Math.PI*a;snowball.scale.setScalar(Math.min(1,a*4))
 }
 }
 }
}
