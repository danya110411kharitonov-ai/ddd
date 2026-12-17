import * as T from 'three'

// Each addition joins its parent in the static geometry bake.
export function detailModels(m,box,mesh){
 const sides=[-1,1],snow=0xf5fcff,ink=0x142840,steel=0x98b9d1,ice=0x79ecff
 const red=0xf53c33,amber=0xffb534,wood=0x824227,cream=0xffdb91
 const ring=(p,c,x,y,z,r,w)=>mesh(p,new T.TorusGeometry(r,w,5,16),c,x,y,z)
 const disk=(p,c,x,y,z,r,h,n=12)=>mesh(p,new T.CylinderGeometry(r,r,h,n),c,x,y,z)
 const chunk=(p,c,x,y,z,w,h,d)=>{
  const b=mesh(p,new T.IcosahedronGeometry(1),c,x,y,z)
  b.scale.set(w,h,d);return b
 }
 const glow=(b,c)=>{b.material.emissive.setHex(c);return b}
 const {rock,ice:shards,log,crate,fence,ball,pad,ramp,shield,can,star,magnet,
  hut,cones,stump,sled,snowman,banner,gate,drum,spire,glacier,lava,basalt,ember,kiosk,island}=m
 // Reflective tape, snow caps, braces and hardware.
 for(const k of sides){
  box(ramp,ink,k*1.22,.39,1.52,.118,.15,3.15).rotation.x=.25
  box(ramp,amber,k*1.22,.48,1.5,.075,.05,3.15).rotation.x=.25
  box(ramp,ink,k*1.1,.29,.12,.17,.65,.12)
  for(let i=0;i<6;i++){
   const z=i*.52-1.3
   box(pad,ink,k*1.04,.104,z,.09,.04,.32)
   glow(box(pad,snow,k*1.17,.142,z,.11,.015,.19),0x6fffd3)
   box(ramp,snow,k*1.22,.51-(z+1.5)*.255,z+1.5,.11,.026,.23).rotation.x=.25
  }
  box(fence,ink,k*.78,.09,0,.4,.18,.79)
  box(fence,snow,k*.78,1.53,0,.23,.09,.22)
  box(crate,cream,0,.75+k*.63,.79,1.52,.12,.09)
  for(const y of [.5,1.06]){
   if(k===1)box(fence,snow,0,y+.151,0,2.1,.044,.16)
   disk(fence,ink,k*.78,y,.107,.049,.036,6).rotation.x=Math.PI/2
  }
  for(const j of sides)box(crate,ink,k*.637,.75+j*.63,.848,.067,.067,.03)
  for(const [y,z] of [[.31,-.3],[.31,.3],[.81,0]]){
   disk(log,ink,k*.66,y,z,.329,.09).rotation.z=Math.PI/2
   disk(log,wood,k*1.072,y,z,.13,.024).rotation.z=Math.PI/2
   disk(log,cream,k*1.09,y,z,.085,.018).rotation.z=Math.PI/2
  }
  if(k===1)for(let i=0;i<3;i++)box(log,i%2?0xa4572d:0x603329,0,.19+.116*i,.59+(i===1?.02:0),1.96,.034,.025)
  for(const p of [shards,spire,glacier]){
   for(let j=0;j<4;j++){
    const height=.56+.4*j
    chunk(p,j%2?snow:ice,k*(.95-.23*j),height*.33,.42,.18,height*.62,.17).rotation.z=-k*.47
   }
  }
  chunk(rock,0x405273,k*.67,.32,.32,.45,.39,.45)
  chunk(rock,snow,k*.66,.63,.36,.41,.19,.4)
  box(sled,ink,k*.77,.83,-.53,.1,.79,.12)
  box(sled,cream,k*.73,.27,.87,.13,.16,.34).rotation.x=-.54
  box(sled,amber,k*.71,1.19,-.52,.2,.13,.18)
  for(let j=0;j<5;j++)box(sled,steel,k*.74,.744,j*.28-.55,.07,.022,.07)
  mesh(cones,new T.CylinderGeometry(.108,.151,.12,10),snow,k*.54,1.19,0)
  box(cones,amber,k*.54,.141,.49,.95,.07,.05)
  box(snowman,wood,k*.95,1.34,.01,.095,.35,.095).rotation.z=k*.22
  chunk(snowman,0xff8671,k*.24,1.48,.373,.07,.036,.048)
  for(let j=0;j<2;j++)box(snowman,ink,k*(.047+j*.072),1.363+j*.025,.42,.046,.048,.048)
 }
 for(let i=0;i<6;i++)box(crate,0x783719,i*.21-.525,.72,.731,.022,1.2,.015)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  box(stump,i%2?0xa1582c:0x562b23,Math.sin(a)*.852,.57,Math.cos(a)*.852,.12,1.18,.08).rotation.set(-.19,a,0,'YXZ')
  chunk(ball,i%3?snow:0xbadaf1,.85*Math.sin(a),.75*Math.cos(a),.55*Math.cos(i*4),.28,.26,.23)
 }
 disk(stump,cream,0,1.42,0,.56,.035)
 for(let r of [.16,.32,.48])ring(stump,wood,0,1.44,0,r,.016).rotation.x=Math.PI/2
 disk(snowman,ink,0,1.856,0,.51,.074)
 disk(snowman,red,0,1.96,0,.37,.11)
 disk(snowman,snow,0,2.24,0,.32,.066)
 box(snowman,red,.26,.98,.62,.22,.52,.11).rotation.x=-.4
 for(let i=0;i<3;i++)chunk(snowman,ink,0,.38+i*.24,.7-.09*Math.abs(i-1),.064,.066,.065)
 // Backlit chalet window and snack stand.
 for(const p of [hut,kiosk]){
  const cafe=p===kiosk,z=cafe?.94:.89,w=cafe?1.86:.98,y=cafe?1.35:1
  for(const k of [-1,0,1]){
   box(p,wood,k*w*.49,y,z,.069,1.04,.094)
   box(p,k?cream:wood,0,y+k*.48,z,w,.071,.103)
  }
  box(p,snow,0,y-.48,z+.03,w+.24,.08,.28)
  for(const k of sides){
   box(p,0x51273a,k*.966,.98,z-.1,.116,2.02,.16)
   box(p,amber,k*.78,1.75,z,.12,.21,.122).material.emissive.setHex(0xff9f15)
  }
 }
 mesh(hut,new T.ConeGeometry(1.7,1.09,4),snow,0,2.56,0).rotation.y=Math.PI/4
 box(hut,wood,.62,2.69,-.22,.32,.93,.35)
 box(hut,snow,.62,3.18,-.22,.44,.12,.47)
 box(kiosk,snow,0,2.29,0,2.52,.15,2.16)
 for(let i=-3;i<=3;i++)chunk(kiosk,i%2?red:snow,i*.35,1.971,1,.21,.19,.11)
 for(let i=-2;i<=2;i++)disk(kiosk,i%2?red:amber,i*.27,1.06,1.02,.096,.23)
 // Slalom equipment and hazard markings.
 for(const k of sides){
  box(gate,ink,k*1.78,.27,0,.15,.54,.15)
  box(gate,0x0baaaa,k*1.97,2.45,0,.38,.72,.068)
  for(let j=0;j<3;j++){
   box(gate,snow,k*1.97,2.22+j*.21,.04,.39,.052,.04).rotation.z=k*.23
   box(banner,cream,k*.185,2.23+j*.096,.068,.42,.04,.04).rotation.z=k*.49
  }
  for(let j=0;j<4;j++)box(island,ink,k*.386,.46+j*.14,1.51,.56,.082,.046).rotation.z=k*.35
 }
 box(island,red,0,2.32,.28,.52,.123,.049)
 disk(banner,ink,0,.17,0,.24,.34)
 for(let y of [.07,.47,1.12,1.51])disk(drum,ink,0,y,0,.805,.059)
 disk(drum,steel,0,1.61,0,.72,.047)
 disk(drum,ink,.37,1.65,.21,.12,.04)
 for(let i=0;i<13;i++){
  let x=.83*Math.sin(i*7),z=1.84*Math.cos(i*11)
  glow(chunk(lava,amber,x,.23,z,.19,.046,.35),0xff8616)
  chunk(ember,i%2?0x442438:amber,x,.95+Math.cos(i*7)*.8,.58,.25,.18,.23)
  chunk(basalt,0x5e435b,x,.24,z*.32,.32,.36,.32)
 }
 for(let i=-1;i<=1;i++)for(let j of [-1,1])
  glow(box(basalt,red,i*.72+j*.12,.61,.536,.038,1,.07),0xff4109).rotation.z=j*.3
 // Inlaid collectible faces and bright orbit markers.
 const coin=star.children[0]
 for(let k of sides){
  const face=mesh(star,coin.geometry,0xffec6a,0,0,k>0?.144:-.092)
  face.scale.set(.73,.73,.35);face.material.emissive.setHex(0x9e6900)
  box(magnet,ink,k*.36,.365,0,.285,.05,.27)
  box(magnet,0xffaba1,k*.415,.095,.131,.036,.44,.024)
  disk(can,ink,0,k*.54,0,.277,.012)
  for(let j=0;j<3;j++)box(can,ice,k*.25,.22-j*.106,.223,.055,.048,.064).rotation.y=k*.81
 }
 ring(can,steel,0,.56,.07,.083,.029).rotation.x=Math.PI/2
 glow(mesh(shield,new T.OctahedronGeometry(.34),snow,0,0,.36),0xae4aff)
 for(let [p,r,c] of [[magnet,.88,ice],[shield,.8,0xeb93ff],[star,.7,cream],[can,.74,ice]]){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   glow(chunk(p,c,r*Math.sin(a),r*Math.cos(a),p===magnet?-.12:0,.076,.076,.066),c)
  }
 }
}
