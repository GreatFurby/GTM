// Road-side pedestrians. Density follows the same local housing map as traffic:
// countryside cells get an occasional lone walker, villages some, towns many.
// Pedestrians are ambient scenery: cars never collide with them, and they
// sprint clear whenever a moving car is about to cross their position.
const pedHouses40 = new Map(base40.urban),
  pedDensity40 = [1, 6, 22, 38],
  pedKind40 = new Map(),
  pedKindWeight40 = [0, 1, .68, .72, .46, 0],
  people40 = []
roads.forEach((r, i) => {
  const meta = base40.graph[i]
  pedKind40.set(r, meta ? meta[0] : 1)
})

const pedActivityKeys40 = [
    [0, .16], [4.8, .12], [6.2, .38], [7.5, .85], [9, .85], [12, .95], [14, .82],
    [16.5, .96], [18.5, 1.05], [20.5, .82], [22, .55], [23, .32], [24, .16]
  ],
  pedShirts40 = ['#d94f45', '#3f7fb3', '#e1b34a', '#5e9b63', '#8e5aa8', '#d7d3c8', '#d97a46', '#3d5a73', '#c85b76', '#38a39c'],
  pedPants40 = ['#343b4c', '#4b4038', '#2c3e55', '#5b5f66', '#39332e', '#3f5060'],
  pedSkin40 = ['#f1c7a3', '#d9a57d', '#b57e59', '#8b5e42', '#f5d6ba'],
  pedHair40 = ['#2d221b', '#4a3424', '#7d5a32', '#b7a48c', '#1f1b1a', '#7b6a5c', '#b8864d'],
  pedHats40 = ['#324b66', '#b74b42', '#d4b45e', '#4b6a50', '#e6dfd0'],
  pedBags40 = ['#3b3b42', '#6f4a33', '#34556b', '#7a3f44'],
  pedUmbrellas40 = ['#c94c4c', '#386fa4', '#d6a93a', '#3f7a58', '#7b5aa6', '#4a4d57', '#d27a4a']

let pedNext40 = 0,
  pedTarget40 = 0,
  pedTargetDue40 = 0,
  pedWarm40 = 0,
  pedLastX40 = -1e9,
  pedLastY40 = -1e9,
  pedInit40 = false,
  pedWaitZoom40 = false

function pedClamp40(v, l, h) {
  return v < l ? l : v > h ? h : v
}

function pedWrap40(a) {
  return Math.atan2(Math.sin(a), Math.cos(a))
}

// 0 = countryside, 1 = small village, 2 = larger village, 3 = town / city.
function pedZoneAt40(u, v) {
  const i = Math.floor(u / 128),
    j = Math.floor(v / 128)
  let s = 0
  for (let di = -1; di <= 1; di++)
    for (let dj = -1; dj <= 1; dj++) s += pedHouses40.get((i + di) * 512 + j + dj) || 0
  return s < 70 ? 0 : s < 200 ? 1 : s < 420 ? 2 : 3
}

function pedActivity40(minutes) {
  const m = (((minutes % 1440) + 1440) % 1440) / 60
  let i = 0
  while (i < pedActivityKeys40.length - 2 && m >= pedActivityKeys40[i + 1][0]) i++
  const A = pedActivityKeys40[i],
    B = pedActivityKeys40[i + 1],
    t = (m - A[0]) / (B[0] - A[0] || 1),
    time = A[1] + (B[1] - A[1]) * t,
    weather = pedClamp40(1 - weather40.rain * .52 - Math.max(0, weather40.fog - .25) * .42, .26, 1)
  return time * weather
}

function pedTargetNow40(viewR) {
  const unit = pedClamp40((viewR + 28) ** 2 / (68 * 68), .7, 1.45),
    zone = pedZoneAt40(x, y)
  return Math.min(52, Math.round(pedDensity40[zone] * unit * pedActivity40(weather40.minutes)))
}

function pedMakePath40(r, lane) {
  const p = r.p,
    pts = []

  function add(u, v) {
    const l = pts[pts.length - 1]
    if (!l || (u - l[0]) ** 2 + (v - l[1]) ** 2 > .01) pts.push([u, v])
  }
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1],
      b = p[i],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = Math.hypot(dx, dy)
    if (L < .05) continue
    const nx = -dy / L * lane,
      ny = dx / L * lane
    add(a[0] + nx, a[1] + ny)
    add(b[0] + nx, b[1] + ny)
  }
  if (pts.length < 2) return null
  const lens = []
  for (let i = 1; i < pts.length; i++) lens.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  return {
    pts,
    lens
  }
}

function pedArc40(path, idx, s, dir, dist) {
  let left = dist
  const n = path.lens.length
  for (let guard = 0; guard < 240 && left > 1e-6; guard++) {
    const avail = dir > 0 ? path.lens[idx] - s : s
    if (left <= avail) {
      s += dir * left
      break
    }
    left -= avail
    if (dir > 0) {
      if (idx < n - 1) {
        idx++
        s = 0
      } else {
        dir = -1
        s = path.lens[idx]
      }
    } else {
      if (idx > 0) {
        idx--
        s = path.lens[idx]
      } else {
        dir = 1
        s = 0
      }
    }
  }
  return {
    idx,
    s,
    dir
  }
}

function pedPos40(path, idx, s) {
  const i = Math.max(0, Math.min(path.lens.length - 1, idx)),
    a = path.pts[i],
    b = path.pts[i + 1],
    L = path.lens[i],
    t = Math.max(0, Math.min(1, L ? s / L : 0))
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]
}

function pedNearest40(path, u, v) {
  let best = {
    d2: Infinity,
    idx: 0,
    s: 0,
    u,
    v
  }
  for (let i = 0; i < path.lens.length; i++) {
    const A = path.pts[i],
      B = path.pts[i + 1],
      dx = B[0] - A[0],
      dy = B[1] - A[1],
      L2 = dx * dx + dy * dy || 1
    let t = ((u - A[0]) * dx + (v - A[1]) * dy) / L2
    t = Math.max(0, Math.min(1, t))
    const X = A[0] + dx * t,
      Y = A[1] + dy * t,
      d2 = (u - X) ** 2 + (v - Y) ** 2
    if (d2 < best.d2) best = {
      d2,
      idx: i,
      s: t * path.lens[i],
      u: X,
      v: Y
    }
  }
  return best
}

function pedFree40(u, v, size = .32) {
  return stream99.has(u,v) && free28(u, v, size)
}

function pedBuildSegs40(range) {
  const segs = []
  let acc = 0
  for (const r of nearRoads(range + 10)) {
    if (r.fixed) continue
    const kw = pedKindWeight40[pedKind40.get(r) || 1] || 0
    if (!kw) continue
    const p = r.p
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1],
        b = p[i],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy)
      if (len < 2.5) continue
      if (Math.max(a[0], b[0]) < x - range || Math.min(a[0], b[0]) > x + range || Math.max(a[1], b[1]) < y - range || Math.min(a[1],
          b[1]) > y + range) continue
      acc += len * kw
      segs.push({
        r,
        i,
        len,
        cum: acc
      })
    }
  }
  return {
    segs,
    total: acc
  }
}

function pedTrySpawn40(minD, maxD, zonePlayer) {
  const set = pedBuildSegs40(maxD + 12)
  if (!set.total) return false
  for (let attempt = 0; attempt < 60; attempt++) {
    const pick = Math.random() * set.total
    let lo = 0,
      hi = set.segs.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (set.segs[mid].cum < pick) lo = mid + 1
      else hi = mid
    }
    const seg = set.segs[lo],
      r = seg.r,
      p = r.p,
      a = p[seg.i - 1],
      b = p[seg.i],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = seg.len,
      t = .07 + .86 * Math.random(),
      u0 = a[0] + dx * t,
      v0 = a[1] + dy * t,
      d = Math.hypot(u0 - x, v0 - y)
    if (d < minD || d > maxD) continue
    const zc = pedZoneAt40(u0, v0)
    if (Math.random() > Math.min(1, pedDensity40[zc] / pedDensity40[zonePlayer])) continue
    const side = Math.random() < .5 ? -1 : 1,
      lane = side * (r.w * .5 + .58 + Math.random() * .32),
      nx = -dy / L * lane,
      ny = dx / L * lane,
      u = u0 + nx,
      v = v0 + ny
    if (!pedFree40(u, v, .62)) continue
    if (people40.some(q => (q.u - u) ** 2 + (q.v - v) ** 2 < 4)) continue
    if (Math.hypot(u - x, v - y) < 7) continue
    const path = pedMakePath40(r, lane)
    if (!path || !path.lens.length) continue
    const near = pedNearest40(path, u, v)
    if (near.d2 > 1.2) continue
    let dir = Math.random() < .5 ? 1 : -1
    const prA = pedArc40(path, near.idx, near.s, dir, 2.4),
      ppA = pedPos40(path, prA.idx, prA.s)
    if (!pedFree40(ppA[0], ppA[1], .3)) {
      const prB = pedArc40(path, near.idx, near.s, -dir, 2.4),
        ppB = pedPos40(path, prB.idx, prB.s)
      if (pedFree40(ppB[0], ppB[1], .3)) dir = -dir
      else continue
    }
    const start = pedPos40(path, near.idx, near.s),
      idle = Math.random() < .18,
      look = {
        shirt: pedShirts40[(Math.random() * pedShirts40.length) | 0],
        pants: pedPants40[(Math.random() * pedPants40.length) | 0],
        skin: pedSkin40[(Math.random() * pedSkin40.length) | 0],
        hair: pedHair40[(Math.random() * pedHair40.length) | 0],
        hat: Math.random() < .28 ? 1 + ((Math.random() * 2) | 0) : 0,
        hatCol: pedHats40[(Math.random() * pedHats40.length) | 0],
        backpack: Math.random() < .22,
        bagCol: pedBags40[(Math.random() * pedBags40.length) | 0],
        dress: Math.random() < .18,
        umbrella: Math.random() < .62,
        umbCol: pedUmbrellas40[(Math.random() * pedUmbrellas40.length) | 0],
        scale: .92 + Math.random() * .16
      }
    people40.push({
      path,
      road: r,
      lane,
      crossCooldown: 2 + Math.random() * 5,
      idx: near.idx,
      s: near.s,
      dir,
      u: start[0],
      v: start[1],
      h: start[2] + (dir < 0 ? Math.PI : 0),
      phase: Math.random() * 6.283,
      walkSpeed: 1.04 + Math.random() * .46,
      sprint: 4.05 + Math.random() * 1.1,
      state: idle ? 'idle' : 'walk',
      idleT: 1.4 + Math.random() * 3,
      pauseT: 6 + Math.random() * 11,
      dodgeT: 0,
      dodgeDur: .8,
      dodgeUx: 0,
      dodgeUy: 0,
      recoverT: 0,
      retIdx: near.idx,
      retS: near.s,
      retU: start[0],
      retV: start[1],
      retDir: dir,
      prefSide: side,
      look,
      age: 0
    })
    return true
  }
  return false
}

