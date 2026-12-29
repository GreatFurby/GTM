let touched25 = false,
  shake25 = 0,
  lastFX25 = -500
const bits25 = []

function effects25(X, Y, v, kind = 'metal') {
  if (v < 1.6 || Math.hypot(X - x, Y - y) > 62 || tick13 - lastFX25 < 80) return
  lastFX25 = tick13
  const loud = v / (1 + Math.hypot(X - x, Y - y) * .15)
  shake25 = Math.max(shake25, Math.min(8, loud * .38))
  if (loud > 1) crash(kind, loud)
  for (let j = 0; j < Math.min(19, 3 + v); j++) {
    const r = Math.random() * 6.28,
      d = 2 + Math.random() * Math.min(16, v)
    bits25.push({
      X,
      Y,
      u: d * Math.cos(r),
      v: d * Math.sin(r),
      start: tick13,
      life: 180 + Math.random() * 480,
      spark: kind === 'metal' && j % 3
    })
  }
}

function debris25() {
  for (let i = bits25.length - 1; i >= 0; i--) {
    const b = bits25[i],
      t = tick13 - b.start,
      p = t / b.life
    if (p >= 1) {
      bits25.splice(i, 1);
      continue
    }
    const d = t * .001 * (1 - .45 * p),
      X = b.X + b.u * d,
      Y = b.Y + b.v * d - p * (1 - p) * 2
    line(X, Y, X + b.u * (b.spark ? .052 : .015), Y + b.v * (b.spark ? .052 : .015), b.spark ? (p < .4 ? '#fff5ab' :
      '#ff993c') : '#37414a', b.spark ? .083 : .18)
  }
}

function velocity25(o) {
  if (o.parked74) return [o.ux,o.uy]
  if (o.racer57) return [o.ux,o.uy]
  if (o === player) return [vx, vy]
  if (o.reverse27 > 0) return [-2.35 * Math.cos(o.a), -2.35 * Math.sin(o.a)]
  return o.loose ? [o.ux, o.uy] : [o.speed * Math.cos(o.a), o.speed * Math.sin(o.a)]
}

function bounce25(A, B, h) {
  touched25 = true
  const {
    i,
    j,
    d
  } = h, P = h.P || A, Q = h.Q || B
  // Midpoint of overlapping intervals on the contact tangent.
  function radius(o, u, v) {
    const c = Math.cos(o.a),
      s = Math.sin(o.a)
    return (Math.abs(u * c + v * s) * o.L + Math.abs(v * c - u * s) * o.B) / 2
  }
  const l = radius(P, -j, i),
    r = radius(Q, -j, i),
    off = (Q.y - P.y) * i - (Q.x - P.x) * j
  const side = (Math.max(-l, off - r) + Math.min(l, off + r)) / 2,
    n = radius(P, i, j) - d * .5
  const X = P.x + n * i - side * j,
    Y = P.y + n * j + side * i
  const a1 = (X - P.x) * j - (Y - P.y) * i,
    a2 = (X - Q.x) * j - (Y - Q.y) * i
  const [u, v] = velocity25(A), [U, V] = velocity25(B)
  const rel = (u - U) * i + (v - V) * j + (A.spin25 || 0) * a1 - (B.spin25 || 0) * a2
  if(A===player)bikeFall82(A,B,rel);if(B===player)bikeFall82(B,A,rel);
  if(rel>.5){race52.hit61(A,B);race52.hit61(B,A)}
  const invA = 1 / A.m.mass,
    invB = 1 / B.m.mass
  const inertia = (o, inv) => 10 * inv / (o.L ** 2 + o.B ** 2)
  const ia = inertia(P, invA),
    ib = inertia(Q, invB)
  const impulse = Math.max(0, rel) * (rel > 3 ? 1.18 : 1) / (invA + invB + a1 * a1 * ia + a2 * a2 * ib)
  // Velocity lost along the collision normal discounts glancing blows
  // and lets heavier vehicles absorb a larger share of the momentum.
  carBody.damage(A,impulse*invA,i,j,X,Y,1,0,P)
  carBody.damage(B,impulse*invB,-i,-j,X,Y,1,0,Q)
  const drag = clip24(((v - V) * i - (u - U) * j) / (invA + invB), -.18 * impulse, .18 * impulse)

  function push(o, p, inv, sign, arm, I, u, v) {
    const f = sign * inv,
      amount = sign * (d + .012) * inv / (invA + invB)
    const xx = o.x + i * amount,
      yy = o.y + j * amount
    if (!obstacle24({
        ...p,
        x: p.x + i * amount,
        y: p.y + j * amount
      })) {
      o.x = xx;
      o.y = yy
      if (o.tail) {
        o.tail.x += i * amount;
        o.tail.y += j * amount
        for(const t of parts24(o).slice(2)){t.x+=i*amount;t.y+=j*amount;t.px+=i*amount;t.py+=j*amount}
      }
    }
    if (o === player) {
      x = o.x;
      y = o.y
    }
    if(o.parked74)moved74.add(o);
    if (rel <= 0) return
    u += f * (impulse * i - drag * j);
    v += f * (impulse * j + drag * i)
    const w = clip24(sign * arm * I * impulse, -5.7, 5.7)
    if (p !== o) p.a += w * .065
    o.spin25 = clip24((o.spin25 || 0) + w * (p === o ? 1 : .32), -6, 6)
    const strength = impulse * inv
    if (o === player) {
      vx = u;
      vy = v;
      o.slip25 = Math.max(o.slip25 || 0, Math.min(1.35, strength * .068))
    } else if(o.parked74){
      o.ux=u;o.uy=v;o.speed=Math.hypot(u,v);if(!o.wreck&&rel>1.8&&!o.alarm74){o.alarm74=tick13+30000;o.horn74=0;alarms74.add(o)}
    } else if(o.racer57){
      o.ux=u;o.uy=v;o.speed=Math.hypot(u,v)
      o.slip25=Math.max(o.slip25||0,Math.min(1.35,strength*.068))
      o.think57=0
    } else if (o.loose || strength > .65 || rel > 2) {
      o.ux = u;
      o.uy = v;
      o.loose = Math.max(o.loose || 0, .42 + Math.min(1.8, strength * .076))
      o.speed = Math.hypot(u, v);
      o.reverse27 = 0;
      o.pass = null;
      o.fast26 = 0;
      o.cool = 4;
      o.signal = 0
    } else {
      o.speed = Math.max(0, u * Math.cos(o.a) + v * Math.sin(o.a));
      o.hold = .2
    }
  }
  push(A, P, invA, -1, a1, ia, u, v);
  push(B, Q, invB, 1, a2, ib, U, V)
  effects25(X, Y, Math.max(rel, Math.min(5, Math.abs(drag) * (invA + invB) * 2)))
}

