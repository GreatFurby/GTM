// Delivery plans retain world metres and GPS node indices, never streamed objects.
const deliveryRoute=(()=>{
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const offset=(p,d,s=0)=>({x:p.x+d*Math.cos(p.a)-s*Math.sin(p.a),y:p.y+d*Math.sin(p.a)+s*Math.cos(p.a)})
  const directory=(/*@data post-offices*/null).map(([id,x,y,name])=>({id,x,y,name}))
  function offices(){
    const sites=new Map(directory.map(p=>[p.id,p]))
    for(const pack of stream99.region.values())for(const p of pack.postOffices||[])
      if(stream99.covers(p.x,p.y))sites.set(p.id,p)
    return [...sites.values()].sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))
  }
  function surroundings(site,radius,preview){
    const buildings=[],doors=[],roads=[],seen=new Set()
    function accept(type,id,t,p){
        const key=type+id
        if(seen.has(key))return
        seen.add(key)
        if(t.entrance&&!/^(no|exit|emergency|service)$/.test(t.entrance))doors.push({x:p[0][0],y:p[0][1]})
        if(t.building&&p.length>3){
          const q={x:0,y:0,p,id,t}
          for(let i=1;i<p.length;i++){q.x+=p[i][0]/(p.length-1);q.y+=p[i][1]/(p.length-1)}
          if(dist(site,q)<radius)buildings.push(q)
        }
        if(t.highway&&/^(residential|unclassified|living_street|service|tertiary|secondary|primary|road)$/.test(t.highway))
          roads.push({p,t})
      }
    const area={buildings,doors,roads}
    if(preview)return stream99.previewRows(site.x,site.y,radius,accept,preview).then(()=>area)
    for(const k of stream99.regionIds(site.x,site.y,radius))
      for(const row of stream99.tile(k)?.raw||[])accept(...row)
    return area
  }
  function project(p,u,v){
    const dx=v[0]-u[0],dy=v[1]-u[1]
    const f=clip24(((p.x-u[0])*dx+(p.y-u[1])*dy)/(dx*dx+dy*dy||1),0,1)
    return {x:u[0]+f*dx,y:u[1]+f*dy}
  }
  function frontage(building,road,area){
    if(!building.p){
      const nearby=area.doors.filter(p=>dist(p,building)<8).sort((a,b)=>dist(a,building)-dist(b,building))
      return [...nearby,building]
    }
    const options=[]
    for(let i=1;i<building.p.length;i++){
      const u=building.p[i-1],v=building.p[i]
      const points=[project(road,u,v),{x:(u[0]+v[0])/2,y:(u[1]+v[1])/2}]
      for(const p of area.doors)if(dist(project(p,u,v),p)<.65)points.push({...p,mapped:true})
      for(const p of points){
        const d=dist(p,road)
        if(d<2)continue
        const q={x:p.x+(road.x-p.x)*1.15/d,y:p.y+(road.y-p.y)*1.15/d}
        if(!inside(building.p,q.x,q.y))options.push({...q,score:d-(p.mapped?100:0)})
      }
    }
    return options.sort((a,b)=>a.score-b.score)
  }
  function street(site,area){
    const p=streetGPS.nearest(site.x,site.y,80)
    if(!p||p.level>4)return
    const c=streetGPS.coords
    p.a=Math.atan2(c[2*p.to+1]-c[2*p.from+1],c[2*p.to]-c[2*p.from])
    let best=5,tags
    for(const {p:path,t} of area.roads)for(let i=1;i<path.length;i++){
      const d=dist(p,project(p,path[i-1],path[i]))
      if(d<best){best=d;tags=t}
    }
    if(!tags||tags.bridge==='yes'||tags.tunnel==='yes'||tags.access==='private'||tags.junction==='roundabout')return
    if(p.level===4&&(tags.highway!=='primary'||parseFloat(tags.maxspeed)>50))return
    p.width=parseFloat(tags.width)||({service:5,tertiary:9,primary:10,secondary:10,living_street:6}[tags.highway]||7)
    p.limit=Math.max(0,parseFloat(tags.maxspeed)||0)
    return p
  }
  function open(p){
    return streetLife.worldFree(p.x,p.y,true)&&free28(p.x,p.y,.58)&&
      !parkedNear74(p.x,p.y,5).some(o=>pedPointInCar40(p.x,p.y,o,.35))
  }
  function walkable(a,b){
    const n=Math.ceil(dist(a,b)/.55)
    for(let i=0;i<=n;i++){
      const f=i/(n||1)
      if(!open({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}))return false
    }
    return true
  }
  // Keep the entire delivery zone outside the painted bay and away from
  // the unloading zone, even when the van parks off centre.
  const interactionRadius=1.55
  function separate(p,bay,rear=offset(bay,-3.85)){
    return !pedPointInCar40(p.x,p.y,{...bay,L:6.7,B:2.64},interactionRadius+1)&&
      dist(p,rear)>2*interactionRadius+.5
  }
  // Run once at the van, with the same body, fences and parked vehicles as
  // walking. A distant map outline alone cannot establish pedestrian access.
  function handoff(site,van,rear,alternate=null){
    const from={x,y},door=site.door,road=site.road
    const radius=Math.min(90,Math.max(dist(from,door),dist(from,road))+10)
    const rows=streetLife.nearby(x,y,radius).filter(({occupied})=>!occupied)
    const clear=p=>streetLife.clear(p.x,p.y,rows,true)
    function path(a,b){
      const n=Math.max(1,Math.ceil(dist(a,b)/.32))
      for(let i=1;i<=n;i++){
        const f=i/n
        if(!clear({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}))return false
      }
      return true
    }
    const via=[from]
    for(const sign of [-1,1]){
      const side=offset(van,-3.85,sign*1.85)
      if(path(from,side)){
        via.push(side)
        const nose=offset(van,3.8,sign*1.85)
        if(path(side,nose))via.push(nose)
      }
    }
    const reachable=p=>clear(p)&&via.some(a=>path(a,p))
    const suitable=p=>separate(p,site.park)&&separate(p,van,rear)&&dist(p,from)>2*interactionRadius
    const tryDoor=!alternate&&suitable(door)
    if(tryDoor&&reachable(door))return door
    for(const d of [0,-4,4]){
      const curb=offset(road,d)
      if(reachable(curb))via.push(curb)
    }
    if(tryDoor&&reachable(door))return door
    // Walk outward from the frontage toward the road, stopping at the gate
    // or pavement on the house side. Never place the marker in the lane.
    const length=dist(door,road)
    for(let d=alternate?2:1;d<length;d+=1){
      const t=d/length
      const base={x:door.x+(road.x-door.x)*t,y:door.y+(road.y-door.y)*t,a:road.a}
      for(const delta of [0,1.8,-1.8]){
        const p=offset(base,delta)
        if(alternate&&dist(p,alternate)<1.6)continue
        if(dist(p,road)<road.width/2+.25||!suitable(p)||inTraffic(p))continue
        if(reachable(p))return p
      }
    }
  }
  function inTraffic(p){
    for(const e of clearGrid28.get((p.x>>6)*512+(p.y>>6))||[]){
      if(!e.street)continue
      const u=p.x-e.u,v=p.y-e.v,f=clip24((u*e.dx+v*e.dy)/e.L,0,1)
      if(Math.hypot(u-f*e.dx,v-f*e.dy)<e.r-.15)return true
    }
    return false
  }
  function bay(road,other,live,area,office,door){
    for(const d of [0,7,-7,14,-14,21,-21,28,-28])for(const side of road.one?[road.one]:[1,-1]){
      const p={...offset(road,d,side*(road.width/2+1.38)),a:road.a+(side<0?Math.PI:0)}
      if(other&&dist(other,p)<7)continue
      if(office?pedPointInCar40(door.x,door.y,{...p,L:6.25,B:2.35},.65):!separate(door,p))continue
      const lane=streetGPS.nearest(p.x,p.y,road.width/2+2)
      if(!lane||lane.distance<road.width/2+1)continue
      const shape={...p,L:6.25,B:2.35,z:0}
      const rear=offset(p,-3.95)
      if(live){
        if(office&&dist({x,y},p)<4)continue
        if(obstacle24(shape,true)||!open(rear)||!open(offset(p,1.3,-1.65)))continue
        if(streetLife.nearby(p.x,p.y,10).some(({shape:b})=>parts24(b).some(q=>overlap24(q,shape))))continue
      }
      let clear=true
      for(const u of [-3,0,3])for(const v of [-1.08,1.08]){
        const q=offset(p,u,v)
        if((live&&(!open(q)||stream99.pavedQ(q.x,q.y)||inTraffic(q)))||
          (!live&&area.buildings.some(b=>dist(b,q)<60&&inside(b.p,q.x,q.y))))clear=false
      }
      if(clear)return p
    }
    // A residential stop can also be made at the curb on a quiet street.
    if(!office&&road.level<=2){
      const p={...offset(road,0,(road.one||1)*Math.max(0,road.width/2-1.25)),a:road.a+(road.one<0?Math.PI:0)}
      if(!separate(door,p))return
      if(!live||!obstacle24({...p,L:6,B:2.2},true)&&open(offset(p,-4)))return p
    }
  }
  function stop(site,area,office=false,live=false){
    if(!office)return approach(site,site,street(site,area),area,false,live)
    const building=area.buildings.find(o=>o.id===site.id)||area.buildings.find(o=>inside(o.p,site.x,site.y))||site
    const front=live&&nearBuildings(200).map(p=>postOffices.front(p)).find(r=>r?.id===site.id)
    const probes=[]
    if(front){
      const [x,y]=front.at(0,1.15)
      probes.push({x,y})
    }
    probes.push(site)
    // The centroid of a large or concave branch may face a service lane.
    for(const [x,y] of building.p||[])probes.push({x,y})
    const tried=[]
    for(const probe of probes){
      const road=street(probe,area)
      if(!road||tried.some(p=>dist(p,road)<5))continue
      tried.push(road)
      const result=approach(site,building,road,area,true,live,front&&probes[0])
      if(result)return result
      if(tried.length>=10)break
    }
  }
  function approach(site,building,road,area,office,live,entry){
    if(!road)return
    const doors=frontage(building,road,area)
    if(entry)doors.splice(doors.filter(p=>p.score<0).length,0,entry)
    const door=doors.find(q=>dist(q,road)<55&&(!live||walkable(q,road)||office&&
      [-6,6,-12,12].some(d=>walkable(q,offset(road,d)))))
    if(!door)return
    let park=bay(road,null,live,area,office,door)
    if(office&&!park){
      for(const d of [22,-22,42,-42]){
        const side=street(offset(road,d),area)
        if(!side||dist(door,side)>55)continue
        park=bay(side,null,live,area,true,door)
        if(park)break
      }
    }
    if(!park)return
    let arrival=office?bay(road,park,live,area,true,door):park
    if(office&&!arrival){
      for(const d of [15,-15,30,-30,45,-45]){
        const side=street(offset(road,d),area)
        if(!side||dist(door,side)>60)continue
        arrival=bay(side,park,live,area,true,door)
        if(arrival)break
      }
    }
    if(!arrival)return
    return {id:site.id,x:site.x,y:site.y,door,road,park,arrival,checked:live}
  }
  function resolve(site,office){
    const area=surroundings(site,115)
    const b=office?site:area.buildings.find(q=>q.id===site.id)
    return b&&stop(b,area,office,true)
  }
  function residential(b){
    return !b.t.shop&&!b.t.amenity&&!b.t.office&&
      /^(house|apartments|residential|terrace|detached|semidetached_house|bungalow)$/.test(b.t.building)
  }
  // An unloaded building may acquire a fence when its detailed scenery loads.
  // Find another reachable frontage on the same local round if necessary.
  function replacement(site,stops){
    const area=surroundings(site,275)
    const candidates=area.buildings.filter(b=>residential(b)&&stream99.has(b.x,b.y)&&
      stops.every(q=>q.id!==b.id&&dist(q,b)>24)).sort((a,b)=>dist(site,a)-dist(site,b))
    for(const b of candidates.slice(0,30)){
      const q=stop(b,area,false,true)
      if(!q)continue
      const edges=streetGPS.route(q.road,site.road)
      if(edges?.length&&edges.reduce((s,e)=>s+e.L,0)<350&&streetGPS.route(site.road,q.road)?.length)return q
    }
  }
  function roadside(pond,lastRoad){
    const anchors=[{x:pond.u,y:pond.v}]
    if(lastRoad&&stream99.has(lastRoad[0],lastRoad[1]))anchors.push({x:lastRoad[0],y:lastRoad[1]})
    for(const point of anchors){
      const area=surroundings(point,120),road=street(point,area)
      if(!road)continue
      const spot=bay(road,null,true,area,true,point)
      if(spot)return [spot.x,spot.y,spot.a]
    }
    return anchors.length>1?lastRoad:pond.spot
  }
  async function prepare(site,active){
    const road=streetGPS.nearest(site.x,site.y,80)
    if(!road||road.level>4)return
    if(dist(road,{x,y})>9&&!streetGPS.route({...road,delivery:true})?.length)return
    const local=plan(site)
    if(local||!active())return local
    const area=await surroundings(site,1550,active)
    if(active())return plan(site,area)
  }
  // Target in-game cruising speeds by GPS road level, in km/h.
  const pace=[40,40,45,55,65,80]
  const recoverySeconds=45,stopSeconds=15,turnSeconds=2.5
  function plan(site,area=surroundings(site,1250)){
    if(!area.buildings.length)return
    const home=stop(site,area,true,stream99.has(site.x,site.y))
    if(!home||dist(home.road,{x,y})>9&&!streetGPS.route({...home.road,delivery:true})?.length)return
    const pool=area.buildings.filter(b=>residential(b)&&dist(b,home)>240)
    for(const b of pool)b.variety=Math.random()*80
    const stops=[]
    let prev=home,seconds=0,metres=0
    while(stops.length<5){
      // Rank by straight-line distance first, then compare actual GPS legs.
      const target=600+Math.random()*300
      const candidates=[]
      for(const b of pool){
        const d=dist(prev,b)
        if(d<330||d>1750||stops.some(q=>dist(b,q)<220))continue
        candidates.push({b,score:Math.abs(d-target*.77)+b.variety})
      }
      candidates.sort((a,b)=>a.score-b.score)
      let best
      for(const {b} of candidates.slice(0,55)){
        const q=stop(b,area,false,stream99.has(b.x,b.y))
        if(!q)continue
        const edges=streetGPS.route({...q.road,delivery:true},prev.road)
        if(!edges?.length)continue
        const length=edges.reduce((s,e)=>s+e.L,0)
        if(length>1800||length<400)continue
        const score=Math.abs(target-length)
        if(!best||score<best.score)best={q,score,edges}
        if(score<140)break
      }
      if(!best)return
      const {q,edges}=best
      for(const [i,e] of edges.entries()){
        const speed=Math.min(i===edges.length-1&&q.road.limit||90,pace[e.level]||pace[0])
        metres+=e.L
        seconds+=e.L*3.6/speed
        if(i&&Math.abs(wrap24(e.a-edges[i-1].a))>.7)seconds+=turnSeconds
      }
      // Parking, handling and walking at the normal 10 km/h pace.
      seconds+=stopSeconds+(dist(q.park,q.door)*2+9)*3.6/10
      stops.push(q);prev=q
    }
    if(stops.length===5&&streetGPS.route(home.road,prev.road)?.length)
      return {home,stops,metres,limit:Math.ceil((seconds+recoverySeconds)/5)*5}
  }
  return {interactionRadius,separate,handoff,offices,plan,prepare,resolve,replacement,offset,dist,open,roadside,walkable}
})()