function pedClearRay40(u, v, dx, dy) {
  let clear = 0
  for (let d = .55; d <= 4.8; d += .55) {
    if (!pedFree40(u + dx * d, v + dy * d, .3)) break
    clear = d
  }
  return clear
}

// Pick a clear escape direction, mostly sideways away from the car's travel line.
function pedChooseDodge40(o, car, cvx, cvy) {
  if(o.state!=='dodge'&&o.state!=='flee')o.leapAt=tick13
  const sp = Math.hypot(cvx, cvy) || 1,
    ux = cvx / sp,
    uy = cvy / sp,
    rx = o.u - car.x,
    ry = o.v - car.y,
    along = rx * ux + ry * uy
  let lx = rx - ux * along,
    ly = ry - uy * along,
    ll = Math.hypot(lx, ly)
  const rd = Math.hypot(rx, ry) || 1
  if (ll < .25) {
    const ps = o.prefSide || 1
    lx = -uy * ps
    ly = ux * ps
  } else {
    lx /= ll
    ly /= ll
  }
  const base = Math.atan2(ly, lx),
    offsets = [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.65, -1.65, 2.2, -2.2, Math.PI]
  let best = -Infinity,
    bestA = base
  for (const off of offsets) {
    const a = base + off,
      dx = Math.cos(a),
      dy = Math.sin(a),
      clear = pedClearRay40(o.u, o.v, dx, dy),
      align = dx * lx + dy * ly,
      rad = dx * rx / rd + dy * ry / rd,
      par = Math.abs(dx * ux + dy * uy),
      score = Math.min(clear, 3.6) * 1.7 + align * 1.1 + rad * .15 - par * 1.6
    if (score > best) {
      best = score
      bestA = a
    }
  }
  o.dodgeUx = Math.cos(bestA)
  o.dodgeUy = Math.sin(bestA)
}

function pedStartDodge40(o, car, cvx, cvy) {
  pedChooseDodge40(o, car, cvx, cvy)
  const sp = Math.hypot(cvx, cvy) || 0
  o.state = 'dodge'
  o.dodgeT = 0
  o.dodgeDur = pedClamp40(.66 + sp * .02, .7, 1.25)
}

// Returns 0 when safe, otherwise the time until the car reaches the expanded footprint.
function pedThreat40(o, car, cvx, cvy, minimum=1.3) {
  const sp = Math.hypot(cvx, cvy)
  if (sp < minimum) return 0
  const dx = o.u - car.x,
    dy = o.v - car.y
  if (Math.abs(dx) > 38 || Math.abs(dy) > 38) return 0
  const cos = Math.cos(car.a),
    sin = Math.sin(car.a),
    lf = dx * cos + dy * sin,
    lr = -dx * sin + dy * cos,
    vf = cvx * cos + cvy * sin,
    vl = -cvx * sin + cvy * cos,
    hl = car.L * .5 + .55,
    hb = car.B * .5 + .66 + Math.min(.3, sp * .014),
    H = Math.min(1.3, .45 + sp * .045)

  function span(l0, v, h) {
    if (Math.abs(v) < .01) return Math.abs(l0) <= h ? [0, H] : null
    let a = (l0 - h) / v,
      b = (l0 + h) / v
    if (a > b) {
      const t = a
      a = b
      b = t
    }
    a = Math.max(0, a)
    b = Math.min(H, b)
    return a <= b ? [a, b] : null
  }
  const A = span(lf, vf, hl),
    B = span(lr, vl, hb)
  if (!A || !B) return 0
  const t0 = Math.max(A[0], B[0]),
    t1 = Math.min(A[1], B[1])
  return t0 <= t1 ? t0 + .01 : 0
}

function pedPointInCar40(u, v, car, pad = .45) {
  const cos = Math.cos(car.a),
    sin = Math.sin(car.a),
    dx = u - car.x,
    dy = v - car.y
  return Math.abs(dx * cos + dy * sin) < car.L * .5 + pad && Math.abs(-dx * sin + dy * cos) < car.B * .5 + pad
}

// Last-resort sideways push out of a car's rectangle so a fast car never draws
// over a pedestrian and never carries one along in front of its bumper.
function pedSeparate40(o, car) {
  const cos = Math.cos(car.a),
    sin = Math.sin(car.a),
    dx = o.u - car.x,
    dy = o.v - car.y,
    lf = dx * cos + dy * sin,
    lr = -dx * sin + dy * cos,
    hl = car.L * .5 + .42,
    hb = car.B * .5 + .42
  if (Math.abs(lf) >= hl || Math.abs(lr) >= hb) return false
  let sideR = Math.abs(lr) > .05 ? Math.sign(lr) : o.prefSide || 1
  const lat = hb + .24
  let ox = car.x + lf * cos - sideR * lat * sin,
    oy = car.y + lf * sin + sideR * lat * cos
  if (!pedFree40(ox, oy, .56)) {
    const X = car.x + lf * cos + sideR * lat * sin,
      Y = car.y + lf * sin - sideR * lat * cos
    if (pedFree40(X, Y, .56)) {
      sideR = -sideR
      ox = X
      oy = Y
    }else{
      // Along a wall, try diagonals and bumper ends before a wider leap.
      let found=false
      escape:for(const extra of [0,.8,1.6,2.4])for(const forward of [lf,hl+.15,-hl-.15])
        for(const lateral of [sideR*(lat+extra),-sideR*(lat+extra),lr]){
          if(Math.abs(forward)<hl&&Math.abs(lateral)<hb)continue
          const u=car.x+forward*cos-lateral*sin,v=car.y+forward*sin+lateral*cos
          if(!pedFree40(u,v,.56))continue
          ox=u;oy=v;sideR=Math.sign(lateral)||sideR;found=true;break escape
        }
      if(!found)return false
    }
  }
  if(o.state!=='dodge')o.leapAt=tick13
  o.u=ox;o.v=oy
  o.dodgeUx = -sin * sideR
  o.dodgeUy = cos * sideR
  return true
}

