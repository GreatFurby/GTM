let footAxisY=0,axis = 0,
  owner = null,
  origin = 0,
  insetX, insetY, insetBottom
const presses = new Map(),
  held = id => [...presses.values()].includes(id),
  zone = $('zone'),
  stick = $('stick')

function layout() {
  const box = $('hud').getBoundingClientRect()
  const pedalsRight=$('pedals').getBoundingClientRect().right
  insetX = pedalsRight ? innerWidth-pedalsRight : box.left
  if (!mobile) insetX = 14
  insetY = box.top
  insetBottom = mobile ? innerHeight - $('pedals').getBoundingClientRect().bottom : 14
}

function release(id) {
  if (owner === id) {
    owner = null;
    footAxisY=axis = 0;
    stick.hidden = true;
    $('hint').hidden = false
  }
  const b = presses.get(id);
  presses.delete(id)
  if (b && !held(b)) $(b).classList.remove('active')
}

function clearInputs() {
  Object.keys(keys).forEach(k => delete keys[k]);
  release(owner);
  for (const id of presses.keys()) release(id)
}
let stickStartY=0
zone.onpointerdown = e => {
  stickStartY=e.clientY
  if (owner !== null) return
  owner = e.pointerId;
  zone.setPointerCapture(owner);
  origin = e.clientX
  stick.style.left = origin + 'px';
  stick.style.top = Math.max(32, e.clientY - (onFoot?0:45)) + 'px'
  stick.firstElementChild.style.transform = 'none';
  stick.hidden = false;
  $('hint').hidden = true
}
zone.onpointermove = e => {
  if (owner !== e.pointerId) return
  const dx = e.clientX - origin
  if(onFoot){
    const dy=e.clientY-stickStartY,d=Math.hypot(dx,dy)
    axis=d>5?dx/d:0;footAxisY=d>5?-dy/d:0
    stick.firstElementChild.style.transform=`translate(${axis*36}px,${-footAxisY*36}px)`
    return
  }
  axis = Math.sign(dx) * Math.min(1, Math.max(0, Math.abs(dx) - 4) * touch56.sensitivity() / Math.min(70, innerWidth * .14))
  stick.firstElementChild.style.transform = 'translateX(' + axis * 48 + 'px)'
}
for (const b of document.querySelectorAll('#pedals button,#footPad button')) b.onpointerdown = e => {
  b.setPointerCapture(e.pointerId);
  presses.set(e.pointerId, b.id);
  b.classList.add('active')
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(type, e => release(e.pointerId))
onblur = clearInputs;
document.onvisibilitychange = clearInputs;
onresize = () => {
  clearInputs();
  layout()
}
oncontextmenu = e => e.preventDefault()

async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen()
  } catch {}
}
$('full').hidden = !document.fullscreenEnabled
$('full').onclick = fullscreen
document.onfullscreenchange = () => {
  $('full').textContent = document.fullscreenElement ? 'Kleiner scherm' : 'Volledig scherm';
  layout()
}

const touch56=(()=>{
 const fields=['steer56','sens56','slide56','auto56','size56'].map($)
 const [steer,sens,slide,auto,size]=fields
 const key='slijpe.touch56'
 let running=false
 function apply(){
  clearInputs()
  for(const [cls,on] of [['buttons56',steer.selectedIndex],['swipe56',slide.selectedIndex],['small56',size.selectedIndex===0],['large56',size.selectedIndex===2]])document.body.classList.toggle(cls,!!on)
  $('sensLabel56').hidden=!!steer.selectedIndex
  $('help56').textContent=(slide.selectedIndex?'Slide up from Gas to Drift and back down to accelerate. Slide onto Brake to slow down.':'Lift your thumb to switch pedals.')+(auto.selectedIndex?' Gas engages at GO. Brake or drift to override it.':'')
  layout()
 }
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  fields.forEach((f,i)=>{if([...f.options].some(o=>o.value===saved?.[i]))f.value=saved[i]})
 }catch{}
 function save(){
  apply()
  try{localStorage.setItem(key,JSON.stringify(fields.map(f=>f.value)))}catch{}
 }
 for(let f of fields)f.onchange=save
 $('restore56').onclick=()=>{fields.forEach((f,i)=>f.selectedIndex=[0,1,0,0,1][i]);save()}
 for(const b of document.querySelectorAll('#steerPad56 button')){
  b.onpointerdown=e=>{
   b.setPointerCapture(e.pointerId);presses.set(e.pointerId,b.id);b.classList.add('active')
  }
 }
 for(const b of document.querySelectorAll('#pedals button')){
  b.onpointermove=e=>{
   if(!slide.selectedIndex||!presses.has(e.pointerId))return
   let hit=document.elementFromPoint(e.clientX,e.clientY)
   if(!hit||!hit.matches('#pedals button')||hit.id===presses.get(e.pointerId))return
   release(e.pointerId);presses.set(e.pointerId,hit.id);hit.classList.add('active')
  }
 }
 function update(active){
  const next=!!(mobile&&active&&auto.selectedIndex&&!held('brake')&&!held('drift')&&!keys.s&&!keys.ArrowDown&&!keys[' ']&&!document.hidden&&document.hasFocus())
  if(next!==running){
   $('gas').classList.toggle('auto56',next)
   $('gas').textContent=next?'AUTO':'GAS';running=next
  }
  return next
 }
 apply()
 return {update,sensitivity:()=>[.65,1,1.55][sens.selectedIndex]}
})()
