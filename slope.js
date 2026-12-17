import * as T from 'three'
import {stage} from './courses.js'
import {surface,width} from './route.js'
export function slope(scene,piste){
 const tracks=[]
 const n=134,cols=24
 // Snow, raised berms and faceted rock all share the road's curved cross-section.
 for(const side of [0,-1,1]){
 const g=new T.PlaneGeometry(1,1,cols,n)
 const mats=[new T.MeshLambertMaterial({map:piste,side:T.DoubleSide,vertexColors:true}),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true})]
 g.clearGroups()
 for(let i=0;i<n;i++){
 const off=i*cols*6
 g.addGroup(off,24,1);g.addGroup(off+24,96,0);g.addGroup(off+120,24,1)
 }
 // Sort indices by surface so each branch needs only two draws.
 const ids=[[],[]]
 for(const part of g.groups)ids[part.materialIndex].push(...g.index.array.slice(part.start,part.start+part.count))
 g.clearGroups();g.setIndex(ids.flat());g.addGroup(0,ids[0].length,0);g.addGroup(ids[0].length,ids[1].length,1)
 const colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
 g.setAttribute('color',colors)
 const m=new T.Mesh(g,mats);m.frustumCulled=false;m.receiveShadow=true;scene.add(m)
 tracks.push({side,g,m,colors})
 }
 const floor=new T.Mesh(new T.PlaneGeometry(380,380),new T.MeshBasicMaterial({color:0xbad8ee}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-39;scene.add(floor)
 return s=>{
 for(const track of tracks){
 const {side,g,m,colors}=track
 const {position,uv}=g.attributes
 let lo=Math.floor(s.d/16)*16-16,hi=lo+n
 if(!side)hi=Math.min(hi,s.origin)
 else lo=Math.max(lo,s.origin)
 m.visible=hi>lo&&(!side||side===s.branch||s.d<s.origin+31)
 if(!m.visible)continue
 // Each strip stays in the coordinate frame where it was built.
 // Translate and rotate that frame as the skier moves along the road.
 if(track.stage===stage&&track.lo===lo&&track.hi===hi&&track.origin===s.origin){
 const at=s.path(track.anchor,track.direction)
 m.position.set(at.x,at.y,at.z)
 m.rotation.y=-at.yaw
 continue
 }
 Object.assign(track,{stage,lo,hi,origin:s.origin,anchor:s.d,direction:s.branch||1})
 m.position.set(0,0,0);m.rotation.y=0
 for(let i=0;i<=n;i++){
 // At a fork the incoming strip covers both half-width branches.
 const d=hi-(hi-lo)*i/n,p=s.path(d,side),w=!side&&d===s.origin?2*width(d):width(d)
 for(let j=0;j<=cols;j++){
 const idx=i*(cols+1)+j,k=j-12,edge=Math.max(0,Math.abs(k)-8),sign=Math.sign(k)
 const inside=side&&sign!==side
 const spread=inside?Math.min(1,((d-s.origin)/32)**2):1
 const extra=[0,.58,2.4,8,26][edge]*spread
 const x=sign*(w*Math.min(1,Math.abs(k)/8)+extra)
 const noise=Math.sin(d*.79+k*14)*.39+Math.cos(d*.37-k)*.41
 let y=surface(x,d)
 if(edge)y=surface(sign*w,d)+spread*([0,.27,.54,.8,-14][edge]+noise*[0,.12,.33,1.3,4][edge])
 const bridge=((d-100)%405+405)%405
 if(!stage&&bridge>105&&bridge<135)y-=Math.min(1,bridge-105,135-bridge)*24
 position.setXYZ(idx,p.x+x*p.c,p.y+y,p.z+x*p.b)
 uv.setXY(idx,k/16+.5,d/34)
 const light=edge?(.87+noise*.09):.99+.025*noise
 if(edge===4)colors.setXYZ(idx,.22,.33,.51)
 else {
 const shade=edge?.94:1-(.12+.17*(.5+.5*Math.sin(d*.5+x*.63+Math.sin(d*.34))))*Math.pow(Math.abs(k/8),2)
 colors.setXYZ(idx,light*.91*shade,light*.99*shade,light*1.04)
 }
 }
 }
 position.needsUpdate=uv.needsUpdate=colors.needsUpdate=true
 g.computeVertexNormals()
 g.computeBoundingSphere()
 }
 }
}