// Find a marked crossing on the sidewalk segment the pedestrian is walking.
function pedFindCross40(o, step) {
  if (!o.road || o.crossCooldown > 0) return null;
  const path=o.path, i=o.idx, A=path.pts[i], B=path.pts[i+1], L=path.lens[i];
  if(!L) return null;
  const tx=(B[0]-A[0])/L, ty=(B[1]-A[1])/L;
  for(const {q} of nearCrossings40(180)) {
    const [X,Y,a,w,id,unmarked]=q;
    if(unmarked || Math.abs(Math.cos(a)*tx+Math.sin(a)*ty)<.92)continue;
    const along=(X-A[0])*tx+(Y-A[1])*ty;
    const lateral=Math.abs((X-A[0])*(-ty)+(Y-A[1])*tx);
    if(Math.abs(lateral-Math.abs(o.lane))>2.2 || Math.abs(w-o.road.w)>3)continue;
    const ahead=(along-o.s)*o.dir;
    if(ahead < -.25 || ahead > step+.35)continue;
    const side=Math.sign((o.u-X)*(-Math.sin(a))+(o.v-Y)*Math.cos(a))||1;
    const distance=w/2+Math.max(.7,Math.abs(o.lane)-o.road.w/2);
    return {q, endU:X+side*Math.sin(a)*distance, endV:Y-side*Math.cos(a)*distance};
  }
  return null;
}
function pedCrossSafe40(o, movers, now) {
  const [X,Y,a,w]=o.cross.q;
  // Use the nearest matching signal when this is a controlled crossing. Wait
  // for a road-red interval long enough to finish crossing.
  let nearest=null, best=18;
  for(const {q} of nearSignalApproaches40(180)) {
    const d=Math.hypot(q[0]-X,q[1]-Y);
    if(d<best && Math.abs(Math.cos(q[2]-a))>.8){best=d;nearest=q;}
  }
  if(nearest) {
    const j=base40.mappedJunctions[nearest[4]], axis=nearest[5];
    const t=((now/1000+(j[3]%19)-axis*26+52)%52+52)%52;
    if(t<26 || 52-t < w/o.walkSpeed+2) return false;
  }
  // At both controlled and uncontrolled crossings, check for nearby cars.
  for(const m of movers) {
    const c=m.c, dx=c.x-X,dy=c.y-Y;
    if(Math.hypot(dx,dy)<Math.max(8,Math.hypot(m.cvx,m.cvy)*2.0+c.L))return false;
  }
  return pedFree40(o.cross.endU,o.cross.endV,.3);
}
function pedestriansStep40(dt, now, w, h, z) {
  const viewR = pedClamp40(Math.hypot(w, h) / (2 * z) + 4, 20, 150),
    jump = !pedInit40 || Math.hypot(x - pedLastX40, y - pedLastY40) > 65
  if (jump) {
    people40.length = 0
    pedNext40 = 0
    pedTargetDue40 = 0
    pedWaitZoom40 = !onFoot && !railTraffic.driver && Math.abs(zoom - driveZoom(Math.hypot(vx, vy))) > 1.2
    pedWarm40 = pedWaitZoom40 ? 0 : now + 1500
    pedInit40 = true
  }
  if (pedWaitZoom40 && (onFoot||railTraffic.driver||Math.abs(zoom - driveZoom(Math.hypot(vx, vy))) <= 1.2)) {
    pedWaitZoom40 = false
    pedTargetDue40 = 0
    pedNext40 = now
    pedWarm40 = now + 1400
  }
  pedLastX40 = x
  pedLastY40 = y
  if (now >= pedTargetDue40) {
    pedTarget40 = pedTargetNow40(viewR)
    pedTargetDue40 = now + 350
  }

  const movers = []
  if (!onFoot && !pilot && !railTraffic.driver && !air20 && !sink && !player.m.spider) {
    const [pvx, pvy] = velocity25(player)
    movers.push({
      c: player,
      cvx: pvx,
      cvy: pvy
    })
  }
  for (const c of cars24) {
    if (Math.abs(c.x - x) > viewR + 115 || Math.abs(c.y - y) > viewR + 115) continue
    const [cvx, cvy] = velocity25(c)
    movers.push({
      c,
      cvx,
      cvy
    })
  }

  const warm = now < pedWarm40
  if (!pedWaitZoom40 && now >= pedNext40 && people40.length < pedTarget40) {
    pedNext40 = now + (warm ? 45 : 170)
    const maxD = viewR + 28,
      minD = warm ? Math.max(8, Math.min(16, viewR * .3)) : viewR + 3,
      zonePlayer = pedZoneAt40(x, y),
      batch = warm ? 3 : 1
    let made = 0,
      tries = 0
    while (made < batch && people40.length < pedTarget40 && tries++ < 5)
      if (pedTrySpawn40(minD, maxD, zonePlayer)) made++
  }

  const far = viewR + 90
  exchange40(viewR)
  for (let i = people40.length - 1; i >= 0; i--) {
    const o = people40[i]
    if (Math.hypot(o.u - x, o.v - y) > far || !stream99.has(o.u,o.v)) {
      people40.splice(i, 1)
      continue
    }
    o.age += dt
    o.crossCooldown = Math.max(0, (o.crossCooldown || 0) - dt)
    let threat = null,
      bestT = Infinity
    for (const m of movers) {
      const t = pedThreat40(o, m.c, m.cvx, m.cvy)
      if (t > 0 && t < bestT) {
        bestT = t
        threat = m
      }
    }
    o.glance15=threat?Math.atan2(threat.c.y-o.v,threat.c.x-o.u):null
    if (o.state !== 'dodge' && threat) pedStartDodge40(o, threat.c, threat.cvx, threat.cvy)

    o.fleeing=player.m.spider&&Math.hypot(o.u-x,o.v-y)<230
    if(o.fleeing&&(o.state==='idle'||o.state==='walk'||o.state==='crossWait')){
      o.state='walk'
      o.pauseT=3
      const heading=pedPos40(o.path,o.idx,o.s)[2]
      const [u,v]=spider.threat(o.u,o.v)
      o.dir=(o.u-u)*Math.cos(heading)+(o.v-v)*Math.sin(heading)>0?1:-1
    }
    if(o.state==='walk'&&!o.fleeing)seatChoice40(o)
    if(o.state==='dodge'||o.fleeing){
      o.seat=o.door=null
      if(o.state==='sit'||o.state==='approach')o.state='return'
    }
    if(['approach','sit','return','exit'].includes(o.state)){
      if(diversion40(o,dt)){people40.splice(i,1);continue}
    }else if (o.state === 'dodge') {
      o.dodgeT += dt
      const step = o.sprint * dt
      let nu = o.u + o.dodgeUx * step,
        nv = o.v + o.dodgeUy * step
      if (pedFree40(nu, nv, .28)) {
        o.u = nu
        o.v = nv
      } else {
        if (threat) pedChooseDodge40(o, threat.c, threat.cvx, threat.cvy)
        else {
          o.dodgeUx = -o.dodgeUx
          o.dodgeUy = -o.dodgeUy
        }
        nu = o.u + o.dodgeUx * step
        nv = o.v + o.dodgeUy * step
        if (pedFree40(nu, nv, .28)) {
          o.u = nu
          o.v = nv
        } else {
          let moved = false
          if (pedFree40(o.u + o.dodgeUx * step, o.v, .28)) {
            o.u += o.dodgeUx * step
            moved = true
          }
          if (pedFree40(o.u, o.v + o.dodgeUy * step, .28)) {
            o.v += o.dodgeUy * step
            moved = true
          }
          if (!moved) o.dodgeT = Math.max(o.dodgeT, o.dodgeDur)
        }
      }
      o.phase += dt * (o.sprint * 3 + 2)
      o.h = Math.atan2(o.dodgeUy, o.dodgeUx)
      if (o.dodgeT >= o.dodgeDur) {
        if (threat && bestT < .32) {
          o.dodgeT = 0
          o.dodgeDur = .6
          pedChooseDodge40(o, threat.c, threat.cvx, threat.cvy)
        } else {
          const nr = pedNearest40(o.path, o.u, o.v)
          let pr = {
            idx: nr.idx,
            s: nr.s,
            dir: o.dir
          }
          for (let k = 0; k < 5; k++) {
            const pp = pedPos40(o.path, pr.idx, pr.s)
            if (!movers.some(m => pedPointInCar40(pp[0], pp[1], m.c, .55))) break
            pr = pedArc40(o.path, pr.idx, pr.s, pr.dir, 3.2)
          }
          const pp = pedPos40(o.path, pr.idx, pr.s)
          o.retIdx = pr.idx
          o.retS = pr.s
          o.retDir = pr.dir
          o.retU = pp[0]
          o.retV = pp[1]
          o.state = 'recover'
          o.recoverT = 0
        }
      }
    } else if (o.state === 'crossWait') {
      if (pedCrossSafe40(o, movers, now)) o.state = 'cross';
    } else if (o.state === 'cross') {
      const dx=o.cross.endU-o.u, dy=o.cross.endV-o.v, distance=Math.hypot(dx,dy);
      if (distance <= o.walkSpeed*dt+.03) {
        o.u=o.cross.endU; o.v=o.cross.endV;
        o.lane=-o.lane; o.path=pedMakePath40(o.road,o.lane);
        const n=pedNearest40(o.path,o.u,o.v);
        o.idx=n.idx; o.s=n.s; o.u=n.u; o.v=n.v;
        o.prefSide=-o.prefSide; o.crossCooldown=12; o.cross=null; o.state='walk';
      } else {
        const step=o.walkSpeed*dt; o.u+=dx/distance*step; o.v+=dy/distance*step;
        o.h+=pedWrap40(Math.atan2(dy,dx)-o.h)*Math.min(1,dt*9); o.phase+=dt*o.walkSpeed*4.4;
      }
    } else if (o.state === 'recover') {
      o.recoverT += dt
      const dx = o.retU - o.u,
        dy = o.retV - o.v,
        dist = Math.hypot(dx, dy)
      if (o.recoverT > .3 && dist > .05) {
        const sp = Math.min(o.sprint * .42, dist / dt + .04),
          step = Math.min(dist, sp * dt),
          nu = o.u + dx / dist * step,
          nv = o.v + dy / dist * step
        if (pedFree40(nu, nv, .25)) {
          o.u = nu
          o.v = nv
          o.h += pedWrap40(Math.atan2(dy, dx) - o.h) * Math.min(1, dt * 8)
          o.phase += dt * sp * 4.3
        } else if (pedFree40(nu, o.v, .25)) {
          o.u = nu
          o.phase += dt * sp * 4.3
        } else if (pedFree40(o.u, nv, .25)) {
          o.v = nv
          o.phase += dt * sp * 4.3
        }
      }
      if ((o.recoverT > .3 && dist <= .12) || o.recoverT > 2.4) {
        if (dist > .12 && pedFree40(o.retU, o.retV, .25)) {
          o.u = o.retU
          o.v = o.retV
        }
        o.idx = o.retIdx
        o.s = o.retS
        o.dir = o.retDir || o.dir
        o.state = 'walk'
        o.pauseT = 6 + Math.random() * 9
      }
    } else if (o.state === 'idle') {
      o.idleT -= dt
      if (o.idleT <= 0) {
        o.state = 'walk'
        o.pauseT = 7 + Math.random() * 12
      }
    } else {
      o.pauseT -= dt
      if (o.pauseT <= 0) {
        o.state = 'idle'
        o.idleT = 1.3 + Math.random() * 3.2
      } else {
        const pace=o.fleeing?o.sprint:o.walkSpeed
        const crossing = !o.fleeing&&pedFindCross40(o, pace * dt);
        if (crossing && Math.random() < .65) {
          o.cross=crossing; o.state='crossWait';
        } else {
        const pr = pedArc40(o.path, o.idx, o.s, o.dir, pace * dt),
          pp = pedPos40(o.path, pr.idx, pr.s)
        if (pedFree40(pp[0], pp[1], .56)&&(!o.platform||!stream99.pavedQ(pp[0],pp[1]))) {
          const aim=streetLife.walkTarget(o,pp[0],pp[1],pp[2]+(pr.dir<0?Math.PI:0),dt)
          if(aim){
            o.idx = pr.idx
            o.s = pr.s
            o.dir = pr.dir
            const heading=Math.atan2(aim[1]-o.v,aim[0]-o.u)
            o.u = aim[0]
            o.v = aim[1]
            o.h += pedWrap40(heading-o.h)*Math.min(1,dt*9)
            o.phase += dt * pace * 4.4
          }
        } else {
          o.dir = -o.dir
          o.state = 'idle'
          o.idleT = .6
          o.pauseT = 7 + Math.random() * 8
        }
        }
      }
    }

    for (const m of movers) {
      if (pedSeparate40(o, m.c)) {
        o.state = 'dodge'
        o.dodgeT = 0
        o.dodgeDur = Math.max(o.dodgeDur, .7)
      }
    }
  }
}

function pedOval40(x, y, a, b, col, ang = 0) {
  g.fillStyle = col
  g.beginPath()
  g.ellipse(x, y, a, b, ang, 0, Math.PI * 2)
  g.fill()
}

function pedestriansDraw40(w, h, z) {
  if(!bench)streetSeats.paint(w,h,z,tick13)
  if (!people40.length) return
  const radius = Math.hypot(w, h) / (2 * z) + 5,
    vis = []
  for (const o of people40)
    if (Math.hypot(o.u - cam.x, o.v - cam.y) <= radius) vis.push(o)
  vis.sort((a, b) => a.v - b.v)
  for (const o of vis) pedDraw40(o)
}

