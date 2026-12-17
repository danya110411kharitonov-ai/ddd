// The portal owns the outer window. Standalone builds use the page API directly.
export function fullscreenControl(sdk,ru,onChange){
 const portal=sdk?.screen?.fullscreen
 const page=document.documentElement
 const button=document.querySelector('#fullscreen')
 const note=document.querySelector('#screenNotice')
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone
 let pending=false,attempted=false,timeout
 function active(){
  if(portal)return portal.status===(portal.STATUS_ON||'on')
  return !!(document.fullscreenElement||document.webkitFullscreenElement)
 }
 function update(){
  const on=active()
  const label=ru?(on?'Свернуть игру':'На весь экран'):(on?'Exit fullscreen':'Fullscreen')
  button.title=label
  button.setAttribute('aria-label',label)
  button.setAttribute('aria-pressed',String(on))
  button.hidden=!!(standalone&&!portal&&!on)
 }
 function changed(){
  update()
  onChange()
 }
 function unavailable(){
  note.textContent=ru?'Браузер не разрешил полный экран. Можно продолжать игру.':'Fullscreen unavailable in this browser. You can keep playing.'
  note.hidden=false
  clearTimeout(timeout)
  timeout=setTimeout(()=>{note.hidden=true},3100)
 }
 async function toggle(auto=false){
  if(pending||auto&&(attempted||standalone))return
  attempted=true
  const on=active()
  if(auto&&on)return
  pending=true
  note.hidden=true
  try{
   if(portal){
    if(on)await portal.exit()
    else await portal.request()
   }else if(on){
    if(document.exitFullscreen)await document.exitFullscreen()
    else await document.webkitExitFullscreen()
   }else if(page.requestFullscreen){
    await page.requestFullscreen({navigationUI:'hide'})
   }else if(page.webkitRequestFullscreen){
    await page.webkitRequestFullscreen()
   }else if(!auto)unavailable()
  }catch{
   if(!auto)unavailable()
  }finally{
   pending=false
   update()
  }
 }
 button.onclick=()=>toggle()
 document.addEventListener('fullscreenchange',changed)
 document.addEventListener('webkitfullscreenchange',changed)
 window.addEventListener('resize',update)
 update()
 return ()=>toggle(true)
}
