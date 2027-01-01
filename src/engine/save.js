// A single local checkpoint. Never serialize live map, vehicle or traffic objects.
const driveSave=(()=>{
  const key='slijpe.drive.v1'
  let ready=false,last='',pending=false
  function sky(){
    const {minutes,mode,target,from,blend,blendDur,hold,wet}=weather40
    return {minutes,mode,target,from,blend,blendDur,hold,wet}
  }
  function restoreSky(s){
    if(!s||!WEATHER_KEYS40.includes(s.target)||!['auto','manual'].includes(s.mode))return
    const unit=n=>Number.isFinite(n)&&n>=0&&n<=1
    if(!Number.isFinite(s.minutes)||s.minutes<0||s.minutes>=1440||!unit(s.wet)||!unit(s.blend)||
       !Number.isFinite(s.blendDur)||s.blendDur<=0||!['rain','fog','wind','cloud'].every(k=>unit(s.from?.[k])))return
    weatherStartBlend40(s.target,s.blendDur)
    Object.assign(weather40,{minutes:s.minutes,mode:s.mode,from:s.from,blend:s.blend,wet:s.wet,
      hold:s.mode==='manual'?Infinity:Number.isFinite(s.hold)?Math.max(.01,s.hold):480,
      look:timeLook40(s.minutes),shownMinute:-1})
    for(const k of ['rain','fog','wind','cloud'])weather40[k]=weather40.to[k]
    weatherStep40(0);updateWeatherButtons40();syncSkyUI40()
  }
  async function restoreTrip(q){
    restoreSky(q.sky)
    const goal=q.gps
    if(!goal||![goal.x,goal.y].every(Number.isFinite))return
    await streetGPS.ready
    const dest=streetGPS.nearest(goal.x,goal.y,50)
    if(!dest)return
    if(typeof goal.name==='string')dest.name=goal.name
    race52.navigate(dest)
  }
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
    const foot=!!onFoot?.road?.player.destroyed
    const road=foot?{x,y,a,player:onFoot.road.player,deck19}:onFoot?.road||pilot?.road||railCab.parked||{x,y,a,player,deck19}
    const car=road.player
    // Keep the postal vehicle checkpoint even mid-round. Only free roam resumes.
    if(delivery.active&&!car.postVan)return
    if(![road.x,road.y,road.a].every(Number.isFinite))return
    let deckHeight=road.deckHeight??null
    if(road.deck19){
      const p=project19(road.deck19,road.x,road.y)
      if(p)deckHeight=height20(road.deck19,p.s)
    }
    const dest=race52.destination
    const gps=dest?.streetGoal&&!dest.taxi&&!dest.delivery?{x:dest.x,y:dest.y,name:dest.name}:null
    const value=JSON.stringify({x:road.x,y:road.y,a:road.a,deckHeight,sky:sky(),gps,foot,wrecks:carBlast.snapshot(),
      fuel:car.fuel,postVan:car.postVan,model:car.m.name,index:car.m.i,color:car.color,rail:railTraffic.snapshot(),
      // A destroyed car must not explode again when resuming the road checkpoint.
      ...(!car.destroyed&&{condition:car.condition,dents:car.dents,tailDents:car.tailDents,busDents:car.busDents,fuse:car.fuse})})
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
    const saved=fleet[q.index]?.name===q.model?fleet[q.index]:fleet.find(m=>m.name===q.model)
    const model=q.postVan===true&&saved===fleet[8]?postVanModel:saved
    if(!model||!Number.isInteger(q.color))return
    const road={x:q.x,y:q.y,a:q.a,player:make24(model,q.color,q.x,q.y,q.a),
      deckHeight:Number.isFinite(q.deckHeight)?q.deckHeight:null,deck19:null,bankT:null,under19:false}
    if(Number.isFinite(q.fuel))road.player.fuel=clip24(q.fuel,0,model.fuel)
    carBody.restore(road.player,q)
    carBlast.restore(q.wrecks)
    $('load40').textContent='Resuming drive…'
    if(q.rail){
      const unit=railTraffic.restore(q.rail)
      if(unit&&await railCab.resume(unit,road))return restoreTrip(q)
    }
    if(!await stream99.travel(q.x,q.y))return
    reset()
    ;({x,y,a,player}=road)
    if(road.deckHeight!=null)deck19=deckAt(road.deckHeight)
    sync24(true);zoom=driveZoom(0)
    if(q.foot)streetLife.resumeFoot()
    await restoreTrip(q)
  }
  async function start(){
    try{await restore()}catch(error){console.warn('Could not resume drive',error)}
    ready=true
    setInterval(schedule,10000)
    addEventListener('pagehide',write)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)write()})
  }
  return {start,deckAt,write}
})()