// Park life: independently updated local walkers and pond flocks. Only nearby
// green areas/water polygons receive active entities, keeping the map cheap.
function area69(f){
 let n=0
 for(let i=0,j=f.p.length-1;i<f.p.length;j=i++)if(!f.p.breaksO?.has(i))n+=f.p[j][0]*f.p[i][1]-f.p[i][0]*f.p[j][1]
 return Math.abs(n)/2
}
let parks69=fields.filter(f=>f.color==='#628847'&&area69(f)>70),
 ponds69=fields.filter(f=>{
  if(f.color!=='#537f91')return false
  const w=f.r-f.l,h=f.b-f.t
  return Math.min(w,h)>=6&&Math.max(w,h)<=500&&Math.max(w,h)/Math.min(w,h)<=7&&area69(f)>=55
 }),
 nearParks69=index(parks69),nearPonds69=index(ponds69),parkWalkers69=[],pondDucks69=[]
let parkRefresh69=0,parkLastX69=-1e9,parkLastY69=-1e9
function pointIn69(f,u,v){
 return bounds13(f,u,v)&&inside(f.p,u,v)
}
function parkFree69(f,u,v){
 if(!pointIn69(f,u,v)||!pedFree40(u,v,.42))return false
 // Actual roads and streams, but mapped footways are encouraged.
 for(const e of clearGrid28.get((u>>6)*512+(v>>6))||[]){
  const X=u-e.u,Y=v-e.v,t=clip24((X*e.dx+Y*e.dy)/e.L,0,1)
  if((X-t*e.dx)**2+(Y-t*e.dy)**2<(e.r+.65)**2)return false
 }
 for(const q of shrubsNear69(u,v,3))if(!debris.has(q)&&Math.hypot(u-q[0][0],v-q[0][1])<q[1]*.83+.28)return false
 for(const q of fixed24.get((u>>6)*512+(v>>6))||[]){
  if(Math.abs(q[0][0]-u)>2||Math.abs(q[0][1]-v)>2||debris.has(q))continue
  if(Math.hypot(q[0][0]-u,q[0][1]-v)<.65)return false
 }
 return true
}
function parkLine69(f,A,B){
 const len=Math.hypot(B[0]-A[0],B[1]-A[1]),steps=Math.max(1,Math.ceil(len/1.5))
 if(len<4)return false
 for(let i=0;i<=steps;i++)if(!parkFree69(f,A[0]+(B[0]-A[0])*i/steps,A[1]+(B[1]-A[1])*i/steps))return false
 return true
}
function parkGoal69(o){
 // Walk along an existing path, reversing direction at the safe endpoints.
 if(o.path69){
   const b=o.path69[o.end69^=1]
   if(parkLine69(o.f,[o.u,o.v],b)){o.tx=b[0];o.ty=b[1];return true}
 }
 for(let i=0;i<16;i++){
   const h=Math.random()*Math.PI*2,d=6+Math.random()*15,B=[o.u+Math.cos(h)*d,o.v+Math.sin(h)*d]
   if(parkLine69(o.f,[o.u,o.v],B)){o.tx=B[0];o.ty=B[1];return true}
 }
 return false
}
function parkLook69(){
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 return {shirt:pick(pedShirts40),pants:pick(pedPants40),skin:pick(pedSkin40),hair:pick(pedHair40),
   hat:Math.random()<.18?1:0,hatCol:pick(pedHats40),backpack:Math.random()<.23,bagCol:pick(pedBags40),
   dress:Math.random()<.17,umbrella:Math.random()<.65,umbCol:pick(pedUmbrellas40),scale:.92+Math.random()*.16}
}
function parkSpawn69(f,range,paths){
 let point=null,route=null
 // Find a walkable stretch of a mapped park footpath.
 for(let i=0;i<22&&paths.length;i++){
   const p=paths[Math.floor(Math.random()*paths.length)]
   if(!p||p.p.length<2)continue
   const j=1+Math.floor(Math.random()*(p.p.length-1)),A=p.p[j-1],B=p.p[j]
   const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)
   if(L<4)continue
   const t=Math.random(),u=A[0]+dx*t,v=A[1]+dy*t
   if(Math.hypot(u-x,v-y)>range||Math.hypot(u-x,v-y)<8||!parkFree69(f,u,v))continue
   const l=Math.max(0,t-12/L),r=Math.min(1,t+12/L),P=[A[0]+dx*l,A[1]+dy*l],Q=[A[0]+dx*r,A[1]+dy*r]
   if(parkLine69(f,P,Q)){point=[u,v];route=[P,Q];break}
 }
 if(!point){
   const l=Math.max(f.l,x-range),r=Math.min(f.r,x+range),t=Math.max(f.t,y-range),b=Math.min(f.b,y+range)
   if(l>=r||t>=b)return
   for(let i=0;i<32;i++){
     const u=l+Math.random()*(r-l),v=t+Math.random()*(b-t)
     if(Math.hypot(u-x,v-y)<8||Math.hypot(u-x,v-y)>range||!parkFree69(f,u,v))continue
     point=[u,v];break
   }
 }
 if(!point||parkWalkers69.some(o=>Math.hypot(o.u-point[0],o.v-point[1])<3))return
 const o={f,u:point[0],v:point[1],h:Math.random()*6.28,phase:Math.random()*6.28,look:parkLook69(),
   path69:route,end69:0,state:'idle',wait:Math.random()*1.5,walkSpeed:.8+Math.random()*.64,prefSide:Math.random()<.5?-1:1,tx:point[0],ty:point[1],dodgeUntil:0}
 parkGoal69(o);parkWalkers69.push(o)
}
function duckIn69(f,u,v){
 if(!pointIn69(f,u,v))return false
 // Margin prevents beaks and wakes appearing on dry land.
 for(const [dx,dy] of [[.46,0],[-.46,0],[0,.46],[0,-.46]])if(!pointIn69(f,u+dx,v+dy))return false
 return true
}
function duckSpawn69(f,range){
 const flock=pondDucks69.filter(o=>o.f===f)
 const l=Math.max(f.l,x-range),r=Math.min(f.r,x+range),t=Math.max(f.t,y-range),b=Math.min(f.b,y+range)
 if(l>=r||t>=b)return
 for(let i=0;i<45;i++){
   const leader=flock[0],u=leader&&i<28?leader.u+(Math.random()-.5)*8:l+Math.random()*(r-l),
     v=leader&&i<28?leader.v+(Math.random()-.5)*8:t+Math.random()*(b-t)
   if(Math.hypot(u-x,v-y)>range||!duckIn69(f,u,v)||flock.some(o=>Math.hypot(o.u-u,o.v-v)<1.05))continue
   const h=Math.random()*6.28
   pondDucks69.push({f,u,v,h,dir:h,kind:3,male:Math.random()<.64,pace:.35,wait:2+Math.random()*4,ambient69:tick13+500+Math.random()*2800,phase:Math.random()*6.28})
   return
 }
}
function parkLifeStep69(dt,now,w,h,z){
 const range=Math.min(170,Math.max(72,Math.hypot(w,h)/(2*z)+45))
 if(Math.hypot(x-parkLastX69,y-parkLastY69)>250){
  parkWalkers69.length=0;pondDucks69.length=0;parkRefresh69=0
 }
 parkLastX69=x;parkLastY69=y
 if(now>=parkRefresh69){
  parkRefresh69=now+850
  const far=range+65,activity=pedActivity40(weather40.minutes)
  for(const list of [parkWalkers69,pondDucks69])for(let i=list.length-1;i>=0;i--)
   if(Math.hypot(list[i].u-x,list[i].v-y)>far)list.splice(i,1)
  const paths=nearPaving40(range+10).filter(p=>p.w&&['footway','pedestrian','path'].includes(p.kind)&&p.p.length>1)
  for(const f of nearParks69(range)){
   if(f.l>x+range||f.r<x-range||f.t>y+range||f.b<y-range)continue
   const count=Math.max(0,Math.round(Math.min(9,Math.max(2,area69(f)/1100))*activity))
   let n=parkWalkers69.filter(o=>o.f===f&&Math.hypot(o.u-x,o.v-y)<range+22).length
   for(let i=0;i<2&&n<count&&parkWalkers69.length<22;i++,n++)parkSpawn69(f,range,paths)
  }
  for(const f of nearPonds69(range)){
   if(f.l>x+range||f.r<x-range||f.t>y+range||f.b<y-range)continue
   const count=Math.min(7,Math.max(2,Math.round(Math.sqrt(area69(f))/11)))
   let n=pondDucks69.filter(o=>o.f===f).length
   for(let i=0;i<2&&n<count&&pondDucks69.length<28;i++,n++)duckSpawn69(f,range)
  }
 }
 const movers=[]
 if(!onFoot&&!pilot&&!railTraffic.driver&&!air20&&!sink&&!deck19)for(const part of parts24(player))movers.push({c:part,cvx:vx,cvy:vy})
 for(const car of cars24){
  if(Math.hypot(car.x-x,car.y-y)>range+35||Math.abs(car.z)>1.5)continue
  const [cvx,cvy]=velocity25(car)
  for(const part of parts24(car))movers.push({c:part,cvx,cvy})
 }
 for(const o of parkWalkers69){
  o.age=(o.age||0)+dt
  if(o.state==='walk')seatChoice40(o)
  let threat=null,soon=Infinity
  for(const m of movers){const t=pedThreat40(o,m.c,m.cvx,m.cvy);if(t>0&&t<soon){soon=t;threat=m}}
  if(threat){
   if(o.state!=='dodge'||now>o.rechoose69){
    pedChooseDodge40(o,threat.c,threat.cvx,threat.cvy);o.rechoose69=now+420
   }
   o.state='dodge';o.dodgeUntil=now+900
  }else if(o.state==='dodge'&&now>=o.dodgeUntil){
   o.state='idle';o.wait=.35;o.tx=o.u;o.ty=o.v
  }
  if(o.state==='sit'||o.state==='approach'||o.state==='return'){
   diversion40(o,dt)
  }else if(o.state==='dodge'){
   o.seat=null
   const h=Math.atan2(o.dodgeUy,o.dodgeUx)
   for(const turn of [0,.5,-.5,1.1,-1.1,1.7,-1.7]){
    const a=h+turn,step=dt*4.5,u=o.u+Math.cos(a)*step,v=o.v+Math.sin(a)*step
    if(parkFree69(o.f,u,v)){o.u=u;o.v=v;o.h=a;o.phase+=dt*16;break}
   }
  }else{
   o.wait-=dt
   const dx=o.tx-o.u,dy=o.ty-o.v,d=Math.hypot(dx,dy)
   if(d<.17){
    o.state='idle'
    if(o.wait<=0){if(parkGoal69(o)){o.state='walk';o.wait=1+Math.random()*2}else o.wait=1.5}
   }else if(o.wait<=0||o.state==='walk'){
    const step=Math.min(d,dt*o.walkSpeed),u=o.u+dx/d*step,v=o.v+dy/d*step
    if(parkFree69(o.f,u,v)){
      const aim=streetLife.walkTarget(o,u,v,Math.atan2(dy,dx),dt)
      if(aim){
        o.state='walk';o.h+=pedWrap40(Math.atan2(aim[1]-o.v,aim[0]-o.u)-o.h)*Math.min(1,dt*8)
        o.u=aim[0];o.v=aim[1];o.phase+=step*4.5
      }
    }
    else{o.state='idle';o.tx=o.u;o.ty=o.v;o.wait=.65}
   }
  }
  for(const m of movers)if(pedPointInCar40(o.u,o.v,m.c)){
   const old=[o.u,o.v]
   if(pedSeparate40(o,m.c)){
    if(!pedFree40(o.u,o.v,.4)){o.u=old[0];o.v=old[1]}
    o.state='dodge';o.dodgeUntil=now+900
   }
  }
 }
 for(const o of pondDucks69){
  const d=Math.hypot(o.u-x,o.v-y),risk=d<9&&Math.hypot(vx,vy)>1.1
  o.wait-=dt
  if(now>=o.ambient69&&d<48){
   call25(o,d);o.ambient69=now+4200+Math.random()*8000
  }
  if(risk){o.dir=Math.atan2(o.v-y,o.u-x);o.wait=.8}
  else if(o.wait<0){
   o.wait=2+Math.random()*5;o.dir+= (Math.random()-.5)*2.5
   const lead=pondDucks69.find(q=>q.f===o.f)
   if(lead!==o&&Math.hypot(lead.u-o.u,lead.v-o.v)>9)o.dir=Math.atan2(lead.v-o.v,lead.u-o.u)
  }
  const pace=risk?1.8:.35+.25*Math.sin(o.phase)
  o.pace+=(pace-o.pace)*Math.min(1,dt*3)
  for(const turn of [0,.6,-.6,1.3,-1.3,2.1,-2.1,Math.PI]){
   const h=o.h+pedWrap40(o.dir+turn-o.h)*Math.min(1,dt*4)
   const step=dt*o.pace,u=o.u+Math.cos(h)*step,v=o.v+Math.sin(h)*step
   if(!duckIn69(o.f,u,v)||pondDucks69.some(q=>q!==o&&q.f===o.f&&Math.hypot(q.u-u,q.v-v)<.72))continue
   o.u=u;o.v=v;o.h=h;o.phase+=dt*2;break
  }
  // Turn in place at a bank instead of attempting to swim onto land.
  if(!duckIn69(o.f,o.u+Math.cos(o.h)*.9,o.v+Math.sin(o.h)*.9)){o.dir+=1.3;o.h+=pedWrap40(o.dir-o.h)*Math.min(1,dt*5)}
 }
}
function duckDraw69(o){
 g.save();g.translate(o.u,o.v);g.rotate(o.h)
 const bob=Math.sin(o.phase*3)*.035
 // Small wake lines, a grey/brown body, head, bill and folded wing.
 const wake=.5+Math.min(1,o.pace)*.5
 line(-.22,-.15,-wake,-.36,'#d7eff04f',.045)
 line(-.22,.15,-wake,.36,'#d7eff04f',.045)
 pedOval40(-.055,.065,.37,.22,'#1d4b5970')
 pedOval40(-.04,0,.35,.21,o.male?'#a7a7a0':'#93734e')
 pedOval40(-.09,-.02,.245,.155,o.male?'#788489':'#67513c')
 pedOval40(-.12,-.055,.16,.085,o.male?'#385b8c':'#ad986d')
 pedOval40(-.30,0,.13,.105,o.male?'#3e4242':'#67563f')
 if(o.male)pedOval40(.20,0,.09,.13,'#e7e8d8')
 pedOval40(.24+bob,0,.15,.13,o.male?'#246949':'#806644')
 pedOval40(.39+bob,0,.12,.064,o.male?'#e7c04e':'#c79449')
 disc(.29+bob,-.076,.025,'#152c29');disc(.29+bob,.076,.025,'#152c29')
 g.restore()
}
function parkLifeDraw69(w,h,z){
 const rx=w/(2*z)+2,ry=h/(2*z)+2
 for(const o of pondDucks69)if(Math.abs(o.u-x)<rx&&Math.abs(o.v-y)<ry)duckDraw69(o)
 for(const o of parkWalkers69)if(Math.abs(o.u-x)<rx&&Math.abs(o.v-y)<ry)pedDraw40(o)
}

