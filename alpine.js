import * as T from 'three'
import {climate} from './biomes.js'
import {region} from './courses.js'
import {point,pitch,width,surface,grade} from './route.js'
import {slope} from './slope.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function bake(group){
 group.updateMatrixWorld()
 return mergeGeometries(group.children.map(m=>{
 let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 g.applyMatrix4(m.matrixWorld);g.deleteAttribute('uv')
 let a=new Float32Array(g.attributes.position.count*3)
 const color=m.material.color.clone().add(m.material.emissive)
 // Paint a cool contact gradient into each part once, before batching.
 const pos=g.attributes.position
 g.computeBoundingBox()
 const base=g.boundingBox.min.y,span=Math.max(.08,g.boundingBox.max.y-base)
 for(let i=0;i<pos.count;i++){
 const t=(pos.getY(i)-base)/span
 a[3*i]=color.r*(.68+.39*t)
 a[3*i+1]=color.g*(.76+.32*t)
 a[3*i+2]=color.b*(.9+.2*t)
 }
 g.setAttribute('color',new T.BufferAttribute(a,3));return g
 }))
 }
export function alpine(scene,tree,box){
 const rand=Math.random,pi=Math.PI
 function batch(geometry,material,n){
 let m=new T.InstancedMesh(geometry,material,n);scene.add(m);m.frustumCulled=false;return m
 }
 const lit=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
 const farTrees=batch(bake(tree),lit,170)
 for(let i=0;i<23;i++){
 const angle=i*2.4,r=.78-i*.022,y=.78+i*.116
 for(const snow of [false,true]){
 const b=new T.Mesh(snow?new T.IcosahedronGeometry(1):new T.OctahedronGeometry(1),new T.MeshLambertMaterial({color:snow?0xeaf9ff:i%3?0x176161:0x23857e}))
 b.position.set(Math.sin(angle)*r,y+(snow?.13:0),Math.cos(angle)*r)
 b.scale.set(.36-r*.04,snow?.147:.2,(snow?.52:.6)*(.58+r*.65))
 b.rotation.set(.37+.14*Math.sin(i),angle,0,'YXZ');tree.add(b)
 }
 }
 const forest=batch(bake(tree),lit,190),dummy=new T.Object3D()
 let trees=Array.from({length:170},(_,i)=>[(i%2?1:-1)*(8.8+rand()**1.5*24),rand()*100,.66+rand()*1.42])
 const flags=new T.Group()
 box(flags,0x195478,0,.81,0,.06,1.62,.06)
 box(flags,0xff5728,.26,1.34,0,.52,.52,.04)
 box(flags,0xfff9df,.26,1.37,0,.54,.11,.05)
 box(flags,0x263855,0,.19,0,.13,.38,.13)
 box(flags,0xffc635,0,1.67,0,.11,.1,.11)
 for(let k of [-1,1])box(flags,0xffffff,.29,1.196+k*.041,.031,.13,.037,.018).rotation.z=k*.61
 const gates=batch(bake(flags),lit,20)
 forest.castShadow=gates.castShadow=true
 // Ridgelines with irregular snow fields and shaded rock faces.
 const skyline=new T.Group();scene.add(skyline)
 const curtains=[]
 for(let i=0;i<3;i++){
 const geo=new T.PlaneGeometry(132,12,56,1),pos=geo.attributes.position
 for(let j=0;j<pos.count;j++){
 const x=pos.getX(j)
 pos.setY(j,pos.getY(j)+Math.sin(x*.15+i)*3.2+Math.cos(x*.062)*2)
 }
 const veil=new T.Mesh(geo,new T.MeshBasicMaterial({color:[0x47fadc,0x7d7eff,0x7dedba][i],transparent:true,opacity:.2,depthWrite:false,fog:false,blending:T.AdditiveBlending}))
 scene.add(veil);curtains.push(veil)
 }
 const alpenglow=[0xffffff,0x9cf6ff,0x455694,0xffa07c,0xecafff].map(v=>new T.Color(v))
 let seed=217
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let layer=0;layer<3;layer++){
 const pts=[],colors=[],mist=new T.Color(0xd0eaff),n=216
 function face(a,b,c,base,tone){
 pts.push(...a,...b,...c)
 const col=new T.Color(base).multiplyScalar(tone)
 for(const p of [a,b,c]){
 const haze=T.MathUtils.smoothstep(-p[1],5,32)
 colors.push(...col.clone().lerp(mist,layer*.135+.67*haze).toArray())
 }
 }
 const ridge=Array.from({length:n},(_,i)=>{
 const a=i*2*pi/n,t=a+layer*1.713
 const h=-18+8*layer+Math.sin(t*7)*4+Math.cos(t*13)*4+Math.sin(t*23)*2+noise()*3
 const r=88+layer*28+noise()*5
 const at=(d,y,b=a)=>[Math.sin(b)*d,y,-Math.cos(b)*d]
 const lean=.067*Math.sin(t*11)
 return [at(r,h),at(r-5,h-2-noise()*4,a+lean*.27),
  at(r-11,h-6-noise()*5,a+lean*.63),at(r-16,h-13-noise()*6,a+lean),
  at(r-19,h-22-noise()*3,a+lean*.45),at(r-21,-62)]
 })
 const stone=[0x92b5da,0x6792c0,0x628db7,0x689bc4,0xaacde4]
 for(let i=0;i<n;i++){
 const a=ridge[i],b=ridge[(i+1)%n]
 const sunward=a[0][1]>b[0][1]
 const light=sunward?1:.69
 const frost=layer?1+noise()*1.7:noise()*1.15
 for(let j=0;j<5;j++){
 const white=sunward?0xfff9f1:0xb8dbff
 face(a[j],b[j],a[j+1],j<frost?white:stone[j],light*(.88+.2*noise()))
 face(a[j+1],b[j],b[j+1],j+.75<frost?white:stone[j],light*(.69+.25*noise()))
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 skyline.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})))
 }
 function canvasTexture(size,paint){
 const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 }
 const piste=canvasTexture(1024,(c,n)=>{
 const length=n*2
 c.canvas.height=length
 c.fillStyle='#daeaf8';c.fillRect(0,0,n,length)
 // Grooves left by the groomer and overlapping passes.
 for(let x=0;x<n;x+=5){
 c.fillStyle='#94b6d229';c.fillRect(x,0,1.6,length)
 c.fillStyle='#ffffff72';c.fillRect(x+2,0,1.8,length)
 }
 for(let x of [82,313,699,934]){
 c.fillStyle='#a1bed643';c.fillRect(x,0,15,length)
 for(let y=0;y<length;y+=16){
 c.fillStyle='#ffffff7a';c.fillRect(x,y,15,7)
 }
 }
 // Windblown powder and glittering compacted patches.
 for(let i=0;i<950;i++){
 const x=rand()*n,y=rand()*length
 c.fillStyle=i%3?'#ffffff31':'#8eb6d41b'
 c.beginPath();c.ellipse(x,y,rand()*33+3,rand()*8+1,-.38+rand()*.28,0,pi*2);c.fill()
 }
 for(let i=0;i<41000;i++){
 const x=rand()*n,y=rand()*length
 c.fillStyle=i%3?'#ffffff99':'#7caacf45'
 c.fillRect(x,y,rand()*3+.4,rand()*5+.3)
 }
 // Paired tracks join across the texture seam.
 for(let i=0;i<8;i++){
 const base=90+i*119,offset=rand()*6.28,amp=48+rand()*123
 for(const ski of [-10,10])for(const [dx,w,col] of [[0,5,'#8faecc44'],[0,2,'#83a9c788'],[3,2,'#ffffffcd']]){
 c.beginPath()
 for(let y=0;y<=length;y+=4){
 const t=y/length*2*pi
 c.lineTo(base+amp*Math.sin(t+offset)+32*Math.cos(t*2+offset)+ski+dx,y)
 }
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 }
 for(const x of [0,n]){
 const dir=x?-1:1
 for(let y=0;y<length;y+=2){
 c.fillStyle='#89bada77';c.fillRect(x,y,dir*(13+rand()*20),2)
 c.fillStyle='#389cca99';c.fillRect(x+dir*(15+rand()*4),y,dir*5,2)
 }
 }
 })
 piste.wrapT=T.RepeatWrapping;piste.anisotropy=4
 const road=slope(scene,piste),v=new T.Vector3()
 let soft=canvasTexture(64,c=>{
 let grad=c.createRadialGradient(32,32,1,32,32,32)
 grad.addColorStop(0,'white');grad.addColorStop(.55,'#ffffffaa');grad.addColorStop(1,'#ffffff00')
 c.fillStyle=grad;c.fillRect(0,0,64,64)
 })
 let plane=new T.PlaneGeometry(1,1).rotateX(-pi/2)
 let shade=batch(plane,new T.MeshBasicMaterial({color:0x274884,map:soft,transparent:true,opacity:.57,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),260)
 const trail=batch(plane,new T.MeshBasicMaterial({color:0x79a3c8}),240)
 const white=new T.MeshBasicMaterial({color:0xffffff})
 const lip=batch(plane,white,240),dust=batch(new T.IcosahedronGeometry(1,0),white,300)
 const powder=batch(plane,new T.MeshBasicMaterial({map:soft,color:0xffffff,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),100)
 const rocks=batch(new T.DodecahedronGeometry(1),new T.MeshLambertMaterial({color:0x70849e,flatShading:true}),55)
 const banks=batch(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:0xd9eeff,flatShading:true}),120)
 let marks=[],particles=[],lx=0,ld=0,clock=0,cameraX=0,cameraY=0,turn=0,steer=0,framing=0
 function inst(m,at,a,rx,w,h=w,l=w){
 dummy.position.copy(at);dummy.rotation.set(rx,a,0,'YXZ');dummy.scale.set(w,h,l);dummy.updateMatrix();m.setMatrixAt(m.count++,dummy.matrix)
 }
 const batches=[forest,farTrees,shade,gates,banks,rocks,dust,powder,lip,trail]
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),bounds=new T.Sphere()
 const pivotOffset=new T.Vector3()
 return function animate(s,hero,cam,h,dt,fall=0,compact=false){
 if(!s.d){marks=[];particles=[];lx=ld=clock=cameraX=cameraY=turn=steer=framing=0}
 if(s.splitShift){
 // Apply the same change of origin to both the eye and the camera target.
 cameraX-=s.splitShift
 lx=s.x;ld=s.d
 }
 for(let m of batches)m.count=0
 clock+=dt;road(s);skyline.rotation.y=s.heading||0
 const {night,from,to,mix}=climate(s.d)
 for(const mountain of skyline.children)mountain.material.color.lerpColors(alpenglow[from],alpenglow[to],mix)
 curtains.forEach((v,i)=>{v.visible=night>0;v.material.opacity=.2*night;v.position.set(Math.sin(clock*.38+i)*6,2+3*i,-61-i*3)})
 const targetYaw=Math.atan2(s.vx,s.v)
 steer+=T.MathUtils.clamp((targetYaw-steer)*(1-Math.exp(-14*dt)),-3.6*dt,3.6*dt)
 turn=T.MathUtils.lerp(turn,s.vx/7.15*.65+(s.steer||0)*.35,1-Math.exp(-18*dt))
 if(!s.splitShift)framing+=(-s.x*.17-framing)*(1-Math.exp(-4*dt))
 cameraX+=(s.x-cameraX)*(1-Math.exp(-16*dt))
 cameraY+=(h*.23-cameraY)*(1-Math.exp(-6*dt))
 if(!fall){
 const behind=(cam.aspect<.8?7:6.5)+(s.v-14)*.033
 cam.position.set(cameraX+framing,4.2+cameraY+grade(s.d-behind)-grade(s.d),behind)
 cam.lookAt(cameraX+framing,1.14+cameraY*.4+(grade(s.d+10)-grade(s.d))*.6,-6)
 cam.rotateZ(-turn*.016)
 }
 cam.updateMatrixWorld()
 frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 if(region!==4&&region!==3)trees.forEach(([x,z,k],i)=>{
 if(compact&&i%5===0)return
 const d=s.d-10+T.MathUtils.euclideanModulo(z-s.d,100),sign=Math.sign(x),w=width(d)
 const side=d>=s.origin&&d<s.origin+101?(i%4<2?-1:1):s.branch||1
 if(d>=s.origin&&s.d>s.origin+31&&side!==s.branch)return
 if(d>=s.origin&&d<s.origin+22&&side!==sign)return
 const edge=sign*(w+1.6+Math.abs(x%5))
 const scale=Math.floor(d/135)%3===1?k*1.22:k
 const base=surface(sign*w,d)
 const path=s.path(d,side),yaw=-path.yaw
 v.set(path.x+edge*path.c,path.y+base,path.z+edge*path.b)
 bounds.center.copy(v);bounds.center.y+=scale*2;bounds.radius=scale*3.1
 if(!frustum.intersectsSphere(bounds))return
 const far=d-s.d>(compact?15:23)
 if(i%4||Math.floor(d/135)%3===0){
 const swept=s.chase?T.MathUtils.smoothstep(s.d-d+3*s.danger,1,6):0
 if(swept<1)inst(far?farTrees:forest,v,swept?sign*1.35:i,-swept*1.55,scale)
 }
 if(i%4===0)inst(rocks,v,i,0,scale*1.21)
 if(!far){v.y+=.57;inst(shade,v,yaw,pitch(d),scale*3)}
 if(i%3!==0){
 const bx=sign*(w+1.27)
 v.set(path.x+bx*path.c,path.y+base+.23,path.z+bx*path.b)
 inst(banks,v,yaw,pitch(d),1.37,.37+k*.29,2.2)
 }
 })
 for(let i=0;i<20;i++){
 const d=s.d-10+T.MathUtils.euclideanModulo(Math.floor(i/2)*10-s.d,100),side=i%2?1:-1
 const yaw=point(v,s,side*(width(d)+.14),d,0,s.d<s.origin+16?side:s.branch||1)
 inst(gates,v,yaw+(i%2?0:pi),0,1)
 }
 for(let o of s.rows)if(o.d-s.d<55&&!o.ramp&&!o.used&&o.kind!=='pad'&&o.kind!=='star'&&(!o.side||s.d<s.origin+31||s.branch===o.side)){
 const yaw=point(v,s,o.x,o.d,.05,o.side||undefined)
 if(o.kind==='van'||o.kind==='snowvan')inst(shade,v,yaw,pitch(o.d),3.7,1,7)
 else inst(shade,v,yaw,pitch(o.d),3)
 }
 for(const r of s.racers)if(!r.time&&Math.abs(r.d-s.d)<40){
 const yaw=point(v,s,r.x,r.d,.056,r.branch||1)
 inst(shade,v,yaw,pitch(r.d),1.68,1,3.8)
 }
 if(!s.tumble)inst(shade,v.set(s.x+h*.22,.065+surface(s.x,s.d),.1),-steer,pitch(s.d),1.48+h*.22,1,3.55+h*.17)
 const flight=Math.sin(pi*s.air/(s.duration||1.1))
 hero.userData.pose(s,turn,clock,dt)
 hero.position.set(s.x,h+surface(s.x,s.d)+.022,0)
 const roll=surface(s.x+.5,s.d)-surface(s.x-.5,s.d)
 hero.rotation.set((pitch(s.d)+.5*(surface(s.x,s.d+1)-surface(s.x,s.d-1)))*(1-flight)-.15*flight*(.55-s.air),-steer+.12*flight+.018*Math.sin(clock*4.6),roll*(1-flight)-.085*turn,'YXZ')
 if(s.crash==='gap'){
 hero.position.y-=fall*fall*12;hero.position.z-=Math.min(3,fall*6);hero.rotation.x-=fall*4
 }else if(s.tumble){
 // Keep the piste fixed. Rotate about the hips while the centre of mass travels downhill.
 const u=Math.min(1,fall/1.66),travel=u*(2-u)
 const d=s.d+travel*Math.min(14,s.v*.74)
 const x=s.x+s.vx*.24*travel
 const yaw=point(v,s,x,d,.06)
 inst(shade,v,yaw,pitch(d),1.56,1,2.4)
 const arc=t=>4*t*(1-t)
 const lift=u<.5?1.67*arc(u*2)+h*(1-2*u):u<.81?.62*arc((u-.5)/.31):.16*arc((u-.81)/.19)
 const spin=u<.5?2*u:u<.81?1+(u-.5)/.31:2+.25*T.MathUtils.smoothstep(u,.81,1)
 const tilt=T.MathUtils.smoothstep(u,0,.2)
 hero.rotation.set(pitch(d)-spin*2*pi,yaw-steer+.38*travel,.34*Math.sin(spin*pi)*tilt,'YXZ')
 hero.position.copy(v)
 hero.position.y+=.77+lift-.39*T.MathUtils.smoothstep(u,.81,1)
 hero.position.sub(pivotOffset.set(0,.8,0).applyQuaternion(hero.quaternion))
 }
 if(s.d-ld>(compact?.21:.11)){
 let dz=s.d-ld,dx=s.x-lx
 if(h<.08&&dz<4){
 marks.push([(lx+s.x)/2,(ld+s.d)/2,Math.atan2(-dx,dz),Math.hypot(dx,dz)])
 if(marks.length>120)marks.shift()
 for(let i=0;i<Math.floor(rand()+dz*(9+Math.abs(turn)*23+s.land*38));i++){
 particles.push({x:s.x+(rand()-.5)*.42,y:.08,z:.38,origin:s.origin,branch:s.d>=s.origin?s.branch:0,vx:(rand()-.5)*3-turn*4,vy:rand()*(1.2+Math.abs(turn)*2.8+s.land*4),size:.014+rand()*.048})
 }
 }
 lx=s.x;ld=s.d
 }
 for(let [x,d,a,len] of marks){
 if(s.d-d>10)continue
 for(let sign of [-1,1]){
 const yaw=point(v,s,x+sign*.155,d,.048)
 inst(trail,v,a+yaw,pitch(d),.081,1,len+.045)
 v.x+=sign*.063;v.y+=.007;inst(lip,v,a+yaw,pitch(d),.034,1,len+.045)
 }}
 let keep=0
 for(const p of particles)if(p.y>0&&p.z<8)particles[keep++]=p
 particles.length=keep
 const maxDust=compact?150:300
 if(keep>maxDust)particles.splice(0,keep-maxDust)
 particles.forEach((p,i)=>{
 p.x+=dt*p.vx;p.vy-=dt*10;p.y+=p.vy*dt;p.z+=dt*(s.v+2)
 const preFork=p.branch&&p.origin===s.origin&&s.d-p.z<s.origin
 point(v,s,p.x+(preFork?3.5*p.branch:0),s.d-p.z,p.y)
 inst(dust,v,i,0,p.size)
 if(i%3===0)inst(powder,v,0,1.18,.23+p.z*.14)
 })
 for(let m of batches)if(m.count)m.instanceMatrix.needsUpdate=true
 }
}
