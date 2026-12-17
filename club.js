const $=q=>document.querySelector(q)
const items=[
 [['Без спутника','Solo',0],['🐧 Пингвин','🐧 Penguin',0],['🦊 Лисёнок','🦊 Fox',12],['🐲 Дракон','🐲 Dragon',30]],
 [['Лыжник','Skier',0],['🦈 Акула','🦈 Shark',6],['🦖 Динозавр','🦖 Dino',16],['🤖 Робот','🤖 Robot',24],['🚀 Космонавт','🚀 Astronaut',36]],
 [['Снег','Snow',0],['🌈 Радуга','🌈 Rainbow',4],['🔥 Огонь','🔥 Fire',10],['⚡ Молния','⚡ Lightning',18]]
]
items.push([['Огонь','Blaze',0],['Лёд','Ice',5],['Золото','Gold',14],['Неон','Neon',22]])
items[1].push(['Рысь','Lynx',0,250],['Йети','Yeti',0,750])
const awards=[['Первый трюк','First trick'],['Серия ×3','Combo ×3'],['500 м','500 m'],['10 звёзд за спуск','10 stars in a run'],['Уйти от лавины','Escape the avalanche'],['1000 м','1000 m'],['Три обгона','Three passes'],['Мост','Bridge']]
export const profile={stars:0,wear:[1,0,0],owned:[],medals:[],music:true}
// Validate saved loadouts before using them to index models or menu data.
if(typeof window!=='undefined')try{
 const data=JSON.parse(localStorage.getItem('rush-club'))
 if(data&&typeof data==='object'){
  for(const key of ['stars','xp','ghostBest','stage'])if(Number.isSafeInteger(data[key])&&data[key]>=0)profile[key]=data[key]
  if([0,1,2].includes(data.skill))profile.skill=data.skill
  if(typeof data.music==='boolean')profile.music=data.music
  for(const key of ['owned','medals'])if(Array.isArray(data[key]))profile[key]=data[key]
  if(Array.isArray(data.wear))items.forEach((list,i)=>{
   const n=data.wear[i]
   if(Number.isInteger(n)&&list[n])profile.wear[i]=n
  })
  if(data.courses&&typeof data.courses==='object'){
   profile.courses={}
   for(let id=0;id<=12;id++){
    const row=data.courses[id]
    if(row&&Number.isFinite(row.time)&&Number.isFinite(row.score)&&Number.isFinite(row.place))profile.courses[id]=row
   }
  }
 }
}catch{}
profile.wear[3]??=0
export function saveProfile(){if(typeof window!=='undefined')try{localStorage.setItem('rush-club',JSON.stringify(profile))}catch{}}
const save=saveProfile
export function rank(ru){
 const xp=profile.xp||0,levels=[0,250,750,1800,4000],i=levels.filter(n=>xp>=n).length-1
 return (ru?['Новичок','Гонщик','Профи','Мастер','Легенда']:['Rookie','Racer','Pro','Master','Legend'])[i]+' · '+xp+(i<4?' / '+levels[i+1]:'')+' XP'
}
export function earn(n){profile.stars+=n;save()}
export function medals(s,run,ru){
 const checks=[s.tricks,run.peak>=3,s.d>=500,s.coins>=10,s.escapes,s.d>=1000,s.passes===3,!s.stage&&s.d>235]
 checks.forEach((v,i)=>{
 if(v&&!profile.medals.includes(i)){
 profile.medals.push(i);earn(3)
 s.note='🏅 '+awards[i][ru?0:1]+' +3 ★';s.noteTime=2
 }
 })
}
export function club(ru){
 const lang=ru?0:1,view=$('#club'),names=ru?['Питомцы','Костюмы','Следы','Лыжи','Медали']:['Pets','Suits','Trails','Skis','Medals']
 function draw(tab){
 view.replaceChildren()
 function button(text,action,active=false,locked=false){
 const el=document.createElement('button');el.textContent=text;el.onclick=action;el.disabled=locked;el.classList.toggle('selected',active)
 return el
 }
 const title=document.createElement('div')
 title.textContent=(ru?'Мой клуб  ·  ':'My club  ·  ')+profile.stars+' ★'
 title.append(button('×',()=>{view.hidden=true;$('#shop').textContent=(ru?'Мой клуб  ·  ':'My club  ·  ')+profile.stars+' ★'}));view.append(title)
 const nav=document.createElement('nav');names.forEach((n,i)=>nav.append(button(n,()=>draw(i),tab===i)));view.append(nav)
 const list=document.createElement('div');list.className='items'
 if(tab<4)items[tab].forEach((item,i)=>{
 if(item[3]>(profile.xp||0)){list.append(button(item[lang]+' · '+item[3]+' XP',null,false,true));return}
 const key=tab+'-'+i,owned=!item[2]||profile.owned.includes(key),active=profile.wear[tab]===i
 list.append(button(item[lang]+'   '+(active?'✓':owned?(ru?'Надеть':'Equip'):item[2]+' ★'),()=>{
 if(!owned){
 if(profile.stars<item[2])return
 profile.stars-=item[2];profile.owned.push(key)
 }
 profile.wear[tab]=i;save();draw(tab)
 },active,!owned&&profile.stars<item[2]))
 })
 else awards.forEach((a,i)=>list.append(button((profile.medals.includes(i)?'🏅 ':'○ ')+a[lang],null,profile.medals.includes(i),true)))
 view.append(list)
 view.append(button((ru?'Музыка ':'Music ')+(profile.music?'✓':'×'),()=>{profile.music=!profile.music;save();draw(tab)}))
 }
 $('#shop').onclick=()=>{draw(0);view.hidden=false}
}
const notes=[0,4,7,9,7,4,2,4,5,9,12,9,7,5,4,2,0,7,9,12,14,12,9,7,5,4,2,7,4,2,0,-5]
let beat=0,timer=0
export function tune(ctx,dt,s){
 if(!ctx||!profile.music||ctx.state!=='running')return
 timer-=dt;if(timer>0)return
 timer=15/(94+s.v*1.25)
 function tone(n,vol,len){
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.type='triangle';o.frequency.value=329.63*2**(n/12)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+len)
 }
 if(beat%2===0)tone(notes[beat/2],.039,.34)
 if(beat%4===0)tone([-24,-19,-15,-17][Math.floor(beat/16)],.062,.45)
 if(beat%8===3)tone(notes[Math.floor(beat/2)]+12,.015,.15)
 beat=(beat+1)%64
}