const soccer77=/*@data soccer*/null;
const soccerActive77=new Map(), soccerColors77=['#e33436','#245fe1','#f5d735','#f3f3ef','#24252a','#e77920','#8b40bd'];
function soccerNear77(f,r){return Math.hypot(f[1]-x,f[2]-y)<r+Math.hypot(f[4],f[5]);}
function soccerWorld77(f,u,v){const c=Math.cos(f[3]),s=Math.sin(f[3]);return [f[1]+u*c-v*s,f[2]+u*s+v*c];}
function soccerGround77(w,h,z){
 for(const f of soccer77){if(!soccerNear77(f,Math.hypot(w,h)/(2*z)+5))continue;
 const [,X,Y,a,L,B,p]=f;poly(p,paint(8,0));g.save();g.translate(X,Y);g.rotate(a);
 const stripe=2*L/10;for(let i=0;i<10;i++){g.fillStyle=i%2?'#4b913c55':'#174d2455';g.fillRect(-L+i*stripe,-B,stripe,2*B);}
 const scale=Math.min(1,L/52.5,B/34),D=16.5*scale,G=3.66*scale, P=20.16*scale;
 g.strokeStyle='#f6f5e9';g.fillStyle='#f6f5e9';g.lineWidth=Math.max(.08,.13*scale);g.strokeRect(-L,-B,2*L,2*B);g.beginPath();g.moveTo(0,-B);g.lineTo(0,B);g.stroke();g.beginPath();g.arc(0,0,9.15*scale,0,Math.PI*2);g.stroke();g.beginPath();g.arc(0,0,.15,0,Math.PI*2);g.fill();
 for(const side of [-1,1]){g.save();g.scale(side,1);g.strokeRect(L-D,-P,D,2*P);g.strokeRect(L-5.5*scale,-9.16*scale,5.5*scale,18.32*scale);g.beginPath();g.arc(L-11*scale,0,.13,0,Math.PI*2);g.fill();g.beginPath();const t=Math.acos(5.5/9.15);g.arc(L-11*scale,0,9.15*scale,Math.PI-t,Math.PI+t);g.stroke();
 const net=Math.min(1.15,1.8*scale);g.fillStyle='#e7e9e52c';g.fillRect(L,-G,net,2*G);g.strokeStyle='#e6e9e7aa';g.lineWidth=.065;for(let v=-G;v<=G;v+=.38){g.beginPath();g.moveTo(L,v);g.lineTo(L+net,v);g.stroke();}g.strokeRect(L,-G,net,2*G);g.strokeStyle='#fff';g.lineWidth=.18;g.beginPath();g.moveTo(L,-G);g.lineTo(L+net,-G);g.lineTo(L+net,G);g.lineTo(L,G);g.stroke();g.restore();}
 g.restore();
 }
}
function soccerInit77(f){const [,X,Y,a,L,B]=f;const pick=Math.floor(rnd(f[0])*soccerColors77.length),other=(pick+1+Math.floor(rnd(f[0]+1)*(soccerColors77.length-1)))%soccerColors77.length;const players=[];
 const formation=[[.92,0],[.65,-.72],[.65,-.24],[.65,.24],[.65,.72],[.32,-.65],[.32,0],[.32,.65],[.10,-.58],[.10,0],[.10,.58]];
 for(let t=0;t<2;t++)for(let j=0;j<11;j++){const [u,v]=formation[j],look=parkLook69();Object.assign(look,{shirt:soccerColors77[t?other:pick],pants:t?'#e1e1dc':'#30333a',hat:0,backpack:false,dress:false,umbrella:false});const U=u*L*(t?1:-1),V=v*B;players.push({t,j,U,V,homeU:U,homeV:V,look,phase:Math.random()*6.28,h:a,state:'idle'});}
 return {players,bx:0,by:0,dx:0,dy:0,owner:null,cool:.6,reset:0,team:0,age:0};}
