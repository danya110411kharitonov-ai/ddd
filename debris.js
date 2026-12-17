import * as T from 'three'

export function debris(scene){
 const pool=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshLambertMaterial({flatShading:true}),96)
 pool.count=0;pool.frustumCulled=false;scene.add(pool)
 const tmp=new T.Object3D(),parts=[],rand=Math.random
 function breakApart(o,s){
  const {position,color}=o.obj.children[0].geometry.attributes
  const wood=['log','fence','crate','hut','sled','tree','stump'].includes(o.kind)
  o.obj.updateMatrixWorld()
  for(let i=0;i<32;i++){
   const k=3*Math.floor(rand()*position.count/3)
   const p=new T.Vector3().fromBufferAttribute(position,k)
   p.lerp(new T.Vector3().fromBufferAttribute(position,k+1),rand())
   p.lerp(new T.Vector3().fromBufferAttribute(position,k+2),rand()*.65)
   p.applyMatrix4(o.obj.matrixWorld)
   const size=.065+rand()**2*.21
   const v=new T.Vector3((p.x-o.obj.position.x)*2+rand()*8-4+s.vx*.2,
    2+rand()*8,5+rand()*7+Math.min(5,s.v*.21))
   if(parts.length===pool.instanceMatrix.count)parts.shift()
   parts.push({p,v,c:new T.Color().fromBufferAttribute(color,k),size,wood,
    spin:rand()*18-9,age:0})
  }
 }
 function update(dt,cam){
  if(!parts.length)return
  pool.count=0
  for(let i=parts.length-1;i>=0;i--){
   const a=parts[i],{p,v,spin,size}=a
   a.age+=dt
   v.y-=19*dt;p.addScaledVector(v,dt)
   const floor=p.z*.2+size
   if(p.y<floor&&v.y<0){p.y=floor;v.y*=-.38;v.x*=.8}
   const gap=cam.position.z-p.z
   if(gap<.65||a.age>1.18){parts.splice(i,1);continue}
   const r=size*Math.min(1,(gap-.65)/1.3,(1.18-a.age)*4)
   tmp.position.copy(p);tmp.rotation.set(a.age*spin,i+a.age*7,spin-a.age*5)
   tmp.scale.set(r*(a.wood?1.95:1.2),r*.65,r*(a.wood?.48:.93))
   tmp.updateMatrix();pool.setMatrixAt(pool.count,tmp.matrix);pool.setColorAt(pool.count++,a.c)
  }
  pool.instanceMatrix.needsUpdate=true
  if(pool.instanceColor)pool.instanceColor.needsUpdate=true
 }
 return {breakApart,update,clear(){parts.length=pool.count=0}}
}
