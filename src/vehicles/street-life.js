// All mode switches happen here. Vehicle objects retain their rig, paint, fuel
// and damage. Only the original scenery key, never a streamed tile, is retained.
const streetLife=(()=>{
  const cfg={walk:10/3.6,run:15/3.6,chase:12/3.6,swim:1.55,limit:5/3.6,roll:15/3.6,reach:2.35,
    keep:5,anger:30,gesture:.7,fall:1.65,cooldown:2.8,impact:1.65,horn:3.2}
  const remembered=[],local=[],drivers=[]
  let time=0,lock=0,transition=0,selection=null,lastStep=0,messageUntil=0,door=null
  const look={...parkLook69(),hero15:true,style15:2,skin:'#cf936f',shirt:'#303b4b',pants:'#374963',hair:'#34251d',hat:0,
    dress:false,umbrella:false,backpack:false,scale:1}
  const button=document.createElement('button'),notice=document.createElement('div')
  button.id='interact15';notice.id='footNote';notice.role='status'
  button.hidden=notice.hidden=true
  document.body.append(button,notice)
  button.onclick=()=>{button.blur();unlockSound();interact()}
  function say(text){notice.hidden=false;notice.textContent=text;messageUntil=time+2}
  function blocked(){
    return bench||garage.open||menu.open||railTraffic.driver||
      railCab.loading||race52.running||race52.locked||race52.results||sink||air20||player.fall82||inspector40.active
  }
  const active=o=>stream99.has(o.x,o.y)
  function body(o){
    if(!o.kind)return o
    const [L,B]=airArt.models[o.kind]
    return {x:o.x,y:o.y,a:o.a,z:0,L:L*.92,B:Math.max(1.45,B*.115)}
  }
  function stop(o){return (o.loose||o.parked74?Math.hypot(o.ux||0,o.uy||0):Math.abs(o.speed||0))<=cfg.limit&&!(o.reverse27>0)}
  function remember(o){
    o.speed=Math.hypot(vx,vy)
    if(o.speed>.05&&!o.m?.spider)o.coast={u:vx,v:vy}
    else o.speed=0
    o.empty=true;o.spin25=0;o.braking=false
    remembered.push(o)
    if(remembered.length>cfg.keep){
      const [oldest]=remembered.splice(remembered.findIndex(b=>!delivery.owns(b)),1)
      if(active(oldest))local.push(oldest)
      else releaseSource(oldest)
    }
  }
  function tipBike(b,dx,dy){
    if(b.tipped)return
    const hit=bikePush(b,dx,dy,last)
    if(!hit)return
    Object.assign(b,rackBikePose(b,hit,1))
    b.tipped=hit
    b.speed=0
    delete b.coast
  }
  function coast(o,dt){
    const c=o.coast,b=body(o)
    const n=Math.max(1,Math.ceil(o.speed*dt/.55))
    for(let i=0;i<n;i++){
      const u=o.x+c.u*dt/n,v=o.y+c.v*dt/n
      const oldX=o.x,oldY=o.y
      b.x=u;b.y=v
      let hit
      if(stream99.has(u,v)&&!obstacle24(b,true)){
        for(const other of [...cars24,...parkedNear74(u,v,14),...remembered,...local]){
          if(other===o||other.kind)continue
          if(!contact24(b,other))continue
          if(other.empty&&other.m?.bike){tipBike(other,c.u,c.v);continue}
          hit=other;break
        }
        if(!hit){
          o.x=u;o.y=v
          if(o.tail)hitch(o)
          continue
        }
      }
      const damaging=hit||obstacle24(b,true,true)
      o.x=oldX;o.y=oldY
      const dx=c.u/o.speed,dy=c.v/o.speed
      if(damaging)carBody.damage(o,o.speed,dx,dy,u,v)
      if(hit)carBody.damage(hit,o.speed,-dx,-dy,oldX,oldY,.65)
      o.speed=0;delete o.coast
      return
    }
    const next=Math.max(0,o.speed-dt*(1.15+.09*o.speed))
    c.u*=next/o.speed;c.v*=next/o.speed;o.speed=next
    if(!next)delete o.coast
  }
  function releaseSource(o){
    if(o.parkingKey)claimedBays.delete(o.parkingKey)
    if(o.source15)o.source15.claimed=false
  }
  function remove(o){
    for(const list of [remembered,local,cars24,cyclists86]){
      const i=list.indexOf(o)
      if(i>=0)list.splice(i,1)
    }
    moved74.delete(o);alarms74.delete(o)
    o.empty=false
  }
  function stored(){return remembered.concat(local).filter(active)}
  function nearby(u,v,r){
    const rows=[]
    function add(o,occupied=false){
      if(o.postStop?.driver)occupied=false
      if(o.claimed||o.dead||o.alt>.5||Math.abs(o.x-u)>r+(o.extra93?length24(o.m):35)||Math.abs(o.y-v)>r+(o.extra93?length24(o.m):35))return
      const shape=body(o)
      if(Math.abs((shape.z||0)-altitude20())>1.55)return
      rows.push({o,shape,occupied})
    }
    for(const o of parkedNear74(u,v,r+12))add(o)
    nearbyRackBikes(r+Math.hypot(u-x,v-y)+5,add)
    for(const o of stored())add(o)
    for(const o of cars24)add(o,true)
    for(const o of cyclists86)add(o,true)
    for(const o of aviation.traffic)add(o)
    for(const coach of railTraffic.nearby)if(!coach.level)add(coach)
    const seen=new Set()
    for(let i=(u-r-16)>>6;i<=(u+r+16)>>6;i++)for(let j=(v-r-16)>>6;j<=(v+r+16)>>6;j++){
      for(const o of solids66.get(i*512+j)||[])if(o.m&&!seen.has(o)){
        seen.add(o);add(o)
      }
    }
    if(!onFoot&&!railTraffic.driver)add(pilot||player)
    return rows
  }
  function gap(b,u,v){
    const c=Math.cos(b.a),s=Math.sin(b.a),dx=u-b.x,dy=v-b.y
    return Math.hypot(Math.max(0,Math.abs(dx*c+dy*s)-b.L/2),Math.max(0,Math.abs(dy*c-dx*s)-b.B/2))
  }
  function localPoint(b,f,l){
    return [b.x+Math.cos(b.a)*f-Math.sin(b.a)*l,b.y+Math.sin(b.a)*f+Math.cos(b.a)*l]
  }
  function segment(u,v,X,Y,dx,dy){
    const t=clip24(((u-X)*dx+(v-Y)*dy)/(dx*dx+dy*dy||1),0,1)
    return Math.hypot(u-X-dx*t,v-Y-dy*t)
  }
  function wet(u,v){
    if(deck19||paved652(u,v))return false
    if(npcWetM(u,v,nearFields(50)))return true
    for(const w of nearWater(50))if(!w.hiddenK)for(let i=1;i<w.p.length;i++){
      const [U,V]=w.p[i-1]
      if(segment(u,v,U,V,w.p[i][0]-U,w.p[i][1]-V)<w.w/2)return true
    }
    return false
  }
  // Keep the route cursor on the mapped path, but allow a lateral step around
  // a neighbour. Opposing walkers both prefer their own right.
  const spacing=.68
  function* groups(){
    yield people40;yield parkWalkers69;yield drivers
    for(const m of soccerActive77.values())yield m.players
    for(const ps of playActive79.values())yield ps
    for(const m of boulesActive81.values())yield m.ps
  }
  function personAt(u,v,except){
    for(const list of [...groups(),beachPeople40.values()]){
      for(const p of list){
        if(p===except||p.seen!=null&&beachNow40-p.seen>150)continue
        if(Math.abs(p.u-u)<spacing&&Math.hypot(u-p.u,v-p.v)<spacing)return true
      }
    }
    return false
  }
  function walkTarget(p,u,v,h,dt){
    const c=Math.cos(h),s=Math.sin(h)
    let offset=0,nearest=1.65
    function avoid(q){
      if(!q||q===p||Math.abs(q.u-u)>2||Math.abs(q.v-v)>2)return
      const dx=q.u-u,dy=q.v-v,f=dx*c+dy*s,r=dy*c-dx*s
      if(f<-.12||f>=nearest||Math.abs(r)>.76)return
      nearest=f
      offset=(r>.09?-1:1)*(.78-Math.abs(r))*Math.min(1,(1.65-f)*1.5)
    }
    if(!deck19&&!onFoot?.dive)avoid(onFoot)
    for(const list of [people40,parkWalkers69,drivers])for(const q of list)avoid(q)
    const lateral=(p.v-v)*c-(p.u-u)*s
    if(!offset&&Math.abs(lateral)<.001)return [u,v]
    for(const target of [offset,lateral,-offset,0]){
      const side=lateral+clip24(target-lateral,-dt*1.35,dt*1.35)
      const U=u-s*side,V=v+c*side
      if(!pedFree40(U,V,.56)||p.f&&!parkFree69(p.f,U,V)||stream99.pavedQ(U,V)&&!stream99.pavedQ(u,v))continue
      if(personAt(U,V,p)||onFoot&&!onFoot.dive&&!deck19&&Math.hypot(x-U,y-V)<spacing)continue
      return [U,V]
    }
    return null
  }
  // Resolve residual contacts including crossings, parks and stationary people.
  // Never move a seated person, the player, or push a walker through a wall.
  function separatePeople(){
    const crowd=[]
    for(const list of groups())for(const p of list)if(Number.isFinite(p.u)&&Number.isFinite(p.v))crowd.push(p)
    if(onFoot&&!onFoot.dive&&!deck19)crowd.push(onFoot)
    for(const p of beachPeople40.values())if(beachNow40-p.seen<150)crowd.push(p)
    function shift(p,dx,dy){
      if(p===onFoot||p.state==='sit'||p.fall>0)return false
      const u=p.u+dx,v=p.v+dy
      if(!pedFree40(u,v,.56)||p.f&&!parkFree69(p.f,u,v))return false
      if(!onFoot&&!pilot&&!air20&&!deck19&&!railTraffic.driver&&parts24(player).some(b=>pedPointInCar40(u,v,b,.39)))return false
      if(cars24.some(b=>!b.z&&pedPointInCar40(u,v,b,.39)))return false
      p.u=u;p.v=v;return true
    }
    for(let pass=0;pass<3;pass++){
      crowd.sort((a,b)=>a.u-b.u)
      let changed=false
      for(let i=0;i<crowd.length;i++){
        const a=crowd[i]
        for(let j=i+1;j<crowd.length;j++){
          const b=crowd[j],dx=b.u-a.u,dy=b.v-a.v
          if(dx>spacing)break
          const d=Math.hypot(dx,dy)
          if(d>=spacing)continue
          const k=(spacing-d+.002)*.5
          const du=d?dx*k/d:k,dv=d?dy*k/d:0
          const first=shift(a,-du,-dv)
          if(!shift(b,du*(first?1:2),dv*(first?1:2))&&first)shift(a,-du,-dv)
          changed=true
        }
      }
      if(!changed)break
    }
  }
  function worldFree(u,v,dry){
    if(!stream99.has(u,v))return false
    if(deck19){
      const t=project19(deck19,u,v)
      if(t.s>=0&&t.s<=deck19.length)return t.d<deck19.rail-.4
    }
    const test={x:u,y:v,L:.54,B:.54,a:0,z:0}
    if(obstacle24(test,true)||dry&&wet(u,v))return false
    if(streetSeats.nearby.some(b=>!b.broken&&overlap24(test,b)))return false
    for(const f of airports.fields)if(f.tower&&Math.hypot(u-f.tower[0],v-f.tower[1])<3.4)return false
    for(const f of nearFields(50)){
      if(!f.rails||u<f.l-2||u>f.r+2||v<f.t-2||v>f.b+2)continue
      for(const q of f.rails){
        if(Math.abs(q.u-u)>6||Math.abs(q.v-v)>6||splinters.has(q))continue
        if(segment(u,v,q.u,q.v,q.dx,q.dy)<.38&&!stream99.nearTrack(q.u,q.v)&&!airports.onSurface(q.u,q.v,true))return false
      }
    }
    return true
  }
  function clear(u,v,rows,dry=false,ignore=null){
    for(const {o,shape} of rows){
      if(o===ignore)continue
      for(const part of parts24(shape))if(pedPointInCar40(u,v,part,.33))return false
    }
    return worldFree(u,v,dry)
  }
  function driverSide(b){
    return b.m?.spider?0:b.m?.horse||b.m?.bike?0:b.L*(b.m?.bus||b.m?.category===1 ? .36:.2)
  }
  // Try the direct approach, then the short way around either bumper.
  function passengerPath(o,p,hinge){
    const rows=nearby(o.x,o.y,16),side=o.B/2+.68
    const door=localPoint(o,hinge-.84,side)
    const paths=[[door]]
    for(const sign of [-1,1]){
      const end=sign*(o.L/2+.58),corner=localPoint(o,end,side)
      paths.push([corner,door],[localPoint(o,end,-side),corner,door])
    }
    function length(path){
      let u=p.u,v=p.v,total=0
      for(const [x,y] of path){total+=Math.hypot(x-u,y-v);u=x;v=y}
      return total
    }
    function accessible(path){
      let u=p.u,v=p.v
      for(const [x,y] of path){
        const n=Math.max(1,Math.ceil(Math.hypot(x-u,y-v)/.3))
        for(let i=1;i<=n;i++)if(!clear(u+(x-u)*i/n,v+(y-v)*i/n,rows,true))return false
        u=x;v=y
      }
      return true
    }
    return paths.sort((a,b)=>length(a)-length(b)).find(accessible)
  }
  function exitPoint(o,rows,avoid,passengerDoor){
    const b=body(o),d=driverSide(b)
    function safe(u,v){
      return !(avoid&&Math.hypot(u-avoid.u,v-avoid.v)<1.1)&&
        !drivers.some(p=>Math.hypot(u-p.u,v-p.v)<.68)&&
        clear(u,v,rows,true)&&!personAt(u,v)
    }
    if(passengerDoor!=null){
      for(const offset of [0,-.55,.55,-1.1,1.1]){
        const point=localPoint(b,passengerDoor-.84+offset,b.B/2+.68)
        if(safe(...point))return point
      }
    }
    for(const space of [.87,1.42,2.1])for(const side of b.m?.bus?[1,-1]:[-1,1])for(const offset of [0,-.8,.8,-1.6,1.6,-d]){
      const [u,v]=localPoint(b,d+offset,side*(b.B/2+space))
      if(safe(u,v))return [u,v]
    }
    for(const end of [1,-1])for(const offset of [0,-.7,.7]){
      const [u,v]=localPoint(b,end*(b.L/2+.9),offset)
      if(safe(u,v))return [u,v]
    }
    return null
  }
  function target(rows){
    let best=null,range=cfg.reach
    for(const item of rows){
      const {o,shape:b}=item
      if(!delivery.canBoard(o)||o.wreck||o.fall||!o.m&&!o.kind||o.kind&&!o.parked&&!o.empty||!stop(o)||!active(o)||o.cool15>time)continue
      const d=gap(b,x,y)
      if(d>range)continue
      const c=Math.cos(b.a),s=Math.sin(b.a),dx=x-b.x,dy=y-b.y
      const [X,Y]=localPoint(b,clip24(dx*c+dy*s,-b.L*.5,b.L*.5),clip24(dy*c-dx*s,-b.B*.5,b.B*.5))
      let free=true
      for(let t=.22;t<d-.33;t+=.22)if(!clear(x+(X-x)*t/d,y+(Y-y)*t/d,rows,false,o)){free=false;break}
      if(!free)continue
      if(item.occupied){
        item.exit=exitPoint(o,rows,onFoot)
        if(!item.exit)continue
      }
      range=d;best=item
    }
    return best
  }
  function person(u,v,h,skin){
    return {u,v,h,look:skin,phase:0,state:'idle',fall:0,age:0}
  }
  function leaveFoot(){
    if(onFoot?.dive)skydive.finish()
    onFoot=null;selection=null
    document.body.classList.remove('walking15')
    $('hint').textContent='‹ DRAG TO STEER ›'
    clearInputs();transition=.95
  }
  function walking(o,pos,forced=false){
    const road=pilot?.road||{x,y,a,player,deck19,bankT,under19}
    if(pilot)flight.disembark()
    if(o.m?.spider)spider.reset()
    onFoot=person(...pos,o.a,look);onFoot.road=road
    if(forced){onFoot.fall=cfg.fall;lock=time+cfg.cooldown}
    ;[x,y]=pos
    // Keep an avatar-sized contact body for shared terrain and camera routines.
    player=make24(fleet[1],0,x,y,a);player.L=player.B=.56
    document.body.classList.add('walking15')
    $('hint').textContent='HOLD TO MOVE'
    vx=vy=0;prevTrail=null;clearInputs();sync24(true)
    transition=.95
  }
  function repairTarget(){
    if(pilot||railTraffic.driver)return null
    const o=onFoot?(selection&&!selection.occupied?selection.o:null):player
    return carBody.eligible(o)&&!o.destroyed?o:null
  }
  function destroyCar(o){
    const driving=o===player&&!onFoot&&!pilot&&!railTraffic.driver
    if(door?.o===o)door=null
    if(selection?.o===o)selection=null
    if(o.parkingKey)claimedBays.add(o.parkingKey)
    if(o.racer57)race52.removeCar(o)
    remove(o)
    carBlast.addWreck(o)
    if(!driving)return
    if(race52.running||race52.locked)race52.end()
    sink=air20=null
    const rows=nearby(x,y,20),X=x,Y=y
    // Prefer a forward diagonal landing, testing both sides of the street.
    let landing
    for(const distance of [5.4,4.2,3.3,2.4,1.5]){
      for(const turn of [-.84,.84,-1.5,1.5,0,2.3,-2.3,Math.PI]){
        const heading=o.a+turn,u=X+Math.cos(heading)*distance,v=Y+Math.sin(heading)*distance
        if(!clear(u,v,rows,true,o)||personAt(u,v))continue
        landing=[u,v];break
      }
      if(landing)break
    }
    walking(o,landing||exitPoint(o,rows)||[X,Y],true)
    onFoot.launch={X,Y,start:time,angle:o.a}
    onFoot.immune=time+cfg.cooldown
  }
  function drawEjection(){
    const p=onFoot,flight=p?.launch
    if(!flight)return
    const f=clip24((time-flight.start)/.64,0,1)
    if(f>=1){delete p.launch;return}
    const arc=4*f*(1-f),u=flight.X+(p.u-flight.X)*f,v=flight.Y+(p.v-flight.Y)*f
    g.save()
    g.translate(u,v)
    pedOval40(.18,.22,.52,.27,'#0d162a60',p.h)
    g.translate(-.25*arc,-1.15*arc)
    g.scale(1+arc*.42,1+arc*.42)
    g.rotate(flight.angle+f*Math.PI*2)
    figure15(g,p.look,0,'idle',0,p.prone)
    g.restore()
  }
  function canExit(){
    return !blocked()
  }
  function riderLook(o){
    if(o===player)return look
    return o.rider15??={...parkLook69(),umbrella:false,dress:false}
  }
  function swing(o,u,v,entering){
    if(!o.m||o.m.bike||o.m.horse||o.m.spider)return
    const lateral=(v-o.y)*Math.cos(o.a)-(u-o.x)*Math.sin(o.a)
    door={o,start:time,side:lateral>0?1:-1,entering,walker:onFoot}
    sound15(255,.045,.055)
  }
  function interact(){
    if(blocked()||document.querySelector('dialog[open]')||time<lock||onFoot?.fall>0)return
    if(onFoot?.dive){skydive.deploy();return}
    if(!onFoot){
      if(pilot?.alt>0){
        const aircraft=pilot
        walking(aircraft,[x,y])
        skydive.begin(aircraft)
        return
      }
      const fast=Math.hypot(vx,vy)>cfg.roll
      const o=pilot||player,rows=nearby(x,y,45)
      let pos=exitPoint(o,rows)
      if(!pos)pos=clearSpot(rows,10)
      if(!pos){say('No clear space beside vehicle');return}
      if(!pilot)o.deck15=deck19
      else{o.auto=null;o.parked=true;o.turn=o.bank=o.pitch=0}
      remember(o);walking(o,pos,fast);swing(o,...pos,false)
      if(fast){
        onFoot.launch={X:o.x,Y:o.y,start:time,angle:o.a}
        onFoot.immune=time+cfg.cooldown
      }
      return
    }
    const t=target(nearby(x,y,40))
    if(!t)return
    const {o,occupied}=t,road=onFoot.road
    const cycle=cyclists86.includes(o)
    let vehicle=o
    if(occupied){
      const driver=person(...t.exit,o.a,riderLook(o))
      drivers.push(Object.assign(driver,{fall:cfg.fall,vehicle:o,cycle,life:cfg.anger,stuck:0}))
      say('Driver ejected')
    }else if(!o.empty){
      if(o.parkingKey){claimedBays.add(o.parkingKey);fallenBikes.delete(o.parkingKey)}
      else o.claimed=true
      vehicle={...o,claimed:false,source15:o.parkingKey?null:o}
    }
    if(vehicle.postStop)delete vehicle.postStop
    swing(o,x,y,true)
    remove(o)
    delete o.coast
    delete vehicle.tipped
    x=o.x;y=o.y;a=o.a;vx=vy=0
    leaveFoot()
    if(o.kind){
      flight.board(o.kind,road,o.road?vehicle:null)
      pilot.source15=vehicle.source15;pilot.parked=false;pilot.empty=false
      document.body.classList.add('boarded')
    }else{
      player=vehicle
      player.empty=player.loose=player.parked74=false
      player.ux=player.uy=player.spin25=player.speed=player.reverse27=player.alarm74=0
      player.turn=0;player.fuel??=player.m.fuel;player.odo??=0
      deck19=player.deck15||deck19
      if(player.m.spider)spider.reset()
      if(door?.o===o)door.o=player
    }
    prevTrail=null;sync24()
  }

  function fallStep(o,dt){
    o.fall=Math.max(0,o.fall-dt)
    o.prone=Math.min(1,(cfg.fall-o.fall)*4,o.fall*2)
    o.state='idle'
  }
  function sound15(hz,volume,duration){
    if(!audio||muted)return
    const {ctx,master}=audio,t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain()
    osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(47,t+duration*.8)
    gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
    osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+duration+.01)
    osc.onended=()=>{osc.disconnect();gain.disconnect()}
  }
  function clearSpot(rows,radius){
    for(let r=0;r<=radius;r+=1.2)for(let i=0;i<(r?24:1);i++){
      const u=x+r*Math.cos(i*Math.PI/12),v=y+r*Math.sin(i*Math.PI/12)
      if(!stream99.has(u,v)||!clear(u,v,rows)||personAt(u,v))continue
      return [u,v]
    }
  }
  function touchdown(){
    const pos=clearSpot(nearby(x,y,65),64)
    if(pos){x=onFoot.u=pos[0];y=onFoot.v=pos[1]}
  }
  function move(dt){
    if(onFoot.dive){
      if(skydive.step(dt)){
        touchdown();skydive.finish();sync24(true)
        onFoot.immune=time+1
      }
      return
    }
    const o=onFoot
    if(o.fall>0){fallStep(o,dt);vx=vy=0;return}
    const turn=Number(held('right56'))-Number(held('left56'))
    const touchMove=held('walk15')||held('run15'),running=held('run15')||keys.Shift
    const forward=Number(!!(keys.w||keys.z||keys.ArrowUp))-Number(!!(keys.s||keys.ArrowDown))
    const side=Number(!!(keys.d||keys.ArrowRight))-Number(!!(keys.a||keys.q||keys.ArrowLeft))
    const length=Math.hypot(forward,side)
    o.swim=wet(x,y)
    vx=vy=0;o.state='idle'
    if(turn||touchMove){
      o.input=null;o.turnDelay=0
      a=o.h=wrap24(o.h+turn*dt*2.65)
      if(!touchMove)return
    }else if(!length){o.input=null;return}
    // Anchor a held direction in world space so the turning camera cannot steer it.
    const input=Math.atan2(side,forward)
    if(!touchMove&&(o.input==null||Math.abs(wrap24(input-o.input))>.045)){
      o.h=cam.a+input
      o.input=input;o.turnDelay=.085
    }
    const speed=o.swim?cfg.swim:running?cfg.run:cfg.walk,dx=dt*speed*Math.cos(o.h),dy=dt*speed*Math.sin(o.h)
    const rows=nearby(x,y,10)
    for(const [u,v] of [[x+dx,y+dy],[x+dx,y],[x,y+dy]]){
      if(Math.hypot(u-x,v-y)<.00001)continue
      const old=deck19
      if(!deck19){
        const heading=a;a=o.h;deck19=enterT(u,v);a=heading
      }else{
        const t=project19(deck19,u,v)
        if(t.s<0||t.s>deck19.length)deck19=null
      }
      if(!clear(u,v,rows)||!deck19&&personAt(u,v,o)){deck19=old;continue}
      vx=(u-x)/dt;vy=(v-y)/dt;x=o.u=u;y=o.v=v
      o.phase+=dt*(o.swim?4.7:running?15:11.5);o.state='run'
      o.turnDelay-=dt
      if(o.turnDelay<=0)a=o.h
      if(time>lastStep){
        if(o.swim)sound15(315,.03,.16)
        else if(deck19||paved652(x,y))sound15(172,.06,.073)
        else sound15(110,.036,.105)
        lastStep=time+(running&&!o.swim?.20:.27)
      }
      break
    }
  }
  function yieldTo(o,want,now){
    if(Math.abs(o.x-x)>90||Math.abs(o.y-y)>90)return want
    const c=Math.cos(o.a),s=Math.sin(o.a)
    function limit(u,v,pad){
      const dx=u-o.x,dy=v-o.y,along=dx*c+dy*s-o.L/2-pad
      if(along<-.6||along>Math.max(7,o.speed*2+5)||Math.abs(dy*c-dx*s)>o.B/2+pad)return
      want=Math.min(want,Math.max(0,(along-1.6)*.95))
      if(onFoot&&u===x&&v===y&&along<5&&time>(o.honk15||0)){
        if(!o.m.horse)parkedHorn74(o,x,y)
        o.honk15=time+cfg.horn
      }
    }
    if(onFoot&&!onFoot.dive&&!onFoot.swim&&Math.abs(o.z-player.z)<1.55)limit(x,y,.49)
    for(const list of [remembered,local])for(const b of list){
      if(b.m?.spider||Math.abs((b.z||0)-o.z)>1.55||Math.abs(b.x-o.x)>80||Math.abs(b.y-o.y)>80||!active(b))continue
      for(const q of parts24(body(b)))limit(q.x,q.y,q.B*.5)
    }
    return want
  }
  function hitWalker(rows){
    const p=onFoot
    for(const {o,shape} of rows){
      if((o.empty||o.parked)&&!o.coast||o.m?.spider)continue
      for(const b of parts24(shape)){
        if(!pedPointInCar40(x,y,b,.32))continue
        const safe={u:x,v:y}
        pedSeparate40(safe,b)
        let spot=clear(safe.u,safe.v,rows)?[safe.u,safe.v]:exitPoint(o,rows)
        if(spot){[x,y]=spot;p.u=x;p.v=y;sync24()}
        if(time>(p.immune||0)&&(o.o?.speed??Math.hypot(...velocity25(o)))>cfg.impact){
          p.fall=cfg.fall;p.immune=time+cfg.cooldown;vx=vy=0;shake25=2
        }
        return
      }
    }
  }
  function rejoin(o,cycle){
    // Rebind to the closest current road, including after a streamed graph rebuild.
    let edge,d,best=Infinity
    const bins=cycle?cycleBins86:bins24
    for(let i=(o.x>>7)-1;i<=(o.x>>7)+1;i++)for(let j=(o.y>>7)-1;j<=(o.y>>7)+1;j++)
      for(const {e} of bins.get(i*512+j)||[]){
        const dx=o.x-e.X,dy=o.y-e.Y
        const along=clip24(dx*e.c+dy*e.s,0,e.L)
        const off=dy*e.c-dx*e.s-(e.side||0)
        const cost=Math.hypot(off,along-dx*e.c-dy*e.s)+4*(1-Math.cos(o.a-e.a))
        if(cost<best){best=cost;edge=e;d=along}
      }
    if(edge){
      o.route=[edge];o.d=d;o.previous27=o.path27=null
      if(!cycle)extend24(o)
    }
    o.hold=1.3;o.think=0;o.wait=0;o.loose=false;o.cool15=time+cfg.cooldown
    ;(cycle?cyclists86:cars24).push(o)
  }
  function retireDriver(p){
    const route=passengerRoute40(p.u,p.v,Math.cos(p.h),Math.sin(p.h))
    delete p.vehicle
    people40.push(Object.assign(p,route,{angry:false,prone:0,dir:1,retDir:1,state:'recover',recoverT:0,
      retIdx:route.idx,retS:route.s,retU:route.homeU,retV:route.homeV,
      walkSpeed:1.35,sprint:4.5,pauseT:7,crossCooldown:3,dodgeDur:.75,dodgeT:0}))
  }
  function evade(p,dt){
    let threat=null,soon=Infinity
    function check(o){
      if(Math.abs(o.x-p.u)>55||Math.abs(o.y-p.v)>55||Math.abs(o.z||0)>1.5)return
      const [dx,dy]=velocity25(o)
      for(const b of parts24(o)){
        if(pedSeparate40(p,b)){
          p.evading=.28;p.fall=p.prone=0
        }
        if((p.u-b.x)*dx+(p.v-b.y)*dy<=0)continue
        const t=pedThreat40(p,b,dx,dy,.2)
        if(t&&t<soon){threat={b,dx,dy};soon=t}
      }
    }
    if(!onFoot&&!pilot&&!railTraffic.driver&&!deck19&&!air20&&!player.m.spider)check(player)
    for(const c of cars24)check(c)
    if(threat){
      if(!(p.evading>0)||p.danger!==threat.b||p.retry<=time){
        pedChooseDodge40(p,threat.b,threat.dx,threat.dy)
        p.retry=time+.24;p.danger=threat.b
      }
      p.evading=.32
    }
    if(!(p.evading>0)){p.danger=null;return false}
    if(p.state!=='dodge')p.leapAt=tick13
    p.evading-=dt;p.fall=p.prone=0;p.state='dodge';p.gesture=false
    const heading=Math.atan2(p.dodgeUy,p.dodgeUx),step=dt*6.4
    const rows=nearby(p.u,p.v,12)
    for(const turn of [0,.55,-.55,1.15,-1.15,1.65,-1.65,Math.PI]){
      const h=heading+turn,u=p.u+Math.cos(h)*step,v=p.v+Math.sin(h)*step
      if(!clear(u,v,rows,true)||personAt(u,v,p))continue
      p.u=u;p.v=v;p.h=h;p.phase+=dt*17
      break
    }
    return true
  }
  function chase(p,dt){
    const o=p.vehicle
    p.life-=dt
    if(!stream99.has(p.u,p.v)||Math.hypot(x-p.u,y-p.v)>160)return false
    if(o.destroyed||p.life<=0||p.stuck>4||!active(o)||o!==player&&!remembered.includes(o)&&!local.includes(o)){
      retireDriver(p);return false
    }
    if(evade(p,dt))return true
    if(p.fall>0){fallStep(p,dt);return true}
    p.angry=true;p.gesture=p.life>cfg.anger-cfg.fall-3;p.phase+=dt*12;p.state='run'
    if(p.life>cfg.anger-cfg.fall-cfg.gesture){p.state='idle';return true}
    const d=gap(o,p.u,p.v),rows=nearby(p.u,p.v,14)
    const closing=o===player&&(p.u-o.x)*vx+(p.v-o.y)*vy>.2
    if(!closing&&d<1.08&&stop(o)&&time>=lock&&worldFree(p.u,p.v,true)){
      const pos=o===player?exitPoint(o,rows,p):null
      if(o!==player||pos){
        if(pos){walking(o,pos,true);say('Driver took the vehicle back')}
        remove(o);rejoin(o,p.cycle)
        return false
      }
    }
    const heading=Math.atan2(o.y-p.v,o.x-p.u),step=dt*cfg.chase
    for(const delta of [0,.45,-.45,.95,-.95,1.45,-1.45]){
      const h=heading+delta,u=p.u+step*Math.cos(h),v=p.v+step*Math.sin(h)
      if(!clear(u,v,rows,true)||personAt(u,v,p))continue
      p.u=u;p.v=v;p.h=h
      p.stuck=gap(o,u,v)<d-.003?0:p.stuck+dt
      return true
    }
    p.stuck+=dt;return true
  }
  function step(dt,now){
    time+=dt
    for(const list of [remembered,local])for(const o of list)if(o.coast)coast(o,dt)
    if(door&&time-door.start>=.6){sound15(115,.12,.13);door=null}
    transition=Math.max(0,transition-dt)
    for(let i=local.length-1;i>=0;i--)if(!active(local[i]))releaseSource(local.splice(i,1)[0])
    for(let i=drivers.length-1;i>=0;i--)if(!chase(drivers[i],dt))drivers.splice(i,1)
    if(time>messageUntil&&!notice.hidden)notice.hidden=true
    selection=null
    if(onFoot&&!onFoot.dive){
      const rows=nearby(x,y,38)
      if(!onFoot.launch)hitWalker(rows)
      if(!onFoot.fall&&time>=lock)selection=target(rows)
    }
    const action=onFoot?.dive?(onFoot.dive.open?'':'Deploy parachute'):pilot?.alt>0&&canExit()?'Jump':selection?selection.occupied?'Hijack':'Enter':!onFoot&&canExit()?'Exit':''
    const hide=!action||time<lock
    if(button.hidden!==hide)button.hidden=hide
    const label=delivery.active?({Enter:'Instappen',Exit:'Uitstappen',Hijack:'Overnemen'}[action]||action):action
    if(action&&button.dataset.action!==label){
      button.dataset.action=label
      button.textContent=(action==='Hijack'?'⚡ ':action==='Enter'?'↳ ':'↗ ')+label+(mobile?'':' · F / ↵')
    }
  }
  function drawParked(w,h,z,upper=false){
    for(const o of stored()){
      if(Math.abs(o.x-cam.x)>w/(2*z)+135||Math.abs(o.y-cam.y)>h/(2*z)+135)continue
      if(o.kind){airArt.draw(o,aviation.time,!upper);continue}
      if(upper)continue
      const remaining=o.tipped?Math.max(0,1-(last-o.tipped.time)/360)**2:0
      const pose=remaining?rackBikePose(o,o.tipped,-remaining):o
      g.save();g.translate(pose.x,pose.y);g.rotate(pose.a)
      if(o.tipped)drawFallenBike(g,o,o.tipped.side,1-remaining)
      else if(o.m.spider)spider.parked(o)
      else drawRig24(g,o)
      g.restore()
    }
  }
  function drawDoor(b,side,hinge,angle){
    g.save();g.translate(b.x,b.y);g.rotate(b.a)
    g.translate(hinge,side*b.B/2);g.rotate(-side*angle*1.12)
    g.fillStyle=b.postVan?'#e92237':b.m.paint[b.color];g.fillRect(-.93,-.075,.93,.15)
    g.fillStyle='#192e43';g.fillRect(-.83,-.025,.62,.06);g.restore()
  }
  function paint(){
    if(door)drawDoor(door.o,door.side,driverSide(door.o)+.35,Math.sin(Math.PI*(time-door.start)/.6))
    if(selection){
      const b=selection.shape
      g.save();g.translate(b.x,b.y);g.rotate(b.a)
      g.strokeStyle=selection.occupied?'#ffb456db':'#86f9e3cf';g.lineWidth=2/zoom
      g.beginPath();g.roundRect(-b.L/2-.13,-b.B/2-.13,b.L+.26,b.B+.26,.25);g.stroke();g.restore()
    }
  }
  function drawDrivers(){
    if(door?.entering&&time-door.start<.174)pedDraw40(door.walker)
    for(const p of drivers)pedDraw40(p)
  }
  function parkedCollision(o,impact=false){
    for(const list of [remembered,local])for(const b of list){
      if(b.m?.spider)continue
      if(!active(b))continue
      const hit=contact24(o,body(b))
      if(hit){
        if(b.m?.bike){
          if(impact)tipBike(b,vx,vy)
          else if(cars24.includes(o))tipBike(b,o.speed*Math.cos(o.a),o.speed*Math.sin(o.a))
          continue
        }
        if(impact){
          const speed=vx*hit.i+vy*hit.j
          carBody.damage(o,speed,hit.i,hit.j,hit.Q.x,hit.Q.y,.77,0,hit.P)
          carBody.damage(b,speed,-hit.i,-hit.j,hit.P.x,hit.P.y,.65,0,hit.Q)
        }
        return true
      }
    }
    return false
  }
  return {passengerPath,drawDoor,doorSound:open=>open?sound15(255,.045,.055):sound15(115,.12,.13),
    passengerExit:(o,hinge)=>exitPoint(o,nearby(o.x,o.y,20),null,hinge),resumeFoot(){player.destroyed=true;walking(player,[x,y])},look,riderLook,drawDrivers,separatePeople,walkTarget,repairTarget,destroyCar,drawEjection,leftCars:()=>remembered.concat(local),get steppingOut(){return !!onFoot?.launch||door&&!door.entering&&door.walker===onFoot&&time-door.start<.15&&onFoot.state==='idle'},interact,step,move,paint,drawParked,yieldTo,parkedCollision,leaveFoot,releaseSource,
    parkMission(o){o.empty=true;remembered.push(o)},
    removeMission(o){
      if(door?.o===o)door=null
      if(selection?.o===o)selection=null
      remove(o)
    },worldFree,nearby,clear,
    get transition(){return transition>0},get occupied(){return remembered.length+local.length}}
})()