function soccerEscape78(f,p,m,dt,movers){
 [p.u,p.v]=soccerWorld77(f,p.U,p.V);p.prefSide=p.j%2?1:-1;
 let threat=null,soon=Infinity;for(const q of movers){const t=pedThreat40(p,q.c,q.cvx,q.cvy);if(t>0&&t<soon){soon=t;threat=q;}}
 if(threat){if(!p.escape78||p.rechoose78<=0){pedStartDodge40(p,threat.c,threat.cvx,threat.cvy);p.rechoose78=.35;}p.escape78=Math.max(p.escape78||0,p.dodgeDur);}
 if(p.escape78>0){p.rechoose78-=dt;p.escape78-=dt;const h=Math.atan2(p.dodgeUy,p.dodgeUx);for(const turn of [0,.5,-.5,1.1,-1.1,1.7,-1.7]){const a=h+turn,step=dt*5.8,u=p.u+Math.cos(a)*step,v=p.v+Math.sin(a)*step;if(pedFree40(u,v,.28)&&!movers.some(q=>pedPointInCar40(u,v,q.c,.35))){p.u=u;p.v=v;p.h=a;p.phase+=step*4.5;break;}}p.state='dodge';}
 let separated=false;for(const q of movers)if(pedSeparate40(p,q.c)){separated=true;p.escape78=.7;p.rechoose78=0;p.state='dodge';}
 if(threat||p.escape78>0||separated){const c=Math.cos(f[3]),s=Math.sin(f[3]),dx=p.u-f[1],dy=p.v-f[2];p.U=dx*c+dy*s;p.V=-dx*s+dy*c;if(m.owner===p){m.owner=null;m.dx=m.dy=0;m.cool=.25;}return true;}return false;
}
function soccerStep77(dt,w,h,z){const daytime=weather40.minutes>=480&&weather40.minutes<1200;if(!daytime){soccerActive77.clear();return;}const range=Math.max(150,Math.hypot(w,h)/(2*z)+35);
 for(const f of soccer77){if(!soccerNear77(f,range)){soccerActive77.delete(f);continue;}let m=soccerActive77.get(f);if(!m){m=soccerInit77(f);soccerActive77.set(f,m);}const L=f[4],B=f[5],ps=m.players; m.age+=dt;m.cool-=dt;
 if(m.reset>0){m.reset-=dt;if(m.reset<=0){m.bx=m.by=m.dx=m.dy=0;m.owner=null;m.cool=.3;} }
 if(m.owner){m.bx=m.owner.U+.35*(m.owner.t?-1:1);m.by=m.owner.V;}
 else if(m.reset<=0){m.bx+=m.dx*dt;m.by+=m.dy*dt;const friction=Math.exp(-dt*.75);m.dx*=friction;m.dy*=friction;
 if(Math.abs(m.bx)>L&&Math.abs(m.by)<3.66*Math.min(1,L/52.5,B/34)){m.reset=2;m.dx=m.dy=0;m.team=m.bx>0?1:0;}
 else {if(Math.abs(m.bx)>L){m.bx=pedClamp40(m.bx,-L,L);m.dx*=-.45;}if(Math.abs(m.by)>B){m.by=pedClamp40(m.by,-B,B);m.dy*=-.45;}}
 }
 const movers=[];if(!onFoot&&!pilot&&!air20&&!sink&&!deck19){const [cvx,cvy]=velocity25(player);for(const c of parts24(player))movers.push({c,cvx,cvy});}for(const p of ps)p.evading78=soccerEscape78(f,p,m,dt,movers);
 const nearest=[null,null];for(const p of ps){if(p.evading78)continue;const d=Math.hypot(p.U-m.bx,p.V-m.by);if(!nearest[p.t]||d<nearest[p.t].d)nearest[p.t]={p,d};}
 for(const p of ps){if(p.evading78)continue;const dir=p.t?-1:1;let u=p.homeU+m.bx*.28,v=p.homeV+m.by*.24+Math.sin(m.age*.7+p.j*2)*B*.09;
 if(p.j===0){u=-dir*(L-.8);v=pedClamp40(m.by,-B*.19,B*.19);}
 if(nearest[p.t]?.p===p&&m.owner!==p&&(p.j!==0||Math.abs(m.bx+dir*L)<L*.23)){u=m.bx;v=m.by;}
 if(m.owner===p){u=p.U+dir*6;v=p.V*.85;}
 if(m.reset>0){u=p.homeU;v=p.homeV;}

 u=pedClamp40(u,-L+.35,L-.35);v=pedClamp40(v,-B+.35,B-.35);const dx=u-p.U,dy=v-p.V,d=Math.hypot(dx,dy),step=Math.min(d,dt*(m.owner===p?3.5:4.7));if(d>.12){p.U+=dx/d*step;p.V+=dy/d*step;p.h+=pedWrap40(Math.atan2(dy,dx)+f[3]-p.h)*Math.min(1,dt*10);p.phase+=step*4.5;p.state='dodge';}else p.state='idle';[p.u,p.v]=soccerWorld77(f,p.U,p.V);
 }
 if(m.reset>0)continue;
 if(!m.owner&&m.cool<=0){let best=null,dist=1.05;for(const p of ps){if(p.evading78)continue;const d=Math.hypot(p.U-m.bx,p.V-m.by);if(d<dist){best=p;dist=d;}}if(best){m.owner=best;m.cool=.5+Math.random()*1.1;}}
 if(m.owner&&m.cool<=0){const p=m.owner,dir=p.t?-1:1;let u,v,speed;const shot=dir*p.U>L*.35&&Math.random()<.58;if(shot){u=dir*(L+2);v=(Math.random()-.5)*Math.min(5,B*.18);speed=19;}else{const mates=ps.filter(q=>q.t===p.t&&q!==p&&q.j!==0&&!q.evading78);if(!mates.length){m.cool=.2;continue;}const q=mates[Math.floor(Math.random()*mates.length)];u=q.U;v=q.V;speed=Math.max(8,Math.hypot(u-p.U,v-p.V)*.95+5);}const dx=u-m.bx,dy=v-m.by,d=Math.hypot(dx,dy)||1;m.dx=dx/d*speed;m.dy=dy/d*speed;m.owner=null;m.cool=.24;}
 }
}
function soccerDraw77(w,h,z){for(const [f,m] of soccerActive77){if(!soccerNear77(f,Math.hypot(w,h)/(2*z)+3))continue;for(const p of m.players)if(Number.isFinite(p.u))pedDraw40(p);const [u,v]=soccerWorld77(f,m.bx,m.by);disc(u+.1,v+.1,.17,'#20301b66');disc(u,v,.15,'#f8f8ef');disc(u-.035,v-.025,.045,'#242424');}}

const playground79=/*@data playgrounds*/null;
const playBroken80=new Map();
const playActive79=new Map();let playTime79=0;
function playgroundGround79(w,h,z){for(const f of playground79){if(!soccerNear77(f,Math.hypot(w,h)/(2*z)+5))continue;poly(f[6],f[8]==='grass'?paint(8,0):f[8]==='sand'?'#d4bd91':'#a66e65');if(f[8]!=='grass'){g.save();g.beginPath();f[6].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();const xs=f[6].map(p=>p[0]),ys=f[6].map(p=>p[1]);for(let a=Math.floor(Math.min(...xs));a<Math.max(...xs);a+=.7)for(let b=Math.floor(Math.min(...ys));b<Math.max(...ys);b+=.7){g.fillStyle=rnd(a*83+b*17)>.5?'#ffffff19':'#30201518';g.fillRect(a+rnd(a+b)*.4,b+rnd(a-b)*.4,.15,.09);}g.restore();}}}
function playEquipment79(e,active){const [t,u,v,r,a]=e;const broken=playBroken80.get(e);g.save();if(broken){g.translate(broken.x,broken.y);g.rotate(broken.a);g.scale(1,.55);g.fillStyle="#705b46";for(let j=0;j<5;j++){g.save();g.rotate(j*1.7);g.fillRect(-r*.7,j*.13-r*.3,r*1.4,.15);g.restore();}g.restore();return;}g.translate(u,v);g.rotate(a);const phase=active?playTime79*2+a:0;const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};const line=(x,y,X,Y,c,width=.12)=>{g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();};g.fillStyle='#18221d30';g.beginPath();g.ellipse(.35,.35,r*.85,r*.55,0,0,7);g.fill();
if(t==='swing'){for(const x of [-1.6,1.6]){line(x,-1,x,1,'#667b83',.2);disc(x,-1,.14,'#e5b34a');disc(x,1,.14,'#e5b34a');}line(-1.6,0,1.6,0,'#e5b34a',.19);for(const x of [-.8,.8]){const y=Math.sin(phase+x)*.65;line(x-.25,0,x-.25,y,'#bfc4c6',.06);line(x+.25,0,x+.25,y,'#bfc4c6',.06);rect(x-.3,y-.13,.6,.26,'#34434a');}}
else if(t==='slide'){rect(-1.1,-.65,1.3,1.3,'#9b683d');rect(-1.2,-.75,1.5,.15,'#edc345');rect(-1.2,.6,1.5,.15,'#edc345');rect(.2,-.38,1.6,.76,'#e3b834');line(.2,-.38,1.8,-.38,'#f9df72');line(.2,.38,1.8,.38,'#f9df72');for(let x=-1.8;x< -1.1;x+=.2)line(x,-.35,x,.35,'#c7c9c4');}
else if(t==='seesaw'){g.rotate(Math.sin(phase)*.07);rect(-1.6,-.13,3.2,.26,'#e5aa37');disc(0,0,.24,'#667b83');for(const x of [-1.3,1.3]){rect(x-.23,-.27,.46,.54,'#bd493e');line(x*.8,-.25,x*.8,.25,'#ddd');}}
else if(t==='round'){g.rotate(phase*.4);disc(0,0,1.2,'#b94d42');disc(0,0,1.02,'#d7b24e');for(let j=0;j<4;j++){g.save();g.rotate(j*Math.PI/2);line(0,0,1,0,'#487d9a',.13);rect(.65,-.25,.35,.5,'#487d9a');g.restore();}disc(0,0,.17,'#eee');}
else if(t==='spring'){g.rotate(Math.sin(phase)*.12);disc(0,0,.32,'#64696a');rect(-.5,-.23,.9,.46,'#4786b6');disc(.36,0,.29,'#e7bd43');line(.2,-.35,.2,.35,'#ddd');}
else if(t==='net'){for(let j=0;j<6;j++){const a=j*Math.PI/3,b=(j+1)*Math.PI/3;line(Math.cos(a)*1.6,Math.sin(a)*1.6,Math.cos(b)*1.6,Math.sin(b)*1.6,'#a5a6a0');line(0,0,Math.cos(a)*1.6,Math.sin(a)*1.6,'#a64c38',.08);}for(const rr of [.5,1,1.5]){g.strokeStyle='#a64c38';g.lineWidth=.07;g.beginPath();g.arc(0,0,rr,0,7);g.stroke();}}
else if(t==='bench'){rect(-.48,-1,.96,2,'#67472d');for(let x=-.3;x<.48;x+=.23)line(x,-1,x,1,'#c69a68',.17);rect(-.58,-1,.23,2,'#a8794d');line(-.59,-1,-.59,1,'#e0b583',.1);for(const y of [-.85,.85])line(-.58,y,.48,y,'#41494a',.13);}else{disc(0,0,.32,'#485a50');disc(0,0,.22,'#202e29');}g.restore();}
function playgroundStep79(dt,w,h,z){playTime79+=dt;for(const b of playBroken80.values()){if(Math.abs(b.vx)+Math.abs(b.vy)<.03)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.spin*dt;const drag=Math.exp(-4*dt);b.vx*=drag;b.vy*=drag;b.spin*=drag;}if(!onFoot&&!pilot&&!air20&&!sink&&!deck19){const [vx,vy]=velocity25(player);const speed=Math.hypot(vx,vy);if(speed>.7)for(const f of playground79){if(!soccerNear77(f,35))continue;for(const e of f[7]){if(playBroken80.has(e))continue;for(const c of parts24(player)){if(!overlap24(c,{x:e[1],y:e[2],a:e[4],L:e[3]*1.35,B:e[3]*1.35}))continue;const k=['bench','bin','spring'].includes(e[0])?.65:.25;playBroken80.set(e,{x:e[1],y:e[2],a:e[4],vx:vx*k,vy:vy*k,spin:Math.min(8,speed*.3)});break;}}}}const day=weather40.minutes>=480&&weather40.minutes<1200;if(!day){playActive79.clear();return;}for(const f of playground79){if(!soccerNear77(f,Math.max(120,Math.hypot(w,h)/(2*z)+20))){playActive79.delete(f);continue;}const eq=f[7].filter(e=>!['bench','bin'].includes(e[0])&&!playBroken80.has(e));if(!eq.length){playActive79.delete(f);continue;}let ps=playActive79.get(f);if(!ps){ps=[];for(let j=0;j<Math.min(12,eq.length*2+1);j++){const e=eq[j%eq.length],look=parkLook69();look.scale*=j%4===0?1:.68;look.umbrella=false;ps.push({u:e[1],v:e[2],h:e[4],phase:0,look,state:'idle',goal:e,timer:Math.random()*5,prefSide:j%2?1:-1});}playActive79.set(f,ps);}const movers=[];if(!onFoot&&!pilot&&!air20&&!sink&&!deck19){const [cvx,cvy]=velocity25(player);for(const c of parts24(player))movers.push({c,cvx,cvy});}for(const p of ps){let threat=movers.find(q=>pedThreat40(p,q.c,q.cvx,q.cvy)>0);if(threat&&!(p.escape>0)){pedStartDodge40(p,threat.c,threat.cvx,threat.cvy);p.escape=p.dodgeDur;}if(p.escape>0){p.escape-=dt;const u=p.u+p.dodgeUy*dt*5.8,v=p.v+p.dodgeUx*dt*5.8;const U=p.u+p.dodgeUx*dt*5.8,V=p.v+p.dodgeUy*dt*5.8;if(pedFree40(U,V,.28)){p.u=U;p.v=V;}p.h=Math.atan2(p.dodgeUy,p.dodgeUx);p.state='dodge';p.phase+=dt*20;for(const q of movers)pedSeparate40(p,q.c);continue;}for(const q of movers)pedSeparate40(p,q.c);if(playBroken80.has(p.goal))p.goal=eq[Math.floor(Math.random()*eq.length)];const e=p.goal,dx=e[1]-p.u,dy=e[2]-p.v,dist=Math.hypot(dx,dy);if(dist>.35){const step=Math.min(dist,dt*2.7);p.u+=dx/dist*step;p.v+=dy/dist*step;p.h=Math.atan2(dy,dx);p.phase+=step*5;p.state='dodge';}else{p.state='idle';p.timer-=dt;if(p.timer<0){p.goal=eq[Math.floor(Math.random()*eq.length)];p.timer=3+Math.random()*8;}}}}}
function playgroundDraw79(w,h,z){for(const f of playground79){if(!soccerNear77(f,Math.hypot(w,h)/(2*z)+5))continue;const ps=playActive79.get(f);for(const e of f[7])playEquipment79(e,!!ps);if(ps)for(const p of ps)pedDraw40(p);}}

