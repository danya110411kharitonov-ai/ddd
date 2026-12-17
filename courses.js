export const maps=[
 {name:['Классика','Classic'],icon:'⛷',zones:[0,1,2,3,4],turns:[[0,40,1.08],[110,160,-.64],[224,274,.78],[331,366,-.44]],hazards:['rock','ice','sled'],color:'#88dcff'},
 {name:['Хрустальный перевал','Crystal Pass'],icon:'❄',zones:[1,0,1,2],turns:[[0,56,.82],[71,108,-.59],[141,201,.95],[241,302,-.88],[333,388,.48]],hazards:['ice','ball','rock'],color:'#58efff'},
 {name:['Полярный слалом','Polar Slalom'],icon:'☾',zones:[2,1,2,0],turns:[[0,37,1.04],[60,97,-.72],[145,185,.8],[202,250,-1.05],[268,323,1.12],[345,390,-.73]],hazards:['tree','stump','log'],color:'#bd9cff'},
 {name:['Огненный хребет','Ember Ridge'],icon:'▲',zones:[3,2,3,1],turns:[[0,53,1.24],[72,110,-.52],[158,228,-1.22],[250,320,1.34],[355,397,-.44]],hazards:['rock','crate','cones'],color:'#ff9961'},
 {name:['Город огней','City Lights'],icon:'✦',zones:[4,2,4,0],turns:[[0,32,.69],[55,96,.51],[148,195,-1.13],[227,270,.96],[300,342,-.98],[360,402,.55]],hazards:['hut','snowman','sled'],color:'#ff9cd7'}
]
export let stage=0,course=maps[0],tier=0,line=6120,region=0
export function choose(id){
 stage=Number.isInteger(id)&&id>=0&&id<=12?id:0
 region=Math.ceil(stage/3);course=maps[region]
 tier=stage?(stage-1)%3+1:0
 line=[6120,5715,6120,6525][tier]
}
export function zoneAt(d){
 const z=course.zones
 return z[((Math.floor(d/150)%z.length)+z.length)%z.length]
}
export function objective(level,ru){
 return (ru?['Финишируй','Финишируй','Попади в тройку','Займи 1-е место']:['Finish','Finish','Finish in the top 3','Win the race'])[level]
}
export function award(profile,place,time,score){
 const table=profile.courses??={}
 const row=table[stage]??={place:5,time:Infinity,score:0}
 const won=place<=[4,4,3,1][tier]
 const reward=won&&!row.cleared?tier*5:0
 row.place=Math.min(place,row.place)
 row.time=Math.min(time,row.time)
 row.score=Math.max(score,row.score)
 row.cleared=!!row.cleared||won
 profile.stars+=reward
 return {won,reward}
}
