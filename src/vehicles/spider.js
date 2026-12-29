// The garage model carries no traffic weight. Only planted foot pads interact with the world.
fleet.push({...fleet[0],name:'Spidermech',i:fleet.length,category:5,spider:true,
  L:65,B:42,mass:18500000,max:144,weight:0,hp:68000,dirt:1,acc:15,brake:32,
  paint:['#d99728','#b63525','#4b9ba0','#d3d5ca','#607346']})

const spider=(()=>{
  const tau=Math.PI*2, clamp=t=>Math.max(0,Math.min(1,t))
  const feet=[],ruins=new Map(),prints=[],wrecks=[],hidden=new Set()
  const estimatedBuildingCost=285000
  const skyline=new Map(),tileSize=128
  let revision=-1
  let time=0,charge=0,cool=0,wave=-1,speed=0,turn=0,crushed=0,anchor=false,keyDown=false
  const alert=document.createElement('div')
  alert.id='mechNews'
  alert.hidden=true
  const slam=document.createElement('button')
  slam.id='mechSlam'
  slam.hidden=true
  slam.onclick=()=>{if(!cool&&time>2)charge=1.5;slam.blur()}
  document.body.append(slam,alert)
  function reset(){
    audio?.stopMech()
    feet.length=prints.length=wrecks.length=0
    ruins.clear();hidden.clear();skyline.clear()
    time=charge=cool=speed=turn=crushed=0
    wave=-1;anchor=false
    slam.hidden=alert.hidden=true
  }
  // Body coordinates are forward and right. Ground targets stay in world space.
  function point(X,Y,A,u,v){
    return [X+u*Math.cos(A)-v*Math.sin(A),Y+u*Math.sin(A)+v*Math.cos(A)]
  }
  function stance(){
    return Array.from({length:8},(_,i)=>{
      const row=i>>1,side=i%2?1:-1
      return {row,side,hip:21-14*row,u:[102,40,-41,-102][row],v:side*[70,115,115,70][row],
        group:(row+i)%2,delay:[0,4,5,1,2,6,7,3][i]*.17}
    })
  }
  function deploy(){
    for(const f of stance()){
      const [u,v]=point(x,y,a,f.u,f.v)
      feet.push({...f,x:u,y:v,h:44,t:0,waiting:true})
    }
  }
  function id(p){return p[0][0]+','+p[0][1]+','+p.length}
  function destroyed(p){return ruins.has(id(p))}
  function crush(o){
    if(hidden.has(o))return
    if(o.parked74)hidden.add(o)
    wrecks.push({x:o.x,y:o.y,a:o.a,L:Math.min(10,o.L),B:o.B})
    if(wrecks.length>180)wrecks.shift()
    crushed++
  }
  function impact(f,blocks,fields,heavy){
    audio?.mechCue('impact',f.side,heavy)
    const u=f.x,v=f.y,r=heavy?21:6
    shake25=Math.max(shake25,heavy?10:2.6)
    const water=fields.some(b=>b.color==='#537f91'&&bounds13(b,u,v)&&inside(b.p,u,v))
    prints.push({u,v,t:time,water,heavy})
    if(prints.length>160)prints.shift()
    for(const p of blocks){
      const box=p.box24||p.info
      if(box&&(u+r<box.l||u-r>box.r||v+r<box.t||v-r>box.b))continue
      if(destroyed(p))continue
      if(inside(p,u,v)||p.some(([X,Y],i)=>{
        if(!i||p.breaksO?.has(i))return false
        const [A,B]=p[i-1],dx=X-A,dy=Y-B
        const k=clamp(((u-A)*dx+(v-B)*dy)/(dx*dx+dy*dy||1))
        return Math.hypot(u-A-k*dx,v-B-k*dy)<=r
      })){
        // Keep only coordinates, not streamed wall caches or adjacency references.
        const shape=p.map(([X,Y])=>[X,Y])
        shape.breaksO=p.breaksO
        const info=info28(p)
        ruins.set(id(p),{shape,t:time,u:info.U,v:info.V})
        invalidate(info.l,info.t,info.r+12,info.b+12)
      }
    }
    for(const o of parkedNear74(u,v,r+5))if(touches(o,u,v,r))crush(o)
    for(const obj of nearProps(165)){
      const [[X,Y]]=obj
      if(Math.hypot(X-u,Y-v)<r+1&&!debris.has(obj)){
        invalidate(X-9,Y-9,X+9,Y+9)
        rememberDamage(debris,obj,{u:X,v:Y,kind:obj[1]?'tree':'lamp',r:obj[1],now:tick13,speed:14,angle:a},X,Y)
      }
    }
  }
  function touches(o,u,v,r){
    return parts24(o).some(b=>{
      const dx=u-b.x,dy=v-b.y,c=Math.cos(b.a),s=Math.sin(b.a)
      return Math.hypot(Math.max(0,Math.abs(dx*c+dy*s)-b.L/2),Math.max(0,Math.abs(dy*c-dx*s)-b.B/2))<=r
    })
  }
  function step(dt,steer,gas,reverse,brake,blocks,fields){
    if(!feet.length)deploy()
    time+=dt
    cool=Math.max(0,cool-dt)
    if(keys.g&&!keyDown&&!cool&&!charge&&time>2)charge=1.5
    keyDown=!!keys.g
    const firing=charge>0
    if(firing){cool=30;charge=Math.max(0,charge-dt)}
    if(firing&&!charge)wave=time
    anchor=brake||firing||time<2||race52.locked
    const target=anchor?0:gas?player.m.max/3.6:reverse?-18:0
    const accel=target*speed<=0?player.m.brake:player.m.acc
    speed+=clip24(target-speed,-dt*accel,dt*accel)
    turn+=((anchor?0:steer*.32)-turn)*(1-Math.exp(-dt*5))
    a+=turn*dt
    vx=Math.cos(a)*speed;vy=Math.sin(a)*speed
    x+=vx*dt;y+=vy*dt
    player.odo+=Math.abs(speed)*dt/1000
    if(Math.hypot(feet[0].x-x,feet[0].y-y)>210){
      feet.length=0;time=0;deploy()
    }
    for(const f of feet){
      const [u,v]=point(x,y,a,f.u,f.v)
      if(f.waiting){
        const t=clamp((time-f.delay)/.7)
        f.h=44*(1-t*t)
        if(t===1){f.waiting=false;impact(f,blocks,fields,false)}
        continue
      }
      if(firing&&f.row<2){
        f.t=0
        f.h=38*Math.sin(Math.PI*clamp((1.5-charge)/1.5)**2)
        if(!charge){f.h=0;impact(f,blocks,fields,true)}
        continue
      }
      // One swing per leg per cycle. Aim ahead of the body so the planted
      // pad travels from ahead of its hip to behind it before lifting again.
      const beat=Math.floor((time+f.row*.045)/.74)
      if(!f.t && !firing && Math.hypot(u-f.x,v-f.y)>12+f.row &&
        beat%2===f.group && f.beat!==beat){
        f.beat=beat
        audio?.mechCue('lift',f.side)
        f.start=[f.x,f.y]
        const lead=.98
        f.end=point(x+vx*lead,y+vy*lead,a+turn*lead,f.u,f.v)
        f.t=.001
      }
      if(f.t){
        f.t=Math.min(1,f.t+dt/.6)
        const s=f.t*f.t*(3-2*f.t)
        f.x=f.start[0]+(f.end[0]-f.start[0])*s
        f.y=f.start[1]+(f.end[1]-f.start[1])*s
        f.h=32*Math.sin(Math.PI*f.t)
        if(f.t===1){f.t=f.h=0;impact(f,blocks,fields,false)}
      }
    }
    for(let i=cars24.length-1;i>=0;i--){
      const o=cars24[i]
      if(Math.abs(o.x-x)>190||Math.abs(o.y-y)>190)continue
      if(feet.some(f=>!f.h&&touches(o,f.x,f.y,firing&&!charge&&f.row<2?21:6))){
        crush(o);cars24.splice(i,1)
      }
    }
    slam.hidden=alert.hidden=false
    if(!alert.textContent||Math.floor(time*3)!==Math.floor((time-dt)*3)){
      const town=stream99.townAt(x,y)
      const level=ruins.size>60?'REGIONAL EMERGENCY':ruins.size>15?'EVACUATE':'MECH SIGHTING'
      const headline=time<2?'MK I  /  DEPLOYING':charge?'REACTOR CHARGING':anchor?'FEET ANCHORED':level+'  /  '+town
      alert.textContent=headline+'\n'+ruins.size+' ruins  ·  '+crushed+' cars  ·  €'+((ruins.size*estimatedBuildingCost+crushed*24000)/1e6).toFixed(2)+'M est.'
    }
    const text=charge?'CHARGING':cool?'SLAM · '+Math.ceil(cool)+'s':'GROUND SLAM · G'
    if(slam.textContent!==text)slam.textContent=text
    slam.disabled=!!cool||time<2
  }
  function status(){
    if(time<2)return 'DEPLOYING'
    if(charge)return 'REACTOR CHARGING'
    return (anchor?'ANCHORED':ruins.size>15?'EVACUATE':'MK I')+' · '+ruins.size+' ruins · '+crushed+' cars'
  }
  function mini(scale){
    for(const f of feet){
      g.fillStyle=f.h?'#ffe6ad':'#ff922e'
      g.beginPath();g.arc((f.x-x)*scale,(f.y-y)*scale,2.4,0,tau);g.fill()
    }
  }
  function threat(u,v){
    let d=40,U=x,V=y
    for(const f of feet){
      const r=Math.hypot(f.x-u,f.y-v)
      if(r<d){d=r;U=f.x;V=f.y}
    }
    return [U,V]
  }
  function blocked(o){
    const c=Math.cos(o.a),s=Math.sin(o.a)
    return feet.some(f=>{
      const dx=f.x-o.x,dy=f.y-o.y,F=c*dx+s*dy
      return F>0&&F<16+o.speed*.8&&Math.abs(dx*s-dy*c)<8
    })
  }
  function disk(q,u,v,r,color){
    q.beginPath();q.arc(u,v,r,0,tau);q.fillStyle=color;q.fill()
  }
  function invalidate(l,t,r,b){
    for(let i=Math.floor(l/tileSize);i<=Math.floor(r/tileSize);i++)
      for(let j=Math.floor(t/tileSize);j<=Math.floor(b/tileSize);j++)skyline.delete(i*4096+j)
  }
  // From this height façades are only a few pixels high. Bake the roof view
  // into world-aligned tiles so driving and turning don't repaint every house.
  function town(w,h,z){
    if(revision!==stream99.revision){skyline.clear();revision=stream99.revision}
    const rx=w/(2*z),ry=h/(2*z),S=tileSize
    const blocks=nearBuildings(Math.max(rx,ry)+S+16),props=nearProps(Math.max(rx,ry)+S+16)
    const limit=(Math.ceil(2*rx/S)+3)*(Math.ceil(2*ry/S)+3)
    for(let i=Math.floor((x-rx)/S);i<=Math.floor((x+rx)/S);i++)
      for(let j=Math.floor((y-ry)/S);j<=Math.floor((y+ry)/S);j++){
        const key=i*4096+j,u=i*S,v=j*S
        let tile=skyline.get(key)
        if(tile)skyline.delete(key)
        else{
          const main=g
          tile=document.createElement('canvas')
          tile.width=tile.height=S*2+4
          g=tile.getContext('2d')
          try{
            g.setTransform(2,0,0,2,2-u*2,2-v*2)
            const roofs=[]
            for(const p of blocks){
              const b=p.box24||p.info
              if(b&&(b.r<u-14||b.l>u+S+2||b.b<v-14||b.t>v+S+2))continue
              if(destroyed(p))continue
              const info=info28(p),d=Math.min(10,info.H*.65)
              g.save();g.translate(d*.65,d);poly(p,'#11161e70');g.restore()
              roofs.push(p)
            }
            for(const p of roofs)house(p,Infinity)
            for(const obj of props){
              const [[a,b],r]=obj
              if(!r||a<u-8||a>u+S+8||b<v-8||b>v+S+8||debris.has(obj))continue
              disk(g,a+1,b+1,r*1.1,'#172d21a0')
              disk(g,a,b,r,'#345e30');disk(g,a-.4,b-.5,r*.68,'#72924d')
            }
          }finally{g=main}
        }
        skyline.set(key,tile)
        g.drawImage(tile,1,1,S*2+2,S*2+2,u-.5,v-.5,S+1,S+1)
      }
    while(skyline.size>limit)skyline.delete(skyline.keys().next().value)
  }
  const fires=[]
  function fireFrame(index){
    if(fires[index])return fires[index]
    const tile=document.createElement('canvas')
    tile.width=tile.height=64
    const q=tile.getContext('2d')
    q.translate(32,32);q.scale(2,2)
    const phase=tau*index/12
    for(let i=0;i<6;i++){
      const u=4*Math.sin(i*12),v=3*Math.cos(i*4)
      const r=1.9+.7*Math.sin(phase*2+i),tip=2*Math.sin(phase+i)
      disk(q,u,v,r*1.9,'#fa350b66')
      q.fillStyle='#ff6c14'
      q.beginPath();q.moveTo(u,v-r);q.lineTo(u+r*3.8,v+tip)
      q.lineTo(u+r*1.6,v+.6);q.lineTo(u+r*2,v+2);q.lineTo(u,v+r);q.fill()
      q.fillStyle='#ffdf6e'
      q.beginPath();q.moveTo(u,v-r*.6);q.lineTo(u+r*2,v+tip*.5);q.lineTo(u,v+r*.6);q.fill()
    }
    fires[index]=tile
    return tile
  }
  let rubble
  function rubblePattern(){
    if(rubble)return rubble
    const tile=document.createElement('canvas')
    tile.width=tile.height=64
    const q=tile.getContext('2d')
    q.fillStyle='#463c37';q.fillRect(0,0,64,64)
    for(let j=0;j<90;j++){
      q.fillStyle=['#241e1c','#60514c','#84533c','#8b8178'][j%4]
      q.fillRect(rnd(j)*64,rnd(j+93)*64,2+j%7,2+j%5)
    }
    rubble=g.createPattern(tile,'repeat')
    rubble.setTransform(new DOMMatrix().scale(.5))
    return rubble
  }
  function ground(){
    g.save()
    for(const {shape,t,u,v} of ruins.values()){
      if(Math.abs(x-u)>650||Math.abs(y-v)>650)continue
      const age=time-t
      poly(shape,rubblePattern())
      if(age<38){
        g.globalAlpha=clamp((38-age)/9)
        g.save();g.translate(u,v);g.rotate(cam.a)
        g.drawImage(fireFrame(Math.floor(age*16+Math.abs(u))%12),-16,-16,32,32)
        g.restore()
        for(let i=0;i<3;i++){
          const k=(age*.26+i/3)%1
          if(k<age*.26)disk(g,u+16*k+Math.sin(i)*2,v-12*k,2+5*k,'#1a1d2180')
        }
        g.globalAlpha=1
      }
    }
    for(const {u,v,t,water,heavy} of prints){
      const age=time-t
      if(!water){
        disk(g,u,v,6.6,'#2c221b88');disk(g,u,v,4,'#211e2288')
        for(let i=0;i<6;i++)line(u,v,u+9*Math.cos(i*3.4),v+9*Math.sin(i*3.4),'#201d2088',.45)
      }
      if(age>1.3)continue
      g.globalAlpha=1-age/1.3
      for(let i=0;i<15;i++){
        const d=5+age*(heavy?24:12)*(.6+rnd(i))
        disk(g,u+d*Math.cos(i*2.4),v+d*Math.sin(i*2.4),1+age*2,water?'#d8f6ffba':'#d7c09a99')
      }
      g.globalAlpha=1
    }
    for(const o of wrecks){
      g.save();g.translate(o.x,o.y);g.rotate(o.a)
      g.fillStyle='#322e2d';g.fillRect(-o.L/2,-o.B/2,o.L,o.B)
      line(-o.L/3,-.6,o.L/3,.6,'#97816b',.7);g.restore()
    }
    if(wave>=0&&time-wave<1.6){
      g.globalAlpha=1-(time-wave)/1.6
      for(const f of feet.slice(0,4)){
        g.beginPath();g.arc(f.x,f.y,(time-wave)*29,0,tau)
        g.strokeStyle='#ffcb79';g.lineWidth=1.6;g.stroke()
      }
    }
    g.restore()
  }

  // Local coordinates for the chassis. A fixed oblique projection separates the
  // high knuckles from the ground pads even when the camera turns.
  function machine(q,legs,paint,t,lift,heat){
    const black='#10161d',steel='#566673',silver='#a7b6ba'
    function plate(u,v,w,h,r,col){
      q.beginPath();q.roundRect(u,v,w,h,r);q.fillStyle=col;q.fill()
    }
    function joint(u,v,r){
      disk(q,u,v,r,black);disk(q,u,v,r*.81,steel)
      disk(q,u-.35,v-.35,r*.54,silver);disk(q,u,v,r*.38,black)
      disk(q,u,v,r*.17,paint)
    }
    function strut(A,B,w){
      const L=Math.hypot(B[0]-A[0],B[1]-A[1])
      q.save();q.translate(...A);q.rotate(Math.atan2(B[1]-A[1],B[0]-A[0]))
      plate(0,-w*.5,L,w,1,black)
      plate(0,-w*.35,L,w*.7,1,steel)
      plate(L*.47,-w*.22,L*.47,w*.25,.3,silver)
      plate(L*.09,-w*.48,L*.45,w*.88,1.3,paint)
      plate(L*.1,-w*.45,L*.42,.65,.25,'#ffffff85')
      for(let k=0;k<3;k++)plate(L*.15+2*k,-w*.4,1,w*.72,.2,black)
      plate(L*.58,w*.26,L*.31,.55,.2,'#d17438')
      q.restore()
    }
    const body=bodyOffset(t,lift)
    for(const f of legs){
      const {U,V,side,hip,h}=f
      const A=[body+hip,side*13],F=[U+h*.28,V]
      // Solve a two-link knee triangle between hip and ankle, then add a short tarsus.
      const T=[F[0]+5,F[1]-side*10]
      const dx=T[0]-A[0],dy=T[1]-A[1],d=Math.hypot(dx,dy)||1
      const bend=(hip>0?1:-1)*side*Math.min(26,Math.sqrt(Math.max(0,76*76-d*d/4))*.45)
      const K=[A[0]+dx*.51+dy/d*bend+10+h*.36,A[1]+dy*.51-dx/d*bend]
      q.save();q.translate(...F);q.rotate(Math.atan2(dy,dx))
      for(const j of [-1,0,1]){
        q.save();q.rotate(j*.82);plate(-2,-1.7,10,3.4,1,black);plate(3,-1,4,2,.6,silver);q.restore()
      }
      q.restore()
      joint(...F,5.7);strut(F,T,5);joint(...T,4.6)
      strut(T,K,6.6);strut(K,A,9.5);joint(...K,6.7);joint(...A,7.2)
      disk(q,K[0],K[1],1.2,Math.sin(t*5+hip)>0?'#ff3e1a':'#91271e')
    }
    q.save();q.translate(body,0);q.rotate(.025*Math.sin(t*3))
    plate(-33,-17,64,34,11,black);plate(-31,-15,60,30,10,steel)
    for(const sign of [-1,1]){
      plate(-26,sign*14-4,47,8,3,paint)
      for(let k=0;k<7;k++)plate(-23+3*k,sign*14-2,1.6,4,.5,black)
      for(let k=0;k<3;k++)joint(-19+14*k,sign*18,3.8)
      plate(13,sign*8-4,18,8,3,black)
      plate(22,sign*8-2,8,4,1,'#ff4526')
      plate(25,sign*8-1,5,2,.5,'#fff2c1')
      strut([25,sign*5],[36,sign*9],3.5)
    }
    plate(-28,-9,12,18,3,black)
    q.fillStyle='#fff3c9';q.font='bold 6px monospace';q.textAlign='center';q.fillText('01',-22,2)
    disk(q,0,0,14,black);disk(q,0,0,12,steel);disk(q,0,0,10,black)
    const glow=heat?'#ff4e19':'#6ff6ff'
    q.rotate(t*2.5)
    for(let i=0;i<12;i++){
      q.rotate(tau/12);plate(5,-.65,4.2,1.3,.5,glow)
      plate(11,-.7,1.6,1.4,.4,silver)
    }
    q.shadowBlur=heat?26:12;q.shadowColor=glow
    disk(q,0,0,heat?7:4,glow);disk(q,0,0,2,'white')
    q.restore()
  }
  function bodyOffset(t,lift){return 10+lift*.18+Math.sin(t*3)*.65}
  function lights(){
    const night=weather40.look.nightness
    if(night<.1)return
    g.save()
    g.globalCompositeOperation='lighter'
    g.globalAlpha=night
    for(const {u,v,t} of ruins.values()){
      if(time-t>38||Math.abs(x-u)>500||Math.abs(y-v)>500)continue
      g.globalAlpha=night*clamp((38-time+t)/8)
      const r=6+Math.sin(time*8+u)
      disk(g,u,v,r*1.6,'#ff440023')
      disk(g,u,v,r,'#ff4a073b')
      for(let i=0;i<5;i++){
        disk(g,u+4*Math.sin(i*12+v),v+3*Math.cos(i*4+u),1.6+Math.sin(time*15+i)*.7,'#ff8b28a0')
      }
    }
    g.globalAlpha=night
    g.translate(x,y);g.rotate(a)
    g.translate(bodyOffset(time,Math.max(0,2-time)*25),0)
    const tint=charge?'#ff481d':'#49dcff'
    disk(g,0,0,12,tint+'33');disk(g,0,0,4,tint)
    for(const side of [-1,1]){
      disk(g,26,side*8,4,'#ff3b1766')
      disk(g,27,side*8,2,'#ff632f')
    }
    g.restore()
  }
  function draw(){
    const legs=feet.map(f=>{
      const [U,V]=point(0,0,-a,f.x-x,f.y-y)
      return {...f,U,V}
    })
    g.save();g.translate(x,y);g.rotate(a)
    if(weather40.look.nightness>.2){
      for(const side of [-1,1]){
        g.save();g.translate(32,side*9);g.rotate(side*.27+.15*Math.sin(time))
        const beam=g.createLinearGradient(0,0,110,0)
        beam.addColorStop(0,'#fffbd388');beam.addColorStop(1,'#ffefa300')
        poly([[0,-1],[110,-19],[110,19],[0,1]],beam)
        g.restore()
      }
    }
    g.lineCap='round'
    g.save();g.translate(-10,10)
    disk(g,0,0,26,'#10141c69')
    for(const f of legs)line(f.hip,f.side*10,f.U+10,f.V-10,'#10141c59',7)
    g.restore()
    machine(g,legs,player.m.paint[player.color],time,Math.max(0,2-time)*25,charge)
    g.restore()
  }
  function preview(q,o){
    q.setTransform(.92,0,0,.92,300,120)
    machine(q,stance().map(f=>({...f,U:f.u,V:f.v,h:0})),o.m.paint[o.color],0,0,false)
  }
  function parked(o){
    machine(g,stance().map(f=>({...f,U:f.u,V:f.v,h:0})),o.m.paint[o.color],0,0,false)
  }
  return {parked,reset,step,town,ground,draw,lights,mini,preview,status,threat,blocked,destroyed,hidden}
})()
