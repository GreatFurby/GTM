let pauseOffset40=0
function frame(now) {
  now-=pauseOffset40
  now = Math.max(last, now)
  const readyV=!inspector40.active&&ready40();if(!inspector40.active)stream99.sampleV(readyV)
  if (!readyV) {
    railTraffic.pause()
    aviation.pause()
    pauseOffset40+=now-last;
    requestAnimationFrame(frame);
    return
  }
  if (garage.open || menu.open || race52.paused || delivery.paused) {
    railTraffic.pause()
    aviation.pause()
    last = now;
    requestAnimationFrame(frame);
    return
  }
  if(refreshRender653){releaseRaster653();refreshRender653=false;}
  g=screen17;
  sync24()
  tick13 = now;
  sample(now);
  if (sink) {
    const t = (now - sink.start) / 1000,
      p = 1 - (1 - Math.min(1, t / 1.65)) ** 3
    x = sink.u + sink.dx * p;
    y = sink.v + sink.dy * p
    if (t >= 3.65) {
      race52.reset61();
      [x, y, a] = player.postVan ? deliveryRoute.roadside(sink,safeRoad) : sink.spot;
      cam.snap = true;
      vx = vy = 0;
      clearInputs();
      restartTerrain()
    }
  }
  const elapsed = (now - last) / 1000 || .016
  let dt = clip24(elapsed, .0001, .035);
  last = now;
  const safe99=[x,y];weatherStep40(dt);
  const aerial=onFoot?.dive||(pilot&&!pilot.heli?pilot:null)
  const high=aerial?.alt>=135
  if(!bench&&!high)farmyards.prepare()
  const cab=railTraffic.driver,mech=player.m.spider&&!bench
  const range=mech?Math.hypot(innerWidth,innerHeight)/(2*driveZoom(0))+55:Math.hypot(innerWidth, innerHeight) / 7 + 24 + cam.off + (player.m.extra93?length24(player.m):0)
  let roads = nearRoads(15).filter(r => !r.fixed && !r.lowerT && x + 15 >= r.l17 && x - 15 <= r.r17 && y + 15 >= r.t17 && y - 15 <= r
    .b17),
    buildings = nearBuildings(range),
    fields = nearFields(range);
  let on = !bankT&&(pumpSample89(x,y).d<2 || !!deck19 || paved652(x, y) || roads.some(r => r.p.some((p, i) => i && dist(p, r.p[i - 1]) < r.w / 2 + 2))),
    speed = Math.hypot(vx, vy),
    forward = vx * Math.cos(a) + vy * Math.sin(a),
    drift = held('drift') || keys[' '];
  weatherOnRoad40 = on;
  const preTurn = a;
  let steer = axis || (held("right56") || keys.ArrowRight || keys.d ? 1 : 0) - (held("left56") || keys.ArrowLeft || (pilot?keys.q:keys.a) ? 1 : 0);
  const m24 = player.m,
    sand30Grip = on || m24.monster ? 1 : sandGrip30(fields),
    traction24 = on ? 1 : m24.dirt * sand30Grip
  if(!onFoot&&!pilot&&!mech&&!cab)a=steer57(player,a,steer,speed,forward,traction24,dt,!air20&&!sink,!bench)
  const throttle = touch56.update(race52.running && !sink && !bench) || held("gas") || keys.ArrowUp || (pilot?keys.z:keys.w),
    down = held("brake") || keys.ArrowDown || keys.s
  if((player.m.bike&&throttle||player.m.horse&&speed>.15)&&!player.fall82)player.pedal82=(player.pedal82||0)+dt*(3+speed*.7);
  if(!onFoot&&!pilot&&!cab)gearbox25(player, speed, dt, throttle || down, forward < -.5)
  audio?.update(speed, on, throttle && forward >= 0 || down && forward < 0, down && forward > 0 || throttle && forward < 0,
    drift, Math.abs(-vx * Math.sin(a) + vy * Math.cos(a)))
  if(onFoot)streetLife.move(dt)
  else if(pilot)flight.step(dt,steer,throttle,down||drift)
  else if(mech){
    // Keep walking at real speed on slower displays without making the
    // regular vehicle physics take oversized collision steps.
    const duration=clip24(elapsed,.0001,.1),steps=Math.ceil(duration/.035)
    for(let i=0;i<steps;i++)spider.step(duration/steps,steer,throttle,down,drift,buildings,fields)
    if(!depth)buildings=buildings.filter(p=>!spider.destroyed(p))
  }
  else if (!bench && air20) fly20(dt, buildings, fields, roads, now);
  else if (!bench && !sink && player.fall82) bikeRecover82(dt);
  else if (!cab && !bench && !sink && !race52.locked) {
    ;[vx,vy]=engine57(player,a,vx,vy,forward,throttle,down,drift,on,traction24,sand30Grip,dt,deck19)
    gravityT(dt);const pumpOldX=x,pumpOldY=y; move24(dt, preTurn, buildings, fields, now); pumpPhysics89(dt,now,pumpOldX,pumpOldY);
    if (!air20 && !player.fall82) terrainStep(now, roads, fields)
  }
  let w = innerWidth,
    h = innerHeight,
    z;
  if (!bench) {
    const gap = (onFoot?.dive?skydive.zoom():pilot?flight.zoom():cab?railCab.zoom():driveZoom(speed)) - zoom
    // Ease in over a couple of seconds, pull back promptly on acceleration.
    const approaching=!onFoot&&!pilot&&!cab&&player.m.category===0&&speed<15/3.6&&gap>0&&zoom>=(mobile?8:15)
    const rate=approaching?1.25:1.5+Math.min(1.5,Math.abs(gap)*.5)
    zoom += gap * (1 - Math.exp(-dt * rate))
  }
  if(mech&&!streetLife.transition)zoom=driveZoom(speed)
  z = zoom / (1 + Math.max(0,altitude20()) * .024);
  sync24();
  if (!bench) {
    railTraffic.step(dt,w,h,z)
    if(pilot)player.z=100
    if(cab){sync24();player.z=100;railCab.update()}
    if(!high){
    traffic24(dt, now, w, h, z);
    cycleStep86(dt,now,w,h,z);
    npcWaterStepM(dt,w,h,z);
    parkedStep74(dt,now);
    railTraffic.contacts()
    streetSeats.step(w,h,z,now)
    farmyards.step(dt,now)
    }
    fuel.step(dt,high,clip24(elapsed,0,.25))
    aviation.step(dt)
    carBlast.step(dt)
    carBody.step(Math.min(.25,elapsed))
    streetLife.step(dt,now)
    if(!high){
    pedestriansStep40(dt, now, w, h, z);
    beachStep40(dt, now, fields);
    parkLifeStep69(dt,now,w,h,z); soccerStep77(dt,w,h,z); playgroundStep79(dt,w,h,z); boulesStep81(dt,w,h,z); pumpStep89(dt); eqStep97(dt,w,h,z)
    streetLife.separatePeople()
    }
  }
  if(!bench){taxi.step(Math.min(.25,elapsed));delivery.step(elapsed);race52.tick(dt)}
  // Finish may open the results dialog halfway through the frame.
  if(race52.results){requestAnimationFrame(frame);return}
  if(!bench&&!cab&&!pilot&&!onFoot)yardStep65(now);
  if(!bench&&!stream99.has(x,y)&&stream99.has(...safe99)){[x,y]=safe99;vx=vy=0;sync24(true)}
  gardens16.step(dt)
  updateCamera(dt, w, h, z);

  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h
  }
  const scale17 = pixelRatio17(),
    sw = Math.round(w * scale17),
    sh = Math.round(h * scale17)
  if (scale17 < 1) {
    if (world17.width !== sw || world17.height !== sh) {
      world17.width = sw;
      world17.height = sh
    }
    g = worldCtx;
    g.setTransform(sw / w, 0, 0, sh / h, 0, 0)
  }
  g.fillStyle = '#748b48';
  g.fillRect(0, 0, w, h);
  g.save();
  shake25 *= Math.exp(-dt * 9);
  const shake20 = shake25 + Math.max(0, 1 - (now - landed20) / 340) * 4;
  g.translate(w / 2 + shake20 * Math.sin(now * .145), h / 2 + shake20 * Math.cos(now * .12));
  // The vehicle points along local +X. The camera turns after the car's nose (smoothed), even in reverse.
  const heading = -Math.PI / 2 - cam.a
  const cos = Math.abs(Math.cos(heading)), sin = Math.abs(Math.sin(heading))
  // Conservative world bounds for rotated corners, with shake overscan.
  const viewW = w * cos + h * sin + 32, viewH = w * sin + h * cos + 32
  g.rotate(heading)
  g.scale(z, z);
  g.translate(-cam.x, -cam.y);
  g.beginPath();
  if(!high){
  g.save()
  g.rect(0,0,W,W);for(const k of stream99.ids(cam.x,cam.y,Math.hypot(viewW,viewH)/z)){const [i,j]=k.split("_").map(Number);if(i>=30||j>=30||i<0||j<0)g.rect(i*500,j*500,500,500)}
  g.clip();
  // Culling and the 3D lean of buildings and trees are centred on the view, so x/y point at the camera while the
  // scenery is drawn. Anything about the car itself (bridge logic, the car sprite) gets its own position back.
  const carX = x, carY = y
  x = cam.x;
  y = cam.y
  render17(fields, viewW, viewH, z); soccerGround77(viewW,viewH,z); playgroundGround79(viewW,viewH,z); boulesGround81(viewW,viewH,z); pumpGround89(viewW,viewH,z); eqGround97(viewW,viewH,z);
  cropRows.ground(fields,roads,now,viewW,viewH,z,!bench&&!pilot&&!cab&&!mech&&!onFoot&&!air20&&!deck19&&!sink&&!player.m.bike&&!player.m.horse)
  restaurants.draw(viewW,viewH,z,now)
  postOffices.draw(viewW,viewH,z)
  gardens16.draw(viewW,viewH,z,now)
  yardPaint65(viewW,viewH,z,now,true);
  drawCrossings40(viewW, viewH, z);
  drawStopLines40(viewW, viewH, z);
  trailPaint(viewW, viewH, z);
  carBlast.ground()
  drawApproachesU(Math.hypot(viewW,viewH)/(2*z)+50);
  drawStock(fields, viewW, viewH, z);
  if(!bench)airside.ground(viewW,viewH,z)
  if(!bench)farmyards.paint()
  yardPaint65(viewW,viewH,z,now,false);
  if(!bench)fuel.paint(false)
  beachDraw40(fields, viewW, viewH, z, now);
  pedestriansDraw40(viewW, viewH, z); soccerDraw77(viewW,viewH,z); playgroundDraw79(viewW,viewH,z); boulesDraw81(viewW,viewH,z); pumpDraw89(viewW,viewH,z); eqDraw97(viewW,viewH,z);
  if(!bench)drawBikeRacks(now,Math.hypot(viewW,viewH)/(2*z)+5)
  parkLifeDraw69(viewW,viewH,z);
  gravesDraw100(viewW,viewH,z,now);
  shrubsDraw69(viewW,viewH,z);
  // Fallen poles belong below people, walls and projected roofs.
  const hits=bench?[]:visibleDamage(viewW,viewH,z)
  drawHits(now,viewW,viewH,z,hits,true)
  if(!bench)wasteBaskets.draw(viewW,viewH,z,now)
  // Ground-level walkers and bikes must pass behind projected roofs.
  const streetPlayer=!pilot&&!mech&&!cab&&!deck19&&!air20&&(onFoot||player.m.bike)
  if(!bench){streetLife.drawDrivers();postTraffic.draw()}
  cycleDraw86(false,viewW,viewH,z)
  if(streetPlayer){
    x=carX;y=carY
    drawRoadPlayer()
    x=cam.x;y=cam.y
  }
  if (!depth) buildings.forEach((p, i) => {
    poly(p.map(([u, v]) => [u + 4, v + 5]), '#0005');
    poly(p, ['#a45e46', '#8b493a', '#777779', '#b77b53'][p.roof]);
    path(p);
    g.closePath();
    g.strokeStyle = '#493f38';
    g.lineWidth = .7;
    g.stroke();
    let u = p[0],
      v = p[Math.floor(p.length / 2)];
    g.strokeStyle = '#ffffff33';
    g.beginPath();
    g.moveTo(...u);
    g.lineTo(...v);
    g.stroke()
  });
  if(mech)spider.ground()
  if(mech&&depth)spider.town(viewW,viewH,z)
  else if (depth) city(buildings, viewW, viewH, z);
  else roadside(viewW, viewH, z);
  storePaint40(viewW, viewH, z);
  drawSignals40(viewW, viewH, z, now);
  drawHits(now,viewW,viewH,z,hits,false)
  if(!bench){
    airside.towers()
    if(pilot)flightModel.draw(pilot,aviation.time,true)
    aviation.render(0,viewW,viewH,z)
  }
  streetLife.drawParked(viewW,viewH,z)
  parkedDraw73(viewW,viewH,z,carX,carY,w,h);race52.paint54();renderCars24(false, viewW, viewH, z);race52.cars(false);npcWaterDrawM();
  if(!bench)railTraffic.paint(false,viewW,viewH,z)
  x = carX;
  y = carY
  bridgePaint19(viewW, viewH, z);
  const belowRail=!pilot&&!mech&&!cab&&!deck19&&!air20
  if(belowRail&&!streetPlayer)drawRoadPlayer()
  x = cam.x;
  y = cam.y
  // Ground traffic passes under aircraft wings, above their shadows.
  streetLife.drawParked(viewW,viewH,z,true)
  if(!bench)aviation.render(1,viewW,viewH,z)
  stream99.railBridges(viewW,viewH,z)
  renderCars24(true, viewW, viewH, z);cycleDraw86(true,viewW,viewH,z);race52.cars(true);
  if(!bench)railTraffic.paint(true,viewW,viewH,z)
  assetHighlight71(viewW,viewH,z,now);
  x = carX;
  y = carY
  if(deck19?.tunnelT){
    paintT(viewW,viewH,z)
    tubePassU=true
    try{renderCars24(true,viewW,viewH,z);cycleDraw86(true,viewW,viewH,z);race52.cars(true)}
    finally{tubePassU=false}
  }
  if(!bench&&!deck19)fuel.paint(true)
  if(mech)spider.draw()
  else if(!pilot&&!cab&&!belowRail)drawRoadPlayer()
  function drawRoadPlayer(){
  if(onFoot){if(!onFoot.dive&&!streetLife.steppingOut)pedDraw40(onFoot);if(!deck19?.tunnelT)flyingGullsPaint40();return}
  vehicle20(now);
  if (sink) {
    const p = Math.min(1, Math.max(0, (now - sink.start - 700) / 2250))
    g.globalAlpha = 1 - p * p * (3 - 2 * p);
    g.scale(1 - .12 * p, 1 - .10 * p)
  }
  if(player.fall82){
    if(player.m.horse){g.save();g.scale(1,.55);horseDraw94(g,player,true);g.restore()}
    else drawBikeFall(g,player,player.fall82)
  }else {if(eqJump97&&player.m.horse&&!player.m.carriage){const lift=Math.sin(eqJump97/.65*Math.PI)*.12;g.scale(1+lift,1+lift)}drawRig24(g, player)}
  g.restore();
  if(player.fall82){const f=player.fall82;g.save();if(f.t<.8){g.translate(f.rx,f.ry);g.rotate(f.heading);g.scale(1.6,.8);g.translate(-f.rx,-f.ry)}pedDraw40({u:f.rx,v:f.ry,h:f.heading,phase:f.phase,look:f.look,state:f.t<.8?'idle':'walk'});g.restore()}
  if(!deck19?.tunnelT)flyingGullsPaint40();
  }
  cropRows.foreground()
  debris25();
  effects13();
  if(!bench&&!deck19?.tunnelT)aviation.render(2,viewW,viewH,z)
  g.restore()
  }
  if(aerial?.alt>60)skyTerrain.draw(aerial,w,h,z)
  if(!bench&&!high){streetLife.paint();carBlast.draw();streetLife.drawEjection();delivery.draw(z,w,h,heading)}
  if(pilot)flightModel.draw(pilot,aviation.time)
  if(onFoot?.dive)skydive.draw(z)
  g.restore();
  if(!deck19?.tunnelT)weatherDraw40(w, h, z, shake20, now);
  if(mech&&weather40.look.nightness>.1){
    g.save()
    g.translate(w/2+shake20*Math.sin(now*.145),h/2+shake20*Math.cos(now*.12))
    g.rotate(heading);g.scale(z,z);g.translate(-cam.x,-cam.y)
    spider.lights()
    g.restore()
  }
  if (scale17 < 1) {
    g = screen17;
    g.drawImage(world17, 0, 0, w, h)
  }
  race52.overlay(w,h,z,heading);mini(w, h, roads);
  if(!onFoot)speedometer(w, h, Math.hypot(vx, vy) * 3.6);
  document.querySelector('#s').textContent = onFoot ? onFoot.dive?'SKYDIVING':onFoot.swim?'SWIMMING':'ON FOOT' : cab ? 'RAIL' : mech ? spider.status() : sink ? 'SINKING…' : player.fall82 ? 'RETRIEVING BICYCLE…' : bench ? (depth ? '3D ' : '2D ') + Math.ceil((11000 - (now -
      (bench.start ?? now))) / 1000) + 's' : air20 ? 'AIR · ' + air20.h.toFixed(1) + ' m' : bankT?'EMBANKMENT':deck19 ? (deck19.tunnelT?'TUNNEL · ':'BRIDGE · ') +
    altitude20().toFixed(1) + ' m' : under19 ? 'UNDER BRIDGE' : on ? 'ROAD' : 'OFF ROAD';
  requestAnimationFrame(frame)
}

