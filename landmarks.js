import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export function landmarks(mesh,box){
 const result={}
 const group=id=>result[id]=new T.Group()
 const dark=0x20304a,white=0xf5ffff,red=0xe63754,yellow=0xffc33e
 const cone=(g,c,x,y,z,r,h)=>mesh(g,new T.ConeGeometry(r,h,6),c,x,y,z)
 const spire=group('spire')
 for(let i=-1;i<=1;i++){
  const h=i?2:3.7
  cone(spire,i?0x218bcc:0x74eeff,i*.66,h/2,0,.72,h).rotation.z=-i*.22
  cone(spire,white,i*.66,.32,0,.82,.74)
 }
 const glacier=group('glacier')
 for(let i=-1;i<=1;i++)mesh(glacier,new T.DodecahedronGeometry(i?.64:1.04),i?0x48adf3:0x85ecff,i*.75,.82,0)
 box(glacier,white,0,1.58,0,1.87,.14,.95)
 const banner=group('banner')
 box(banner,dark,0,1.53,0,.12,3.06,.12)
 box(banner,0xff3769,0,2.24,0,.84,1.21,.1)
 for(let y of [1.86,2.54])box(banner,white,0,y,.062,.85,.14,.03)
 const gate=group('gate')
 for(const k of [-1,1]){
  box(gate,0x55ffcb,k*.32,.13,0,.83,.08,.23).rotation.y=-k*.6
  box(gate,0x61ffdc,k*1.78,1.4,0,.06,2.8,.07)
 }
 const drum=group('drum')
 for(const k of [-1,0,1])mesh(drum,new T.CylinderGeometry(.79,.79,.53,10),k?red:white,0,.27+k*.53+.53,0)
 const lava=group('lava')
 box(lava,0x9d2215,0,.05,0,2,.19,4.4)
 for(let i=-4;i<=4;i++)box(lava,i%2?0xff5322:0xffb414,0,.16,i*.46,2,.1,.38)
 for(let i=0;i<15;i++)cone(lava,0xff7422,Math.sin(i*17)*.94,.27,Math.cos(i*9)*1.8,.033,.4+.4*Math.sin(i))
 const basalt=group('basalt')
 for(let i=-1;i<=1;i++){
  const y=i?1.4:2.4
  mesh(basalt,new T.CylinderGeometry(.52,.67,y,6),0x43304b,i*.72,y/2,0)
  mesh(basalt,new T.CylinderGeometry(.54,.55,.13,6),0xff5818,i*.72,y-.18,0)
 }
 const ember=group('ember')
 mesh(ember,new T.IcosahedronGeometry(1.05),0xff5d18,0,1,0)
 for(let i=0;i<9;i++)mesh(ember,new T.DodecahedronGeometry(.47),0x552c42,Math.sin(i*2.4)*.69,1+Math.cos(i*2.4)*.68,.46*Math.sin(i))
 for(const [name,paint] of [['van',0xed4e27],['snowvan',0x1481bf],['taxi',0xffb413],['estate',0x8341bb]]){
  const car=group(name),snow=name==='snowvan'
  const trim=0x122336,metal=0xaac7d9,glass=0x275378
  const shell=(c,y,z,w,h,d,r)=>mesh(car,new RoundedBoxGeometry(w,h,d,1,r),c,0,y,z)
  shell(trim,.34,0,1.99,.23,4.68,.105)
  shell(paint,.645,0,2,.624,4.7,.145)
  shell(glass,1.081,.19,1.86,.51,3.68,.15)
  shell(paint,1.326,.22,1.85,.108,3.65,.05)
  // Sloped tailgate, windscreen and overhanging spoiler.
  box(car,glass,0,1.107,2.063,1.65,.495,.101).rotation.x=-.58
  box(car,glass,0,1.096,-1.69,1.68,.594,.095).rotation.x=.833
  box(car,paint,0,1.344,2,1.85,.074,.32)
  box(car,red,0,1.323,2.17,.54,.049,.023).material.emissive.setHex(0xff1815)
  for(let j=0;j<4;j++)box(car,0x618198,0,.996+j*.076,2.208-j*.05,1.51,.01,.014)
  box(car,trim,0,1.031,2.202,.81,.031,.034).rotation.z=.081
  box(car,trim,0,.763,2.353,1.85,.202,.036)
  box(car,metal,0,.849,2.38,1.01,.026,.018)
  box(car,white,0,.752,2.381,.167,.063,.021).rotation.z=.26
  box(car,trim,0,.534,2.364,.615,.206,.038)
  box(car,white,0,.537,2.389,.552,.152,.024)
  for(let j=0;j<6;j++)box(car,trim,j*.063-.15,.542,2.405,.033,.074-j%2*.017,.011)
  box(car,metal,0,.306,2.345,1.25,.069,.056)
  box(car,trim,0,.645,-2.36,1.07,.23,.041)
  for(const k of [-1,1]){
   box(car,0x980b30,k*.71,.76,2.382,.46,.158,.039)
   for(let j=0;j<2;j++)box(car,red,k*.71,.73+j*.072,2.41,.4,.032,.02).material.emissive.setHex(0xff1716)
   box(car,yellow,k*.883,.795,2.427,.057,.063,.024)
   box(car,red,k*.817,.361,2.331,.192,.042,.034)
   mesh(car,new T.CylinderGeometry(.074,.074,.2,10),metal,k*.637,.258,2.266).rotation.x=Math.PI/2
   mesh(car,new T.CylinderGeometry(.048,.048,.201,10),trim,k*.637,.258,2.275).rotation.x=Math.PI/2
   box(car,white,k*.7,.78,-2.36,.43,.18,.04)
   for(const z of [-1.485,.016,1.21,1.93])box(car,z>1.8?paint:trim,k*.911,1.108,z,.074,.419,.103)
   box(car,paint,k*.839,1.103,2.073,.148,.49,.136).rotation.x=-.58
   box(car,metal,k*.937,.946,.21,.032,.026,3.59)
   box(car,trim,k*1,.545,0,.02,.36,.025)
   box(car,trim,k*1,.369,0,.05,.101,2.57)
   for(const z of [-.22,1.043])box(car,metal,k*1,.801,z,.047,.046,.265)
   box(car,metal,k*.842,1.044,-1.326,.043,.133,.16)
   if(!snow)box(car,trim,k*.705,1.407,.21,.058,.068,3.21)
   box(car,paint,k*1.04,1.02,-1.47,.22,.15,.25)
   for(const z of [-1.52,1.52]){
    mesh(car,new T.CylinderGeometry(.374,.374,.25,16),trim,k*.94,.36,z).rotation.z=Math.PI/2
    mesh(car,new T.CylinderGeometry(.228,.228,.027,14),metal,k*1.065,.36,z).rotation.z=Math.PI/2
    mesh(car,new T.CylinderGeometry(.174,.174,.015,12),dark,k*1.085,.36,z).rotation.z=Math.PI/2
    for(let i=0;i<3;i++)box(car,metal,k*1.099,.36,z,.02,.385,.034).rotation.x=i*Math.PI/3
   }
  }
  if(name==='taxi'){
   box(car,dark,0,1.46,0,.76,.18,.27)
   box(car,yellow,0,1.46,.136,.66,.117,.018).material.emissive.setHex(0xff9f22)
   for(let i=-2;i<=2;i++)box(car,dark,i*.119,1.46,.148,.065,.076,.02)
   for(let k of [-1,1])for(let i=-4;i<=4;i++)box(car,dark,k*1.005,.59+i%2*.082,i*.242,.02,.132,.179)
  }
  if(name==='estate'){
   shell(dark,1.55,0,1.17,.302,2.38,.14)
   shell(0x596884,1.654,0,1.185,.21,2.36,.097)
   for(const z of [-.72,.72])box(car,metal,0,1.433,z,1.47,.077,.055)
  }
  if(snow){
   shell(white,1.415,.12,2,.13,4.12,.065)
   for(let j=0;j<12;j++){
    const b=mesh(car,new T.IcosahedronGeometry(1),white,(j%2?1:-1)*.92,1.372,-1.58+Math.floor(j/2)*.69)
    b.scale.set(.12,.12+.065*Math.sin(j),.46)
   }
   for(const z of [-.62,1.41])for(const k of [-1,1])
    box(car,0x31ceff,k*.26,1.49,z,.68,.025,.14).rotation.y=-k*.65
   for(const k of [-1,1]){
    box(car,0x31ceff,k*.26,1.49,.42,.68,.025,.14).rotation.y=-k*.65
    box(car,white,k*.7,1.36,2.08,.46,.24,.25)
   }
  }
 }
 const island=group('island')
 box(island,dark,0,.52,0,1.56,1.04,3)
 box(island,yellow,0,1,0,1.63,.18,3)
 box(island,red,0,1.65,0,.19,1.3,.19)
 box(island,white,0,2.3,0,.62,.5,.5)
 const kiosk=group('kiosk')
 box(kiosk,0x873352,0,1,0,2,2,1.7)
 box(kiosk,0xffda73,0,1.35,.86,1.72,.92,.09)
 for(let i=-3;i<=3;i++)box(kiosk,i%2?white:red,i*.35,2.1,0,.35,.28,2.1)
 return result
}