const boules81=/*@data boules*/null;
const boulesActive81=new Map(),boulesBroken81=new Map();
function boulesGround81(w,h,z){for(const f of boules81){if(!soccerNear77(f,Math.hypot(w,h)/(2*z)+5))continue;poly(f[6],'#c9b58e');g.save();g.beginPath();f[6].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();const xs=f[6].map(p=>p[0]),ys=f[6].map(p=>p[1]);for(let a=Math.floor(Math.min(...xs));a<Math.max(...xs);a+=.55)for(let b=Math.floor(Math.min(...ys));b<Math.max(...ys);b+=.55){g.fillStyle=rnd(a*83+b*17)>.5?'#eee0bc':'#a18c69';g.fillRect(a+rnd(a+b)*.4,b+rnd(a-b)*.4,.09,.07);}g.restore();}}
function boulesStep81(dt,w,h,z){const movers=[];if(!onFoot&&!pilot&&!air20&&!sink&&!deck19){const [cvx,cvy]=velocity25(player);for(const c of parts24(player))movers.push({c,cvx,cvy});}for(const b of boulesBroken81.values()){b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.spin*dt;const k=Math.exp(-4*dt);b.vx*=k;b.vy*=k;b.spin*=k;}for(const f of boules81){if(!soccerNear77(f,Math.max(120,Math.hypot(w,h)/(2*z)+20))){boulesActive81.delete(f);continue;}for(const e of f[7]){if(boulesBroken81.has(e))continue;for(const q of movers){if(Math.hypot(q.cvx,q.cvy)<.7||!overlap24(q.c,{x:e[1],y:e[2],a:e[4],L:e[0]==='bench'?1:e[3]*2,B:e[0]==='bench'?2:.22}))continue;boulesBroken81.set(e,{x:e[1],y:e[2],a:e[4],vx:q.cvx*.45,vy:q.cvy*.45,spin:2});break;}}if(weather40.minutes<480||weather40.minutes>=1200){boulesActive81.delete(f);continue;}let m=boulesActive81.get(f);const L=f[4],B=f[5];if(!m){m={ps:[],balls:[],time:0,turn:0,flight:null};for(let j=0;j<(B>3?6:4);j++){const [u,v]=soccerWorld77(f,-L*.65+(j%2)*.8,(j%3-1)*B*.65);const look=parkLook69();look.umbrella=false;m.ps.push({u,v,h:f[3],phase:0,look,state:'idle',prefSide:j%2?1:-1});}boulesActive81.set(f,m);}let danger=false;for(let j=0;j<m.ps.length;j++){const p=m.ps[j],q=movers.find(q=>pedThreat40(p,q.c,q.cvx,q.cvy)>0);if(q&&!(p.escape>0)){pedStartDodge40(p,q.c,q.cvx,q.cvy);p.escape=p.dodgeDur;}if(p.escape>0){danger=true;p.escape-=dt;const U=p.u+p.dodgeUx*dt*5.8,V=p.v+p.dodgeUy*dt*5.8;if(pedFree40(U,V,.28)){p.u=U;p.v=V;}p.h=Math.atan2(p.dodgeUy,p.dodgeUx);p.state='dodge';p.phase+=dt*20;}else{const collect=m.turn>=m.ps.length*2;const [U,V]=soccerWorld77(f,collect?L*.55+(j%2)*.5:-L*.65+(j===m.turn%m.ps.length?.9:0),(j%3-1)*B*.65);const dx=U-p.u,dy=V-p.v,dist=Math.hypot(dx,dy);if(dist>.18){const step=Math.min(dist,dt*1.6);p.u+=dx/dist*step;p.v+=dy/dist*step;p.h=Math.atan2(dy,dx);p.phase+=step*5;p.state='walk';}else{p.state='idle';p.h=f[3];}}for(const q of movers)pedSeparate40(p,q.c);}if(danger)continue;m.time+=dt;if(m.flight){const b=m.flight;b.t=Math.min(1,b.t+dt/1.6);if(b.t===1){m.balls.push([b.U,b.V]);m.flight=null;}}if(m.turn>=m.ps.length*2){if(m.time>7){m.turn=0;m.time=0;m.balls=[];}}else if(m.time>3.5&&!m.flight){const p=m.ps[m.turn%m.ps.length];const [U,V]=soccerWorld77(f,L*.55+(Math.random()-.5)*Math.min(2,L*.4),(Math.random()-.5)*B*.8);m.flight={u:p.u,v:p.v,U,V,t:0};m.turn++;m.time=0;}}}
function boulesDraw81(w,h,z){for(const f of boules81){if(!soccerNear77(f,Math.hypot(w,h)/(2*z)+5))continue;for(const e of f[7]){const b=boulesBroken81.get(e);if(e[0]==='bench'&&!b){playEquipment79(e,false);continue;}g.save();g.translate(b?b.x:e[1],b?b.y:e[2]);g.rotate(b?b.a:e[4]);g.fillStyle='#59422e';g.fillRect(-e[3],-.12,e[3]*2,.24);g.fillStyle='#a98255';g.fillRect(-e[3],-.12,e[3]*2,.10);g.restore();}const m=boulesActive81.get(f);if(!m)continue;const jack=soccerWorld77(f,f[4]*.55,0);disc(...jack,.12,'#e9b33a');for(const b of m.balls){disc(...b,.16,'#51575a');disc(b[0]-.04,b[1]-.04,.075,'#e3e5e3');}if(m.flight){const b=m.flight,t=b.t;disc(b.u+(b.U-b.u)*t,b.v+(b.V-b.v)*t-Math.sin(t*Math.PI)*.65,.16,'#c8ccce');}for(const p of m.ps)pedDraw40(p);}}

const eqData97=[[[[3749.6,13602.8],[3770.1,13580.3],[3716.4,13534.4],[3697.3,13556.8],[3749.6,13602.8]],[3697.3,13534.4,3770.1,13602.8],2093],[[[11727.1,8406.9],[11724.3,8407.0],[11701.0,8410.7],[11689.1,8339.7],[11736.7,8329.9],[11748.6,8402.9],[11727.1,8406.9]],[11689.1,8329.9,11748.6,8410.7],3540]];

