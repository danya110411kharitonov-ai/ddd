export function newRun(city=false){
 return {combo:0,comboTime:0,peak:0,points:0,done:0,progress:0,notice:0,city,firstTrick:0}
}
const goals=[
 ['Разные трюки','Different tricks',2],
 ['Без столкновений, м','Clean distance, m',300],
 ['Трамплины','Ramp jumps',2],
 ['Серия трюков','Trick combo',3],
 ['Сбить в турбо','Turbo smashes',3]
]
export function mission(run,ru){
 const id=run.done%goals.length
 const goal=run.city&&id===2?['Отскоки от крыш','Roof bounces',2]:goals[id]
 return goal[ru?0:1]+'  '+Math.floor(run.progress)+' / '+goal[2]
}
export function updateRun(r,s,dt,prev){
 const id=r.done%goals.length
 if(s.crash){
  r.combo=r.comboTime=0
  if(id===1||id===3)r.progress=0
  return false
 }
 const land=s.tricks>prev.tricks,hit=s.smash>prev.smash||(prev.shield&&!s.shield)
 r.notice=Math.max(0,r.notice-dt)
 r.comboTime=Math.max(0,r.comboTime-dt)
 if(!r.comboTime||hit){r.combo=0;r.comboTime=0}
 if(land){
 r.combo=Math.min(5,r.combo+1);r.comboTime=5;r.peak=Math.max(r.peak,r.combo)
 r.points+=150*r.combo
 }
 if(id===0&&land){
  const trick=s.lastTrick||s.tricks
  if(trick!==r.firstTrick){r.firstTrick=trick;r.progress++}
 }
 if(id===1)r.progress=hit?0:r.progress+s.d-prev.d
 if(id===2&&(r.city?s.roofs>prev.roofs:s.j>prev.j))r.progress++
 if(id===3)r.progress=r.combo
 if(id===4&&s.smash>prev.smash)r.progress++
 if(r.progress>=goals[id][2]){
 r.done++;r.progress=r.firstTrick=0;r.points+=500;r.notice=1.6
 return true
 }
 return false
}
export function glide(ctx){
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain()
 const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),samples=buf.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 src.buffer=buf;src.loop=true;filter.type='bandpass';filter.Q.value=.72
 level.gain.value=0;src.connect(filter).connect(level).connect(ctx.destination);src.start()
 return (s,active)=>{
 const t=ctx.currentTime,turn=Math.abs(s.vx)/11
 filter.frequency.setTargetAtTime(380+s.v*32+turn*820,t,.07)
 level.gain.setTargetAtTime(active&&!s.air?.023+s.v*.0016+turn*.04+s.land*.17:0,t,.026)
 }
}
