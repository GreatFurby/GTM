// Smooth chase camera. Call once per frame after the physics step and before drawing.
// Reads the car (x, y, a, vx, vy) and moves cam towards it. Tunables live on cam in state.js.

// Critically damped spring (the classic "smooth damp"): glides to the target with no overshoot and, unlike plain
// exponential easing, also ramps its own speed up and down, so there is no abrupt start when the car turns or brakes.
// Stable at any frame time. Returns the new value; the speed is kept in cam[key].
function springCam(value, target, key, lag, dt) {
  if (lag <= 0) {
    cam[key] = 0;
    return target
  }
  const w = 2 / lag,
    k = w * dt,
    damp = 1 / (1 + k + .48 * k * k + .235 * k * k * k),
    gap = value - target,
    t = (cam[key] + w * gap) * dt
  cam[key] = (cam[key] - w * t) * damp
  return target + (gap + t) * damp
}

function updateCamera(dt, w, h, z) {
  // Teleports (reset, respawn, church/bridge shortcuts) and the benchmark must not make the view glide across the map.
  // The flag stays set while a benchmark runs so the first frame after it snaps as well.
  if(player.m.category===5&&player.m.bus){const ps=parts24(player),minX=Math.min(...ps.map(p=>p.x)),maxX=Math.max(...ps.map(p=>p.x)),minY=Math.min(...ps.map(p=>p.y)),maxY=Math.max(...ps.map(p=>p.y));cam.x=(minX+maxX)/2;cam.y=(minY+maxY)/2;cam.a=cam.snap?a:springCam(cam.a,cam.a+Math.atan2(Math.sin(a-cam.a),Math.cos(a-cam.a)),'sa',cam.turnLag,dt);cam.off=Math.hypot(x-cam.x,y-cam.y);cam.snap=false;return}
  const jumped = cam.snap || bench || Math.hypot(x - cam.x, y - cam.y) > 40
  cam.snap = !!bench
  if (jumped) {
    cam.x = x;
    cam.y = y;
    cam.a = a;
    cam.sx = cam.sy = cam.sa = 0
    cam.off = 0
    return
  }

  // Aim a little ahead of the car along its velocity, then glide towards that point.
  const lead=onFoot ? .32 : cam.lookAhead
  cam.x = springCam(cam.x, x + vx * lead, 'sx', cam.posLag, dt)
  cam.y = springCam(cam.y, y + vy * lead, 'sy', cam.posLag, dt)

  // Turn towards the car's heading the short way round, so crossing +-180 degrees never spins the view.
  const turn = Math.atan2(Math.sin(a - cam.a), Math.cos(a - cam.a))
  cam.a = springCam(cam.a, cam.a + turn, 'sa', onFoot ? .22 : cam.turnLag, dt)

  // Safety net: however hard the car brakes or crashes, it must stay comfortably on screen.
  const limit = cam.maxOffset * Math.min(w, h) / (2 * z)
  let dx = x - cam.x,
    dy = y - cam.y,
    d = Math.hypot(dx, dy)
  if (d > limit) {
    cam.x = x - dx * limit / d;
    cam.y = y - dy * limit / d;
    d = limit
  }
  cam.off = d
}
