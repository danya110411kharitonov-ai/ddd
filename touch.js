// Coordinates are in CSS pixels, relative to the centre of the playing field.
const holdMs=110, tapMs=175, gapMs=275, nudgeMs=85
const side=x=>x<0?-1:1

export function touchControls(jump){
 const fingers=new Map()
 let tap=null
 function down(id,x,y,now,mouse=false){
  const twice=!mouse&&tap&&now-tap.time<=gapMs&&Math.hypot(x-tap.x,y-tap.y)<=56
  tap=null
  fingers.set(id,{x,y,start:now,dir:side(x),drag:mouse,second:!!twice,steered:false})
  if(twice)jump()
 }
 function move(id,x,y){
  const f=fingers.get(id)
  if(!f)return
  if(Math.hypot(x-f.x,y-f.y)>14)f.drag=true
  f.dir=side(x)
 }
 function up(id,x,y,now){
  const f=fingers.get(id)
  if(!f)return
  move(id,x,y)
  fingers.delete(id)
  if(!f.drag&&!f.second&&now-f.start<=tapMs){
   tap={x,y,time:now,nudge:!f.steered&&!fingers.size}
  }
 }
 function direction(now){
  // A second thumb can double-tap while the first continues steering.
  let dir=0
  for(const f of fingers.values()){
   if(f.drag||now-f.start>=holdMs){
    dir=f.dir
    f.steered=true
   }
  }
  if(tap&&now-tap.time>gapMs){
   if(tap.nudge&&!fingers.size&&now-tap.time<=gapMs+nudgeMs)return side(tap.x)
   tap=null
  }
  return dir
 }
 return {down,move,up,direction,
  cancel(id){if(fingers.delete(id))tap=null},
  clearTap(){tap=null},
  reset(){fingers.clear();tap=null}
 }
}
