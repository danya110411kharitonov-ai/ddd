import * as T from 'three'
import {touchControls} from './touch.js'
import {fullscreenControl} from './fullscreen.js'
import {debris} from './debris.js'
import {race,advance,finish,loadReplay} from './race.js'
import {populate} from './trails.js'
import {landmarks} from './landmarks.js'
import {region} from './courses.js'
import {choose,course,stage,tier,maps,zoneAt,award,objective} from './courses.js'
import {grid,line,place,clock,radar,recover} from './contest.js'
import {records} from './records.js'
import {rank,saveProfile} from './club.js'
import {step,turbo,perform,height,special} from './physics.js'
import {makeRider} from './rider.js'
import {club,profile,earn,medals,tune} from './club.js'
import {adventure,additions} from './adventure.js'
let decorate,fall=0
import {phase as branchPhase,point,pitch,prepare,surface,width} from './route.js'
import {newRun,mission,updateRun,glide} from './run.js'
let run,slide
import {equipment} from './powers.js'
import {alpine,bake} from './alpine.js'
import {detailModels} from './details.js'
const cache=new Map()
function $(q){
 if(!cache.has(q))cache.set(q,document.querySelector(q))
 return cache.get(q)
}
function labelIfChanged(el,value){
 if(el.textContent!==value)el.textContent=value
}
const root=$('main'),go=$('#go'),pause=$('#pause'),sound=$('#sound')
const options=$('#options'),settings=$('#settings')
let mobile=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0
root.classList.toggle('touch',mobile)
let enterFullscreen
const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.05,180),renderer=new T.WebGLRenderer({alpha:true,antialias:true})
root.prepend(renderer.domElement)
let dirty=true,quality=1,span=0,samples=0,stable=0
let viewW=0,viewH=0,density=0
function resize(){
 let w=root.clientWidth,h=root.clientHeight
 if(!w||!h)return
 // Only scale the WebGL buffer. Keep the HUD and touch coordinates in CSS pixels.
 const ratio=Math.min(mobile?1.35:1.6,devicePixelRatio,Math.sqrt((mobile?950000:2300000)/(w*h)))*quality
 if(w===viewW&&h===viewH&&density===ratio)return
 viewW=w;viewH=h;density=ratio
 dirty=true
 renderer.setDrawingBufferSize(w,h,ratio)
 cam.aspect=w/h;cam.fov=w<h?72:56;cam.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(root);resize()
scene.fog=new T.FogExp2(0xd6e9fa,.019)
scene.add(new T.HemisphereLight(0xe4f3ff,0x95b5ef,1.82))
let sun=new T.DirectionalLight(0xffedd4,1.7)
sun.position.set(-17,21,-4);sun.target.position.set(0,-1,-8)
scene.add(sun,sun.target)
const rim=new T.DirectionalLight(0x9beaff,.64)
rim.position.set(2,1,-5);scene.add(rim)
renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.5,far:65})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.setScalar(mobile?512:1024)
sun.shadow.normalBias=.026;sun.shadow.bias=-.00035;sun.shadow.radius=2
function mesh(parent,geo,color,x,y,z){
 let m=new T.Mesh(geo,new T.MeshLambertMaterial({color,flatShading:true}))
 m.position.set(x,y,z);parent.add(m);return m
}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const tree=new T.Group(),ramp=new T.Group(),rock=new T.Group()
box(tree,0x67433c,0,.62,0,.34,1.24,.34)
for(let i=0;i<3;i++){
 let r=1.04-i*.18,y=1.57+i*.79
 mesh(tree,new T.ConeGeometry(r,1.95,7),0x126363,0,y,0)
 mesh(tree,new T.ConeGeometry(r*.83,1.65,7),0xe2f3ff,0,y+.23,0)
}
mesh(rock,new T.DodecahedronGeometry(1),0x52667e,0,.41,0)
mesh(rock,new T.DodecahedronGeometry(.76),0xe1f2ff,0,.84,0).scale.y=.57
box(ramp,0xff691e,0,.29,1.5,2.55,.18,3.15).rotation.x=.25
for(let i=0;i<3;i++)box(ramp,0xfff6c2,0,.78-i*.2,.36+i*.8,2.3,.04,.22).rotation.x=.25
const animate=alpine(scene,tree,box),fragments=debris(scene)
const rivals=Array.from({length:3},()=>new T.Group())
const drawRace=race(scene,box,mesh,rivals)
let flakes=new T.BufferGeometry(),dots=[]
for(let i=0;i<800;i++)dots.push(Math.random()*35-17,Math.random()*17,Math.random()*42-35)
flakes.setAttribute('position',new T.Float32BufferAttribute(dots,3))
const flake=document.createElement('canvas')
flake.width=flake.height=32
const brush=flake.getContext('2d'),fade=brush.createRadialGradient(16,16,0,16,16,16)
fade.addColorStop(0,'#fff');fade.addColorStop(.42,'#fffffff2');fade.addColorStop(1,'#ffffff00')
brush.fillStyle=fade;brush.fillRect(0,0,32,32)
let snow=new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:.085,map:new T.CanvasTexture(flake),transparent:true,opacity:.85,depthWrite:false}));scene.add(snow)
let hero=new T.Group();scene.add(hero)
async function model(){
 const [bytes,map]=await Promise.all([
  fetch(import.meta.env.SKIER_URL||'./skier.bin').then(r=>r.arrayBuffer()),
  new T.TextureLoader().loadAsync(import.meta.env.JACKET_URL||'./skier.png')
 ])
 let a=new Float32Array(bytes),pos=[],uv=[]
 for(let i=0;i<a.length;i+=5){pos.push(...a.subarray(i,i+3));uv.push(a[i+3],a[i+4])}
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 map.colorSpace=T.SRGBColorSpace
 const multiDraw=renderer.extensions.has('WEBGL_multi_draw')
 await makeRider(hero,g,map,-1,multiDraw)
 await Promise.all(rivals.map((bot,i)=>makeRider(bot,g,map,i,multiDraw)))
}
let s,next,mode='loading',sdk,blocked=false,ru=true,keys=new Set(),ctx,bonus=0
function enableMobile(){
 if(mobile)return
 mobile=true
 root.classList.add('touch')
 if(!sun.shadow.map)sun.shadow.mapSize.setScalar(512)
 resize()
}
const tr=(a,b)=>ru?a:b
function read(k){try{return +localStorage.getItem('rush-'+k)||0}catch{return 0}}
function save(k,v){try{localStorage.setItem('rush-'+k,v)}catch{}}
let best=read('best'),mute=!!read('mute')
let savedBest=best,lastWrite=0
function flushBest(){
 if(savedBest!==best){save('best',best);savedBest=best}
}
function ping(f,end,d=.25){
 if(!ctx||mute||blocked||document.hidden)return
 let osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
 osc.frequency.value=f;osc.frequency.exponentialRampToValueAtTime(end,t+d)
 gain.gain.value=.09;gain.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(t+d)
}
function audio(){
 sound.textContent=mute?'♫ ×':'♫'
 if(mute||blocked||document.hidden||!window.AudioContext){ctx?.suspend();return}
 try{
  ctx??=new AudioContext();slide??=glide(ctx)
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{ctx?.close().catch(()=>{});ctx=slide=null}
}
sound.onclick=()=>{mute=!mute;save('mute',+mute);audio();ping(480,740)}
let lowQuality=!!read('low-quality')
renderer.shadowMap.enabled=!lowQuality
if(lowQuality){quality=.72;resize()}
let resumeOptions=false,pausedFrom='play'
function openOptions(){
 if(mode==='loading'||!picker.hidden||!$('#club').hidden)return
 if(options.hidden){
  resumeOptions=mode==='play'||mode==='crash'
  options.hidden=false
  if(resumeOptions)freeze()
 }
 $('#optSound').textContent=mute?tr('♫ Включить звук','♫ Sound on'):tr('♫ Выключить звук','♫ Sound off')
 $('#optQuality').textContent=lowQuality?tr('Качество: быстрое','Quality: fast'):tr('Качество: авто','Quality: auto')
 $('#options h2').textContent=tr('Настройки','Settings')
 $('#optClose').textContent=resumeOptions?tr('Продолжить','Resume'):tr('Закрыть','Close')
 $('#exitRun').hidden=mode!=='pause'
 $('#exitRun').textContent=tr('Выйти из заезда','Exit race')
}
settings.onclick=openOptions
$('#optClose').onclick=()=>{
 options.hidden=true
 if(resumeOptions&&mode==='pause')resume()
 resumeOptions=false
}
$('#optSound').onclick=()=>{mute=!mute;save('mute',+mute);audio();openOptions()}
$('#optQuality').onclick=()=>{lowQuality=!lowQuality;save('low-quality',+lowQuality);quality=lowQuality?.72:1;resize();openOptions()}
$('#exitRun').onclick=()=>{options.hidden=true;resumeOptions=false;reset();menu('start')}
const {types,effects}=equipment(scene,box,mesh,tree,rock)
Object.assign(types,additions(mesh,box),landmarks(mesh,box))
detailModels({...types,ramp},box,mesh)
const solid=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
for(const group of [...Object.values(types),ramp]){
 const scale=group.scale.clone()
 group.scale.setScalar(1)
 const geometry=bake(group)
 group.clear();group.add(new T.Mesh(geometry,solid));group.scale.copy(scale)
}
function add(x,d,type,side=0){
 let kind=typeof type==='string'?type:'ramp'
 // Alternate body styles without changing traffic physics or roof bonuses.
 if(kind==='van')type=[types.van,types.taxi,types.estate][(Math.floor(d)+(x>0?1:0))%3]
 else if(kind!=='ramp')type=types[kind]
 let obj=type.clone();scene.add(obj);obj.position.x=x
 obj.children[0].castShadow=!['pad','gate','shield','star','can','magnet','lava'].includes(kind)
 if(!['ramp','pad','shield','star','can'].includes(kind))obj.scale.x=1.16
 if(kind==='lava')obj.scale.x=width(d)
 if(['gate','banner','van','snowvan'].includes(kind))obj.scale.x=1
 s.rows.push({x,origin:x,d,obj,kind,ramp:type===ramp,side})
}
function reset(){
 fragments.clear()
 pausedFrom='play';cam.zoom=1
 run=newRun(region===4)
 s?.rows.forEach(o=>scene.remove(o.obj))
 s={x:0,vx:0,land:0,d:0,v:14,air:0,j:0,rows:[]};bonus=0
 Object.assign(s,{energy:100,turbo:0,boost:0,shield:false,safe:0,smash:0,tricks:0,trick:0,cool:0})
 s.roofs=0;s.coins=0;s.cans=0;s.canTime=0;fall=0
 Object.assign(s,{ability:profile.skill||0,stage,elapsed:0,passes:0,demolished:0,record:[],racers:grid(),freeze:0,recharge:0,ballTime:0,knocks:0,falls:0})
 Object.assign(s,{routePlay:true,edge:0,escapes:0,magnet:0})
 if(stage){s.gates=0;add(0,12,'star');generate();return}
 add(0,6,'magnet');add(-4.9,42,stage?course.hazards[0]:'snowman');add(5.5,90,stage?course.hazards[2]:'sled')
 add(0,48,'can')
 add(0,22,ramp);add(0,30,'rock');add(0,61,stage?course.hazards[1]:'fence');add(-2.8,61,stage?course.hazards[2]:'ice')
 add(2.8,61,'pad');add(-2.8,90,'log');add(0,90,'crate')
 for(let d of [10,16,40,47,54])add(d<20?0:2.8,d,'star')
 next=100;generate()
}
function generate(){
 // Keep the active list compact without reallocating it every frame.
 let write=0
 for(const o of s.rows){
  if(o.d<s.d-10)scene.remove(o.obj)
  else s.rows[write++]=o
 }
 s.rows.length=write
 if(stage){populate(s,add,ramp);return}
 while(next<s.d+95&&next<line-28){
 const forkStart=100+405*Math.round((next-100)/405)
 if(next>=forkStart-21&&next<=forkStart+20){
 for(let offset of [7,15,23,31,39,47,55,63,71,79,87])add(.3,forkStart+offset,'star',-1)
 add(-3.6,forkStart+44,'stump',-1);add(4,forkStart+78,'cones',-1)
 add(-2.8,forkStart+64,'magnet',-1);add(3.2,forkStart+34,'star',1)
 add(0,forkStart+81,'hut',1);add(-4.6,forkStart+87,'snowman',1)
 add(-.3,forkStart+15,'pad',1);add(-.3,forkStart+43,ramp,1);add(-.3,forkStart+52,'rock',1)
 add(-.3,forkStart+76,'star',1)
 for(const side of [-1,1])add(-side*.3,forkStart+100,'can',side)
 for(let i=0;i<6;i++)add(-4.9,forkStart+48+i*4,'star',-1)
 add(-4.9,forkStart+73,'can',-1)
 add(0,forkStart+114,ramp)
 next=forkStart+153
 continue
 }
 let lanes=[-5.6,-2.8,0,2.8,5.6],pick=()=>lanes.splice(Math.floor(Math.random()*lanes.length),1)[0]
 const zone=Math.floor(next/135)%3
 if(zone===1){
 const center=2.8*Math.round(Math.sin(next/64))
 for(const x of lanes)if(Math.abs(x-center)>2.81)add(x,next,'ice')
 add(center+(center>0?-2.8:2.8),next,'rock')
 add(center,next,next%405<240?'shield':'can')
 }else if(zone===2){
 const x=pick();add(x,next,ramp);add(pick(),next,ramp);add(x,next+9,'rock')
 add(pick(),next,'sled');add(pick(),next,'star')
 next+=16
 }else if(Math.random()<.29){
 let x=pick();add(x,next,ramp);add(x,next+9,'rock');next+=15
 }else{
 const kinds=['rock','tree','fence','ice','log','crate','ball','cones','snowman','sled','hut','stump']
 for(let i=0;i<(next>550?3:2);i++)add(pick(),next,kinds.splice(Math.floor(Math.random()*kinds.length),1)[0])
 add(pick(),next,['can','star','star','magnet','pad'][Math.floor(Math.random()*5)])
 }
 const gap=34-4*Math.min(1,next/900)
 const upcoming=100+405*Math.ceil((next-100)/405)
 next=Math.min(next+gap,upcoming)
 }
}
const score=()=>Math.floor(s.d)+100*s.j+50*s.smash+run.points+25*s.coins+750*s.escapes+100*s.passes+25*s.demolished+150*s.knocks+100*(s.gates||0)
const skillName=()=>tr(['❄ Заморозка','↑ Суперпрыжок','● Снежный шар'],['❄ Freeze','↑ Super jump','● Snowball'])[profile.skill||0]
function cast(){if(mode==='play'&&!blocked&&special(s))ping(250,1220,.38)}
$('#cast').onclick=cast
$('#select').onclick=()=>{profile.skill=((profile.skill||0)+1)%3;saveProfile();$('#select').textContent=skillName()+' ↻'}
const trickName=id=>['','360°',tr('Сальто','Backflip'),tr('Крест','Cross')][id]
const stunt=$('#stunt')
function doTrick(){
 if(mode==='play'&&perform(s)){bonus=0;ping(320,990,.34)}
}
stunt.onclick=doTrick
const power=$('#power')
const powerLabel=power.querySelector('span')
function activate(){if(mode==='play'&&turbo(s))ping(115,1050,.65)}
power.onclick=activate
const pad=touchControls(doTrick)
function releaseControls(){
 pad.reset()
 keys.clear()
 delete root.dataset.steer
}
function setStage(id){
 choose(id);profile.stage=stage;saveProfile();loadReplay()
 reset();menu('start')
}
const picker=$('#courses')
$('#maps').onclick=()=>{
 const names=ru?0:1,rows=$('#routes')
 rows.replaceChildren()
 $('#courseTitle').textContent=tr('Трассы','Courses')+' · '+Object.keys(profile.courses||{}).filter(k=>+k&&profile.courses[k].cleared).length+'/12'
 $('#courseTip').textContent=tr('I · Финиш   /   II · Топ-3   /   III · Победа','I · Finish   /   II · Top 3   /   III · Win')
 maps.forEach((map,index)=>{
  const row=document.createElement('div')
  row.style.setProperty('--accent',map.color)
  const title=document.createElement('strong')
  title.textContent=map.icon+' '+map.name[names]
  row.append(title)
  for(const n of index?[1,2,3]:[0]){
   const id=index?(index-1)*3+n:0,result=profile.courses?.[id]
   const b=document.createElement('button')
   b.dataset.stage=id;b.classList.toggle('chosen',id===stage)
   b.textContent=(result?.cleared?'✓ ':'')+[tr('6 120 м','6 120 m'),'I','II','III'][n]
   if(result)b.append(document.createElement('br'),document.createTextNode(clock(result.time)))
   b.onclick=()=>{picker.hidden=true;setStage(id)}
   row.append(b)
  }
  rows.append(row)
 })
 picker.hidden=false
}
$('#closeCourses').onclick=()=>picker.hidden=true
$('#nextCourse').onclick=()=>setStage(stage+1)
function menu(state){
 flushBest()
 if(state==='pause')pausedFrom=mode
 dirty=true;span=samples=radarAt=stable=0
 if(mode==='play')sdk?.features.GameplayAPI?.stop()
 mode=state;releaseControls()
 root.dataset.mode=mode
 $('#select').hidden=mode==='pause'
 $('#select').textContent=skillName()+' ↻'
 if(mode==='over'){finish(s,score());s.result=award(profile,place(s),s.elapsed,score());saveProfile()}
 $('#maps').hidden=mode==='pause'
 $('#maps').textContent=tr('Карты','Maps')+' · '+course.name[ru?0:1]+(tier?' '+['','I','II','III'][tier]:'')+' ▾'
 $('#nextCourse').hidden=mode!=='over'||stage===12
 $('#nextCourse').textContent=tr('Следующий уровень →','Next level →')
 if(mode==='start'||mode==='over')records(sdk,mode==='over'?score():0,ru)
 power.hidden=$('#goal').hidden=state!=='play'
 if(state!=='play')slide?.(s,false)
 root.dataset.fast=''
 $('section').hidden=mode==='play'||mode==='crash'
 $('footer').hidden=pause.hidden=mode!=='play'
 go.hidden=false;go.disabled=blocked
 if(mode==='crash'){audio();return}
 if(mode==='play'){audio();sdk?.features.GameplayAPI?.start();ping(300,600);return}
 $('#shop').hidden=false
 $('#shop').textContent=tr('Мой клуб  ·  ','My club  ·  ')+profile.stars+' ★'
 let start=mode==='start',over=mode==='over'
 $('#gestures').hidden=over||!mobile
 if(mobile&&!over){
  $('#steerHelp').textContent=tr('Удерживай левую или правую половину экрана для поворота.','Hold the left or right half of the screen to steer.')
  $('#jumpHelp').textContent=tr('Дважды коснись трассы для прыжка. Повтори в воздухе для второго.','Double-tap the slope to jump. Repeat in the air to jump again.')
  $('#boostHelp').textContent=tr('Нажми на полную шкалу турбо вверху для разгона на 4 с.','Tap the full turbo bar at the top for 4 seconds of speed.')
 }
 $('h1').textContent=start?tr('Снежный спуск','Snow Rush'):over?tr('Финиш · ','Finish · ')+place(s)+'/4':tr('Пауза','Paused')
 $('small').textContent=rank(ru)+tr('  •  Рекорд ','  •  Best ')+best
 $('p').textContent=over?score()+tr(' очков',' points')+'  ·  '+Math.floor(s.d)+tr(' м',' m')+'\n'+tr('Трамплины  ','Ramps  ')+s.j+tr(' · Трюки  ',' · Tricks  ')+s.tricks:
 mobile?'':
 tr('Рули ← → или A/D.\nПробел или ↻ — трюк (+150).\nShift или ⚡ — турбо на 4 с.\nТрамплин +100, стрелки ускоряют, кристалл даёт щит.','Steer with ← → or A/D.\nSpace or ↻ for tricks (+150).\nShift or ⚡ for 4s of turbo.\nRamps +100, arrows boost, crystals shield.')
 $('p').textContent+=over?tr('\nЦелей выполнено  ','\nGoals completed  ')+run.done+tr(' · Лучшая серия ×',' · Best combo ×')+run.peak+tr('\nСобрано ★ ','\nStars ★ ')+s.coins:'\n'+mission(run,ru)+'  (+500)'
 $('p').textContent+=over?tr('\nОбгоны ','\nPasses ')+s.passes+'/3':mobile?'':tr('\nДважды ↻ — двойной прыжок · E — сила','\nTap ↻ twice to jump again · E — power')
 $('p').textContent=over?clock(s.elapsed)+tr(' · Сбито ',' · Knockdowns ')+s.knocks+tr(' · Падений ',' · Falls ')+s.falls+'\n'+$('p').textContent:line+tr(' м · ',' m · ')+objective(tier,ru)+(tier&&!profile.courses?.[stage]?.cleared?'  +'+tier*5+' ★':'')+(mobile?'':'\n')+$('p').textContent
 if(over){
  if(tier)$('p').textContent=(s.result.won?tr('✓ Уровень пройден','✓ Level cleared'):tr('Цель не выполнена','Goal missed'))+(s.result.reward?' +'+s.result.reward+' ★':'')+'\n'+$('p').textContent
  const names=tr(['Красный','Зелёный','Жёлтый','Ты'],['Red','Green','Yellow','You'])
  const order=[...s.racers,{d:line,time:s.elapsed}].map((r,i)=>({...r,name:names[i]}))
  order.sort((a,b)=>b.d-a.d||a.time-b.time)
  $('p').textContent+='\n'+order.map((r,i)=>(i+1)+'. '+r.name+' '+(r.time?clock(r.time)+'.'+Math.floor(r.time*10)%10:'−'+Math.ceil(line-r.d)+tr(' м',' m'))).join('   ')
 }
 go.textContent=start?tr('На старт','Start'):over?tr('Ещё раз','Retry'):tr('Продолжить','Resume')
}
function resume(){
 if(blocked||document.hidden||!options.hidden||!picker.hidden||!$('#club').hidden)return
 if(mode==='pause')menu(pausedFrom)
 else if(mode==='start'||mode==='over'){
  if(mobile)enterFullscreen?.()
  reset();menu('play')
 }
}
go.onclick=resume
function freeze(){
 if(mode==='play'||mode==='crash')menu('pause')
 flushBest()
 ctx?.suspend()
}
pause.onclick=freeze
window.addEventListener('blur',freeze)
document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()})
window.onpagehide=freeze
window.onkeydown=e=>{
 if(!options.hidden){
  if(e.code==='Escape'&&!e.repeat)$('#optClose').click()
  return
 }
 if(blocked||!picker.hidden||!$('#club').hidden)return
 if(e.code==='KeyE'&&!e.repeat)cast()
 if(e.code==='Space'&&mode==='play'){e.preventDefault();if(!e.repeat)doTrick();return}
 if(e.key==='Shift'&&!e.repeat)activate()
 if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat&&(mode==='play'||mode==='crash'))freeze();return}
 if(e.code==='KeyO'&&!e.repeat){openOptions();return}
 if(mode==='play')keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
