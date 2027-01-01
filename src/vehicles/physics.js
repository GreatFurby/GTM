function parts24(o) {
  return o.tail2 ? [o,o.tail,o.tail2,...(o.extra93||[])] : o.tail ? [o, o.tail] : [o]
}

function overlap24(A, B) {
  const X = B.x - A.x,
    Y = B.y - A.y
  if (Math.abs(X) + Math.abs(Y) > A.L + B.L + 2) return
  const c = Math.cos(A.a),
    s = Math.sin(A.a),
    u = Math.cos(B.a),
    v = Math.sin(B.a)
  let hit = {
    d: Infinity
  }
  for (const [i, j] of [
      [c, s],
      [-s, c],
      [u, v],
      [-v, u]
    ]) {
    const z = X * i + Y * j,
      d = (Math.abs(i * c + j * s) * A.L + Math.abs(j * c - i * s) * A.B + Math.abs(i * u + j * v) * B.L + Math.abs(j * u -
        i * v) * B.B) / 2 - Math.abs(z)
    if (d <= 0) return
    if (d < hit.d) hit = {
      d,
      i: z < 0 ? -i : i,
      j: z < 0 ? -j : j
    }
  }
  return hit
}

function contact24(o, b) {
  if(onFoot&&(o===player||b===player))return
  if(o.m?.spider||b.m?.spider)return
  const reach=35+(o.extra93?length24(o.m):0)+(b.extra93?length24(b.m):0)
  if (Math.abs(o.z - b.z) > 1.65 || Math.abs(o.x - b.x) > reach || Math.abs(o.y - b.y) > reach) return
  for (const A of parts24(o))
    for (const B of parts24(b)) {
      let h = overlap24(A, B);
      if (h) return {
        ...h,
        P: A,
        Q: B
      }
    }
}

function wall24(o, blocks) {
  const c = Math.cos(o.a),
    s = Math.sin(o.a),
    l = o.L / 2,
    w = o.B / 2,
    D = l + w
  for (const p of blocks) {
    const box = p.box24 || p.info;
    if (box && (o.x + D < box.l || o.x - D > box.r || o.y + D < box.t || o.y - D > box.b)) continue
    if (!box && Math.hypot(p[0][0] - o.x, p[0][1] - o.y) > 100) continue
    if (inside(p, o.x, o.y)) return true
    let U, V
    for (let k = p.length - 1; k >= -1; k--) {
      const [X, Y] = p[k < 0 ? p.length - 1 : k], u = (X - o.x) * c + (Y - o.y) * s, v = (Y - o.y) * c - (X - o.x) * s
      if (k !== p.length - 1 && !p.breaksO?.has(k+1)) {
        const dx = (U - u) || 1e-10,
          dy = (V - v) || 1e-10,
          t1 = (-l - u) / dx,
          t2 = (l - u) / dx,
          t3 = (-w - v) / dy,
          t4 = (w - v) / dy
        if (Math.max(0, Math.min(t1, t2), Math.min(t3, t4)) <= Math.min(1, Math.max(t1, t2), Math.max(t3, t4))) return true
      }
      U = u;
      V = v
    }
  }
  return false
}

function railClip24(o, b, allow) {
  const p = project19(b, o.x, o.y)
  if (p.s < 0 || p.s > b.length) return false
  const d = o.a - Math.atan2(p.e.fy, p.e.fx)
  if (Math.abs(p.side) + (Math.abs(Math.sin(d)) * o.L + Math.abs(Math.cos(d)) * o.B) / 2 < b.rail - .1) return false
  return !allow || !break20(b, p, Math.sign(p.side) || 1, Math.abs(vx * p.e.fy - vy * p.e.fx))
}
let impactPart = null

function sync24(reset = false) {
  const o = player
  reset = reset || Math.hypot(x - o.x, y - o.y) > 6
  if (reset) {
    o.spin25 = o.slip25 = o.gear = o.change = o.rpm = 0;
    shake25 = 0;
    bits25.length = 0
  }
  Object.assign(o, {
    x,
    y,
    a,
    z: altitude20(),
    speed: Math.hypot(vx, vy)
  })
  hitch(o, reset)
}

