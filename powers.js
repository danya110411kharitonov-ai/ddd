import * as T from 'three'
export function equipment(scene,box,mesh,tree,rock){
 const log=new T.Group(),ice=new T.Group(),fence=new T.Group(),ball=new T.Group(),pad=new T.Group(),shield=new T.Group(),crate=new T.Group()
 for(let x of [-.78,.78]){
 box(fence,0x263855,x,.68,0,.13,1.36,.16)
 box(fence,0xffac20,x,1.4,0,.19,.2,.19)
 }
 for(let y of [.5,1.06]){
 box(fence,0xf74326,0,y,0,2.1,.29,.12)
 for(let x of [-.8,-.4,0,.4,.8])box(fence,0xfff6da,x,y,.07,.19,.32,.03).rotation.z=-.42
 }
 for(let i=-1;i<=1;i++){
 let h=i?1.52:2.4
 let shard=mesh(ice,new T.OctahedronGeometry(1),i?0x2384cf:0x50cafa,i*.47,h*.41,0)
 shard.scale.set(.49,h*.68,.55);shard.rotation.z=-i*.29
 }
 for(let [y,z] of [[.31,-.3],[.31,.3],[.81,0]]){
 mesh(log,new T.CylinderGeometry(.31,.31,2.1,10),0x864028,0,y,z).rotation.z=Math.PI/2
 mesh(log,new T.CylinderGeometry(.23,.23,2.13,10),0xffbd6f,0,y,z).rotation.z=Math.PI/2
 }
 box(log,0xeaf9ff,0,1.08,0,1.87,.11,.34)
 box(crate,0xbb5c21,0,.74,0,1.5,1.48,1.45)
 for(let side of [-1,1]){
 box(crate,0xffab45,side*.64,.75,0,.15,1.51,1.56)
 box(crate,0xffb856,0,.74,.75,.14,1.72,.1).rotation.z=side*.75
 }
 box(crate,0xfffaff,0,1.52,0,1.56,.14,1.53)
 mesh(ball,new T.DodecahedronGeometry(1,1),0x91b3da,0,0,0)
 for(let i=0;i<14;i++)mesh(ball,new T.IcosahedronGeometry(.28),0xf3faff,Math.sin(i*4)*.79,Math.cos(i*4)*.79,Math.sin(i)*.45)
 box(pad,0x008e87,0,.048,0,2.5,.075,4)
 for(let x of [-1.17,1.17])box(pad,0x49ffda,x,.108,0,.1,.04,4)
 for(let z of [-1.32,-.1,1.1])for(let sign of [-1,1])box(pad,0xcaff77,sign*.43,.117,z,.98,.05,.23).rotation.y=-sign*.48
 let ring=mesh(shield,new T.TorusGeometry(.8,.09,7,28),0xbf35ff,0,0,0)
 ring.material.emissive.setHex(0x7815bc)
 mesh(shield,new T.OctahedronGeometry(.58),0xd172ff,0,0,0)
 const star=new T.Group(),shape=new T.Shape()
 for(let i=0;i<10;i++){
 const a=i*Math.PI/5,r=i%2?.28:.59
 shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
 }
 shape.closePath()
 const gold=mesh(star,new T.ExtrudeGeometry(shape,{depth:.085,bevelThickness:.045,bevelSize:.038,bevelSegments:2}),0xffac00,0,0,0)
 gold.material.emissive.setHex(0x9a4000)
 mesh(star,new T.TorusGeometry(.7,.036,6,24),0xffcf21,0,0,0)
 star.scale.setScalar(.54)
 const can=new T.Group()
 mesh(can,new T.CylinderGeometry(.34,.34,1,16),0x0267aa,0,0,0)
 for(const sign of [-1,1]){
 mesh(can,new T.CylinderGeometry(.35,.35,.095,16),0xe6fcff,0,sign*.49,0)
 mesh(can,new T.CylinderGeometry(.345,.345,.065,16),0x1af5ff,0,sign*.38,0)
 }
 const bolt=new T.Shape()
 bolt.moveTo(.03,.31)
 for(const [x,y] of [[-.19,-.04],[-.035,-.04],[-.1,-.31],[.19,.06],[.025,.06],[.15,.31]])bolt.lineTo(x,y)
 bolt.closePath()
 mesh(can,new T.ExtrudeGeometry(bolt,{depth:.025,bevelEnabled:false}),0xffdc20,0,0,.341).material.emissive.setHex(0x986000)
 mesh(can,new T.TorusGeometry(.74,.035,6,24),0x26efff,0,0,0).material.emissive.setHex(0x00758a)
 const bubble=new T.Mesh(new T.IcosahedronGeometry(1,2),new T.MeshBasicMaterial({transparent:true,opacity:.2,depthWrite:false}))
 bubble.scale.set(1,1.35,1.62);scene.add(bubble)
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(.08),new T.MeshBasicMaterial(),160)
 sparks.frustumCulled=false;scene.add(sparks)
 const tmp=new T.Object3D(),color=new T.Color()
 let particles=[]
 function effects(s,h,dt){
 if(!s.d)particles=[]
 if(s.splitShift)for(const p of particles)p.x-=s.splitShift
 bubble.visible=!!(s.turboGuard||s.shield)
 bubble.position.set(s.x,h+.94,0)
 bubble.material.color.setHex(s.turboGuard?0x00eaff:0xb237ff)
 for(let o of s.rows){
 o.obj.visible=(!o.used||o.ramp)&&o.d-s.d<=112&&(!o.side||s.d<s.origin+31||s.branch===o.side)
 if(!o.obj.visible)continue
 if(o.kind==='ball'){o.obj.position.y+=1;o.obj.rotation.z=-o.x}
 if(o.kind==='can'){o.obj.position.y+=1.08+Math.sin(s.d*.28)*.12;o.obj.rotation.z=.14*Math.sin(s.d*.21)}
 if(o.kind==='magnet'){o.obj.position.y+=1.23+Math.sin(s.d*.21)*.17;o.obj.rotation.z=.17*Math.cos(s.d*.24)}
 if(o.kind==='star'&&s.magnet&&!o.used&&o.d>s.d&&o.d-s.d<9&&(!o.side||s.branch===o.side))o.obj.position.lerp(new T.Vector3(s.x,h+.87,0),1-(o.d-s.d)/9)
 if(o.kind==='shield'||o.kind==='star'){o.obj.position.y+=1.18+Math.sin(s.d*.26+o.d)*.16;o.obj.rotation.y+=Math.sin(s.d*.18+o.d)*.68}
 }
 function emit(n,c){
 for(let i=0;i<n;i++)particles.push({x:s.x+Math.random()-.5,y:h+.48,z:.2,vx:Math.random()*11-5.5,vy:Math.random()*7,c,life:.46})
 }
 if(s.burst){emit(36,s.burst);s.burst=0}
 if(dt&&(s.turbo||s.boost))emit(2,s.turbo?0x00c5ff:0x51efa8)
 let keep=0
 for(const p of particles)if(p.life>0&&p.z<7)particles[keep++]=p
 particles.length=keep
 if(keep>160)particles.splice(0,keep-160)
 particles.forEach((p,i)=>{
 p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy-=dt*16;p.z+=dt*s.v*.65;p.life-=dt
 tmp.position.set(p.x,p.y,p.z);tmp.scale.set(.38,.38,s.turbo?2.6:1.3);tmp.updateMatrix()
 sparks.setMatrixAt(i,tmp.matrix);sparks.setColorAt(i,color.setHex(p.c))
 })
 sparks.count=particles.length;sparks.instanceMatrix.needsUpdate=true
 if(sparks.instanceColor)sparks.instanceColor.needsUpdate=true
 }
 return {types:{tree,rock,ice,crate,ball,fence,log,pad,shield,star,can},effects}
}
