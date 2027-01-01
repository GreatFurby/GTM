function key(e) {
  return e.key.length === 1 ? e.key.toLowerCase() : e.key
}
onkeydown = e => {
  if (garage.open||menu.open||economy.paused||race52.paused) return;
  if (e.ctrlKey || e.altKey || e.metaKey) return
  unlockSound()
  if((e.key==='Enter'||key(e)==='f'||onFoot?.dive&&e.key===' ')&&!document.querySelector('dialog[open]')){
    e.preventDefault()
    if(!e.repeat)streetLife.interact()
    return
  }
  keys[key(e)] = true
  if(onFoot)return
  if(pilot){
    if(!e.repeat&&key(e)==='l')flight.assist()
  }else if (railTraffic.driver){
    if(!e.repeat&&key(e)==='h')railTraffic.ring()
    if(!e.repeat&&key(e)==='b')railCab.toggleAssist()
  }else if (!bench && key(e) === 'r') recoverVehicle101()
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault()
}
onkeyup = e => delete keys[key(e)]
const menu = $('menu'),
  toggle = $('menuToggle');

function damageMenu(){
 fuel.menu()
 const car=streetLife.repairTarget()
 $('repairCar').disabled=!car||car.condition===100
 $('carDamage').textContent='Vehicle damage · '+(carBody.enabled?'on':'off')
 $('carDamage').setAttribute('aria-pressed',String(carBody.enabled))
}
$('carDamage').onclick=()=>{carBody.setEnabled(!carBody.enabled);damageMenu()}
$('repairCar').onclick=()=>{
 carBody.repair(streetLife.repairTarget())
 damageMenu()
 closeMenu()
}
function show53(test,missions=false){
 $('postBlocked').hidden=!delivery.dropping
 taxi.menu()
 if(test&&!pilot&&!railTraffic.driver)damageMenu()
 $('home53').hidden=test||missions
 $('missions53').hidden=!missions
 $('testing53').hidden=!test
 $('back53').textContent=test?'Back':missions?'Terug':'Verder spelen'
 $('title53').textContent=test?'Testing':missions?'Missies':'Slijpe Streets'
 menu.scrollTop=0
}
function closeMenu(){
 if(menu.open)menu.close()
 toggle.setAttribute('aria-expanded','false');toggle.blur();clearInputs()
}
toggle.onclick=()=>{
 clearInputs();show53(false)
 toggle.setAttribute('aria-expanded','true')
 menu.showModal()
}
menu.onclose=()=>{
 toggle.setAttribute('aria-expanded','false');toggle.blur()
 // closeMenu already cleared the controls synchronously. The deferred close
 // event can arrive after the driver has started holding a pedal.
 if(!railTraffic.driver)clearInputs()
}
$('testingBtn53').onclick=()=>show53(true)
$('missionsBtn53').onclick=()=>show53(false,true)
$('back53').onclick=()=>$('home53').hidden?show53(false):closeMenu()
$('resetBtn').addEventListener('click',()=>{if(recoverVehicle101())closeMenu()})
const churchList = base40.churches.map(([uid, p]) => Object.assign(p, {
  uid
})).map((p, i) => ({
  p,
  i: p.uid,
  u: p.reduce((q, r) => q + r[0], 0) / p.length,
  v: p.reduce((q, r) => q + r[1], 0) / p.length
})).filter(o => o.u >= 0 && o.u <= W && o.v >= 0 && o.v <= W).sort((a, b) => a.v - b.v);


// Local recovery: search loaded ground without moving or damaging live objects.
function recoverVehicle101(){
 if(race52.running||race52.locked||race52.results){alert('Finish or cancel the race before resetting your vehicle.');return false}
 const X=x,Y=y,A=a,reach=length24(player.m)+260;
 const blocks=nearBuildings(reach), land=nearFields(reach), bridges=nearby19(reach), parked=parkedNear74(X,Y,reach);
 const water=land.filter(f=>f.color==='#537f91');
 const angles=[A,A+Math.PI/2,A-Math.PI/2,A+Math.PI];
 function valid(u,v,h){
  const o=make24(player.m,player.color,u,v,h);
  return parts24(o).every(t=>{
   if(wall24(t,blocks)||obstacle24(t,true))return false;
   if(parked.some(b=>parts24(b).some(q=>overlap24(t,q)))||cars24.some(b=>parts24(b).some(q=>overlap24(t,q))))return false;
   if(nearbyGraves100(t.x,t.y,t.L/2+2).some(q=>!debris.has(q.id)&&overlap24(t,{x:q.x,y:q.y,a:q.a,L:q.wide,B:.5})))return false;
   if(bridges.some(b=>{const p=project19(b,t.x,t.y);return p.s>0&&p.s<b.length&&p.d<b.rail+t.B/2&&height20(b,p.s)>.25}))return false;
   const c=Math.cos(t.a),s=Math.sin(t.a);
   for(const [l,w] of [[0,0],[-t.L/2,-t.B/2],[-t.L/2,t.B/2],[t.L/2,-t.B/2],[t.L/2,t.B/2]]){
    const U=t.x+l*c-w*s,V=t.y+l*s+w*c;
    if(!stream99.has(U,V)||water.some(f=>bounds13(f,U,V)&&inside(f.p,U,V)))return false;
   }
   return true;
  });
 }
 for(let r=3;r<=250;r+=3){
  const n=Math.max(8,Math.ceil(2*Math.PI*r/4));
  for(let i=0;i<n;i++){
   const b=A+i*2*Math.PI/n,u=X+r*Math.cos(b),v=Y+r*Math.sin(b);
   for(const h of angles)if(valid(u,v,h)){
    x=u;y=v;a=h;vx=vy=0;bankT=null;deck19=null;air20=null;landed20=-5000;shards20=[];
    delete player.fall82;player.turn=0;restartTerrain();sync24(true);cam.snap=true;refreshRender653=true;clearInputs();return true;
   }
  }
 }
 alert('No clear loaded terrain found nearby. Try moving or using Map inspector.');return false;
}
