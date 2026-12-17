import * as T from 'three'
import {profile} from './club.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=T.Vector3,up=new V(0,1,0),pi=Math.PI
const ink=0x10243e,blue=0x155293,orange=0xff4b17,gold=0xffbb09,white=0xf5fbff,cyan=0x37dafd
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.55})
function part(p,geo,color,x,y,z){
 const m=new T.Mesh(geo,paint),c=new T.Color(color)
 const a=new Float32Array(geo.attributes.position.count*3)
 for(let i=0;i<a.length;i+=3)c.toArray(a,i)
 geo.setAttribute('color',new T.BufferAttribute(a,3))
 p.add(m);m.position.set(x,y,z);return m
}
const box=(p,c,x,y,z,w,h,d,r=.015)=>Math.min(w,h,d)<.036?
 part(p,new T.BoxGeometry(w,h,d),c,x,y,z):
 part(p,new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z)
const trimBox=(p,c,x,y,z,w,h,d)=>part(p,new T.BoxGeometry(w,h,d),c,x,y,z)
function oval(p,c,x,y,z,w,h,d){
 const small=w<.135
 const m=part(p,new T.SphereGeometry(1,small?10:16,small?6:10),c,x,y,z);m.scale.set(w,h,d);return m
}
// Combine details that move together to keep draw calls low.
function bake(p){
 let all=p.children.map(m=>{
 m.updateMatrix()
 return (m.geometry.index?m.geometry.toNonIndexed():m.geometry).applyMatrix4(m.matrix)
 })
 p.clear();p.add(new T.Mesh(mergeGeometries(all),paint))
}
// All opaque moving parts share a material. Submit them in one multi-draw per
// rider when available. Keep the textured jacket and custom ski trim separate.
function batchRig(hero,pivot){
 const nodes=[],pieces=[]
 function visit(node,parent){
  if(node.isMesh){
   if(node.material===paint)pieces.push({node,parent})
   return
  }
  const local=new T.Matrix4()
  nodes.push({node,parent,local})
  node.matrixAutoUpdate=false
  for(const child of node.children)visit(child,local)
 }
 visit(pivot,new T.Matrix4())
 const vertices=pieces.reduce((n,p)=>n+p.node.geometry.attributes.position.count,0)
 const batch=new T.BatchedMesh(pieces.length,vertices,0,paint)
 batch.perObjectFrustumCulled=batch.sortObjects=false
 batch.boundingSphere=new T.Sphere(new V(0,.8,0),2.7)
 for(const p of pieces){
  p.id=batch.addInstance(batch.addGeometry(p.node.geometry))
  p.node.removeFromParent()
  delete p.node
 }
 hero.add(batch)
 return ()=>{
  for(const {node,parent,local} of nodes){
   node.updateMatrix()
   local.multiplyMatrices(parent,node.matrix)
  }
  for(const {id,parent} of pieces)batch.setMatrixAt(id,parent)
 }
}
function limb(p,c,r,trim){
 let m=group(p)
 part(m,new T.CylinderGeometry(r*.87,r,1,10,1,true),c,0,.5,0)
 oval(m,c,0,.02,0,r,.16,r);oval(m,c,0,.98,0,r*.88,.15,r*.88)
 part(m,new T.CylinderGeometry(r*.96,r*.98,.105,10,1,true),trim,0,.72,0)
 part(m,new T.CylinderGeometry(r*.94,r*.95,.023,10,1,true),white,0,.796,0)
 part(m,new T.CylinderGeometry(r*1.013,r*1.021,.067,10,1,true),trim,0,.17,0)
 bake(m)
 const axis=new V()
 return (a,b)=>{axis.subVectors(b,a);m.position.copy(a);m.scale.y=axis.length();m.quaternion.setFromUnitVectors(up,axis.normalize())}
}
export async function makeRider(hero,g,map,rival=-1,multiDraw=false){
 const bot=rival>=0
 const [orange,blue,gold,cyan]=[
  [0xff394d,0x43183e,0xff394d,0x7affff],
  [0x85ef49,0x103748,0x52cf42,0xffda49],
  [0xffbe22,0x28235c,0xff9319,0xc1acff]
 ][rival]||[0xff4b17,0x155293,0xffbb09,0x37dafd]
 if(!g.index){
 const mask=new Uint8Array(await (await fetch(import.meta.env.MASK_URL||'./body.bin')).arrayBuffer())
 let indices=[]
 mask.forEach((v,i)=>{if(v)indices.push(i*3,i*3+1,i*3+2)})
 g.setIndex(indices)
 }
 const pivot=group(hero,0,.76),body=group(pivot,0,-.76),chest=group(body)
 hero.userData.chest=chest
 const jacket=new T.Mesh(g,new T.MeshLambertMaterial({map,color:bot?orange:0xffffff,side:T.DoubleSide}))
 jacket.rotation.y=pi;jacket.scale.setScalar(.29);jacket.position.y=-.89
 chest.add(jacket)
 const kit=group(chest)
 oval(kit,gold,0,.24,.035,.231,.272,.18)
 oval(kit,ink,0,.005,.052,.245,.125,.177)
 // Helmet, goggle band, reflective lens and vents.
 oval(kit,orange,0,.815,-.213,.163,.162,.178)
 oval(kit,ink,0,.795,-.21,.17,.047,.186)
 box(kit,ink,0,.79,-.355,.297,.123,.11,.047)
 box(kit,cyan,0,.795,-.377,.271,.092,.084,.036)
 // Follow the curved helmet shell with paired racing stripes.
 for(const k of [-1,1]){
  for(let i=0;i<9;i++){
   const a=.1+i*.283
   trimBox(kit,k<0?white:cyan,k*.029,.815+.161*Math.sin(a),-.213+.178*Math.cos(a),.024,.012,.056).rotation.x=a-Math.PI/2
  }
  box(kit,ink,k*.147,.767,-.171,.051,.126,.132,.023)
  trimBox(kit,cyan,k*.102,.795,-.06,.062,.015,.022).rotation.y=k*.69
  trimBox(kit,white,k*.105,.803,-.419,.013,.047,.006).rotation.z=-.42
 }
 box(kit,blue,0,.795,-.022,.119,.052,.025)
 trimBox(kit,white,0,.797,-.007,.065,.016,.009)
 for(let side of [-1,1]){
 box(kit,ink,side*.062,.956,-.209,.027,.014,.101).rotation.z=-side*.36
 box(kit,white,side*.125,.85,-.115,.034,.036,.055)
 }
 oval(kit,blue,0,.645,-.132,.17,.069,.154)
 // Alpine pack with contrasting straps, zipped front and reflective chevron.
 box(kit,ink,0,.34,.184,.365,.442,.167,.063)
 box(kit,bot?orange:blue,0,.34,.242,.319,.393,.104,.045)
 if(bot){
  for(let n=0;n<=rival;n++)box(kit,white,(n-rival/2)*.058,.222,.319,.032,.082,.013)
  box(kit,white,0,.877,-.094,.047,.097,.054).rotation.x=.52
  for(const k of [-1,1])box(kit,orange,k*.177,.785,-.2,.049,.119,.127,.02)
 }
 box(kit,ink,0,.254,.287,.278,.154,.052,.025)
 box(kit,cyan,0,.303,.314,.229,.013,.012)
 box(kit,ink,0,.575,.2,.129,.065,.047)
 trimBox(kit,cyan,0,.58,.227,.072,.015,.012)
 trimBox(kit,ink,0,.377,.301,.232,.022,.013)
 trimBox(kit,white,.084,.285,.328,.016,.049,.015).rotation.z=-.22
 for(let j=0;j<3;j++)trimBox(kit,bot?ink:gold,(j-1)*.045,.215,.318,.024,.022,.01)
 for(let side of [-1,1]){
 box(kit,orange,side*.142,.35,.291,.031,.335,.027)
 box(kit,white,side*.05,.437,.299,.123,.032,.016).rotation.z=side*.51
 box(kit,ink,side*.18,.501,.01,.057,.086,.34,.025).rotation.x=.29
 for(const y of [.223,.49]){
  trimBox(kit,ink,side*.141,y,.308,.058,.051,.025)
  trimBox(kit,white,side*.141,y,.324,.037,.019,.012)
 }
 part(kit,new T.CylinderGeometry(.036,.039,.159,8),cyan,side*.183,.292,.2)
 part(kit,new T.CylinderGeometry(.027,.032,.044,8),ink,side*.183,.39,.2)
 trimBox(kit,ink,side*.181,.294,.237,.072,.049,.019)
 }
 bake(kit)
 let sides=[-1,1].map(side=>{
 const ski=group(body),pole=group(body)
 box(ski,ink,0,.031,0,.114,.048,2.1)
 box(ski,orange,0,.057,0,.104,.015,2.08)
 for(let z of [-.73,.69])box(ski,white,0,.067,z,.107,.008,.075)
 box(ski,orange,0,.113,-1.126,.113,.048,.221).rotation.x=.55
 box(ski,ink,0,.098,0,.143,.078,.487)
 box(ski,blue,0,.168,-.032,.164,.155,.352,.037)
 box(ski,ink,0,.232,.021,.167,.195,.211,.036)
 for(let y of [.188,.262])box(ski,orange,0,y,.024,.174,.031,.22)
 for(let k of [-1,1]){
  trimBox(ski,white,k*.05,.081,0,.008,.006,2.035)
  trimBox(ski,0xb7d8f4,k*.089,.254,.055,.022,.048,.079)
  for(let z of [-.6,.59,.78])trimBox(ski,white,k*.021,.082,z,.061,.008,.049).rotation.y=k*.58
 }
 trimBox(ski,ink,0,.085,.965,.102,.008,.12)
 trimBox(ski,cyan,0,.089,.959,.042,.005,.089)
 trimBox(ski,white,0,.12,.213,.086,.053,.055)
 bake(ski)
 const trim=new T.Mesh(new T.BoxGeometry(.115,.012,2.06),new T.MeshStandardMaterial())
 trim.position.y=.073;ski.add(trim)
 ski.userData.trim=trim
 oval(pole,ink,0,0,0,.079,.084,.092)
 box(pole,orange,0,.029,0,.143,.048,.153)
 part(pole,new T.CylinderGeometry(.013,.008,1.22,8),ink,0,-.55,0)
 part(pole,new T.CylinderGeometry(.055,.055,.018,10),orange,0,-1.05,0)
 part(pole,new T.CylinderGeometry(.014,.012,.33,7),cyan,0,-.8,0)
 trimBox(pole,white,0,.049,.072,.085,.019,.016)
 trimBox(pole,ink,0,-1.05,0,.131,.015,.016)
 bake(pole)
 const thigh=limb(body,blue,.12,ink),shin=limb(body,ink,.099,blue)
 const arm=limb(body,gold,.104,ink),sleeve=limb(body,orange,.087,white)
 return {side,ski,pole,thigh,shin,arm,sleeve}
 })
 const scarf=group(chest,0,.65,.028)
 const cloth=[]
 let parent=scarf
 for(let i=0;i<(bot?5:8);i++){
 const joint=group(parent,0,0,i?.083:0)
 box(joint,i===5||i===7?white:orange,0,0,.043,.115,.019,.091,.005)
 for(let k of [-1,1])trimBox(joint,bot?blue:gold,k*.049,0,.043,.009,.021,.09)
 if(i===(bot?4:7))for(let j=-2;j<=2;j++)trimBox(joint,orange,j*.022,0,.105,.013,.012,.05)
 bake(joint)
 cloth.push(joint);parent=joint
 }
 const sync=multiDraw?batchRig(hero,pivot):null
 const knee=new V(),hipJoint=new V(),ankle=new V(),shoulder=new V(),elbow=new V(),wrist=new V()
 let tuck=0,phase=0
 hero.userData.pose=(s,turn,time,dt)=>{
 if(bot)phase=time*(3.6+rival*.26)+rival*2.1
 if(!s.d)phase=0
 phase+=dt*(2.9+s.v*.086)
 const wave=Math.sin(phase),air=Math.sin(pi*s.air/(s.duration||1.1))
 const stride=Math.cos(phase),breath=Math.sin(time*2.7)
 const bounce=.016*Math.sin(s.d*1.17)+.009*Math.sin(s.d*2.54)
 scarf.rotation.y=-turn*.78+.11*wave
 cloth.forEach((joint,i)=>joint.rotation.x=i===0?.34-.31*tuck-.21*air:.115*Math.sin(time*14-i*.88))
 const p=s.trick?1-s.air/(s.trickDuration||s.duration):0
 const ease=p*p*(3-2*p),style=bot?air*air:Math.sin(pi*p)**2
 if(!s.d)tuck=0
 tuck+=((s.turbo?1:0)-tuck)*(1-Math.exp(-7*dt))
 const flex=.036*wave+.016*breath+.117*Math.abs(turn)+.145*tuck+.145*air+.175*s.land+bounce*(1-air)+(bot?.055*style:0)
 const lean=turn*.365+.042*stride
 const hip=.807-flex
 chest.position.set(lean*.53,hip,.089+flex*.49)
 chest.rotation.set(-.26-.72*flex-.16*tuck+.024*breath,turn*.19+.08*wave,-lean*.74)
 pivot.rotation.set(s.trick===2?-2*pi*ease:0,s.trick===1?2*pi*ease:s.trick===3?-2*pi*ease:0,s.trick===3?.79*style:0,'YXZ')
 for(let {side:k,ski,pole,thigh,shin,arm,sleeve} of sides){
 ski.userData.trim.material.color.setHex(bot?orange:[orange,cyan,gold,0xf14afe][profile.wear[3]||0])
 const swing=k*wave*(1-tuck*.7)+(bot?.86*tuck-.48*style:0),spread=s.trick===3||rival===1?style:0
 ski.position.set(k*(.155+.045*spread+.056*Math.abs(turn)),.008+air*.12+spread*(k+1)*.067+.022*k*turn,k*(-turn*.153+.024*wave))
 ski.rotation.set(.14*air+k*spread*.22,k*spread*.62-.038*turn,-turn*.39)
 knee.set(k*.163+lean*.55,.465-flex*.48+.11*air-.042*k*turn,-.175-flex*.98-k*turn*.108+.046*swing)
 thigh(hipJoint.set(chest.position.x+k*.115,hip,.123+flex*.5),knee)
 shin(knee,ankle.set(ski.position.x,ski.position.y+.25,ski.position.z))
 shoulder.set(k*.19,.45,0).applyEuler(chest.rotation).add(chest.position)
 elbow.set(k*(.14+.15*style-.07*tuck),-.232+.19*style+.06*k*turn,.085+.145*swing).add(shoulder)
 wrist.set(k*(.081+.12*style-.125*tuck),-.108+.103*swing+.154*style,-.293+.09*swing).add(elbow)
 arm(shoulder,elbow);sleeve(elbow,wrist)
 pole.position.copy(wrist);pole.rotation.set(-1.05-.34*swing-.26*tuck-.28*air+.12*k*turn,0,k*(.22+.24*style)+.19*turn,'ZXY')
 }
 sync?.()
 }
}