function surface25(o) {
  const hit66=solidHit66(o);if(hit66)return hit66
  let normal, best = Infinity
  for (const p of blocks24.get((o.x >> 6) * 512 + (o.y >> 6)) || []) {
    if (!wall24(o, [p])) continue
    for (let k = 0; k < p.length; k++) {
      const [X, Y] = p[k], [u, v] = p[(k + 1) % p.length], L = Math.hypot(u - X, v - Y)
      if (L < .01) continue
      const c = (u - X) / L,
        s = (v - Y) / L,
        d = clip24((o.x - X) * c + (o.y - Y) * s, 0, L)
      const dx = o.x - X - c * d,
        dy = o.y - Y - s * d,
        D = Math.hypot(dx, dy)
      if (D < best && D > .001) {
        normal = [dx / D, dy / D, X+c*d, Y+s*d];
        best = D
      }
    }
  }
  return normal
}

function slide25(o, n) {
  let [u, v] = velocity25(o), [i, j] = n, d = u * i + v * j
  if (d < 0) {
    carBody.damage(o,-d,-i,-j,n[2],n[3])
    u = (u - 1.11 * d * i) * .97;
    v = (v - 1.11 * d * j) * .97
    effects25(o.x - i, o.y - j, Math.max(-d, Math.min(5, Math.hypot(u, v) * .25)), 'stone')
  }
  o.spin25 = (o.spin25 || 0) * .35
  if (o === player) {
    vx = u;
    vy = v
  } else {
    o.ux = u;
    o.uy = v
  }
}

function reverse27(o, angle, now) {
  if (o.z || o.deck25 || Math.abs(angle) < .21) return
  const c = Math.cos(o.a),
    s = Math.sin(o.a),
    length = o.tail ? 1.3 : Math.min(4, o.m.radius * .75)
  for (let t = .5; t < length + .5; t += .5) {
    const b = {
      ...o,
      x: o.x - c * t,
      y: o.y - s * t
    }
    if (o.tail) b.tail = {
      ...o.tail,
      x: o.tail.x - c * t,
      y: o.tail.y - s * t
    }
    if (parts24(b).some(q => obstacle24(q, true)) || contact24(b, player) || cars24.some(n => n !== o && contact24(b, n)))
      return
  }
  o.reverse27 = length;
  o.backTurn27 = -Math.sign(angle);
  o.curve27 = o.backTurn27 / o.m.radius
  o.speed = 0;
  o.retry27 = now + 3800
}

