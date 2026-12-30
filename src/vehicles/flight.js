// Arcade flight shares the road camera, streaming window and pedals.
const flight=(()=>{
  // Name, cruise limit and rotation speed (m/s), takeoff acceleration (m/s²).
  const craft={
    liner:['Passagiersvliegtuig van Coast Air',122,67,3.35],freight:['Vrachtvliegtuig',116,73,3.1],
    executive:['Zakenjet',108,52,3.6],twin:['Tweemotorig propellervliegtuig',78,34,2.9],
    patrol:['Patrouillevliegtuig',87,41,3.2],trainer:['Lesvliegtuig',57,25,2.35],
    micro:['Ultralicht vliegtuig',42,18,2.1],rescue:['Reddingshelikopter',58,0]
  }
  const entry=document.createElement('button'),panel=document.createElement('section')
  entry.className='choice53';entry.id='planesBtn'
  entry.innerHTML='Planes<small>Fly a plane or helicopter</small>'
  $('transport53').append(entry)
  panel.hidden=true;panel.id='planes'
  panel.innerHTML=`<label>Airport<select id="airfield"></select></label>
    <label>Aircraft<select id="aircraft"></select></label>
    <canvas id="airPreview" width="600" height="210"></canvas>
    <p id="flyTip"></p><small>Z / S accelerate and brake. Q / D steer. E climbs, A descends. Hold A to land on clear ground. L assists at runways.</small>
    <p id="flyError" role="status"></p><button id="takeOff">Start flight</button>`
  menu.append(panel)
  const back=document.createElement('button')
  back.id='leaveFlight';back.className='choice53';back.textContent='Return to road vehicle'
  entry.after(back)
  const hud=document.createElement('div')
  hud.id='flightHUD';hud.hidden=true
  hud.innerHTML=`<small id="flyState"></small>
    <div><button id="climb" aria-label="Climb">▲ E</button> <button id="descend" aria-label="Descend">▼ A</button></div>
    <button id="landAssist" hidden></button>`
  document.body.append(hud)
  const field=$('airfield'),model=$('aircraft'),start=$('takeOff'),land=$('landAssist')
  for(const f of airports.fields)field.add(new Option(f.name,f.code))
  function options(){
    const f=airports.fields[field.selectedIndex],old=model.value
    model.replaceChildren()
    for(const k of new Set([...f.types,'trainer','micro','rescue']))model.add(new Option(craft[k][0],k))
    if([...model.options].some(o=>o.value===old))model.value=old
    model.onchange()
  }
  field.onchange=options
  model.onchange=()=>{
    airArt.preview($('airPreview'),model.value)
    $('flyTip').textContent=model.value==='rescue'?'Hold E to lift off. Brake to hover, then hold brake again to reverse.':'Hold gas for automatic takeoff at '+Math.round(craft[model.value][2]*3.6)+' km/h.'
  }
  let busy=false
  function home(){panel.hidden=true;show53(true)}
  entry.onclick=()=>{
    $('testing53').hidden=true;panel.hidden=false;menu.scrollTop=0
    $('back53').textContent='Back';$('title53').textContent='Planes'
    $('flyError').textContent='';options()
  }
  $('back53').addEventListener('click',e=>{
    if(busy||!panel.hidden){e.stopImmediatePropagation();if(!busy)home()}
  },true)
  menu.addEventListener('close',()=>panel.hidden=true)
  for(const dialog of [garage,menu])dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()})
  for(const b of [$('climb'),$('descend')])b.onpointerdown=e=>{
    b.setPointerCapture(e.pointerId);presses.set(e.pointerId,b.id);b.classList.add('active')
  }
  function cameraScale(){
    const span=Math.max(pilot.heli?29:34,airArt.models[pilot.kind][0]*2.4)+pilot.alt*(pilot.heli ? .76:1.1)+Math.abs(pilot.speed)*.35
    return clip24(Math.min(innerHeight,innerWidth)/span,3.8,13)
  }
  function board(kind,road,saved){
    const heli=kind==='rescue'
    deck19=bankT=under19=null
    player=make24(fleet[1],0,x,y,a)
    const weight=clip24((airArt.models[kind][0]-8)/40,0,1)
    pilot=saved||{kind,heli,x,y,a,road,alt:0,speed:0,max:craft[kind][1],lift:craft[kind][2],accel:craft[kind][3],ceiling:heli?100:3000,turn:0,bank:0,pitch:0,weight}
    hud.hidden=false;document.body.classList.add('flying')
    $('brake').textContent='BRAKE'
    updateHUD()
  }
  function disembark(){
    pilot=null;hud.hidden=true;document.body.classList.remove('flying','boarded')
    $('brake').innerHTML='BRAKE<br>REV'
  }
  async function change(kind,f){
    if(busy)return
    const msg=garage.open?$('msg24'):$('flyError')
    if(railTraffic.driver||bench||race52.running||race52.locked||race52.results||air20||sink||player.fall82){
      msg.textContent='Finish the event or return to solid ground first.';return
    }
    const road=onFoot?.road||pilot?.road||{x,y,a,player,deck19,bankT,under19}
    const r=f?.runways[0],heli=kind==='rescue'
    const [u,v]=!kind?[road.x,road.y]:!f?[x,y]:r.at(Math.min(65,r.L*.09))
    busy=true;clearInputs();unlockSound()
    start.disabled=back.disabled=entry.disabled=true
    msg.textContent='Loading…'
    try{
      if((u!==x||v!==y)&&!await stream99.travel(u,v))throw Error()
      restartTerrain();vx=vy=0
      if(kind){
        x=u;y=v;a=r?.a??a
        if(onFoot){streetLife.leaveFoot();document.body.classList.add('boarded')}
        board(kind,road)
        // A street launch can start with the rotor spanning neighbouring roofs.
        if(heli&&!f)pilot.launchHeight=strike(pilot,x,y)
        updateHUD()
      }else{
        ;({x,y,a,player,deck19,bankT,under19}=road)
        pilot=null
      }
      zoom=pilot?cameraScale():driveZoom(0)
      refreshRender653=true;cam.snap=true;sync24(true)
      hud.hidden=!pilot;document.body.classList.toggle('flying',!!pilot)
      $('brake').innerHTML=pilot?'BRAKE':'BRAKE<br>REV'
      msg.textContent=''
      if(garage.open)garage.close()
      closeMenu()
    }catch(err){
      msg.textContent='Could not load this location. Try again.'
      if(panel.hidden&&!garage.open)back.textContent='Retry return to road vehicle'
      console.warn('Flight change',err)
    }finally{busy=false;start.disabled=back.disabled=entry.disabled=false}
  }
  start.onclick=()=>change(model.value,airports.fields[field.selectedIndex])
  back.onclick=()=>change(null)
  function nearest(){
    let best
    for(const f of airports.fields)for(const r of f.runways){
      const dx=x-r.start[0],dy=y-r.start[1],c=Math.cos(r.a),s=Math.sin(r.a)
      const along=dx*c+dy*s,side=dy*c-dx*s
      const d=Math.hypot(side,along-clip24(along,0,r.L))
      if(!best||d<best.d)best={r,f,d,along,side}
    }
    return best
  }
  // Sample a curved intercept by distance so sharp turns don't change airspeed.
  function assist(){
    const p=pilot
    if(!p)return
    if(p.auto){p.auto=null;p.hint='';return}
    const {r,d,along,side}=nearest()
    if(!p.alt||p.alt>240||d>1800||p.heli||r.L<p.lift*11)return
    const direction=Math.cos(a-r.a)>=0?1:-1
    const remaining=direction>0?r.L-along:along
    const rollout=p.speed*p.speed/9+35
    const glide=Math.max(85,p.speed*p.alt/14,Math.abs(side)*4)
    const direct=Math.abs(Math.sin(a-r.a))<.42&&Math.abs(side)<r.width&&remaining>glide+rollout
    const sign=direct?direction:along<r.L/2?1:-1,heading=r.a+(sign<0?Math.PI:0)
    const at=n=>r.at(sign>0?n:r.L-n)
    const touch=Math.min(180,r.L*.2),lead=clip24(p.speed*4,120,360)
    const points=[[x,y,0]]
    function add(u,v){
      const [X,Y,D]=points.at(-1),length=Math.hypot(u-X,v-Y)
      if(length>.001)points.push([u,v,D+length])
    }
    p.rise=false;p.turn=0
    if(direct){
      add(...at(Math.max(touch,r.L-remaining+glide)))
      p.auto={points,final:0,end:points.at(-1)[2],start:p.alt,heading,i:1,d:0}
      return
    }
    const [U,V]=at(-260),[X,Y]=at(-260-lead)
    const pastFix=(sign>0?along:r.L-along)>-260
    const bend=Math.abs(side)<100&&pastFix?lead:0
    const h=x+lead*Math.cos(a),k=y+lead*Math.sin(a)
    for(let i=1;i<=128;i++){
      const t=i/128,b=1-t,w=b*b*b,j=3*t*b*b,l=3*b*t*t,m=t*t*t
      const off=16*b*b*t*t*bend
      add(w*x+j*h+l*X+m*U-off*Math.sin(heading),w*y+j*k+l*Y+m*V+off*Math.cos(heading))
    }
    const final=points.at(-1)[2]
    add(...at(touch))
    p.auto={points,final,end:points.at(-1)[2],start:p.alt,heading,i:1,d:0}
  }
  land.onclick=assist
  function follow(p,dt){
    const q=p.auto
    if(q.roll){
      p.speed=Math.max(0,p.speed-dt*4.5)
      if(!p.speed){p.auto=null;p.landed=true;p.hint="Landed"}
      return [x+Math.cos(a)*p.speed*dt,y+Math.sin(a)*p.speed*dt]
    }
    const goal=p.lift*.85+Math.min(33,(q.end-q.d)*.045)
    p.speed+=clip24(goal-p.speed,-dt*4.5,dt*p.accel)
    q.d=Math.min(q.end,q.d+dt*p.speed)
    while(q.i<q.points.length-1&&q.points[q.i][2]<q.d)q.i++
    const [u,v,s]=q.points[q.i-1],[U,V,S]=q.points[q.i],t=(q.d-s)/(S-s)
    const da=Math.atan2(V-v,U-u)-a
    a+=clip24(Math.atan2(Math.sin(da),Math.cos(da)),-dt*1.6,dt*1.6)
    const approach=q.final?32:q.start
    p.alt=q.d<q.final?q.start+(approach-q.start)*q.d/q.final:approach*(q.end-q.d)/(q.end-q.final)
    if(q.d>=q.end){a=q.heading;q.roll=true;p.alt=0}
    return [u+(U-u)*t,v+(V-v)*t]
  }
  function manual(p,dt,steer,gas,brake){
    const up=keys.e||held('climb'),down=keys.a||held('descend')
    if(p.heli||!p.alt){
      p.turn+=(steer-p.turn)*(1-Math.exp(-dt*5))
      a+=(p.heli?1.65:Math.min(1.2-p.weight*.75,p.speed*.18))*p.turn*dt
    }else{
      // Roll into a coordinated turn. Heavy jets take longer to reverse bank.
      const rate=(1.95-p.weight*1.12)*dt
      p.turn+=clip24(steer-p.turn,-rate,rate)
      const bank=p.turn*(.83-.22*p.weight)
      a+=dt*28*Math.tan(bank)/Math.max(31,p.speed)
    }
    // Let the wheels slow the aircraft before accepting a new takeoff.
    if(!gas&&p.speed<p.lift*.9)p.landed=false
    if(p.landed||!p.heli&&!p.alt&&down){gas=false;brake=true}
    const floor=p.alt&&!p.heli?p.lift*.78:0
    if(!p.heli){
      const approach=down&&p.alt>0&&p.alt<220
      const accel=brake?-4.5:approach?-3.6:gas?p.accel:p.alt?0:-.9
      p.speed=clip24(p.speed+dt*accel,floor,p.max)
    }
    p.hint=''
    if(p.heli){
      if(!brake)p.braked=false
      if(down&&!gas)p.speed-=clip24(p.speed,-dt*17,dt*17)
      else if(gas)p.speed=Math.min(p.max,p.speed+dt*12)
      else if(brake&&p.speed>0){p.speed=Math.max(0,p.speed-dt*18);p.braked=true}
      else if(brake&&!p.braked)p.speed=Math.max(-18,p.speed-dt*9)
      else if(p.speed<0)p.speed=Math.min(0,p.speed+dt*12)
      if(p.launchHeight){
        if(p.alt>p.launchHeight)p.launchHeight=0
        else{p.speed=0;p.hint='E · Clear roofs at '+Math.ceil(p.launchHeight+1)+' m'}
      }
      if(!p.alt&&!up)p.speed=0
      if(up)p.alt=Math.min(100,p.alt+dt*14)
      else if(down&&p.alt){
        p.alt=Math.max(0,p.alt-dt*11)
        if(p.alt<2){
          if(Math.abs(p.speed)>5||wet()){
            p.alt=2;p.hint=Math.abs(p.speed)>5?'Brake to hover':'Find open ground'
          }else if(!p.alt)p.speed=0
        }
      }
    }else{
      const {r,d,side}=nearest()
      if(!p.alt){
        if(p.landed||down)p.hint=p.speed?'Braking':'Landed'
        else if(p.speed>=p.lift)p.rise=true
        else p.hint='Lift at '+Math.round(p.lift*3.6)+' km/h'
      }
      if(p.rise&&down)p.rise=false
      if(p.rise||up&&p.alt){
        p.alt=Math.min(p.ceiling,p.alt+dt*Math.min(65,16+p.alt*.16))
        if(p.alt>=24)p.rise=false
      }else if(down&&p.alt){
        const aligned=Math.abs(Math.sin(a-r.a))<.5
        if(d<500&&aligned){
          if(!steer&&Math.abs(side)<r.width&&p.alt<35){
            const dir=Math.cos(a-r.a)>0?1:-1
            const target=r.a+(dir<0?Math.PI:0)-Math.atan2(side*dir,70)
            a+=clip24(Math.atan2(Math.sin(target-a),Math.cos(target-a)),-dt*.7,dt*.7)
          }
        }
        const water=p.alt<7&&wet(),fast=p.speed>p.lift*1.35
        p.alt=Math.max(Math.min(p.alt,water||fast?5:0),p.alt-dt*Math.min(75,12+p.alt*.2))
        if(p.alt<=5)p.hint=water?'Find dry ground':fast?'Slowing down…':'Touchdown'
        if(!p.alt){p.landed=true;p.turn=0;p.hint='Landed'}
      }
    }
    return [x+Math.cos(a)*p.speed*dt,y+Math.sin(a)*p.speed*dt]
  }
  function wet(){
    return npcWetM(x,y,nearFields(20))||nearWater(20).some(f=>!f.hiddenK&&f.p.some((pt,i)=>i&&dist(pt,f.p[i-1])<f.w/2))
  }
  // Test the body and each half wing separately so the low tip can clip a roof.
  function strike(p,u,v){
    if(p.alt>56)return 0
    const [L,B]=airArt.models[p.kind],c=Math.cos(a),s=Math.sin(a)
    const parts=[{x:u,y:v,a,L:L*.94,B:B*(p.heli ? .18:.11),z:p.alt}]
    for(const side of [-1,1]){
      const dy=side*B*.26*Math.cos(p.bank)
      parts.push({x:u-s*dy,y:v+c*dy,a,L:p.heli?B*.54:L*.19,B:Math.abs(dy)*1.95,
        z:p.alt+(p.heli?3:1.6)-side*B*.42*Math.sin(p.bank)})
    }
    let hit=0
    for(const b of nearBuildings(Math.max(L,B)+15)){
      const info=info28(b),top=info.H+(info.church?10:info.type===0?2:0)
      if(top<=p.alt-B*.42*Math.abs(Math.sin(p.bank)))continue
      if(parts.some(part=>part.z<top&&wall24(part,[b])))hit=Math.max(hit,top)
    }
    return hit
  }
  function step(dt,steer,gas,brake){
    const p=pilot
    const heading=a,previous=p.alt,speed=p.speed
    if(p.recovery){
      p.alt=Math.min(p.recovery,p.alt+dt*22)
      if(p.alt>=p.recovery)p.recovery=0
      p.hint='Impact · recovering'
      p.bank*=Math.exp(-dt*5);p.pitch*=Math.exp(-dt*5)
      updateHUD();return
    }
    const [u,v]=p.auto?follow(p,dt):manual(p,dt,steer,gas,brake)
    const yaw=Math.atan2(Math.sin(a-heading),Math.cos(a-heading))/dt
    const pitch=p.heli?clip24(-p.speed*.009-(p.speed-speed)/dt*.012,-.48,.36):0
    p.pitch+=(pitch*Math.min(1,p.alt/3)-p.pitch)*(1-Math.exp(-dt*4))
    const roll=p.heli?p.turn*.51*Math.min(1,p.alt/3):clip24(Math.atan(yaw*p.speed/28),-.85,.85)*Math.min(1,p.alt/8)
    p.bank+=(roll-p.bank)*(1-Math.exp(-dt*9))
    if(!p.alt)p.bank=0
    const roof=p.launchHeight?0:strike(p,u,v)
    if(roof){
      crash('stone',Math.max(10,Math.abs(speed)))
      shake25=7;p.auto=null;p.rise=false;p.recovery=Math.max(previous+4,roof+10)
      p.alt=previous;p.speed=vx=vy=0;a=heading;p.hint='Building impact'
    }else if(stream99.has(u,v)){
      vx=(u-x)/dt;vy=(v-y)/dt;x=u;y=v
    }else{
      p.auto=null;p.speed=0;vx=vy=0;p.rise=false;p.hint='Map edge · turn back'
    }
    Object.assign(p,{x,y,a})
    updateHUD()
  }
  function updateHUD(){
    const p=pilot,{r,f,d,along}=nearest()
    const canLand=!p.heli&&p.alt>0&&p.alt<=240&&d<=1800&&r.L>=p.lift*11
    const bearing=Math.atan2(f.y-y,f.x-x)-a
    const arrow='↑↗→↘↓↙←↖'[(Math.round(bearing*4/Math.PI)%8+8)%8]
    const approach=!p.heli&&p.alt>240&&d<=1800
    const info=approach?'Descend to 240 m for L':p.auto?p.auto.roll?'Braking':'Landing…':p.hint||(!p.alt?p.heli?'E · Lift off':'Accelerate':p.heli&&p.speed<0?'Reverse':p.heli&&p.speed<1?'Hover':arrow+' '+f.code+' · '+(Math.hypot(f.x-x,f.y-y)/1000).toFixed(1)+' km')
    const put=(el,text)=>{if(el.textContent!==text)el.textContent=text}
    put($('flyState'),info)
    land.hidden=!canLand&&!p.auto
    if(!land.hidden)put(land,p.auto?'Cancel · L':'Land · '+f.name+' '+r.ref.split('/')[along<r.L/2?0:1]+' · L')
  }
  function mini(scale){
    g.save()
    for(const f of airports.fields)for(const r of f.runways){
      g.strokeStyle='#ffdc84';g.lineWidth=4
      g.beginPath();g.moveTo((r.start[0]-x)*scale,(r.start[1]-y)*scale)
      g.lineTo((r.end[0]-x)*scale,(r.end[1]-y)*scale);g.stroke()
    }
    g.restore()
  }
  return {board,disembark,step,assist,mini,zoom:cameraScale,here:()=>change('rescue'),preview:airArt.preview}
})()
