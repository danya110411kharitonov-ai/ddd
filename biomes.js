import {zoneAt} from './courses.js'
// Smoothstep over 36 metres on either side of every boundary.
export function climate(d){
 const zone=Math.floor((d+36)/150)
 const to=zoneAt(zone*150),from=zoneAt((zone-1)*150)
 const u=Math.max(0,Math.min(1,(d-150*zone+36)/72))
 const mix=zone?u*u*(3-2*u):1
 return {from,to,mix,night:(from===2?1-mix:0)+(to===2?mix:0)}
}
