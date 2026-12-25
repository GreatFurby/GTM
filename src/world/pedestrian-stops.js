// Short diversions preserve the walker's original path and position along it.
function walkClear40(u,v,X,Y){
  const n=Math.ceil(Math.hypot(X-u,Y-v)/.55)
  for(let i=1;i<=n;i++){
    const a=u+(X-u)*i/n,b=v+(Y-v)*i/n
    if(!pedFree40(a,b,.3)||stream99.pavedQ(a,b))return false
  }
  return true
}
function seatChoice40(o){
  if(o.age<(o.trySeat||0))return
  o.trySeat=o.age+1.6
  for(const b of streetSeats.nearby){
    if(b.broken||Math.hypot(b.x-o.u,b.y-o.v)>4.8||
       people40.some(p=>p.seat===b)||parkWalkers69.some(p=>p.seat===b))continue
    if(o.f&&!parkFree69(o.f,b.x,b.y))continue
    if(Math.random()>.35||!walkClear40(o.u,o.v,b.x,b.y))continue
    o.seat=b;o.state='approach';o.homeU=o.u;o.homeV=o.v
    o.rest=6+Math.random()*12
    return
  }
}
function diversion40(o,dt){
  const b=o.seat,door=o.door
  if(b?.broken||door&&(door.train.wait<=1||door.train.speed>0)){
    o.state='return';o.seat=o.door=null
  }
  if(o.state==='sit'){
    o.rest-=dt
    if(o.rest<=0){o.state='return';o.seat=null}
    return
  }
  const dest=o.state==='exit'?{x:o.exitU,y:o.exitV}:o.seat||o.door
  const dx=(dest?dest.x:o.homeU)-o.u,dy=(dest?dest.y:o.homeV)-o.v
  const d=Math.hypot(dx,dy),step=Math.min(d,o.walkSpeed*dt)
  if(d>.001){
    o.u+=step*dx/d;o.v+=step*dy/d;o.phase+=step*4.4
    o.h+=pedWrap40(Math.atan2(dy,dx)-o.h)*Math.min(1,dt*10)
  }
  if(d>step+.001)return
  if(o.state==='exit'){o.state='return';return}
  if(o.seat){o.state='sit';o.h=b.heading}
  else if(o.door){
    // Already under the carriage roof. Preserve the passenger for a later stop.
    const queue=door.train.passengers??=[]
    if(queue.length<48)queue.push(o.look)
    return true
  }else{
    o.state='walk';o.trySeat=o.age+30;o.pauseT=8
  }
}

function passengerRoute40(u,v,c,s){
  // Join a reachable sidewalk. At isolated stations follow the platform instead.
  let best,limit=12*12
  for(const road of nearRoads(Math.hypot(x-u,y-v)+25)){
    if(road.fixed||road.lowerT||road.w>13)continue
    if(road.l17>u+21||road.r17<u-21||road.t17>v+21||road.b17<v-21)continue
    for(const side of [-1,1]){
      const lane=side*(road.w/2+.75),path=pedMakePath40(road,lane)
      if(!path)continue
      const p=pedNearest40(path,u,v)
      if(p.d2>=limit||(p.v-v)*c-(p.u-u)*s<-.45)continue
      if(!walkClear40(u,v,p.u,p.v))continue
      limit=p.d2;best={path,road,lane,prefSide:side,idx:p.idx,s:p.s,homeU:p.u,homeV:p.v}
    }
  }
  if(best)return best
  const path=pedMakePath40({p:[[u-30*c,v-30*s],[u+30*c,v+30*s]]},0)
  return {path,idx:0,s:30,homeU:u,homeV:v,platform:true}
}
function exchange40(viewR){
  for(const p of railTraffic.nearby){
    const train=p.o,tram=train.r.tram
    if(train.freight||p.level||p.i%2||train.wait<=2||train.wait>=(tram?12:26)||
       Math.hypot(x-p.x,y-p.y)>viewR+20)continue
    const used=train.exchanged??=new Set()
    if(used.has(p.i))continue
    used.add(p.i)
    const c=Math.cos(p.a),s=Math.sin(p.a),d=tram?0:p.L/2-2
    const X=p.x+d*c,Y=p.y+d*s,b=p.B/2
    const u=X-s*(b+1.35),v=Y+c*(b+1.35)
    const door={x:X-s*(b-.55),y:Y+c*(b-.55),train}
    if(!walkClear40(X-s*b,Y+c*b,u,v))continue
    let nearest,dist=Math.min(9,train.wait-1.6)
    for(const o of people40){
      if(o.state!=='walk'||o.age<3||o.fleeing||(o.v-Y)*c-(o.u-X)*s<b)continue
      const gap=Math.hypot(o.u-door.x,o.v-door.y)
      if(gap<dist&&walkClear40(o.u,o.v,X-s*b,Y+c*b)){nearest=o;dist=gap}
    }
    if(nearest){
      Object.assign(nearest,{door,homeU:nearest.u,homeV:nearest.v,state:'approach'})
    }
    if(people40.length>pedTarget40+18)continue
    const dir=Math.random()<.5?-1:1,route=passengerRoute40(u,v,c,s)
    people40.push({...route,u:door.x,v:door.y,h:p.a+Math.PI/2,dir,
      phase:0,walkSpeed:1.35,sprint:4.5,age:0,state:'exit',exitU:u,exitV:v,
      crossCooldown:5,pauseT:9,dodgeDur:.8,look:train.passengers?.shift()||parkLook69()})
  }
}