function move24(dt, preTurn, blocks, fields, now) {
  const o = player,
    m = o.m,
    t = o.tail,
    X = x,
    Y = y,
    A = a,
    N = Math.max(1, Math.ceil(dt * Math.hypot(vx, vy) / .78))
  if (t) {
    const drag = t.load / m.mass * Math.sin(wrap24(a - t.a)) ** 2 * dt * 1.35
    vx *= 1 - drag;
    vy *= 1 - drag
  }
  for (let step = 1; step <= N; step++) {
    const ox = x,
      oy = y,
      oa = o.a,
      b = deck19,
      old = t && {
        ...t
      }
    const old2=o.tail2&&{...o.tail2}, oldExtra=(o.extra93||[]).map(t=>({...t}));
    a = preTurn + (A - preTurn) * step / N
    let [nx,ny]=stream99.guard(x+vx*dt/N,y+vy*dt/N)
    const adj = rail19(nx, ny)
    if (adj)[nx, ny] = adj
    const animal = !deck19 && livestock18(fields, dt / N, nx, ny, innerWidth, innerHeight)
    x = nx;
    y = ny;
    sync24()
    let stop = animal || (!air20 && (deck19 ? t && railClip24(t, deck19, true) || parts24(o).slice(2).some(p=>railClip24(p,deck19,true)) : obstacle24(o) || t && obstacle24(t) || parts24(o).slice(2).some(p=>obstacle24(p))))
    if (!stop && !deck19 && !air20) {
      impactPart = o;
      impacts(now, fields);
      stop = treeBlocked
      if (t && !stop) {
        impactPart = t;
        x = t.x;
        y = t.y;
        a = t.a;
        impacts(now, fields);
        stop = treeBlocked;
        x = nx;
        y = ny;
        a = o.a
      }
      for(const p of parts24(o).slice(2)){if(stop)break;impactPart=p;x=p.x;y=p.y;a=p.a;impacts(now,fields);stop=treeBlocked;x=nx;y=ny;a=o.a}
      impactPart = null
    }
    if(!stop&&!air20&&!deck19&&vx*vx+vy*vy>.0025)hitRackBikes(o,now)
    if(!stop&&!air20&&streetLife.occupied)stop=streetLife.parkedCollision(o,true)
    if (!air20&&!deck19&&!stop) for(const n of parkedNear74(o.x,o.y,Math.max(20,rearReach24(m)+10))){const h=contact24(o,n);if(h)parkedImpact74(o,n,h)}
    if (!air20)
      for (const n of race52.vehicles()) {
        const h = contact24(o, n);
        if (!h) continue
        bounce25(o, n, h)
      }
    if (stop) {
      race52.hit61(player)
      const normal = !deck19 && !animal && !treeBlocked && (surface25(o) || t && surface25(t) || o.tail2 && parts24(o).slice(2).map(surface25).find(Boolean))
      if (normal) {fuel.strike(normal);slide25(o, normal)}
      x = ox;
      y = oy;
      a = oa;
      deck19 = b
      if (t) Object.assign(t, old)
      if(old2)Object.assign(o.tail2,old2);oldExtra.forEach((p,i)=>Object.assign(o.extra93[i],p))
      Object.assign(o, {
        x,
        y,
        a,
        z: altitude20()
      })
      if (!normal) {
        vx *= -.23;
        vy *= -.23
      } else {
        const sx = ox + vx * dt / N,
          sy = oy + vy * dt / N
        if (!t && !obstacle24({
            ...o,
            x: sx,
            y: sy
          }) && !race52.vehicles().some(b => contact24({
            ...o,
            x: sx,
            y: sy
          }, b))) {
          x = sx;
          y = sy
        }
      }
      break
    }
    if (air20 || o.fall82) break
  }
  const metres=Math.hypot(x-X,y-Y)
  o.odo+=metres/1000
  fuel.burn(o,metres)
}
// Fixed geometry uses its own grid so distant AI checks never evict camera queries.