root.oncontextmenu=e=>e.preventDefault()
// The game may be embedded in a frame or centred inside a wider window.
let centre=0
function measurePlayfield(){
 const rect=root.getBoundingClientRect()
 centre=rect.left+rect.width/2
}
window.addEventListener('resize',()=>{releaseControls();measurePlayfield()})
root.onpointerdown=e=>{
 if(e.pointerType==='touch')enableMobile()
 if(mode!=='play'||blocked||e.button!==0)return
 const button=e.target.closest('button')
 if(button){
  pad.clearTap()
  // A second finger doesn't always produce a click during a held turn.
  if(e.pointerType==='touch'&&(button===power||button===$('#cast'))){
   e.preventDefault()
   if(button===power)activate()
   else cast()
  }
  return
 }
 e.preventDefault()
 measurePlayfield()
 root.setPointerCapture(e.pointerId)
 pad.down(e.pointerId,e.clientX-centre,e.clientY,performance.now(),e.pointerType==='mouse')
}
root.onpointermove=e=>pad.move(e.pointerId,e.clientX-centre,e.clientY)
root.onpointerup=e=>pad.up(e.pointerId,e.clientX-centre,e.clientY,performance.now())
root.onlostpointercapture=root.onpointercancel=e=>pad.cancel(e.pointerId)
let last=0,radarAt=0,lastCharge=-1
function frame(t){
 if(!dirty&&mode!=='play'&&mode!=='crash'&&(mode!=='start'||t-last<(mobile?65:40))){
 if(mode!=='start')last=t
 requestAnimationFrame(frame);return
 }
 dirty=false
 let dt=Math.max(0,Math.min(.08,(t-last)/1000));last=t
 if(mode==='crash'){
 if(!blocked&&!document.hidden){fall+=dt;advance(s,dt,0)}
 if(fall>=(s.tumble?1.88:1.32)){
  recover(s);fall=0;fragments.clear()
  menu('play');dt=0
 }
 }
 const dir=pad.direction(performance.now())||Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
 if(mode==='play'){
 if(mobile&&root.dataset.steer!==String(dir))root.dataset.steer=String(dir)
 // Reduce GPU resolution only after sustained slow frames. UI stays full size.
 span+=dt;samples++
 if(span>=2){
 const rate=samples/span
 // Don't flip shadows on and off as performance crosses the threshold.
 stable=rate>56?stable+1:0
 const q=lowQuality?.72:rate<(mobile?44:39)?Math.max(.7,quality-.15):stable>=2?Math.min(1,quality+.05):quality
 if(q!==quality){quality=q;resize()}
 samples=span=0
 }
 bonus=Math.sign(bonus)*Math.max(0,Math.abs(bonus)-dt)
 for(const k of ['freeze','ballTime','recharge'])s[k]=Math.max(0,s[k]-dt)
 s.slow=!!(s.trick&&(s.superJump||!s.manual||s.double)&&s.air/s.duration>.42&&s.air/s.duration<.59)
 const real=dt
 dt*=s.freeze?.46:s.slow?.55:1
 const lastKnocks=s.knocks
 advance(s,real,height(s))
 if(lastKnocks!==s.knocks)ping(240,830,.22)
 labelIfChanged($('#cast'),s.recharge?skillName().split(' ')[0]+' '+Math.ceil(s.ballTime||s.freeze||s.recharge):skillName())
 if($('#cast').disabled!==!!s.recharge)$('#cast').disabled=!!s.recharge
 s.canTime=Math.max(0,s.canTime-dt)
 for(let left=dt;left>1e-10;left-=1/120){
 let j=s.j,air=s.air,smash=s.smash,shield=s.shield,boost=s.boost,tricks=s.tricks
 let tick=Math.min(left,1/120),prev={j,tricks,shield,smash,d:s.d,roofs:s.roofs},coins=s.coins
 const cans=s.cans
 let ok=!s.crash&&step(s,dir,tick)
 if(s.cans>cans){s.canTime=1;ping(480,1560,.32)}
 if(s.coins>coins){earn(s.coins-coins);ping(850+50*(s.coins%5),1640,.12)}
 if(updateRun(run,s,tick,prev)){earn(2);ping(920,1850,.55)}
 if(air&&!s.air)ping(123,36,.14)
 if(s.smash>smash){bonus=-.55;ping(320,64,.15)}
 if(shield!==s.shield)ping(540,s.shield?1250:135)
 if(s.boost>boost)ping(175,760,.42)
 if(!air&&s.air)ping(240,860,.4)
 if(j<s.j){bonus=.9;ping(680,1300)}
 if(tricks<s.tricks){bonus=1.15;s.reward=trickName(s.lastTrick)+' ×'+run.combo+'  +'+(150*run.combo+(j<s.j?100:0));ping(740,1650,.29)}
 else if(j<s.j)s.reward='+100'
 if(s.d>=line){
  s.d=line
  best=Math.max(best,score())
  menu('over');ping(520,1580,.8);break
 }
 if(!ok){
 s.falls++;run.combo=run.comboTime=0
 ping(170,38,.5);sdk?.features.GameplayAPI?.stop();slide?.(s,false)
 s.tumble=!['bank','avalanche','gap'].includes(s.crash)
 mode='crash';root.dataset.mode=mode;fall=.001;root.dataset.fast='';power.hidden=$('#goal').hidden=pause.hidden=$('footer').hidden=true
 s.burst=0xeaffff;releaseControls();break
 }
 }
 best=Math.max(best,score())
 if(t-lastWrite>=1000||mode!=='play'){flushBest();lastWrite=t}
 medals(s,run,ru)
 if(mode==='play'&&!mute&&!blocked)tune(ctx,dt,s)
 generate()
 }
 prepare(s)
 const compact=mobile||quality<.8
 drawRace(s,mode!=='start',mode==='play'||mode==='crash'?dt:0,compact)
 for(let o of s.rows){
 // A fork can enqueue objects over 180 m ahead, beyond the rendered snow.
 if((o.used&&!o.ramp&&!o.broken)||o.d-s.d>112)continue
 const yaw=point(o.obj.position,s,o.x,o.d,0,o.side||undefined)
 o.obj.rotation.set(pitch(o.d),yaw,0,'YXZ')
 if(o.broken){fragments.breakApart(o,s);o.broken=false}
 }
 const flakesPos=flakes.attributes.position
 if(mode==='play'||mode==='start'){
 const storm=(1-Math.cos(s.d*.035))*.5
 const count=Math.floor((180+620*storm)*(compact?.64:1))
 flakes.setDrawRange(0,count)
 scene.fog.density=.014+.015*storm
 for(let i=0;i<count;i++){
 flakesPos.setX(i,((flakesPos.getX(i)+17+storm*dt*5)%35)-17)
  let y=flakesPos.getY(i)-dt*(.6+i%4*.28+storm*2),z=flakesPos.getZ(i)+dt*(mode==='play'?s.v:0)
 flakesPos.setY(i,y<0?y+17:y);flakesPos.setZ(i,z>7?z-42:z)
 }
 flakesPos.needsUpdate=true
 }
 let h=height(s)
 if(!s.air){
 for(let o of s.rows){
 const distance=o.d-s.d
 if(!o.ramp||(o.side&&s.branch!==o.side)||distance<=0||distance>=3)continue
 const contact=1-T.MathUtils.smoothstep(Math.abs(o.x-s.x),.95,1.52)
 h=Math.max(h,.72*(1-distance/3)*contact)
 }
 if(region!==4)h=Math.max(h,(s.takeoff||0)-dt*4.5)
 s.takeoff=h
 }
 animate(s,hero,cam,h,mode==='play'?dt:0,fall,compact)
 if(mode==='start'){
  cam.position.set(1.7+.45*Math.sin(t*.00065),1.85,3.8)
  cam.lookAt(cam.aspect>1?1.38:0,.74,0)
 }
 if(mode==='play'&&s.elapsed<.75){
  const f=1-T.MathUtils.smoothstep(s.elapsed,0,.75)
  cam.position.lerp(new T.Vector3(1.7,1.85,3.8),f)
  cam.lookAt(s.x*(1-f)+(cam.aspect>1?1.38:0)*f,.74*f+(1-f)*(1.14+ s.path(s.d+10).y*.6),-6*(1-f))
 }
 fragments.update((mode==='play'||mode==='crash')&&!blocked&&!document.hidden?dt:0,cam)
 decorate(s,mode==='play'||mode==='crash'?dt:0,fall,compact)
 effects(s,h+surface(s.x,s.d),mode==='play'||mode==='crash'?dt:0)
 s.splitShift=0
 const fast=s.freeze?'freeze':s.turbo?'turbo':s.boost?'boost':''
 if(mode==='play'){
 if(root.dataset.fast!==fast)root.dataset.fast=fast
 const ready=!s.turbo&&s.energy>=100
 power.classList.toggle('ready',ready)
 power.classList.toggle('charging',!s.turbo&&!ready)
 const charge=Math.floor(s.turbo?s.turbo*25:s.energy)
 if(charge!==lastCharge){power.style.setProperty('--charge',charge+'%');lastCharge=charge}
 const label=tr('⚡ ТУРБО','⚡ TURBO')+(ready?'':s.turbo?' '+s.turbo.toFixed(1)+(s.turboGuard?' ◆':''):' '+Math.floor(s.energy)+'%')
 if(powerLabel.textContent!==label)powerLabel.textContent=label
 labelIfChanged($('#speed'),Math.round(3.6*s.v)+tr(' км/ч',' km/h')+(s.shield?tr('  ◆ ЩИТ','  ◆ SHIELD'):''))
 }
 if(!fall)cam.zoom+=((s.turbo?.91:s.boost?.95:1)-cam.zoom)*(1-Math.exp(-5*dt))
 cam.updateProjectionMatrix()
 labelIfChanged($('b'),score()+' ★  ·  '+Math.floor(s.d)+tr(' м',' m'))
 const ready=s.trick?!s.double&&(s.trickDuration||s.duration)-s.air>.16:(s.air?s.air>=.55:!s.cool)
 labelIfChanged(stunt,ready?tr('↻ ТРЮК','↻ TRICK'):s.trick?'↻':s.air?'…':s.cool.toFixed(1))
 if(stunt.disabled===ready)stunt.disabled=!ready
 if(mobile)labelIfChanged($('#jumpState'),ready?tr('↑ 2 касания','↑ Tap twice'):s.air?'↑':(s.cool||0).toFixed(1)+tr(' с',' s'))
 if(mode==='play'){
 slide?.(s,!mute&&!blocked)
 const split=branchPhase(s.d)
 let zone=tr(['Еловый лес','Ледяные пещеры','Полярная ночь','Вулкан','Сказочный город'],['Forest','Ice caves','Polar night','Volcano','Fairy town'])[zoneAt(s.d)]
 labelIfChanged($('#status'),s.edge>.22?tr('К центру!','Move inward!'):s.chase?tr('Лавина! Прыгай · ','Avalanche! Jump · ')+Math.round(s.danger*100)+'%':s.noteTime?s.note:[s.magnet?'🧲 '+Math.ceil(s.magnet):'', '★ '+profile.stars].filter(Boolean).join('  '))
 labelIfChanged($('#task'),run.notice?tr('✓ Цель +500 · +2 ★','✓ Goal +500 · +2 ★'):mission(run,ru))
 if(t>=radarAt){radar($('#radar'),s,ru);radarAt=t+66}
 if(!stage&&split>360)zone=tr('← Грот · Шахта →','← Cave · Mine →')
 if(stage)zone=course.name[ru?0:1]+(region===2?' · ⚑ '+s.gates:'')
 labelIfChanged($('#zone'),zone)
 labelIfChanged($('#chain'),run.combo?' ×'+run.combo+' · '+run.comboTime.toFixed(1)+tr(' с','s'):'')
 }
 let message=mode!=='play'?'':s.trick?trickName(s.trick):bonus>0?s.reward+' ★':bonus<0?'+50 ★':s.coinTime?'★ +25  ⚡ +5%':s.boost&&!s.turbo?tr('РАЗГОН','BOOST'):''
 if(mode==='play'&&s.canTime)message=s.energy>=100?tr('⚡ ТУРБО ГОТОВО','⚡ TURBO READY'):tr('⚡ ЗАРЯД +50%','⚡ CHARGE +50%')
 const bridge=branchPhase(s.d)
 const jumpHint=mobile?tr('2 касания','Tap twice'):'↻'
 if(mode==='play'&&!stage&&bridge>87&&bridge<117&&!s.air)message=bridge<106?tr('Мост! Держись центра','Bridge! Stay central'):tr('Прыгай! ','Jump! ')+jumpHint
 if(mode==='play'&&stage){
  if(s.d<27)message=tr(['','Ледяные глыбы скользят!','Между флагами +100','Перепрыгни лаву!','Осторожно, машины!'],['','Sliding ice ahead!','Between flags +100','Jump over lava!','Watch for traffic!'])[region]
  if(s.gateTime)message='⚑ +100'
  if(!s.air&&s.rows.some(o=>o.kind==='lava'&&o.d>s.d&&o.d-s.d<Math.min(23,s.v*.8)))message=tr('Лава! Прыгай ','Lava! Jump ')+jumpHint
 }
 if(mode==='play'&&s.slow)message=trickName(s.trick)+' · ×'+Math.min(5,run.combo+1)
 if(mode==='play'&&s.contact&&s.wonHit)message=tr('Соперник сбит! +150','Knockdown! +150')
 if(mode==='play'&&region===4&&!s.air&&s.d<55&&s.rows.some(o=>o.kind==='snowvan'&&Math.abs(o.x-s.x)<1&&o.d-s.d>3.7&&o.d-s.d<7.5))message=tr('Прыгай на крышу! ','Jump onto the roof! ')+jumpHint
 if(mode==='play'&&s.roofTime)message=tr('ОТСКОК ОТ КРЫШИ! +СКОРОСТЬ','ROOF BOUNCE! SPEED BOOST')
 if(mode==='crash')message=s.crash==='rival'?tr('Тебя сбили!','Knocked down!'):tr('Падение!','Wipeout!')
 if(mode==='play'&&line-s.d<90)message=tr('ФИНИШ · ','FINISH · ')+Math.ceil(line-s.d)+tr(' м',' m')
 labelIfChanged($('aside'),message)
 renderer.shadowMap.enabled=!lowQuality&&quality>.75
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
async function boot(){
 if(import.meta.env.PROD&&import.meta.env.MODE!=='mobile'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
 await new Promise((resolve,reject)=>{let script=document.createElement('script');script.src='/sdk.js';script.onload=resolve;script.onerror=reject;document.head.append(script)})
 sdk=await window.YaGames.init()
 sdk.on('game_api_pause',()=>{blocked=true;go.disabled=true;freeze()})
 sdk.on('game_api_resume',()=>{blocked=false;go.disabled=false})
 }
 ru=(sdk?.environment.i18n.lang||navigator.language).startsWith('ru')
 document.documentElement.lang=ru?'ru':'en'
 if(sdk?.deviceInfo?.isMobile?.()||sdk?.deviceInfo?.isTablet?.())enableMobile()
 enterFullscreen=fullscreenControl(sdk,ru,()=>{releaseControls();resize();measurePlayfield()})
 await model();decorate=adventure(scene,hero,mesh,box,sun)
 for(const skier of [hero,...rivals])skier.traverse(m=>{if(m.isMesh)m.castShadow=true})
 club(ru);sound.textContent=mute?'♫ ×':'♫';setStage(profile.stage);frame(performance.now())
 sdk?.features.LoadingAPI.ready()
}
boot().catch(e=>{console.error(e);$('p').textContent=tr('Ошибка загрузки. Обнови страницу.','Load failed. Reload the page.')})
