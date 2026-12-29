// Station coordinates stay available to GPS outside the streamed detail window.
const fuel=(()=>{
  let sites=[],clock=0,enabled=true,offer=null,filling=null,noticeUntil=0,checking=false
  const states=new Map()
  try{enabled=localStorage.getItem('ss-fuel')!=='off'}catch{}
  const car=()=>!onFoot&&!pilot&&!railTraffic.driver&&carBody.eligible(player)&&!player.destroyed
  const empty=()=>enabled&&car()&&player.fuel<=0
  function burn(o,speed,gas,dt){
    if(!enabled||!car()||bench||!o.m.fuel)return
    const m=o.m
    const minutes=m.monster?18:m.category===2?75:m.category===1||m.bus?53:m.i===6?30:m.i===5||m.cabrio?36:53
    // Reference pace is normal cruising with occasional acceleration.
    const load=Math.min(1.7,speed*3.6/Math.min(80,m.max*.7))
    const rate=(gas?.44:0)+load*.76
    if(rate&&!filling&&o.fuel>0){
      o.fuel=Math.max(0,o.fuel-dt*m.fuel*rate/(60*minutes))
      if(!o.fuel){tone(false);say('Out of fuel')}
    }
  }
  function ui(tag,id){
    const b=document.createElement(tag);b.id=id;document.body.append(b);return b
  }
  const route=ui('button','fuelGPS'),button=ui('button','fuelFill'),note=ui('div','fuelNotice')
  route.title='GPS to nearest fuel station';route.setAttribute('aria-label',route.title)
  route.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 21h13M5 21V4q0-1 1-1h7q1 0 1 1v17M5 10h9m0 3h2q2 0 2 2v2a2 2 0 0 0 4 0V8l-4-4M22 10h-3V6"/></svg>'
  button.hidden=note.hidden=route.hidden=true
  function say(s){note.hidden=false;note.textContent=s;noticeUntil=clock+3}
  function hud(size){
    route.hidden=!!(bench||race52.running||pilot||railTraffic.driver)
    route.style.right=(insetX+5)+'px';route.style.top=(insetY+size-41)+'px'
    route.classList.toggle('low',!!(enabled&&car()&&player.fuel/player.m.fuel<.15))
  }
  const working=id=>!states.get(id)?.pumps.every(p=>p.broken)
  route.onclick=async()=>{
    route.blur();if(race52.running)return
    await streetGPS.ready
    const sorted=fuelIndex.filter(p=>working(p[2])).sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y))
    for(const [u,v,id] of sorted.slice(0,6)){
      const p=states.get(id)
      if(Math.hypot((p?.x??u)-x,(p?.y??v)-y)<16)return say('You are at the fuel station')
      const goal=streetGPS.nearest(p?.x??u,p?.y??v,180)
      if(!goal)continue
      goal.name='Fuel station'
      const error=race52.navigate(goal)
      if(!error)return say('GPS · Fuel station')
      if(error.includes('already'))return say('Fuel station nearby')
    }
    say('No connected road to a nearby station')
  }
  function markers(q,px,py,w,h,mini=false){
    q.save()
    for(const [u,v,id] of fuelIndex){
      const site=states.get(id),X=px(site?.x??u),Y=py(site?.y??v)
      if(X<0||Y<0||X>w||Y>h||!working(id))continue
      q.save();q.translate(mini?X-w/2:X,mini?Y-h/2:Y)
      q.fillStyle='#063c37';q.strokeStyle='#7bf4cc';q.lineWidth=1.3
      q.beginPath();q.roundRect(-8,-8,16,16,4);q.fill();q.stroke()
      q.fillStyle='#a1ffe0';q.fillRect(-5,-5,7,10);q.fillRect(-6,4,9,1)
      q.fillStyle='#15423b';q.fillRect(-4,-4,5,3)
      q.beginPath();q.moveTo(2,0);q.lineTo(3,0);q.lineTo(3,4);q.lineTo(5,4);q.lineTo(5,-2);q.lineTo(3,-4);q.stroke();q.restore()
    }
    q.restore()
  }
  function gauge(){
    if(!car()||!enabled)return
    const t=player.fuel/player.m.fuel
    g.fillStyle='#374955';g.fillRect(-31,75,62,5)
    g.fillStyle=t<.15?'#ff4a38':'#6de5be';g.fillRect(-31,75,62*t,5)
    g.font='bold 11px sans-serif';g.fillText('E',-38,77);g.fillText('F',38,77)
  }
  function menu(){
    $('fuelMode').textContent='Fuel consumption · '+(enabled?'on':'off')
    $('fillTank').disabled=!car()||player.fuel>=player.m.fuel
  }
  $('fuelMode').onclick=()=>{
    enabled=!enabled;filling=null
    try{localStorage.setItem('ss-fuel',enabled?'on':'off')}catch{}
    menu()
  }
  $('fillTank').onclick=()=>{if(car())player.fuel=player.m.fuel;filling=null;menu()}
  function tone(done){
    if(!audio||muted)return
    const {ctx,master}=audio,t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain()
    osc.type=done?'sine':'triangle';osc.frequency.value=done?950:88
    osc.frequency.exponentialRampToValueAtTime(done?240:69,t+.12)
    gain.gain.setValueAtTime(done?.09:.048,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
    osc.connect(gain);gain.connect(master);osc.start();osc.stop(t+.17)
    osc.onended=()=>{osc.disconnect();gain.disconnect()}
  }
  function refuel(){
    button.blur();unlockSound()
    if(!offer||!car())return
    if(filling){
      if(filling.time<1)filling=null
      else if(filling.time<filling.end){filling.cancelled=true;filling.end=filling.time}
      return
    }
    const start=player.fuel,capacity=player.m.fuel
    filling={pump:offer,vehicle:player,start,time:0,next:1,
      end:1+Math.max(1,28*(1-start/capacity))}
  }
  function pumpDistance(p){
    // Use the powered vehicle body, so a long trailer cannot refuel the cab.
    const c=Math.cos(a),s=Math.sin(a),u=p.x-x,v=p.y-y
    return Math.hypot(Math.max(0,Math.abs(u*c+v*s)-player.L/2),
      Math.max(0,Math.abs(v*c-u*s)-player.B/2))
  }
  button.onclick=refuel
  addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='g'&&!e.repeat&&!e.ctrlKey&&!button.hidden&&!document.querySelector('dialog[open]'))refuel()
  })
  function include(pumps){
    // Include new scenery and multipolygon stations not in the offline lookup.
    for(const {q:[u,v,,id]} of pumps){
      if(!fuelIndex.some(([X,Y,key])=>key===id||Math.hypot(X-u,Y-v)<24))fuelIndex.push([u,v,id])
    }
  }
  function point(s,u,v){
    return {x:s.x+u*s.c-v*s.sn,y:s.y+u*s.sn+v*s.c,a:s.a,z:0}
  }
  function layout([X,Y,id]){
    let best=Infinity,angle=0,main=false,edge=0
    const roads=nearRoads(300).filter(r=>!r.hiddenQ&&!r.bridgeR&&!r.lowerT&&r.l17<X+100&&r.r17>X-100&&r.t17<Y+100&&r.b17>Y-100)
    for(const r of roads)for(let j=1;j<r.p.length;j++){
      const [u,v]=r.p[j-1],du=r.p[j][0]-u,dv=r.p[j][1]-v
      const t=clip24(((X-u)*du+(Y-v)*dv)/(du*du+dv*dv||1),0,1)
      const d=Math.hypot(X-u-du*t,Y-v-dv*t)
      if(r.w>=10&&d<80)main=true
      if(d<best){best=d;edge=r.w/2+(r.w>=6&&r.w<=10?2.2:.85);angle=Math.atan2(dv,du)+((Y-v)*du<(X-u)*dv?Math.PI:0)}
    }
    const s={id,a:angle,c:Math.cos(angle),sn:Math.sin(angle),seed:Math.abs(id),posts:new Set(),pumps:[],visitors:[],people:[]}
    // Project each street segment into station axes once. Include narrow
    // service roads, round joins and the curb or sidewalk beside the asphalt.
    const streets=[]
    for(const r of roads)for(let i=1;i<r.p.length;i++){
      const [u,v]=r.p[i-1],[U,V]=r.p[i]
      const dx=(U-u)/2,dy=(V-v)/2
      streets.push({x:u+dx,y:v+dy,du:dx*s.c+dy*s.sn,dv:dy*s.c-dx*s.sn,
        margin:r.w/2+(r.w>=6&&r.w<=10?2.2:.85)})
    }
    function free(o,L,B){
      const b={...o,L,B}
      if(obstacle24(b)||stream99.nearTrack(o.x,o.y,B*.51)||npcWetM(o.x,o.y,nearFields(300)))return false
      for(const {x,y,du,dv,margin} of streets){
        const dx=x-o.x,dy=y-o.y,u=dx*s.c+dy*s.sn,v=dy*s.c-dx*s.sn
        const l=L/2+margin,w=B/2+margin
        // Separating axes of the padded rectangle and the segment.
        if(Math.abs(u)>l+Math.abs(du)||Math.abs(v)>w+Math.abs(dv))continue
        if(Math.abs(u*dv-v*du)<=l*Math.abs(dv)+w*Math.abs(du))return false
      }
      return true
    }
    checking=true
    try{
      const sizes=main?[[23,15],[15,12],[10,9],[7,6],[4,2]]:[[15,12],[10,9],[7,6],[4,2]]
      for(const [L,B] of sizes){
        for(const v of [0,edge+B/2+.1-best,5,-5,10,-10,15,-15,20,-20])for(const u of [0,5,-5,10,-10,16,-16,21,-21]){
          s.x=X+s.c*u-s.sn*v;s.y=Y+s.sn*u+s.c*v
          if(Math.hypot(u,v)>23||!free(s,L,B))continue
          s.L=L;s.B=B;s.style=L===23?0:L===15?1:L===10?2:3
          s.rural=L>=10&&!main&&s.seed%3===0
          const n=L===23?3:L===15?2:1
          for(let j=0;j<n;j++)for(const side of L>=10?[-1,1]:[0]){
            const U=(j-(n-1)/2)*7+side*1.35
            s.pumps.push({...point(s,U,0),u:U,L:1.04,B:.89})
          }
          for(const k of [1,-1]){
            const shop=point(s,0,k*(B/2+3.4))
            if(L>=9&&free(shop,8,6)){s.shop={...shop,L:8,B:6,k};break}
          }
          s.sign=point(s,-L/2+.64,-B/2+.65)
          s.next=clock+1
          if(s.shop){
            s.people.push({look:parkLook69(),phase:0})
            if(s.L>=15)s.people.push({look:parkLook69(),phase:3})
          }
          return s
        }
      }
      return null
    }finally{checking=false}
  }
  function occupies(o){
    if(!o.parkingKey?.startsWith('bay:')||moved74.has(o))return false
    return sites.some(s=>Math.abs(s.x-o.x)<26&&Math.abs(s.y-o.y)<26&&
      (overlap24(o,s)||s.shop&&overlap24(o,s.shop)))
  }
  function hit(o){
    if(checking)return
    for(const s of sites){
      if(Math.abs(s.x-o.x)>28||Math.abs(s.y-o.y)>28)continue
      for(const p of s.pumps){
        if(p.broken)continue
        const h=overlap24(o,p)
        if(h)return [-h.i,-h.j,p.x,p.y,{s,p}]
      }
      if(s.L>=10&&!s.collapse)for(const k of [-1,1]){
        if(s.posts.has(k))continue
        const post=point(s,k*(s.L/2-1),0)
        const h=overlap24(o,{...post,L:.52,B:.52})
        if(h)return [-h.i,-h.j,post.x,post.y,{s,k}]
      }
      if(!s.shop||s.ruin)continue
      const h=overlap24(o,s.shop)
      if(h)return [-h.i,-h.j,s.shop.x,s.shop.y]
    }
  }
  // Only actual driving contacts count. Placement and path probes also call hit().
  function strike(n){
    if(!n[4]?.s||!car())return
    const impact=-(vx*n[0]+vy*n[1])
    const {s,p,k}=n[4]
    if(impact<12)return
    s.panic=clock+9
    if(p)ignite(p,.22)
    else{
      s.posts.add(k)
      if(s.posts.size===2||impact>16){
        s.collapse=clock
        for(const pump of s.pumps)ignite(pump,.18+Math.hypot(pump.x-n[2],pump.y-n[3])*.062)
      }
    }
  }
  function prune(keep){
    for(const [key,s] of states)if(!keep.includes(Math.floor(s.x/500)+'_'+Math.floor(s.y/500))){
      clearVisitors(s);states.delete(key)
    }
  }
  function ignite(p,delay){
    if(!p.broken){p.broken=true;p.fuse=delay}
  }
  function blast(o){
    for(const s of sites){
      const dist=p=>Math.hypot(o.x-p.x,o.y-p.y)
      for(const p of s.pumps)if(dist(p)<(o.m?.i===12?18:8))ignite(p,.28+dist(p)*.096)
      if(dist(s.sign)<10)s.down=true
      if(s.shop&&dist(s.shop)<11)s.ruin=true
      if(dist(s)<22)s.panic=clock+9
    }
  }
  function crashSite(s,dt){
    const driving=car()&&!air20&&!deck19&&!sink
    const speed=Math.hypot(vx,vy)
    if(driving&&Math.hypot(x-s.sign.x,y-s.sign.y)<player.B/2+.55&&speed>3)s.down=true
    for(const p of s.pumps){
      if(p.broken){
        if(p.fuse!=null&&(p.fuse-=dt)<=0){
          p.fuse=null;p.exploded=clock
          const origin={...p,m:fleet[1],color:6,L:4,B:2,pumpBlast:true}
          carBlast.start(origin);carBody.blast(origin);blast(origin)
          if(!s.collapse)s.collapse=clock
        }
        continue
      }
      if(!driving)continue
      const d=pumpDistance(p)
      if(speed<1.1&&d<=6.5&&(!offer||d<pumpDistance(offer)))offer=p
    }
  }
  function clearVisitors(s){
    for(const o of s.visitors)if(!o.detached){moved74.delete(o);alarms74.delete(o)}
    s.visitors.length=0;s.open=false
  }
  function visit(s,dt){
    if(s.L<10)return
    if(s.shop){
      const k=s.shop.k
      for(const [j,p] of s.people.entries()){
        const t=clock*.65+j*3.14+s.seed%9
        const u=(j?1:-1)*(2.2+1.6*Math.cos(t)),v=k*(s.B/2-.63)
        const dest=point(s,u,v)
        if(!p.u){p.u=dest.x;p.v=dest.y}
        const d=Math.hypot(p.u-x,p.v-y)
        const flee=s.panic>clock||d<player.B/2+1.25
        const h=flee?Math.atan2(p.v-y,p.u-x):Math.atan2(dest.y-p.v,dest.x-p.u)
        const speed=flee?4:Math.min(1.25,Math.hypot(dest.x-p.u,dest.y-p.v)*5)
        const X=p.u+Math.cos(h)*speed*dt,Y=p.v+Math.sin(h)*speed*dt
        if(!obstacle24({x:X,y:Y,z:0,L:.5,B:.5,a:h})){p.u=X;p.v=Y}
        p.h=h;p.phase+=speed*dt*5;p.state=flee?'run':speed>.22?'walk':'idle'
      }
    }
    if(!s.panic&&clock>=s.next&&!s.collapse&&!s.visitors.length){
      s.round=(s.round||0)+1
      const model=s.L===23&&s.round%3===0?12:s.round%4===0?8:[1,2,4,0][s.round%4]
      const lane=(s.shop?.k||1)*(s.L===23?3.7:2.86)
      const start=-s.L/2-1,stop=model===12?6:-1
      s.next=clock+12
      const o=Object.assign(make24(fleet[model],s.seed%6,0,0,s.a),{parked74:true,ux:0,uy:0,lane,start,stop,u:start,stationAlpha:0})
      function place(u){Object.assign(o,point(s,u,lane));hitch(o,true)}
      for(let u=start;u<=-start;u+=1){
        place(u)
        if(parts24(o).some(p=>obstacle24(p)||stream99.nearTrack(p.x,p.y))||contact24(o,player)||
          parkedNear74(o.x,o.y,22).some(b=>contact24(o,b)))return
      }
      place(start)
      o.look=parkLook69();s.visitors.push(o);moved74.add(o)
    }
    if(s.panic<clock)s.panic=0
    for(const o of s.visitors){
      if(!moved74.has(o)||o.destroyed||o.empty||o.claimed||Math.hypot(o.ux,o.uy)>.01){
        delete o.stationAlpha;o.detached=true;clearVisitors(s);s.next=clock+18;break
      }
      if(s.panic)o.depart=true
      if(o.u<o.stop||o.depart){
        const u=Math.min(o.depart?-o.start+(o.tail?14:0):o.stop,o.u+dt*(s.panic?6:2.7))
        const old={x:o.x,y:o.y}
        Object.assign(o,point(s,u,o.lane));hitch(o,true)
        if(contact24(o,player)||cars24.some(b=>contact24(o,b))||parkedNear74(o.x,o.y,18).some(b=>b!==o&&contact24(o,b))){
          Object.assign(o,old);hitch(o,true);o.speed=0;continue
        }
        o.u=u;o.speed=2.7
        o.stationAlpha=clip24(Math.min(u-o.start,-o.start+(o.tail?14:0)-u)/2,0,1)
        if(o.u===o.stop){o.arrived=clock;o.speed=0;o.fuel=o.m.fuel*.36}
        if(o.depart&&o.u>=-o.start+(o.tail?14:0)){clearVisitors(s);s.next=clock+12;break}
      }else{
        const t=clock-o.arrived
        o.fuel=Math.min(o.m.fuel,o.fuel+dt*o.m.fuel*.16)
        if(t>17){o.depart=true;continue}
        const k=Math.sign(o.lane),end=s.shop?s.B/2+.63:Math.abs(o.lane)+1.2
        const progress=clip24(Math.min(t-4,17-t)/3,0,1)
        const v=o.lane-k*1.35+k*(end-Math.abs(o.lane)+1.35)*progress
        const pos=point(s,o.stop+1+Math.sin(progress*Math.PI)*1.85,v)
        o.person={u:pos.x,v:pos.y,h:s.a+k*(t<4||t>14?-1:1)*Math.PI/2,look:o.look,phase:clock*9,state:progress>0&&progress<1?'walk':'idle'}
        if(s.shop&&progress===1)o.person=null
        s.open=!!s.shop&&(t>6&&t<8||t>13&&t<15)
      }
    }
  }
  let lastX=Infinity,lastY=Infinity,refresh=0
  function step(dt,high,elapsed=dt){
    clock+=dt;offer=null
    if(clock>noticeUntil)note.hidden=true
    if(high){
      for(const s of sites)clearVisitors(s)
      sites=[];lastX=Infinity;filling=null;button.hidden=true;return
    }
    if(Math.hypot(x-lastX,y-lastY)>32||clock>refresh){
      lastX=x;lastY=y;refresh=clock+2
      const nearby=[]
      for(const row of fuelIndex){
        const [u,v,id]=row
        if(Math.hypot(u-x,v-y)>175||!stream99.has(u,v))continue
        let s=states.get(id)
        if(!s){s=layout(row);if(s)states.set(id,s)}
        if(s)nearby.push(s)
      }
      for(const s of sites)if(!nearby.includes(s))clearVisitors(s)
      sites=nearby
    }
    for(const s of sites){crashSite(s,dt);visit(s,dt)}
    if(!car()||race52.running||!enabled||air20||deck19||sink)offer=null
    if(filling){
      const f=filling
      if(!offer||f.vehicle!==player||f.pump.broken||pumpDistance(f.pump)>6.5)filling=null
      else{
        offer=f.pump
        f.time+=elapsed
        if(f.time>=1&&f.time<f.end){
          const capacity=player.m.fuel,duration=Math.max(1,28*(1-f.start/capacity))
          player.fuel=f.start+(capacity-f.start)*(f.time-1)/duration
          if(f.time>=f.next){tone(false);f.next=f.time+.14}
        }else if(f.time>=f.end&&!f.disconnected){
          if(!f.cancelled)player.fuel=player.m.fuel
          f.disconnected=true;tone(true)
        }
        if(f.time>=f.end+1){
          if(!f.cancelled)say('Tank full')
          filling=null
        }
      }
    }
    if(!filling&&player.fuel>=player.m.fuel)offer=null
    button.hidden=!offer
    if(offer){
      const f=filling
      button.textContent=!f?'Refuel'+(mobile?'':' · G'):f.time<1?'Connecting…':
        f.disconnected?'Disconnecting…':'Stop · '+Math.floor(100*player.fuel/player.m.fuel)+'%'
    }
  }
  function paint(upper){
    for(const s of sites){
      if(Math.hypot(s.x-cam.x,s.y-cam.y)>Math.hypot(innerWidth,innerHeight)/(2*zoom)+34)continue
      if(!upper){
        fuelArt.ground(s,clock)
        function customer(p){
          if(!p?.u||Math.hypot(p.u-x,p.v-y)<1.15)return
          if(s.visitors.some(b=>pedPointInCar40(p.u,p.v,b,.17))||cars24.some(b=>pedPointInCar40(p.u,p.v,b,.2)))return
          pedDraw40(p)
        }
        for(const p of s.people)customer(p)
        for(const o of s.visitors)if(!o.depart){
          customer(o.person)
          if(o.arrived&&clock-o.arrived<4){
            const p=s.pumps.reduce((a,b)=>Math.hypot(b.x-o.x,b.y-o.y)<Math.hypot(a.x-o.x,a.y-o.y)?b:a)
            g.beginPath();g.moveTo(p.x,p.y);g.quadraticCurveTo(o.x,o.y+1,o.x,o.y)
            g.strokeStyle='#142024';g.lineWidth=.093;g.stroke()
          }
        }
      }else fuelArt.roof(s,clock)
    }
    if(upper&&filling){
      const {pump:p,time,end}=filling
      const side=Math.sign((p.y-y)*Math.cos(a)-(p.x-x)*Math.sin(a))||1
      const port=point({x,y,c:Math.cos(a),sn:Math.sin(a)},-Math.min(1.3,player.L*.26),side*player.B*.48)
      const t=clip24(Math.min(time,end+1-time),0,1),k=t*t*(3-2*t)
      const U=p.x+(port.x-p.x)*k,V=p.y+(port.y-p.y)*k
      g.save();g.beginPath();g.moveTo(p.x,p.y)
      g.quadraticCurveTo((p.x+U)/2+.85*k,(p.y+V)/2+.9*k,U,V)
      g.strokeStyle='#0c1319';g.lineWidth=.11;g.stroke()
      g.strokeStyle='#56616a';g.lineWidth=.026;g.stroke()
      g.translate(U,V);g.rotate(Math.atan2(port.y-p.y,port.x-p.x))
      g.fillStyle='#192327';g.fillRect(-.29,-.083,.34,.166)
      g.fillStyle='#59c998';g.fillRect(-.24,-.064,.16,.128)
      g.restore()
    }
  }
  return {strike,include,occupies,burn,empty,step,hit,paint,blast,prune,menu,hud,gauge,markers,get sites(){return sites},get time(){return clock}}
})()