function eqInside97(p,X,Y){let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],c=p[j];if((a[1]>Y)!=(c[1]>Y)&&X<(c[0]-a[0])*(Y-a[1])/(c[1]-a[1])+a[0])b=!b}return b}
function eqClear97(p,X,Y,r){return [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]].every(([u,v])=>eqInside97(p,X+u,Y+v))}
const makeRiding=([p,b,area],idx)=>{const [l,t,r,k]=b,points=[];for(let X=l+3;X<r-3;X+=4)for(let Y=t+3;Y<k-3;Y+=4)if(eqClear97(p,X,Y,4))points.push([X,Y]);const fences=[],jumps=[];let longest=0;for(let i=1;i<p.length;i++)if(Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])>longest){longest=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);}let gate=false;for(let i=1;i<p.length;i++){const A=p[i-1],B=p[i],len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.ceil(len/2.5),ang=Math.atan2(B[1]-A[1],B[0]-A[0]);for(let j=0;j<n;j++){if(!gate&&len===longest&&Math.abs(j-(n-1)/2)<1)continue;fences.push({x:A[0]+(B[0]-A[0])*(j+.5)/n,y:A[1]+(B[1]-A[1])*(j+.5)/n,a:ang,L:len/n,B:.3})}if(len===longest)gate=true}const count=area<2500?1:area<6000?2:4;for(let j=0;j<count;j++){const candidates=points.filter(([X,Y])=>eqClear97(p,X,Y,8)&&jumps.every(o=>Math.hypot(X-o.x,Y-o.y)>15));if(!candidates.length)break;const [X,Y]=candidates[Math.floor(rnd(idx*77+j*19+5)*candidates.length)];jumps.push({x:X,y:Y,a:0,L:3.2,B:.7,jump:true})}return {p,b,area,points,fences,jumps,riders:[]}};const eq97=eqData97.map(makeRiding);
function eqNear97(f,r){return x>=f.b[0]-r&&x<=f.b[2]+r&&y>=f.b[1]-r&&y<=f.b[3]+r}
function eqGround97(w,h,z){for(const f of eq97){if(!eqNear97(f,Math.hypot(w,h)/z/2+5))continue;poly(f.p,'#cbb48d');g.save();g.beginPath();f.p.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();for(let X=f.b[0];X<f.b[2];X+=1.5)for(let Y=f.b[1];Y<f.b[3];Y+=1.5){g.fillStyle=rnd(X*37+Y*13)>.5?'#ffffff20':'#60472920';g.fillRect(X+rnd(X+Y),Y+rnd(X-Y),.4,.15)}g.restore()}}
let eqJump97=0;
function eqStep97(dt,w,h,z){eqJump97=Math.max(0,eqJump97-dt);const day=weather40.minutes>=480&&weather40.minutes<1200;for(const f of eq97){if(!eqNear97(f,Math.max(150,Math.hypot(w,h)/z/2+20))){f.riders=[];continue}for(const o of [...f.fences,...f.jumps]){if(o.broken){o.x+=o.vx*dt;o.y+=o.vy*dt;o.a+=o.spin*dt;o.vx*=Math.exp(-5*dt);o.vy*=Math.exp(-5*dt);o.spin*=Math.exp(-5*dt);continue}if(onFoot||pilot||sink||deck19||air20)continue;const [V,W]=velocity25(player),sp=Math.hypot(V,W);if(o.jump&&player.m.horse&&!player.m.carriage&&sp>3&&Math.abs(Math.sin(player.a-o.a))>.8&&Math.hypot(x-o.x,y-o.y)<sp*.45+1&&Math.abs(x-o.x)<1.4)eqJump97=.65;if(sp>.8&&!(o.jump&&eqJump97>0)&&parts24(player).some(c=>overlap24(c,o))){o.broken=true;o.vx=V*.35;o.vy=W*.35;o.spin=sp*.25}}if(!day||!f.points.length){f.riders=[];continue}if(!f.riders.length){const model=fleet.find(m=>m.horse&&!m.carriage);for(let i=0;i<Math.min(3,Math.max(1,Math.floor(f.area/1800)));i++){const p=f.points[Math.floor(rnd(i+f.area)*f.points.length)];f.riders.push({m:model,color:i%model.paint.length,x:p[0],y:p[1],a:0,speed:0,pedal82:0,target:null,j:0})}}for(const o of f.riders){o.j=Math.max(0,o.j-dt);const near=Math.hypot(o.x-x,o.y-y)<9;const valid=p=>{const d=Math.hypot(p[0]-o.x,p[1]-o.y);return d>4&&[.25,.5,.75,1].every(t=>eqClear97(f.p,o.x+(p[0]-o.x)*t,o.y+(p[1]-o.y)*t,2))};if(!o.target||Math.hypot(o.x-o.target[0],o.y-o.target[1])<1||near){const opts=f.points.filter(p=>valid(p)&&(!near||Math.hypot(p[0]-x,p[1]-y)>Math.hypot(o.x-x,o.y-y)+2));o.target=opts.length?opts[Math.floor(Math.random()*opts.length)]:null}if(!o.target){o.speed=0;continue}const dx=o.target[0]-o.x,dy=o.target[1]-o.y,D=Math.hypot(dx,dy);o.a=Math.atan2(dy,dx);o.speed=near?5:3.4;const step=Math.min(D,o.speed*dt);o.x+=dx/D*step;o.y+=dy/D*step;o.pedal82+=step*3;for(const j of f.jumps)if(!j.broken&&Math.abs(Math.sin(o.a-j.a))>.7&&Math.hypot(o.x-j.x,o.y-j.y)<2&&Math.abs(o.x-j.x)<1.4&&!o.j)o.j=.65}}}
function eqDraw97(w,h,z){for(const f of eq97){if(!eqNear97(f,Math.hypot(w,h)/z/2+5))continue;for(const o of [...f.fences,...f.jumps]){g.save();g.translate(o.x,o.y);g.rotate(o.a);if(o.broken)g.scale(1,.55);if(o.jump){for(const v of [-1,1]){g.fillStyle='#eee5d3';g.fillRect(v*1.5-.14,-.55,.28,1.1);g.fillStyle='#a93632';g.fillRect(v*1.5-.18,-.18,.36,.36)}for(let i=0;i<8;i++){g.fillStyle=i%2?'#f4eee4':'#bd3631';g.fillRect(-1.5+i*.375,-.09,.375,.18)}}else{g.fillStyle='#5e432d';g.fillRect(-o.L/2,-.12,o.L,.24);g.fillStyle='#b58c5b';g.fillRect(-o.L/2,-.08,o.L,.1);g.fillStyle='#745336';g.fillRect(-o.L/2-.12,-.2,.24,.4)}g.restore()}for(const o of f.riders){g.save();g.translate(o.x,o.y);g.rotate(o.a);const lift=o.j?Math.sin(o.j/.65*Math.PI)*.12:0;g.scale(1+lift,1+lift);horseDraw94(g,o);g.restore()}}}

// The canopy sits above the same walker in every weather condition.
function umbrella15(o){
  g.save()
  const scale=o.look.scale||1
  g.scale(scale,scale)
  g.translate(.155+Math.sin(o.phase||0)*.018,.068)
  pedOval40(.065,.092,.524,.509,'#1020373a')
  const panel=Math.PI/4
  for(let i=0;i<8;i++){
    const a=panel*i,b=a+panel,m=a+panel/2
    g.beginPath();g.moveTo(0,0)
    g.lineTo(.516*Math.cos(a),.516*Math.sin(a))
    g.quadraticCurveTo(.476*Math.cos(m),.476*Math.sin(m),.516*Math.cos(b),.516*Math.sin(b))
    g.closePath()
    g.fillStyle=o.look.umbCol;g.fill()
    const shade=Math.cos(m+1)
    g.fillStyle=shade>0?'rgba(255,255,255,'+.18*shade+')':'rgba(8,15,33,'+(-.28*shade)+')'
    g.fill()
    g.lineWidth=.008;g.strokeStyle='#0a152740';g.stroke()
  }
  pedOval40(0,0,.043,.043,'#263345')
  pedOval40(.008,-.009,.019,.019,'#a8b8ba')
  g.restore()
}

function pedDraw40(o) {
  const l=o.look,swim=o.swim,fall=o.prone||0,run=o.state==='run'||o.state==='dodge'||o.fleeing
  const moving=run||['walk','recover','cross','approach','return','exit'].includes(o.state)
  g.save();g.translate(o.u,o.v)
  if(swim){
    const t=tick13*.002%1
    for(const k of [0,.5]){
      const r=(t+k)%1
      g.strokeStyle='rgba(216,249,255,'+(.65*(1-r))+')';g.lineWidth=.035
      g.beginPath();g.ellipse(0,0,.4+r*.54,.36+r*.38,o.h,0,Math.PI*2);g.stroke()
    }
    if(o.state==='run')for(let i=0;i<6;i++){
      const t=(tick13*.0025+i/6)%1,s=i%2?1:-1
      pedOval40(-.55*t*Math.cos(o.h)-s*(.22+.4*t)*Math.sin(o.h),
        -.55*t*Math.sin(o.h)+s*(.22+.4*t)*Math.cos(o.h),.046*(1-t),.033*(1-t),'#dffaffb0')
    }
  }else{
    pedOval40(.13,.14,.29+fall*.55,.26,'#15182642',o.h)
    // Foot contact and a softer, wider cast shadow.
    pedOval40(.055,.055,.29+fall*.48,.194,'#0c142143',o.h)
    pedOval40(.245,.264,.253,.207,'#0e18231f',.78)
  }
  if(o.state==='dodge'&&tick13-o.leapAt<380){
    const lift=Math.sin(Math.PI*clip24((tick13-o.leapAt)/380,0,1))
    g.translate(-.085*lift,-.095*lift)
    g.scale(1+.12*lift,1+.12*lift)
  }
  g.rotate(o.h)
  const pose=swim?'swim':run?'run':moving?'walk':o.state
  figure15(g,l,o.phase,pose,0,fall,o.angry&&o.gesture,o.glance15==null?0:clip24(wrap24(o.glance15-o.h),-.65,.65))
  if(l.umbrella&&weatherRain25>.12&&!swim&&!run&&!o.angry&&!o.fall&&!fall)umbrella15(o)
  if(swim)pedOval40(-.19,0,.24,.31,'#468cac68')
  g.restore()
  if(o.angry&&o.gesture){
    g.save();g.translate(o.u,o.v);g.rotate(cam.a+Math.PI/2)
    const r=Math.max(.21,9/zoom)
    disc(0,-.7-r,r,'#c33a2a')
    g.fillStyle='white';g.font='bold '+r*1.6+'px system-ui';g.textAlign='center';g.textBaseline='middle'
    g.fillText('!',0,-.7-r);g.restore()
  }
}

// The same figure is posed in world space on foot and in saddle space on rides.
// Local +X is forward. Joint positions follow gait, pedals or stirrups.
function rider15(q,o,horse=false){
  const racing=o.m.i===25
  q.save()
  q.translate(horse?-.12:racing?-.025:-.105,(o.turn||0)*.04)
  figure15(q,streetLife.riderLook(o),o.pedal82||0,horse?'horse':racing?'race':'bike',o.B)
  q.restore()
}