function steer57(o,a,steer,speed,forward,traction24,dt,ground=true,canSpin=true){const m24=o.m
  o.slip25 = Math.max(0, (o.slip25 || 0) - dt)
  if (ground && canSpin) a += (o.spin25 || 0) * dt
  o.spin25 = (o.spin25 || 0) * Math.exp(-dt * 2.15)
  o.turn += (steer - o.turn) * (1 - Math.exp(-dt * (m24.T ? 6 : 14)))
  if (ground) a += o.turn * dt * Math.min(speed / m24.radius, (m24.lock / 15) * Math.min(1, 5 / m24.radius) / (
    1 + speed * .016)) * Math.sqrt(traction24 * weatherGrip25) * (forward < 0 ? -1 : 1);
  return a
}
function engine57(o,a,vx,vy,forward,throttle,down,drift,on,traction24,sand30Grip,dt,deck19){const m24=o.m
    fuel.burn(o,Math.hypot(vx,vy),throttle||down,dt)
    if(fuel.empty()){
      throttle=throttle&&forward<-.1
      down=down&&forward>.1
    }
    o.braking = drift || down && forward > 0 || throttle && forward < 0
    const brake24 = m24.brake * weatherBrake25
    let acc = drift ? 0 : (throttle ? (forward < 0 ? brake24 : m24.acc) : 0) - (down ? (forward > 0 ? brake24 : Math.min(
      6, m24.acc)) : 0)
    const damaged=carBody.critical(o)
    if(damaged&&!o.braking)acc*=.62
    acc *= traction24 * (o.change && !o.braking ? .27 : 1)
    if (deck19) {
      const q = project19(deck19, o.x, o.y),
        slope = (height20(deck19, q.s + 1) - height20(deck19, q.s - 1)) * .5 * (q.e.fx*Math.cos(a)+q.e.fy*Math.sin(a))
      vx -= q.e.fx * 9.81 * slope * dt;
      vy -= q.e.fy * 9.81 * slope * dt
    }
    if(fuel.empty()&&!o.braking)acc=0
    vx += Math.cos(a) * acc * dt;
    vy += Math.sin(a) * acc * dt;
    let f = vx * Math.cos(a) + vy * Math.sin(a),
      l = -vx * Math.sin(a) + vy * Math.cos(a);
    l *= Math.exp(-dt * (drift ? 1.2 : o.slip25 > .05 ? 1.65 : m24.grip * traction24) * weatherGrip25);
    if (drift) {
      const m = Math.hypot(f, l),
        ratio = Math.max(0, 1 - brake24 * 1.35 * dt / (m || 1))
      f *= ratio;
      l *= ratio
    }
    f *= Math.exp(-dt * ((throttle || down ? .014 : .21) + (!on ? (1 - m24.dirt) * .65 + (1 - sand30Grip) * 1.8 : 0)));
    if(damaged&&f>m24.max*.55/3.6)f=Math.max(m24.max*.55/3.6,f-dt*(Math.max(0,acc)+5))
    if (o.slip25 < .04) f = clip24(f, (m24.bike||m24.horse) ? -1.2 : -Math.min(13, m24.max / 9), m24.max / 3.6);
    vx = f * Math.cos(a) - l * Math.sin(a);
    vy = f * Math.sin(a) + l * Math.cos(a);
 return [vx,vy]
}
