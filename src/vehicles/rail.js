// OSM route distances are independent of the streamed road graph. Only nearby
// consists are expanded into individual vehicles, crossing equipment and audio.
const railTraffic=(()=>{
  const {services,crossings}=/*@data services*/null
  const gates=crossings.map(([u,v,a,w,tram,spread])=>({u,v,a,w,tram,spread,c:Math.cos(a),s:Math.sin(a),arm:0,until:0}))
  const fleetR=[],visible=[],nearGates=[],stations=[],poles=[]
  const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  let clock=0,localX=Infinity,localY=Infinity,localRange=0
  function lower(values,d){
    let a=0,b=values.length
    while(a<b){const m=(a+b)>>1;if(values[m]<d)a=m+1;else b=m}
    return a
  }
  function at(r,d){
    const j=clamp(lower(r.dist,d),1,r.line.length-1)
    const p=r.line[j-1],q=r.line[j],f=clamp((d-r.dist[j-1])/(r.dist[j]-r.dist[j-1]),0,1)
    return {x:p[0]+(q[0]-p[0])*f,y:p[1]+(q[1]-p[1])*f,a:Math.atan2(q[1]-p[1],q[0]-p[0]),level:q[2]}
  }
  const furniture=new Map(),stops=[]
  function indexItem(o){
    const k=(o.x>>8)*4096+(o.y>>8)
    if(!furniture.has(k))furniture.set(k,[])
    furniture.get(k).push(o)
  }
  const poleCells=new Set()
  for(const [i,r] of services.entries()){
    r.dist=[0]
    for(let j=1;j<r.line.length;j++)r.dist.push(r.dist[j-1]+distance(r.line[j-1],r.line[j]))
    r.L=r.dist.at(-1)
    r.end=r.L-r.halts.at(-1)[0]<300
    r.begin=r.halts[0][0]<300
    r.gateD=r.gates.map(g=>g[0])
    for(const [d,name] of r.halts){
      const p={...at(r,d),name,tram:r.tram}
      indexItem(p)
      if(!stops.some(s=>s.name===name&&s.tram===p.tram))stops.push(p)
    }
    for(let d=18;d<r.L;d+=r.tram?42:60){
      const o=at(r,d),k=(o.x>>4)*8192+(o.y>>4)
      if(o.level||poleCells.has(k))continue
      poleCells.add(k);indexItem({...o,tram:r.tram})
    }
    const count=r.tram?7:1
    for(let j=0;j<count;j++)add(r,i,j,count,r.tram?'tram':r.name==='L.66'||r.name==='L'?'local':i%3?'intercity':'double')
    if(['IC-01','L.66','L-02'].includes(r.name))add(r,i,0,1,'freight')
  }
  function add(r,i,j,count,kind){
    const freight=kind==='freight',tram=r.tram
    const n=tram?5:freight?17:kind==='local'?3:6
    const pitch=tram?6.4:freight?16:24,len=n*pitch
    const max=tram?18:freight?25:kind==='local'?33:42
    const d=len+((j+(freight?.81:.15+rnd(i*79)*.56))/count)*(r.L-len)
    const o={r,kind,freight,n,pitch,len,d,max,speed:max*.7,wait:0,
      slot:j,night:tram?j<=1:freight||i%4===0,peak:tram&&j===6,
      brake:tram?1.55:freight?.58:.93,acc:tram?1.22:freight?.36:.75}
    prepare(o)
    fleetR.push(o)
  }
  function prepare(o){
    const {r,len}=o
    o.stops=o.freight?[]:r.halts.map(([d])=>clamp(d+len/2,len,r.L))
    o.next=lower(o.stops,o.d+1)
    o.head=at(r,o.d)
  }
  // Pair terminal services by their actual platform ends and opposite destinations.
  for(const r of services){
    r.back=services.find(q=>q!==r&&q.name===r.name&&q.tram===r.tram&&
      distance(r.line.at(-1),q.line[0])<400&&distance(r.line[0],q.line.at(-1))<400)
  }
  // Match shared rails by their directed OSM segments, never by screen
  // proximity. Adjacent platforms and grade-separated lines remain independent.
  const tracks=new Map()
  for(const r of services){
    r.shared=[]
    for(let i=1;i<r.line.length;i++){
      const key=r.line[i-1].join(',')+'>'+r.line[i].join(',')
      if(!tracks.has(key))tracks.set(key,[])
      tracks.get(key).push([r,i])
    }
  }
  for(const group of tracks.values())if(group.length>1){
    for(const [r,i] of group)for(const [q,j] of group){
      if(q===r)continue
      r.shared.push({q,start:r.dist[i-1],end:r.dist[i],offset:r.dist[i]-q.dist[j]})
    }
  }
  tracks.clear()
  function clearance(o,r,d){
    let gap=Infinity
    for(const other of fleetR){
      if(other===o||other.parked)continue
      if(other.r===r){
        if(other.d>d)gap=Math.min(gap,other.d-other.len-d)
        continue
      }
      if(Math.abs(other.head.x-o.head.x)>2000||Math.abs(other.head.y-o.head.y)>2000)continue
      for(const section of r.shared){
        if(section.q!==other.r||section.end<d||section.start>d+1700)continue
        const front=other.d+section.offset
        if(front>d&&front>=section.start&&front-other.len<=section.end)
          gap=Math.min(gap,Math.max(section.start,front-other.len)-d)
      }
    }
    return gap
  }
  function refresh(radius){
    if(Math.hypot(x-localX,y-localY)<80&&radius<=localRange)return
    localX=x;localY=y;localRange=radius+30
    const R=localRange+180
    nearGates.length=stations.length=poles.length=0
    for(const g of gates)if(Math.abs(g.u-x)<R&&Math.abs(g.v-y)<R)nearGates.push(g)
    for(let i=(x-R)>>8;i<=((x+R)>>8);i++)for(let j=(y-R)>>8;j<=((y+R)>>8);j++)
      for(const o of furniture.get(i*4096+j)||[])(o.name?stations:poles).push(o)
  }
  let driver=null,assist=true,served=0,missed=0,mode=''
  function take(o){
    driver=o;served=missed=0;mode=''
    if(o){
      o.parked=false
      o.wait=Math.min(o.wait,8)
    }
  }
  function target(o){
    return o.stops[o.next]??o.r.L
  }
  function follow(){
    const o=driver,p=at(o.r,o.d-o.pitch*.38)
    x=p.x;y=p.y;a=p.a
    vx=Math.cos(a)*o.speed;vy=Math.sin(a)*o.speed
  }
  function drive(o,dt){
    const r=o.r
    if(o.wait>0){
      o.wait=Math.max(0,o.wait-dt)
      mode='Doors open'
      return
    }
    if(o.d>=r.L-.01){
      mode='End of route'
      if(r.back&&!o.freight&&clearance(o,r.back,0)>o.len+35){
        o.r=r.back;o.d=o.len;prepare(o);cam.snap=true
        while(o.stops[o.next]<=o.d+1)o.next++
        mode='Ready'
      }
      return
    }
    const power=held('gas')||keys.w||keys.ArrowUp
    const brake=held('brake')||keys.s||keys.ArrowDown
    const emergency=held('drift')||keys[' ']
    const change=emergency?-2*o.brake:brake?-o.brake:power?o.acc:-.055
    mode=emergency?'Emergency':brake?'Braking':power?'Power':o.speed>.1?'Coasting':'Ready'
    const gap=target(o)-o.d,clear=Math.max(0,clearance(o,r,o.d)-(r.tram?7:22))
    const limit=Math.min(clear,assist?Math.max(0,gap):r.L-o.d)
    const safe=Math.sqrt(2*o.brake*Math.max(0,limit))
    const speed=clamp(o.speed+change*dt,0,o.max)
    if(speed>safe)mode=clear<=limit?'Signal hold':'Auto brake'
    o.speed=Math.min(speed,safe)
    const nextD=Math.min(r.L,o.d+Math.min(limit,o.speed*dt))
    // Keep the train and camera together at a streaming boundary. Rolling
    // back only the camera lets the consist run ahead into unloaded chunks.
    const cab=at(r,nextD-o.pitch*.38)
    if(!stream99.has(cab.x,cab.y)){
      o.speed=0;mode='Waiting for track'
      return
    }
    o.d=nextD
    const left=target(o)-o.d
    const platform=o.next<o.stops.length
    if(platform&&left<-(r.tram?5:12)){
      missed++;o.next++
    }else if(platform&&((assist||o.d>=r.L-.01)&&Math.abs(left)<.04||o.speed<.12&&Math.abs(left)<(r.tram?5:12))){
      o.speed=0;o.next++;served++;o.wait=r.tram?7:10
      mode='Doors open'
    }
    if(o.d>=r.L-.01){o.d=r.L;o.speed=0}
    o.head=at(r,o.d)
  }
  function advance(o,dt){
    if(o===driver)return drive(o,dt)
    const r=o.r
    if(o.wait>0){o.wait=Math.max(0,o.wait-dt);return}
    if(o.d>=r.L-.01){
      if(r.back&&!o.freight){
        if(clearance(o,r.back,0)<o.len+35)return
        o.r=r.back;o.d=o.len;o.speed=r.end?0:o.max*.7
      }else{
        // Recycle at the extract edge only when neither end is visible.
        if(Math.hypot(o.head.x-x,o.head.y-y)<localRange+o.len||
           Math.hypot(r.line[0][0]-x,r.line[0][1]-y)<localRange+o.len)return
        if(clearance(o,r,0)<o.len+35)return
        o.d=o.len;o.speed=r.begin?0:o.max*.7
      }
      prepare(o);return
    }
    const stop=o.stops[o.next]??r.L,remaining=stop-o.d
    const clear=Math.max(0,clearance(o,r,o.d)-(r.tram?7:22))
    let want=Math.min(o.max,Math.sqrt(Math.max(0,2*o.brake*Math.min(remaining,clear))))
    const ahead=at(r,o.d+(r.tram?32:90))
    const bend=Math.abs(Math.sin(ahead.a-o.head.a))
    if(bend>.09)want=Math.min(want,Math.sqrt((r.tram?35:90)/bend))
    // Look ahead along the actual track, including on curves.
    if(r.tram&&Math.hypot(o.head.x-x,o.head.y-y)<260){
      for(const car of driver?cars24:[player,...cars24]){
        if(car.m.spider||Math.abs(car.z)>1.65||o.head.level)continue
        const dx=car.x-o.head.x,dy=car.y-o.head.y
        if(Math.abs(dx)>95||Math.abs(dy)>95)continue
        const c=Math.cos(o.head.a),s=Math.sin(o.head.a),gap=dx*c+dy*s
        if(gap>0&&Math.abs(dx*s-dy*c)<car.B/2+1.15){
          want=Math.min(want,Math.sqrt(Math.max(0,gap-car.L/2-3)*5))
          if(gap<35)bell(o,4)
        }
      }
    }
    o.speed+=clamp(want-o.speed,-dt*(r.tram&&want<o.speed-2?2.5:o.brake),dt*o.acc)
    if(o.speed*dt>clear)o.speed=clear/dt
    o.d=Math.min(stop,o.d+o.speed*dt)
    if(stop-o.d<.03){
      o.d=stop;o.speed=0;o.next++
      o.wait=o.d>=r.L-.01?38:r.tram?13:27
    }
    o.head=at(r,o.d)
  }
  function protect(o){
    const r=o.r
    for(let i=lower(r.gateD,o.d-o.len-9);i<r.gates.length;i++){
      const [d,id]=r.gates[i],g=gates[id],gap=d-o.d
      if(gap>1100)break
      if(gap>0&&(o.wait>0||o.stops[o.next]<d-3))continue
      const seconds=g.tram?7:24
      if(gap<=Math.max(14,Math.min(o.max*seconds,o.speed*seconds+o.acc*seconds*seconds/2)))
        g.until=clock+(g.tram?1:3)
    }
  }
  function expand(o,radius){
    const {r,d,n,pitch}=o
    if(Math.hypot(o.head.x-x,o.head.y-y)>radius+o.len)return
    for(let i=0;i<n;i++){
      const mid=d-(i+.5)*pitch,p=at(r,mid)
      if(p.level<0&&o!==driver||Math.hypot(p.x-x,p.y-y)>radius+22)continue
      const front=at(r,mid+pitch*.35),rear=at(r,mid-pitch*.35)
      p.a=Math.atan2(front.y-rear.y,front.x-rear.x)
      visible.push({...p,o,i,L:pitch-(r.tram?.13:.55),B:r.tram?2.3:2.88,z:p.level?6:0})
    }
  }
  function step(dt,w,h,z){
    clock+=dt;visible.length=0
    const radius=Math.max(330,Math.hypot(w,h)/(2*z)+35)
    refresh(radius)
    const hour=weather40.minutes/60,night=hour<5||hour>=23,rush=hour>=7&&hour<9||hour>=16&&hour<19
    for(const o of fleetR){
      const enabled=night?o.night:!o.peak||rush
      const close=Math.hypot(o.head.x-x,o.head.y-y)<radius+o.len+130
      if(!close&&o!==driver)o.parked=!enabled
      if(o.parked)continue
      const waiting=o.wait
      advance(o,dt)
      if(!o.wait)o.exchanged=null
      if(close&&waiting>0&&!o.wait&&o.r.tram)bell(o,3)
      protect(o);expand(o,radius)
    }
    for(const gate of nearGates){
      const active=gate.until>clock
      gate.arm=clamp(gate.arm+dt*(active?.16:-.28),0,1)
      if(active&&!gate.tram&&gate.arm<1)bell(gate,1.3)
    }
    if(driver)follow()
    sound()
  }
  function speedLimit(o){
    let limit=Infinity
    for(const p of nearGates){
      if(p.until<=clock&&p.arm<=0||Math.abs(o.z)>1.6)continue
      const dx=p.u-o.x,dy=p.v-o.y
      if(Math.abs(dx)>130||Math.abs(dy)>130)continue
      const dot=Math.cos(o.a)*p.c+Math.sin(o.a)*p.s
      if(Math.abs(dot)<.62||Math.abs(dx*p.s-dy*p.c)>p.w/2+1.2)continue
      const gap=(dx*p.c+dy*p.s)*Math.sign(dot)-p.spread-5-o.L/2
      if(gap>=-1.5)limit=Math.min(limit,Math.sqrt(Math.max(0,gap)*2*(o.m.brake||5)*.62))
    }
    return limit
  }
  function contacts(){
    if(!driver&&!player.m.spider&&!air20&&!sink&&!deck19){
      for(const gate of nearGates){
        if(gate.tram||gate.arm<.8||gate.broken>clock)continue
        for(const sign of [-1,1]){
          const reach=sign*(gate.spread+4),side=sign*gate.w*.25
          const bar={x:gate.u+reach*gate.c+side*gate.s,y:gate.v+reach*gate.s-side*gate.c,
            a:gate.a,L:.25,B:gate.w*.55,z:0}
          if(!contact24(player,bar))continue
          gate.broken=clock+45
          const speed=Math.hypot(vx,vy)
          vx*=.76;vy*=.76
          effects25(bar.x,bar.y,Math.max(4,speed),'metal')
          break
        }
      }
    }
    const actors=driver?cars24:[player,...cars24]
    for(const car of actors){
      if(car.m.spider||car===player&&(air20||sink||deck19)||Math.abs(car.z)>1.5)continue
      for(const coach of visible){
        if(coach.level||Math.abs(coach.x-car.x)>35||Math.abs(coach.y-car.y)>35)continue
        const hit=contact24(car,coach)
        if(!hit)continue
        // The rail vehicle keeps its trajectory. The impact body is disposable.
        bounce25(car,{...coach,m:{mass:coach.o.r.tram?42000:350000},speed:coach.o.speed},hit)
        break
      }
    }
  }

  function rect(x,y,w,h,color,r=0){
    g.fillStyle=color
    if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
    else g.fillRect(x,y,w,h)
  }
  function disk(x,y,r,color){
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  function coach(p,z){
    const {o,i,L,B}=p,tram=o.r.tram,engine=o.freight&&!i,last=i===o.n-1
    const l=L/2,b=B/2
    g.save();g.translate(p.x,p.y);g.rotate(p.a)
    rect(-l+.35,-b+.65,L,B,'#10172279',.34)
    if(i)rect(l-.2,-b*.77,1.3,1.54*b,'#242a2d',.13)
    rect(-l,-b,L,B,'#192832',.32)
    if(o.freight&&!engine){
      const colors=['#994135','#466a87','#da9440','#336e60','#c0c6b8','#833a2e']
      const color=colors[(i*7+o.slot)%colors.length]
      if(i%5===0){
        rect(-l+.4,-b+.12,L-.8,B-.24,'#aaaead',1.18)
        rect(-l+1,-.72,L-2,.5,'#e1e3dc',.2)
        for(const s of [-1,1])rect(s*l*.61,-b+.1,.33,B-.2,'#655b54')
        disk(0,0,.42,'#4d5152')
      }else{
        rect(-l+.4,-b+.13,L-.8,B-.26,color,.09)
        if(z>3)for(let k=-l+.68;k<l-.48;k+=.57)rect(k,-b+.22,.15,B-.44,'#191a2438')
        rect(-l+.5,-b+.13,L-1,.16,'#ffffff70')
      }
    }else{
      const body=engine?'#285376':tram?'#f2eee0':'#d8dfe0'
      const stripe=tram?'#f6bf22':o.kind==='double'?'#225789':o.kind==='local'?'#ad3941':'#2772a0'
      rect(-l+.09,-b+.07,L-.18,B-.14,body,.3)
      for(const s of [-1,1]){
        rect(-l+.32,s*(b-.21)-.09,L-.64,.18,stripe)
        for(let k=-l+.8;k<l-1.1;k+=tram?1.12:1.55)
          rect(k,s*(b-.35)-.11,tram?.84:1.25,.22,weather40.look.nightness>.4?'#ffe89a':'#253f51')
        if(!engine)for(const d of tram?[0]:[-l+2,l-2]){
          const open=o.wait>1&&o.wait<(tram?12:26)
          rect(d-.56,s*(b-.23)-.19,1.12,.38,open?'#191f24':stripe)
          if(open&&s===1)rect(d-.55,b,1.1,.23,'#ffe68b')
        }
      }
      rect(-l+.75,-b+.5,L-1.5,B-1,engine?'#546773':'#abb5ba',.16)
      const vents=tram?[0]:[-l*.5,0,l*.5]
      for(const u of vents){
        rect(u-.83,-.53,1.66,1.06,'#7c898f',.12)
        for(let k=-.65;k<=.66;k+=.26)rect(u+k,-.41,.1,.82,'#414d54')
      }
      if(engine||i===1||!tram&&i===o.n-2){
        const u=tram?-1.5:2.1
        g.beginPath();g.moveTo(u-1,0);g.lineTo(u,-.58);g.lineTo(u+1,0);g.lineTo(u,.58);g.closePath()
        g.strokeStyle='#322e2f';g.lineWidth=.14;g.stroke()
        rect(u-.07,-.92,.14,1.84,'#be663d')
      }
      if(!i||last){
        const s=i?-1:1
        rect(s*(l-.52)-.38,-b+.21,.76,B-.42,'#132b38',.23)
        rect(s*(l-.18)-.12,-b+.34,.24,B-.68,'#ffb900')
        for(const h of [-1,1])disk(s*(l-.12),h*b*.66,.14,i?'#ff3a25':'#fffee0')
        if(!i&&weather40.look.nightness>.25){
          const beam=g.createLinearGradient(l,0,l+23,0)
          beam.addColorStop(0,'#fffada9c');beam.addColorStop(1,'#ffedab00')
          poly([[l,-.8],[l+23,-5],[l+23,5],[l,.8]],beam)
        }
      }
    }
    if(last&&o.freight)for(const h of [-1,1])disk(-l+.15,h*.83,.14,'#ff3321')
    g.restore()
  }
  function equipment(w,h,z){
    const rx=w/(2*z)+10,ry=h/(2*z)+10
    for(const p of poles){
      if(Math.abs(p.x-x)>rx||Math.abs(p.y-y)>ry||z<3)continue
      const side=p.tram?2.45:3.3
      const u=p.x-side*Math.sin(p.a),v=p.y+side*Math.cos(p.a)
      if(stream99.pavedQ(u,v))continue
      line(u,v,u+3,v+4,'#13253261',.22)
      disk(u,v,.28,'#425056');disk(u,v,.16,'#aab0a6')
      line(u,v,p.x,p.y,'#303a3bab',.105)
    }
    for(const p of stations){
      if(Math.abs(p.x-x)>rx||Math.abs(p.y-y)>ry||p.level<0)continue
      g.save();g.translate(p.x,p.y);g.rotate(p.a)
      const d=p.tram?2.2:3.3
      rect(-.28,d-.28,.56,.56,'#243740')
      rect(-.21,d-.21,.42,.42,p.tram?'#ffbd12':'#519cdb')
      if(z>4){
        g.translate(0,d);g.rotate(cam.a+Math.PI/2-p.a);g.scale(1/z,1/z)
        g.font='bold 11px system-ui';g.textAlign='center'
        const w=g.measureText(p.name).width+14
        rect(-w/2,-25,w,17,p.tram?'#ffe077':'#175086',4)
        g.fillStyle=p.tram?'#1f2831':'white';g.fillText(p.name,0,-13)
      }
      g.restore()
    }
    for(const gate of nearGates){
      const {u,v,a,w,spread,arm,tram}=gate
      if(Math.abs(u-x)>rx||Math.abs(v-y)>ry)continue
      g.save();g.translate(u,v);g.rotate(a)
      for(let j=0;j<2;j++){
        g.save();g.translate(-spread-4,w/2+.38)
        rect(-.44,-.45,.88,.9,'#292d32',.12)
        rect(-.18,-.34,.36,.68,'#dadbd2')
        if(!tram&&!(gate.broken>clock)){
          g.save();g.scale(1,clamp((arm-.28)/.72,.05,1))
          const span=w*.53+.4
          rect(-.12,-span,.24,span,'#f9eee2')
          for(let d=.4;d<span;d+=.86)rect(-.12,-d,.24,.4,'#dc3023')
          g.restore()
        }
        for(const s of [-1,1]){
          const lit=(gate.until>clock||arm>0)&&s===(Math.floor(clock*3)%2?1:-1)
          disk(-.36,s*.23,.24,'#121921')
          if(lit)disk(-.36,s*.23,.52,'#ff301775')
          disk(-.36,s*.23,.17,lit?'#ff3928':'#72282b')
        }
        g.restore();g.rotate(Math.PI)
      }
      g.restore()
    }
  }
  function paint(upper,w,h,z){
    for(const p of visible){
      if((p.level>0)!==upper||Math.abs(p.x-x)>w/(2*z)+18||Math.abs(p.y-y)>h/(2*z)+18)continue
      coach(p,z)
    }
    if(!upper)equipment(w,h,z)
  }

  let clips,roll
  function bell(o,interval){
    if(!o.r&&Math.hypot(o.u-x,o.v-y)>85||!clips?.bell||muted||clock<o.nextBell)return
    const p=o.head||o,d=Math.hypot((p.u??p.x)-x,(p.v??p.y)-y)
    if(d>85)return
    o.nextBell=clock+interval
    const {ctx,master}=audio,src=ctx.createBufferSource(),gain=ctx.createGain()
    src.buffer=clips.bell;src.playbackRate.value=o.r?1.1:.82
    gain.gain.value=.45*(1-d/85);src.connect(gain);gain.connect(master);src.start()
  }
  function sound(){
    if(!audio||audio.ctx.state!=='running')return
    const {ctx,master}=audio
    if(!clips){
      clips={}
      for(const [name,encoded] of Object.entries({bell:'@@asset:rail-bell.wav@@',roll:'@@asset:rail-roll.wav@@'}))
        ctx.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)
          .then(buffer=>clips[name]=buffer).catch(()=>console.warn('Rail audio unavailable',name))
    }
    let nearest,d=155
    for(const p of visible){
      const gap=Math.hypot(p.x-x,p.y-y)
      if(gap<d&&p.o.speed>.2){nearest=p;d=gap}
    }
    if(!nearest||muted||!clips.roll){
      if(roll){roll.gain.gain.setTargetAtTime(0,ctx.currentTime,.06);roll.source.stop(ctx.currentTime+.35);roll=null}
      return
    }
    if(!roll){
      const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
      source.buffer=clips.roll;source.loop=true;gain.gain.value=0
      source.connect(gain);gain.connect(pan);pan.connect(master);source.start()
      roll={source,gain,pan}
    }
    const t=ctx.currentTime,v=nearest.o.speed
    roll.source.playbackRate.setTargetAtTime(.54+v*.021,t,.09)
    roll.pan.pan.setTargetAtTime(clamp(((nearest.y-y)*Math.cos(cam.a)-(nearest.x-x)*Math.sin(cam.a))/Math.max(14,d),-1,1),t,.08)
    roll.gain.gain.setTargetAtTime((nearest.o.r.tram?.23:.55)*Math.min(1,v/9)*(1-d/155)**2,t,.08)
  }
  const color=o=>o.r.tram?'#ffdf40':o.freight?'#f78751':'#77e4ff'
  function map(q,px,py,z,caption){
    q.save()
    for(const r of services){
      if(!r.path){
        r.path=new Path2D()
        for(const [u,v] of r.line)r.path.lineTo(u,v)
      }
      q.save();q.translate(px(0),py(0));q.scale(z,z)
      q.strokeStyle=r.tram?'#e7bb46':'#78b0c9'
      q.lineWidth=1.6/z;q.stroke(r.path);q.restore()
    }
    for(const p of stops){
      const u=px(p.x),v=py(p.y)
      q.fillStyle='#132232';q.strokeStyle=p.tram?'#ffe272':'#a9dcff';q.lineWidth=1.5
      q.beginPath();q.arc(u,v,z>.04?4:2.4,0,Math.PI*2);q.fill();q.stroke()
      if(z>.08)caption(p.name,u,v-14,false)
    }
    for(const o of fleetR)if(!o.parked){
      q.save();q.translate(px(o.head.x),py(o.head.y));q.rotate(o.head.a)
      q.beginPath();q.moveTo(9,0);q.lineTo(-6,-6);q.lineTo(-6,6);q.closePath()
      q.fillStyle=color(o);q.fill();q.strokeStyle='#101e2b';q.lineWidth=1.5;q.stroke()
      q.restore()
    }
    q.restore()
  }
  function pick(u,v,radius){
    let best
    for(const p of stops){
      const d=Math.hypot(p.x-u,p.y-v)
      if(d<radius){best={...p,street:''};radius=d}
    }
    for(const o of fleetR){
      const d=Math.hypot(o.head.x-u,o.head.y-v)
      if(!o.parked&&d<radius){
        radius=d
        const next=o.r.halts[o.next]?.[1]
        best={message:(o.freight?'Freight':o.r.tram?'Kusttram':o.r.name)+' · '+Math.round(o.speed*3.6)+' km/h'+
          (!o.freight&&next?' · Next stop '+next:'')}
      }
    }
    return best
  }
  function mini(scale){
    g.save()
    for(const p of visible){
      g.fillStyle=color(p.o)
      g.beginPath()
      g.arc((p.x-x)*scale,(p.y-y)*scale,p.i?1.5:3,0,Math.PI*2);g.fill()
    }
    g.restore()
  }
  function pause(){
    if(roll){roll.source.stop();roll=null}
  }
  return {stops,step,paint,contacts,speedLimit,mini,map,pick,pause,get nearby(){return visible},
    get driver(){return driver},available:()=>fleetR.filter(o=>!o.parked&&o.r.L-o.d>5),
    take,follow,ring:()=>driver&&bell(driver,.75),
    snapshot(){
      if(!driver)return null
      return {unit:fleetR.indexOf(driver),route:services.indexOf(driver.r),kind:driver.kind,
        d:driver.d,x:driver.head.x,y:driver.head.y,assist}
    },
    restore(record){
      const {unit,route,kind,d}=record
      if(!Number.isInteger(unit)||!Number.isInteger(route)||!Number.isFinite(d))return
      const o=fleetR[unit],r=services[route]
      if(!o||!r||o.kind!==kind||r.name!==o.r.name||d<o.len||d>r.L)return
      const p=at(r,d)
      if(!Number.isFinite(record.x)||!Number.isFinite(record.y)||Math.hypot(p.x-record.x,p.y-record.y)>2)return
      Object.assign(o,{r,d,speed:0,wait:0})
      prepare(o)
      assist=record.assist!==false
      return o
    },
    get assist(){return assist},set assist(value){assist=value},
    instruments(){
      const o=driver,i=o.next-Number(o.wait>0)
      return {mode,served,missed,name:!o.freight&&o.r.halts[i]?.[1]||'Route end',
        distance:target(o)-o.d,braking:o.speed**2/(2*o.brake)}
    }}
})()