function recover25(o) {
  // Find the closest point on the existing route and bleed off residual lane offset.
  let best = Infinity,
    at = 0,
    d = 0,
    total = 0
  for (let j = 0; j < o.route.length && total < 110; j++) {
    const e = o.route[j],
      t = clip24((o.x - e.X) * e.c + (o.y - e.Y) * e.s, 0, e.L)
    const err = Math.hypot(o.x - e.X - e.c * t + e.s * e.side, o.y - e.Y - e.s * t - e.c * e.side)
    if (err < best) {
      best = err;
      at = j;
      d = t
    }
    total += e.L
  }
  if (at) o.previous27 = o.route[at - 1];
  o.route.splice(0, at);
  o.d = d;
  o.shift = 0;
  o.path27 = null;
  o.curve27 = 0;
  o.reverse27 = 0
  const [X, Y] = location24(o, d)
  o.dx = o.x - X;
  o.dy = o.y - Y;
  o.speed = Math.max(0, o.ux * Math.cos(o.a) + o.uy * Math.sin(o.a)) * .38
  o.spin25 = 0;
  o.think = 0;
  o.wait = 0;
  o.hold = .24;
  o.target = 0
  const goal = guide27(o),
    angle = wrap24(Math.atan2(goal.y - o.y, goal.x - o.x) - o.a)
  if (Math.abs(angle) > 1.35) reverse27(o, angle, tick13)
}

function loose25(o, dt, all) {
  o.braking = true
  const N = Math.max(1, Math.ceil(o.speed * dt / .8)),
    ds = dt / N
  for (let k = 0; k < N; k++) {
    const prev = {
        x: o.x,
        y: o.y,
        a: o.a
      },
      tail = o.tail && {
        ...o.tail
      }
    o.x += o.ux * ds;
    o.y += o.uy * ds;
    o.a += o.spin25 * ds;
    hitch(o)
    let wall
    if (o.z && o.deck25) {
      const p = project19(o.deck25, o.x, o.y)
      if (Math.abs(p.side) > o.deck25.rail - o.B / 2) wall = [p.e.fy * Math.sign(p.side), -p.e.fx * Math.sign(p.side)]
    } else wall = surface25(o) || o.tail && surface25(o.tail)
    if (wall) {
      slide25(o, wall);
      Object.assign(o, prev);
      if (tail) Object.assign(o.tail, tail)
    }
    for (const b of all)
      if (b !== o) {
        const h = contact24(o, b);
        if (h) bounce25(o, b, h)
      }
    o.spin25 *= Math.exp(-ds * 1.65)
    const f = Math.exp(-ds * 1.15)
    o.ux *= f;
    o.uy *= f;
    o.speed = Math.hypot(o.ux, o.uy)
  }
  o.loose = Math.max(0, o.loose - dt)
  if (o.speed > 3 && !o.z && !o.flat && !deck19 && Math.hypot(o.x - x, o.y - y) < 100) {
    const pt = {
      x: o.x,
      y: o.y,
      a: o.a,
      track: o.B * .41,
      id: 10
    }
    if (!o.rubber25) o.rubber25 = pt
    const distance = Math.hypot(o.x - o.rubber25.x, o.y - o.rubber25.y)
    if (distance > .72) {
      if (distance < 5) recordPath(o.rubber25, pt);
      o.rubber25 = pt
    }
  }
  if (!o.loose) {
    o.rubber25 = null;
    recover25(o)
  }
}
// Combustion profiles: cylinder count, idle and redline rpm, ratios expressed as road speeds, exhaust character.
const motors25 = [
  [3, 920, 6100, [.23, .43, .65, .83, 1], .32],
  [4, 830, 6600, [.21, .395, .605, .816, 1], .46],
  [6, 730, 6200, [.2, .35, .53, .69, .86, 1], .62],
  [8, 670, 5300, [.21, .37, .54, .7, .87, 1], .88],
  [6, 980, 8100, [.23, .4, .57, .72, .87, 1], .55],
  [10, 1050, 9250, [.21, .35, .48, .62, .75, .88, 1], .4],
  [4, 790, 4200, [.18, .34, .52, .7, .85, 1], .72],
  [6, 570, 2230, [.11, .19, .28, .39, .51, .65, .81, 1], 1],
  [2, 480, 1840, [.24, .46, .73, 1], 1],
  [4, 700, 2520, [.18, .32, .49, .65, .82, 1], .91],
  [6, 690, 2410, [.21, .39, .56, .73, .88, 1], 1],
  [6, 810, 2200, [.28, .56, .78, 1], .94]
]
const family25 = [0, 1, 2, 2, 3, 4, 5, 3, 6, 6, 7, 7, 7, 7, 8, 9, 10, 10, 11, 7, 7, 7, 0,0,0,0,3,7,3,7,7,7]
