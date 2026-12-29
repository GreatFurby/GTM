// Airborne movement is camera-relative. Keep the horizon steady while steering.
const skydive=(()=>{
  const meter=document.createElement('div')
  meter.id='diveMeter';meter.hidden=true;document.body.append(meter)
  function deploy(){
    const d=onFoot.dive
    if(d.open)return
    d.open=true;d.inflation=0
  }
  function begin(plane){
    const speed=clip24(plane.speed,-12,32)
    onFoot.dive={plane,alt:plane.alt,t:0,fall:8,open:false,inflation:0,
      u:speed*Math.cos(a),v:speed*Math.sin(a),lean:0}
    document.body.classList.add('diving')
    $('hint').textContent='DRAG TO GLIDE'
    meter.hidden=false
    if(plane.alt<=100)deploy()
  }
  function finish(){
    delete onFoot.dive
    document.body.classList.remove('diving')
    meter.hidden=true;clearInputs();vx=vy=0
    $('hint').textContent='HOLD TO MOVE'
  }
  function zoom(){
    return clip24(Math.min(innerHeight,innerWidth)/(12+onFoot.dive.alt*1.14),3.8,driveZoom(0))
  }
  function step(dt){
    const d=onFoot.dive,p=d.plane
    d.t+=dt
    p.x+=dt*p.speed*Math.cos(p.a);p.y+=dt*p.speed*Math.sin(p.a)
    const forward=footAxisY||Number(!!(keys.w||keys.z||keys.ArrowUp))-Number(!!(keys.s||keys.ArrowDown))
    const side=axis||Number(!!(keys.d||keys.ArrowRight))-Number(!!(keys.a||keys.q||keys.ArrowLeft))
    const speed=(d.open?12:21)/Math.max(1,Math.hypot(forward,side))
    const f=1-Math.exp(-dt*(d.open?3:1.75)),c=Math.cos(cam.a),s=Math.sin(cam.a)
    d.u+=(speed*(forward*c-side*s)-d.u)*f
    d.v+=(speed*(forward*s+side*c)-d.v)*f
    d.lean+=(side*.45-d.lean)*f
    const u=x+d.u*dt,v=y+d.v*dt
    if(stream99.has(u,v)){x=onFoot.u=u;y=onFoot.v=v}
    if(d.open){
      d.inflation=Math.min(1,d.inflation+dt*2.5)
      d.fall+=(7-d.fall)*(1-Math.exp(-dt*7))
    }else d.fall=Math.min(64,d.fall+dt*22)
    d.alt=Math.max(0,d.alt-d.fall*dt)
    if(d.alt<=100)deploy()
    player.x=x;player.y=y;player.z=d.alt
    const label=(d.open?'Parachute':'Freefall')+' · '+Math.ceil(d.alt)+' m'
    if(meter.textContent!==label)meter.textContent=label
    return !d.alt
  }
  function draw(z){
    const d=onFoot.dive,k=d.inflation
    if(d.t<2){
      g.save();g.globalAlpha*=Math.min(1,2-d.t)
      flightModel.draw(d.plane,aviation.time);g.restore()
    }
    g.save();g.translate(x,y);g.rotate(cam.a+Math.PI/2)
    const size=Math.max(1,Math.min(1.55,z/28))
    g.scale(size/z,size/z)
    function oval(x,y,w,h,color){
      g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
    }
    if(d.alt<50)oval(4+d.alt*.5,6+d.alt*.4,10+19*k,6+6*k,'#10172255')
    g.rotate(d.lean+Math.sin(d.t*4)*.045)
    g.lineCap='round'
    function line(x,y,u,v,width,color){
      g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
    }
    const spread=1-k
    for(const i of [-1,1]){
      const foot=i*(4+10*spread),hand=i*(10+12*spread)
      line(i*4,5,foot,19,7,'#192737')
      line(i*4,4,foot,17,3,'#405365')
      oval(foot,20,3.8,5,'#101620');line(foot-2,23,foot+2,23,1.6,'#dde4e3')
      line(i*6,-5,hand,-9,7,'#192333')
      line(i*11,-6,i*12,-8,3,'#ee5330')
      line(hand,-9,hand+i*2,-16,5,'#35465a')
      oval(hand+i*2,-17,2.7,3,'#df9f77')
      if(k)for(let j=0;j<4;j++)line(i*10,-10,i*(6+j*11)*k,-34*k,1,'#e1e6e9')
    }
    oval(0,0,9,13,'#19212e')
    for(const i of [-1,1])line(0,3,i*8,-3,3,'#e44527')
    oval(0,-10,7,7,'#30211c');oval(-1,-12,5,4,'#50372a')
    if(k){
      g.save();g.scale(k,k)
      for(let j=-4;j<=4;j++){
        const u=j*10,v=-48+j*j*.77
        const shade=g.createLinearGradient(0,v-14,0,v+13)
        const white=Math.abs(j)===2
        shade.addColorStop(0,white?'#fff':'#ffb74c')
        shade.addColorStop(.42,white?'#e7f2fa':'#ff5029')
        shade.addColorStop(1,white?'#8092aa':'#842535')
        oval(u,v,7.3,15,shade)
        oval(u,v+9,4.6,3.5,white?'#576980':'#681d26')
      }
      g.restore()
    }
    g.restore()
  }
  return {begin,deploy,finish,step,zoom,draw}
})()
