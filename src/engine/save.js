// A single local checkpoint. Never serialize live map, vehicle or traffic objects.
const driveSave=(()=>{
  const key='slijpe.drive.v1'
  let ready=false,last='',pending=false
  function deckAt(height){
    let best=null,error=Infinity
    for(const b of nearby19(50)){
      const p=project19(b,x,y)
      if(!p||p.s<0||p.s>b.length||p.d>b.rail)continue
      const diff=Math.abs(height20(b,p.s)-height)+p.d*.01
      if(diff<error){best=b;error=diff}
    }
    return best
  }
  function write(){
    if(!ready||bench||inspector40.active||railCab.loading||race52.running||race52.locked||
       race52.results||sink||air20||player.fall82||!stream99.has(x,y))return
    const road=railCab.parked||{x,y,a,player,deck19}
    const car=road.player
    if(![road.x,road.y,road.a].every(Number.isFinite))return
    let deckHeight=road.deckHeight??null
    if(road.deck19){
      const p=project19(road.deck19,road.x,road.y)
      if(p)deckHeight=height20(road.deck19,p.s)
    }
    const value=JSON.stringify({x:road.x,y:road.y,a:road.a,deckHeight,
      model:car.m.name,index:car.m.i,color:car.color,rail:railTraffic.snapshot()})
    if(value===last)return
    try{localStorage.setItem(key,value);last=value}catch{/* Storage may be disabled. */}
  }
  function schedule(){
    if(pending||document.hidden)return
    pending=true
    const flush=()=>{pending=false;write()}
    if(window.requestIdleCallback)window.requestIdleCallback(flush,{timeout:1000})
    else setTimeout(flush,0)
  }
  async function restore(){
    const raw=localStorage.getItem(key)
    if(!raw)return
    const q=JSON.parse(raw)
    if(!q||![q.x,q.y,q.a].every(Number.isFinite)||Math.max(Math.abs(q.x),Math.abs(q.y))>200000)return
    const model=fleet[q.index]?.name===q.model?fleet[q.index]:fleet.find(m=>m.name===q.model)
    if(!model||!Number.isInteger(q.color))return
    const road={x:q.x,y:q.y,a:q.a,player:make24(model,q.color,q.x,q.y,q.a),
      deckHeight:Number.isFinite(q.deckHeight)?q.deckHeight:null,deck19:null,bankT:null,under19:false}
    $('load40').textContent='Resuming drive…'
    if(q.rail){
      const unit=railTraffic.restore(q.rail)
      if(unit&&await railCab.resume(unit,road))return
    }
    if(!await stream99.travel(q.x,q.y))return
    reset()
    ;({x,y,a,player}=road)
    if(road.deckHeight!=null)deck19=deckAt(road.deckHeight)
    sync24(true);zoom=driveZoom(0)
  }
  async function start(){
    try{await restore()}catch(error){console.warn('Could not resume drive',error)}
    ready=true
    setInterval(schedule,10000)
    addEventListener('pagehide',write)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)write()})
  }
  return {start,deckAt}
})()
