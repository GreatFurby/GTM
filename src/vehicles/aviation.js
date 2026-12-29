// Arrival and departure use the runway's longitudinal coordinate. The
// connecting paths are hand-selected taxi routes on the local aeroway map.
const aviation=(()=>{
  const routes={
    EBOS:{name:'Oostende–Brugge',types:['liner','freight','liner','twin'],speed:72,
      via:[[9701,5700],[9782,5630],[9874,5471],[9844,5335],[9550,5392],[9518,5372],[9500,5324],
        [9468,5331],[9464,5412],[9256,5439],[9229,5625],[8793,5729],[8313,5845],[8294,5854],[8240,5920],[8236,5932],[8237,5958],[8249,6008],[8260,6026],[8276,6035],[8303,6035]],
      tower:[9580,5248],stands:[[9410,5342,1.34,'liner'],[9620,5291,1.34,'twin'],[8533,5689,-.64,'freight'],[8660,5586,-.64,'freight'],[11200,5932,1.77,'liner']]},
    EBKT:{name:'Kortrijk–Wevelgem',types:['executive','twin','trainer'],speed:48,
      via:[[33357,47966],[33393,48039],[33546,47957],[33562,47981],[33586,47969],[33572,47944],
        [33403,48034],[32764,48377],[32385,48575],[32362,48580],[32330,48518]],
      tower:[33806,47883],stands:[[33636,47943,1.08,'executive'],[33492,48019,1.08,'twin'],[33755,47867,1.08,'trainer']]},
    EBFN:{name:'Koksijde',types:['patrol','twin'],speed:58,
      via:[[-4570,18259],[-4607,18350],[-4710,18425],[-4780,18420],[-5140,18302],[-5430,18348],[-5627,18309],[-5775,18251],[-5991,18243],[-6003,18242],[-5997,18278],[-5998,18303],[-5998,18311],[-5998,18303],[-5997,18278],[-6003,18242],[-6010,18241],[-6130,18219],[-6293,18185],[-6754,18018],[-6905,17607],[-6874,17498]],
      tower:[-5871,18142],stands:[[-6430,18328,.12,'patrol'],[-6627,18054,.32,'twin']]},
    EBMO:{name:'Moorsele',types:['trainer','micro'],speed:26,
      via:[[29119,44170],[29134,44160],[29153,44174],[29155,44187],[29112,44242],[28851,44518],[28902,44691],[28876,44708],[28865,44699],[28826,44698],[28789,44705],[28709,44732],[28679,44736],[28654,44733],[28636,44712],[28637,44695],[28659,44663]],
      stands:[[28820,44716,-1.85,'trainer'],[28843,44710,-1.85,'micro']]},
    EBZU:{name:'Zuienkerke',types:['micro','trainer'],speed:19,
      via:[[28308,-592],[28052,-482],[28029,-457],[28022,-436],[28034,-437],[28042,-465],[28047,-478],[28053,-482],[28308,-592],[28294,-709]],
      stands:[[28048,-449,-.35,'micro']]}
  }
  let time=0
  const flights=[],fixed=[],clamp=t=>Math.max(0,Math.min(1,t))
  function taxiPath(points){
    const pts=[points[0]],lengths=[0]
    function push(p){
      const last=pts.at(-1),d=Math.hypot(p[0]-last[0],p[1]-last[1])
      if(d<.01)return
      pts.push(p);lengths.push(lengths.at(-1)+d)
    }
    const closer=([u,v],[x,y])=>{
      const k=Math.min(.35,12/(Math.hypot(u-x,v-y)||1))
      return [u+(x-u)*k,v+(y-v)*k]
    }
    for(let i=1;i<points.length-1;i++){
      const p=points[i],a=closer(p,points[i-1]),b=closer(p,points[i+1])
      for(let j=0;j<=8;j++){
        const t=j/8
        push(a.map((v,k)=>(1-t)**2*v+2*t*(1-t)*p[k]+t*t*b[k]))
      }
    }
    push(points.at(-1))
    return {L:lengths.at(-1),at(d){
      let lo=1,hi=pts.length-1
      while(lo<hi){const m=(lo+hi)>>1;if(lengths[m]<d)lo=m+1;else hi=m}
      const p=pts[lo-1],q=pts[lo],t=clamp((d-lengths[lo-1])/(lengths[lo]-lengths[lo-1]))
      return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,Math.atan2(q[1]-p[1],q[0]-p[0])]
    }}
  }
  for(const f of airports.fields){
    const config=routes[f.code],r=f.runways[0],via=config.via
    Object.assign(f,config)
    const along=([u,v])=>(u-r.start[0])*Math.cos(r.a)+(v-r.start[1])*Math.sin(r.a)
    const gate={EBOS:6,EBKT:3,EBFN:11,EBMO:7,EBZU:3}[f.code]
    const exit=along(via[0])-12,start=along(via.at(-1))+12
    const o={f,r,exit,start,kind:f.types[0],cycle:0,phase:'approach',d:-560,alt:85,speed:f.speed,a:r.a,
      inbound:taxiPath([r.at(exit),...via.slice(0,gate+1)]),
      outbound:taxiPath([...via.slice(gate),r.at(start)]),
      touch:Math.min(310,exit*.24),lift:Math.min(r.L*.58,start+(f.speed**2)/6.7)}
    f.flight=o;flights.push(o)
    for(const [x,y,a,kind] of f.stands)fixed.push({x,y,a,kind,alt:0,parked:true,f})
  }
  function position(o){
    const [u,v]=o.r.at(o.d);o.x=u;o.y=v;o.a=o.r.a
  }
  function blocked(o){
    if(railTraffic.driver||air20||deck19||Math.hypot(x-o.f.x,y-o.f.y)>2300)return false
    const dx=x-o.r.start[0],dy=y-o.r.start[1],s=Math.sin(o.r.a),c=Math.cos(o.r.a)
    const d=dx*c+dy*s
    return d>Math.max(-10,o.d-10)&&d<o.r.L&&Math.abs(dy*c-dx*s)<o.r.width/2+2
  }
  function resetFlight(o){
    o.kind=o.f.types[++o.cycle%o.f.types.length]
    o.phase='approach';o.d=-3400;o.alt=390;o.speed=o.f.speed;position(o)
  }
  function advance(o,dt){
    const {r,f,phase}=o
    if(phase==='service'){
      o.wait-=dt
      if(o.wait<=0){o.phase='taxi out';o.d=0}
      return
    }
    if(phase==='taxi in'||phase==='taxi out'){
      const incoming=phase==='taxi in',route=incoming?o.inbound:o.outbound
      o.speed=Math.min(f.small?6:11,Math.max(2,Math.sqrt((route.L-o.d)*2)))
      o.d=Math.min(route.L,o.d+dt*o.speed)
      const [u,v,heading]=route.at(o.d);o.x=u;o.y=v
      o.a+=Math.atan2(Math.sin(heading-o.a),Math.cos(heading-o.a))*Math.min(1,dt*3)
      if(o.d>=route.L){
        o.speed=0
        if(incoming){o.phase='service';o.wait=38}
        else{o.phase='line up';o.d=o.start}
      }
      return
    }
    if(phase==='line up'){
      const da=Math.atan2(Math.sin(r.a-o.a),Math.cos(r.a-o.a))
      o.a+=Math.sign(da)*Math.min(Math.abs(da),dt*.6)
      if(Math.abs(da)<.02)o.phase='takeoff'
      return
    }
    if(phase==='approach'){
      o.d+=dt*o.speed;o.alt=Math.max(0,(o.touch-o.d)*.105)
      if(o.alt<45&&blocked(o)){o.phase='go around';return}
      if(o.alt===0){o.phase='rollout';o.smoke=time}
    }else if(phase==='rollout'){
      const k=clamp((o.exit-o.d)/(o.exit-o.touch))
      o.speed=Math.sqrt(36+(f.speed*f.speed-36)*k)
      o.d+=dt*o.speed
      if(o.d>=o.exit){o.phase='taxi in';o.d=0;return}
    }else if(phase==='takeoff'){
      o.speed+=dt*f.speed*f.speed/(2*(o.lift-o.start))
      o.d+=dt*o.speed
      if(o.d>=o.lift)o.phase='climb'
    }else{
      o.speed=Math.min(o.speed+dt*2,f.speed*1.6);o.d+=dt*o.speed
      o.alt+=dt*o.speed*.155
      if(o.alt>445){resetFlight(o);return}
    }
    position(o)
  }
  const helicopters=[
    {base:[-6479,17057],dx:2700,dy:-3800,period:258},
    {base:[11182,5962],dx:-4030,dy:3920,period:326},
    {base:[33754,47840],dx:-4760,dy:-3490,period:350}
  ].map(h=>({...h,kind:'rescue'}))
  function heli(o){
    const t=time%o.period/o.period,k=clamp((t-.1)/.8),a=k*Math.PI*2
    o.alt=85*clamp((t-.05)/.12)*clamp((.96-t)/.12)
    o.x=o.base[0]+o.dx*(1-Math.cos(a))*.5+o.dy*Math.sin(a)*.12
    o.y=o.base[1]+o.dy*(1-Math.cos(a))*.5-o.dx*Math.sin(a)*.12
    o.a=Math.atan2(o.dy*Math.sin(a)*.5-o.dx*Math.cos(a)*.12,o.dx*Math.sin(a)*.5+o.dy*Math.cos(a)*.12)
  }
  const traffic=flights.concat(helicopters,fixed)
  for(const o of flights)position(o)
  function groundContacts(){
    if(onFoot||pilot||railTraffic.driver||air20||deck19||sink)return
    function collide(u,v,a,L,B,speed=0){
      const body={x:u,y:v,a,L,B,z:0,m:{mass:L*1500},speed}
      const hit=contact24(player,body)
      if(hit)bounce25(player,body,hit)
    }
    // Cars can pass under the wings. Only the fuselage blocks the road.
    for(const o of traffic){
      if(o.claimed||o.alt>.5||Math.abs(x-o.x)>35||Math.abs(y-o.y)>35)continue
      const [L,B]=airArt.models[o.kind]
      collide(o.x,o.y,o.a,L*.92,Math.max(1.45,B*.115),o.speed)
    }
    for(const f of airports.fields)if(f.tower&&Math.hypot(x-f.tower[0],y-f.tower[1])<35)
      collide(...f.tower,0,6,6)
  }
  function step(dt){
    time+=dt
    for(const o of flights)advance(o,dt)
    for(const o of helicopters)heli(o)
    groundContacts()
    sound()
  }
  function render(pass,w,h,z){
    for(const o of traffic){
      if(o.claimed)continue
      const shadow=pass===0,d=shadow?250:48
      if(Math.abs(o.x-x)>w/(2*z)+d||Math.abs(o.y-y)>h/(2*z)+d)continue
      if(!shadow&&((o.alt>2)!==(pass===2)||o.alt>=165))continue
      airArt.draw(o,time,shadow)
      if(pass===1&&time-o.smoke<2){
        const t=time-o.smoke
        for(const s of [-1,1]){
          const [u,v]=o.r.at(o.touch+s*2,s*3)
          disc(u,v,1.2+t*3,'rgba(230,232,231,'+(.55-t*.27)+')')
        }
      }
    }
  }
  // One positional engine voice, shared by the nearest powered aircraft.
  let voice
  function pause(){
    if(voice)voice.volume.gain.setTargetAtTime(0,audio.ctx.currentTime,.04)
  }
  function sound(){
    if(!audio||audio.ctx.state!=='running'||muted){pause();return}
    const {ctx,master}=audio
    let best,d=520
    for(const o of traffic){
      if(o.parked||o.phase==='service')continue
      const range=Math.hypot(o.x-x,o.y-y,o.alt)
      if(range<d){best=o;d=range}
    }
    if(pilot){best=pilot;d=0}
    if(!best){pause();return}
    if(!voice){
      const volume=ctx.createGain(),pan=ctx.createStereoPanner(),low=ctx.createBiquadFilter()
      volume.gain.value=0;volume.connect(pan);pan.connect(master)
      const noise=ctx.createBufferSource(),buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
      const samples=buf.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
      noise.buffer=buf;noise.loop=true;noise.connect(low);low.connect(volume);noise.start()
      const tone=ctx.createOscillator(),gain=ctx.createGain()
      tone.type='triangle';gain.gain.value=.09;tone.connect(gain);gain.connect(volume);tone.start()
      voice={volume,pan,low,tone}
    }
    const now=ctx.currentTime,heli=best.kind==='rescue',prop=airArt.models[best.kind][5]
    const power=heli ? .7:Math.max(.22,best.speed/(best.max||best.f.speed)),dx=best.x-x,dy=best.y-y
    const radial=(dx*Math.cos(best.a)+dy*Math.sin(best.a))/Math.max(1,d)
    voice.tone.frequency.setTargetAtTime((heli?62:prop?75:165)*(power+.55)*(1-.14*radial),now,.1)
    voice.low.frequency.setTargetAtTime(heli?520:prop?360:500+power*1300,now,.1)
    voice.pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,(dy*Math.cos(cam.a)-dx*Math.sin(cam.a))/Math.max(10,d))),now,.08)
    voice.volume.gain.setTargetAtTime((1-d/520)**2*(heli ? .58+.35*Math.sin(time*67):power*.62),now,heli ? .01:.08)
  }
  return {step,render,pause,traffic,get time(){return time}}
})()
