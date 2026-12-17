const board='snowrush'
let next=0,top=[]
export async function records(sdk,score,ru){
 const out=document.querySelector('#records')
 out.textContent=''
 if(!sdk?.leaderboards)return
 try{
  if(score&&await sdk.isAvailableMethod('leaderboards.setScore')&&await sdk.isAvailableMethod('leaderboards.getPlayerEntry')){
   let previous=0
   try{previous=(await sdk.leaderboards.getPlayerEntry(board)).score}
   catch(e){if(e.code!=='LEADERBOARD_PLAYER_NOT_PRESENT')throw e}
   if(score>previous)await sdk.leaderboards.setScore(board,score)
  }
  if(Date.now()>next){
   next=Date.now()+18000
   top=(await sdk.leaderboards.getEntries(board,{quantityTop:3})).entries
  }
  if(top.length)out.textContent=(ru?'Топ 3  ':'Top 3  ')+top.map(e=>e.rank+'. '+(e.player.publicName||'★').slice(0,12)+' '+e.score).join(' · ')
 }catch{out.textContent=ru?'Рейтинг недоступен':'Ranking unavailable'}
}
