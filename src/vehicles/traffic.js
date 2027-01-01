const nodes24 = [],
  bins24 = new Map(),
  edges24 = [],
  cars24 = [],
  density24 = [0, 57, 114, 169]
let count24 = 2,
  serial24 = 0,
  nextSpawn = 0,
  source24 = [],
  sx24 = -1,
  sy24 = -1
const rand24 = Math.random

function cell24(X, Y) {
  return (X >> 7) * 512 + (Y >> 7)
}

const urban24 = new Map()
for (const [k, n] of base40.urban) urban24.set(k, n)
const flat24 = new Set(bridges19.filter(b => b.flat).map(b => b.r))

function* routeV(data,offset,roads,nodes24,edges24,bins24,urban24){
  let counter=0
  for(const [i,meta] of data.entries()){
    if(!(++counter%48))yield
    if (!meta) continue
    const [k, v, one, lanes, ban, circle, ids, vf, vb, lf, lb] = meta, r = roads[i+offset]

    function edge(j, n) {
      const [X, Y] = r.p[j], [U, V] = r.p[n], L = Math.hypot(U - X, V - Y)
      if (L < .01) return
      const from = ids[j],
        to = ids[n],
        c = (U - X) / L,
        s = (V - Y) / L,
        multi = ((n > j ? lf : lb) || (one ? lanes : Math.floor(lanes / 2))) >= 2
      const side = one ? (multi ? Math.min(1.86, r.w * .19) : 0) : Math.min(2.44, r.w * .243)
      const e = {
        X,
        Y,
        L,
        c,
        s,
        a: Math.atan2(s, c),
        from,
        to,fromR:j,toR:n,
        k,
        v: ((n > j ? vf : vb) || v) / 3.6,
        one,
        side,
        multi,
        ban,
        circle,
        r
      };
      (nodes24[from] ??= []).push(e);
      edges24.push(e)
      const N = Math.ceil(L / 64)
      for (let m = 0; m < N; m++) {
        const d = L * (m + .5) / N,
          key = cell24(X + c * d, Y + s * d),
          houses = urban24.get(key) || 0
        const weight = L / N * (k === 5 ? 5 : k === 4 ? 2 : k === 3 ? 1.1 : k === 2 ? .35 : .6) * (1 + Math.min(2,
          houses / 18))
        put24(bins24, key, {
          e,
          d,
          len: L / N,
          weight,
          houses
        })
      }
    }
    for (let j = 1; j < ids.length; j++) {
      if (one >= 0) edge(j - 1, j);
      if (one <= 0) edge(j, j - 1)
    }
  }
  for (const e of edges24) {
    if(!(++counter%512))yield
    
    e.next = (nodes24[e.to] || []).filter(n => n.to !== e.from)
    e.junction = e.next.length > 1 || (nodes24[e.to]?.length || 0) > 2
  }
}
function roadNet(data,offset=0){for(const _ of routeV(data,offset,roads,nodes24,edges24,bins24,urban24)){}}
roadNet(base40.graph)

function extend24(o) {
  let len = -o.d
  for (const e of o.route) len += e.L
  while (len < 370 && o.route.length < 110) {
    const e = o.route.at(-1)
    let pick, best = -1
    for (const n of e.next) {
      if (o.m.horse && (n.k >= 4 || n.v > 70/3.6) || n.k === 5 && o.m.category === 2 || n.k === 1 && (o.m.bus ? n.r.w < 7 : o.m.T) || n.r.w < o.B + (o.m.bus ? 2.8 : 2)) continue
      const dot = e.c * n.c + e.s * n.s
      if (dot < -.78 || o.m.T && dot < -.18 || o.m.bus && dot < -.35) continue
      const escape = player.m.spider && Math.hypot(n.X-x,n.Y-y)<320 ?
        ((n.X-x)*n.c+(n.Y-y)*n.s>0?5:.15) : 1
      const score = escape * (n.next.length ? 1 : .03) * rand24() * (1 + (dot > .85 ? .86 : 0) + (n.k === e.k ? .4 : 0) + (n.r === e
        .r ? .35 : 0))
      if (score > best) {
        pick = n;
        best = score
      }
    }
    if (!pick) break
    o.route.push(pick);
    len += pick.L
  }
}

function location24(o, d) {
  let e = o.route[0],
    j = 0
  while (d > e.L && j + 1 < o.route.length) {
    d -= e.L;
    e = o.route[++j]
  }
  return [e.X + d * e.c - e.s * e.side, e.Y + d * e.s + e.c * e.side]
}
// Build a short piece of lane, in metres along the original road network.
// Join consecutive right-hand offsets with a tangent-continuous cubic.
function lane27(o) {
  const points = [],
    radius = o.m.radius * (o.tail ? 1.32 : 1)
  let distance = 0

  function point(x, y, d) {
    points.push({
      x,
      y,
      d
    })
  }

  function join(e, n, d) {
    const bend = wrap24(n.a - e.a),
      angle = Math.abs(bend)
    const reach = clip24((radius + Math.sign(bend) * e.side) * Math.tan(angle / 2), 1.2, radius * 1.65)
    const trim = Math.max(reach, Math.min(8, Math.abs(e.side - n.side) * 3))
    const l = Math.min(e.L * .48, trim),
      r = Math.min(n.L * .48, trim)
    const X = n.X - e.c * l - e.s * e.side,
      Y = n.Y - e.s * l + e.c * e.side
    const U = n.X + n.c * r - n.s * n.side,
      V = n.Y + n.s * r + n.c * n.side
    const chord = Math.hypot(U - X, V - Y)
    const arm = Math.min(chord * (.333 + .055 * angle), Math.min(l, r) * .92)
    const steps = angle < .04 && Math.abs(n.side - e.side) < .1 ? 1 : Math.max(4, Math.ceil(angle * 5))
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        h = 1 - t,
        k = t * t * (3 - 2 * t),
        p = 3 * h * h * t * arm,
        q = 3 * h * t * t * arm
      point(X + (U - X) * k + e.c * p - n.c * q, Y + (V - Y) * k + e.s * p - n.s * q, d - l + t * (l + r))
    }
  }
  const first = o.route[0]
  if (o.previous27) join(o.previous27, first, 0)
  else point(first.X - first.s * first.side, first.Y + first.c * first.side, 0)
  for (let j = 0; j < o.route.length; j++) {
    const e = o.route[j],
      next = o.route[j + 1]
    distance += e.L
    if (!next) {
      point(e.X + e.c * e.L - e.s * e.side, e.Y + e.s * e.L + e.c * e.side, distance);
      break
    }
    join(e, next, distance)
    if (distance - o.d > 66) break
  }
  o.path27 = {
    first,
    points,
    end: distance,
    next: o.route[1]
  }
  return points
}

function guide27(o) {
  const cache = o.path27
  const points = cache && cache.first === o.route[0] && cache.next === o.route[1] && cache.end > o.d + 32 ? cache.points :
    lane27(o)
  let best = Infinity,
    index = 1,
    u = 0
  for (let j = 1; j < points.length; j++) {
    const A = points[j - 1],
      B = points[j]
    if (A.d > o.d + Math.max(9, o.L)) break
    if (B.d < o.d - 6) continue
    const dx = B.x - A.x,
      dy = B.y - A.y
    const t = clip24(((o.x - A.x) * dx + (o.y - A.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
    const d = A.d + t * (B.d - A.d)
    const error = (A.x + dx * t - o.x) ** 2 + (A.y + dy * t - o.y) ** 2 + .015 * (d - o.d) ** 2
    if (error < best) {
      best = error;
      index = j;
      u = t
    }
  }
  const P = points[index - 1],
    Q = points[index]
  const progress = P.d + (Q.d - P.d) * u
  const look = clip24(o.m.radius * .79 + o.speed * .29 + (o.tail ? 1.35 : 0), 3.7, 19)
  let remaining = look
  for (let j = index; j < points.length; j++) {
    const A = points[j - 1],
      B = points[j],
      dx = B.x - A.x,
      dy = B.y - A.y,
      L = Math.hypot(dx, dy) || .0001
    const f = j === index ? u : 0
    if (L * (1 - f) >= remaining || j === points.length - 1) {
      const t = f + remaining / L
      return {
        x: A.x + dx * t - dy / L * o.shift,
        y: A.y + dy * t + dx / L * o.shift,
        progress,
        error: Math.sqrt(best)
      }
    }
    remaining -= L * (1 - f)
  }
}

function pose24(o, dt) {
  const e = o.route[0]
  if (!dt) {
    o.x = e.X + o.d * e.c - e.s * (e.side + o.shift);
    o.y = e.Y + o.d * e.s + e.c * (e.side + o.shift)
    o.a = e.a;
    o.curve27 = 0
  } else {
    const goal = guide27(o),
      dx = goal.x - o.x,
      dy = goal.y - o.y
    const angle = wrap24(Math.atan2(dy, dx) - o.a),
      R = o.m.radius
    const back = o.reverse27 > 0
    const distance = back ? -Math.min(o.reverse27, dt * 2.35) : o.speed * dt
    const target = clip24(2 * Math.sin(clip24(angle, -1.56, 1.56)) / Math.max(1, Math.hypot(dx, dy)), -1 / R, 1 / R)
    const desired = back ? (o.backTurn27 || 0) / R : target
    o.curve27 += (desired - o.curve27) * (1 - Math.exp(-dt * (o.tail ? 7 : 13)))
    o.turn = clip24(o.curve27 * R, -1, 1)
    const yaw = distance * o.curve27,
      mid = o.a + yaw * .5
    o.x += distance * Math.cos(mid);
    o.y += distance * Math.sin(mid);
    o.a = wrap24(o.a + yaw)
    if (back) {
      o.reverse27 += distance
      if (o.reverse27 <= .001) {
        o.reverse27 = 0;
        o.think = 0;
        o.hold = .15
      }
    } else if (distance > 0) {
      o.d = Math.max(o.d, Math.min(o.d + distance * 2.6, goal.progress + distance))
    }
    o.error27 = goal.error
  }
  hitch(o, !dt)

  o.z = 0;
  o.deck25 = null;
  o.flat = flat24.has(e.r)
  const b=roadDeck63(e.r,o.x,o.y)
  if(b){
    const p=project19(b,o.x,o.y)
    if(p.d<b.rail){o.z=height20(b,p.s);o.deck25=b}
  }
}

function npc24(e, d, m) {
  const o = make24(m, Math.floor(rand24() ** 2 * m.paint.length), e.X, e.Y, e.a)
  const p = rand24(),
    style = p < .15 ? 0 : p < .8 ? 1 : p < .95 ? 2 : 3
  Object.assign(o, {
    id: ++serial24,
    d,
    route: [e],
    style,
    factor: [.85, .95, 1.03, 1.10][style] + rand24() * [.1, .08, .07, .15][style],
    gap: [2.1, 1.55, 1.18, .92][style],
    hold: 0,
    cool: 0,
    shift: 0,
    push: 0,
    kx: 0,
    ky: 0,
    dx: 0,
    dy: 0,
    think: 0,
    wait: 0,
    target: 0
  })
  extend24(o);
  pose24(o, 0);
  o.target = o.speed = Math.min(e.v * o.factor, m.max / 3.6) * .76 * weatherTrafficSpeed25
  return o
}
let freeway25 = [],
  local25 = [],
  limit25 = 0

function busVariant24(roll) { return fleet[roll < .90 ? 19 : roll < .95 ? 20 : 21] }

function populate24(radius, now) {
  if (now < nextSpawn || !count24) return
  nextSpawn = now + 120
  const I = x >> 7,
    J = y >> 7
  if (I !== sx24 || J !== sy24) {
    sx24 = I;
    sy24 = J;
    freeway25 = [];
    local25 = []
    const houses = urban24.get(cell24(x, y)) || 0
    let near = Infinity
    for (let i = I - 7; i <= I + 7; i++)
      for (let j = J - 7; j <= J + 7; j++)
        for (const r of bins24.get(i * 512 + j) || []) {
          const e = r.e,
            motor = e.k === 5,
            D = Math.hypot(e.X + e.c * r.d - x, e.Y + e.s * r.d - y)
          if (motor && !e.multi) continue
          if (motor) near = Math.min(near, D)
          if (D > (motor ? 660 : 565)) continue
          const list = motor ? freeway25 : local25
          const weight = r.weight * (motor ? 1 : e.k === 2 ? 1.12 : r.houses > 25 ? 1.5 : r.houses > 8 ? 1.34 : 1.2)
          list.push([(list.at(-1)?.[0] || 0) + weight, r])
        }
    limit25 = near < 245 ? 72 : near < 480 ? 28 : near < 680 ? 6 : 0
  }
  const factor = [0, .48, 1, 1.48][count24] * trafficFactor40(weather40.minutes)
  for (const list of [local25, freeway25]) {
    if (!list.length) continue
    const motor = list === freeway25,
      volume = list.at(-1)[0]
    const limit = Math.ceil(factor * (motor ? limit25 : Math.min(42, 5 + volume / 1280)))
    let active = cars24.filter(o => !o.far57 && (o.route[0].k === 5) === motor).length
    for (let i = 0; i < (motor ? 54 : 32) && active < limit; i++) {
      const v = rand24() * volume
      let lo = 0,
        hi = list.length - 1
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (list[mid][0] < v) lo = mid + 1;
        else hi = mid
      }
      const {
        e,
        d,
        len,
        houses
      } = list[lo][1], q = d + (rand24() - .5) * len, X = e.X + q * e.c, Y = e.Y + q * e.s
      const D = Math.hypot(X - x, Y - y),
        ahead = (X - x) * e.c + (Y - y) * e.s
      if (race52.near({x:X,y:Y},34)||D < radius + 30 || D > Math.max(motor ? 650 : 510, radius + 190) || !stream99.has(X,Y) ||
        e.junction && e.L - q < 12) continue
      if (ahead > 0 && D > radius + 95 && (!motor || ahead > (vx * e.c + vy * e.s > 8 ? 475 : radius + 130))) continue
      const left = motor && e.multi && rand24() < .46
      const offset = left ? -e.side : e.side
      if (cars24.some(b => Math.abs((b.y - Y) * e.c - (b.x - X) * e.s - offset) < 3.1 && Math.hypot(b.x - X, b.y - Y) < (
          motor ? (count24 === 3 ? 24 : 31) : 19))) continue
      let m, best = Infinity
      for (const j of fleet) {
        if (j.bus || j.bike || j.category>=5) continue
        const wt = j.weight * (j.category === 2 ? (e.k >= 4 || houses > 12 ? 0 : e.k === 2 ? 3 : .45) : j.category===1 ? (motor ? 3.5 : e
          .k === 4 ? 3 : e.k === 3 ? .8 : .14) : 1)
        if (left && (j.category!==0 || j.max < 150) || !wt || j.T && e.k === 1 || j.B > e.r.w * .48) continue
        const z = -Math.log(rand24()) / wt;
        if (z < best) {
          best = z;
          m = j
        }
      }
      // A bus replaces an ordinary spawn, so total traffic density is unchanged.
      // Independently split bus choices 90/5/5, on roads suitable for all variants.
      if (!left && e.r.w >= (e.k === 1 ? 7 : 5.4) && (!e.junction || e.L-q > 15) &&
          rand24() < (motor ? .01 : houses >= 12 ? .04 : .01)) {
        m = busVariant24(rand24())
      }
      if (!motor && e.k < 4 && e.v <= 70/3.6 && houses < 22 && weather40.minutes >= 480 && weather40.minutes < 1200 && !cars24.some(b=>b.m.horse) && rand24() < (houses < 8 ? .012 : .004)) {
        const horse=fleet.find(j=>j.horse&&j.carriage===(e.r.w>=5.5&&rand24()<.18));
        if(horse && horse.B+2<=e.r.w) m=horse;
      }
      if (!m) continue
      const postal=!left&&!motor&&e.k<=3&&e.r.w>=5&&!m.bus&&!m.horse&&
        weather40.minutes>=390&&weather40.minutes<1200&&rand24()<.045&&cars24.filter(b=>b.postVan).length<4
      if(postal)m=postVanModel
      const o = npc24(e, q, m)
      if(m.horse){o.factor=.75;o.gap=2.5;o.speed=o.target=Math.min(o.speed,m.carriage?4.8:5.5)}
      if (m.bus) {o.factor = Math.min(1, o.factor);o.gap = Math.max(1.7,o.gap)}
      if (left) {
        o.fast26 = 6 + rand24() * 10;
        o.shift = -2 * e.side;
        o.lane = 2 * e.side;
        o.factor = Math.max(1.02, o.factor)
        pose24(o, 0)
      }
      if (motor) {
        o.speed = o.target = Math.min(e.v * o.factor, m.max / 3.6) * .95 * weatherTrafficSpeed25;
        o.gap *= .67
      }
      if (!motor && o.route.length < 2 || o.route.reduce((d, r) => d + r.L, -o.d) < 80 || parts24(o).some(t => obstacle24(t,
          true)) || cars24.some(b => contact24(b, o))) continue
      if(streetLife.occupied&&streetLife.parkedCollision(o)||race52.suppressed60(o))continue
      let overlapsWreck=false
      for(const b of moved74)if(b.wreck&&contact24(o,b)){overlapsWreck=true;break}
      if(overlapsWreck)continue
      cars24.push(o);
      active++
    }
  }
}

function sense24(o, all) {
  const e = o.route[0],
    m = o.m,
    c = Math.cos(o.a),
    s = Math.sin(o.a),
    panic = player.m.spider && Math.hypot(o.x-x,o.y-y)<270,
    pace = Math.min(m.horse ? (m.carriage ? 5.5 : 7.5) : m.max*(carBody.critical(o)?.55:1) / 3.6, e.v * o.factor * (panic?1.55:1))
  let want = pace,
    clear = 0,
    straight = true,
    dist = -o.d,
    lead = null,
    gap = Infinity,
    opposite = Infinity,
    adjFree = true,
    returnFree = true,
    turn = 0
  for (const r of o.route) {
    dist += r.L
    const bend = wrap24(r.a - e.a)
    if (straight && !r.ban && Math.abs(bend) < .105 && r.multi === e.multi && r.one === e.one) clear = dist
    else straight = false
    if (r.junction) straight = false
    const safe = Math.sqrt((Math.abs(bend) > .6 ? (o.tail ? 3.2 : 4.7) : Math.abs(bend) > .27 ? 6 : Math.abs(bend) > .12 ?
      10 : r.v) ** 2 + Math.max(0, dist - r.L - m.radius - 2) * m.brake * .85)
    want = Math.min(want, safe)
    if (!turn && dist - r.L < 26 && Math.abs(bend) > .48) turn = Math.sign(bend)
  }
  want = Math.min(want, Math.sqrt(Math.max(0, dist - 3) * m.brake))
  const lane = e.multi ? (e.one ? 2 * e.side : e.side) : 2 * e.side
  for (const b of all) {
    if (b === o || Math.abs(b.x - o.x) > 385 || Math.abs(b.y - o.y) > 385 || Math.abs(b.z - o.z) > 1.65) continue
    const dx = b.x - o.x,
      dy = b.y - o.y,
      F = dx * c + dy * s,
      Y = dy * c - dx * s + o.shift,
      dir = Math.cos(b.a - o.a)
    if (Math.abs(Y) > 12 || Math.abs(F) > 380) continue
    const reach = rearReach24(b.m)
    if (dir < -.5 && F > 0 && Math.abs(Y + lane) < 4) opposite = Math.min(opposite, F)
    if (Math.abs(Y + lane) < (b.B + o.B) / 2 + .4 && F > -18 - o.L && F < Math.max(40, o.speed * 2.7)) adjFree = false
    if (Math.abs(Y) < (b.B + o.B) / 2 + .22 && F > -o.L - 6 && F < reach + 9) returnFree = false
    const delta = F - o.L / 2 - reach
    if (F > 0 && Math.abs(Y - o.shift) < (b.B + o.B) / 2 + .15 && dir > -.5 && delta < gap) {
      gap = delta;
      lead = b
    }
    if (F > 0 && Math.abs(Y - o.shift) < (b.B + o.B) / 2 && dir <= -.5 && F < 8 + o.speed * .5 + o.speed ** 2 / (2 * m
      .brake)) want = 0
    if ((b === player || b.wreck) && F > 0 && Math.abs(dir) < .65 && Math.abs(Y - o.shift) < b.L * .5 + o.B * .5 && F < 7 + o.speed ** 2 /
      (2 * m.brake)) want = 0
  }
  // Reserve priority at the next shared junction. Tie goes to the first arrival.
  let travel = -o.d
  for (const r of o.route) {
    travel += r.L;
    if (travel > 55) break
    if (!r.junction) continue
    for (const b of cars24) {
      if (o === b || Math.abs(o.z - b.z) > 1.6) continue
      let d = -b.d
      for (const n of b.route) {
        d += n.L;
        if (d > 52) break
        if (n.to !== r.to || n.from === r.from) continue
        if (Math.abs(d / Math.max(3, b.speed) - travel / Math.max(3, o.speed)) < 2.6 && travel > 4 &&
          (d < 4 || n.circle > r.circle || n.circle === r.circle && (n.k > r.k || n.k === r.k && b.id < o.id)))
          want = Math.min(want, Math.sqrt(Math.max(0, travel - 6) * m.brake))
        break
      }
    }
    break
  }
  if (o.fast26) {
    if (e.k !== 5 || !e.multi || returnFree && o.fast26 < .2) o.fast26 = 0
  }
  if (!o.fast26 && !o.pass && lead && o.cool <= 0 && !m.T && m.category < 2 && gap > 3 && gap < Math.max(28, o.speed * 2.4) &&
    pace - lead.speed > [6, 4, 2.7, 1.9][o.style] && lane >= 2.2 && adjFree && (e.multi || !e.one && e.k >= 2 && e.v >= 13)
    ) {
    const time = 2 + (gap + lead.L + o.L + 10) / (pace - lead.speed) + (pace - o.speed) / m.acc
    const need = e.multi ? Math.max(65, pace * 3) : time * pace
    if (clear > need && (e.multi || opposite > need + time * e.v * 1.25) && !all.some(b => b !== lead && b !== o && Math.abs(
        (b.y - o.y) * c - (b.x - o.x) * s) < 2.4 && (b.x - o.x) * c + (b.y - o.y) * s > gap && (b.x - o.x) * c + (b.y - o
        .y) * s < gap + lead.L + o.L + 24)) {
      o.pass = lead;
      o.lane = lane
    }
  }
  if (o.pass) {
    const b = o.pass,
      F = (b.x - o.x) * c + (b.y - o.y) * s
    if ((F < -(o.L + b.L) / 2 - 5 || clear < o.speed * 1.9 || !all.includes(b) || opposite < o.speed * 4 + 35) &&
      returnFree) {
      o.pass = null;
      o.cool = 6
    } else if (!e.multi && opposite < o.speed * 3 + 20) want = 0
  }
  o.signal = o.fast26 ? 0 : o.pass && o.shift > -o.lane + .15 ? -1 : !o.pass && o.shift < -.2 ? 1 : turn
  if (lead) {
    const safe = (2 + o.speed * o.gap) * weatherTrafficGap25
    want = Math.min(want, Math.max(0, lead.speed + (gap - safe) * .85), Math.sqrt(lead.speed ** 2 + Math.max(0, gap - 2) *
      1.5 * m.brake))
    if (gap < 1.6) want = 0
  }
  if(!panic)want = Math.min(want, signalSpeed40(o, performance.now()));
  else if(spider.blocked(o)){
    want=0
    if(o.speed<1&&!o.reverse27&&!o.tail){o.reverse27=6;o.backTurn27=o.style>.5 ? .45 : -.45}
  }
  // Give pedestrians already using a crossing room to finish.
  for (const p of people40) {
    if (p.state !== 'cross') continue;
    const dx=p.u-o.x, dy=p.v-o.y, forward=dx*c+dy*s, side=Math.abs(-dx*s+dy*c);
    if (forward>0 && forward<35 && side<o.B/2+1.4) {
      const gap=Math.max(0,forward-o.L/2-2);
      want=Math.min(want,Math.sqrt(2*m.brake*.65*gap));
    }
  }
  o.target = want * weatherTrafficSpeed25
}
// Positional correction after a multi-body collision. Never add energy on a second pass.
function settle25(all) {
  for (let pass = 0; pass < 5; pass++) {
    let any = false
    for (let k = 0; k < all.length; k++) {
      const A = all[k]
      for (let j = k + 1; j < all.length; j++) {
        const B = all[j]
        const h = contact24(A, B)
        if (!h) continue
        any = true
        const d = h.d + .015

        function shift(o, p, dist) {
          const dx = h.i * dist,
            dy = h.j * dist
          if (!o.z && obstacle24({
              ...p,
              x: p.x + dx,
              y: p.y + dy
            })) return false
          o.x += dx;
          o.y += dy
          if (o.tail) {
            o.tail.x += dx;
            o.tail.y += dy;
            o.tail.px += dx;
            o.tail.py += dy
          }
          if (o === player) {
            x = o.x;
            y = o.y
          } else if (!o.parked74 && !o.loose && !o.racer57) {
            o.dx += dx;
            o.dy += dy;
            o.hold = Math.max(o.hold, .18)
          }
          return true
        }
        const a = d * B.m.mass / (A.m.mass + B.m.mass)
        if (!shift(A, h.P, -a)) shift(B, h.Q, d)
        else if (!shift(B, h.Q, d - a)) shift(A, h.P, a - d)
      }
    }
    if (!any) return
  }
}

function traffic24(dt, now, w, h, z) {
  race52.age60(dt)
  if(race52.noTraffic61){cars24.length=0;return}
  const radius = Math.hypot(w, h) / (2 * z),
    cap = Math.ceil(density24[count24] * trafficFactor40(weather40.minutes)),
    all = onFoot||pilot||sink||race52.results||player.m.spider||railTraffic.driver ? [...race52.vehicles()] : [player, ...race52.vehicles()]
  // Share the same bodies for sensing, impacts and post-impact separation.
  for(const b of moved74)if(b.wreck)all.push(b)
  for (let i = cars24.length - 1; i >= 0; i--) {
    const o = cars24[i],
      D = Math.hypot(o.x - x, o.y - y)
    if (D > radius + 28 && !race52.near(o,245) && (D > Math.max(o.route[0].k === 5 ? 720 : 620, radius + 250) || o.wait > 9 || i >= cap || !stream99.has(o.x,o.y))) {
      cars24.splice(i, 1);
      continue
    }
    if(o.m.horse)o.pedal82=(o.pedal82||0)+dt*o.speed*3.4;
    gearbox25(o, o.speed, dt, o.speed < o.target)
    if (o.loose) {
      if(o.postStop)o.postStop=null
      loose25(o, dt, all);
      continue
    }
    o.think -= dt;
    o.cool -= dt;
    o.hold -= dt
    if (o.think <= 0) {
      if(player.m.spider&&D<270&&!o.fleeing){o.route.length=1;o.fleeing=true}
      if(!player.m.spider||D>320)o.fleeing=false
      extend24(o);
      sense24(o, all.concat(cyclists86));
      o.think = D > 240 ? .32 : D > 110 ? .15 : .07
    }
    const m = o.m
    const bendLimit = Math.sqrt((o.tail ? 3.2 : o.m.bus ? 3.8 : 5.2) / Math.max(.0001, Math.abs(o.curve27)))
    let v = o.hold > 0 || o.reverse27 > 0 ? 0 : Math.min(o.target, bendLimit, o.error27 > 5 ? 4 : Infinity)
    if(onFoot||streetLife.occupied)v=streetLife.yieldTo(o,v,now)
    if(o.postVan)v=postTraffic.speed(o,v,dt,now,D)
    o.braking = v < o.speed - .6
    o.speed += clip24(v - o.speed, -dt * m.brake * (v < o.speed * .5 ? 1 : .45 + .1 * o.style), dt * m.acc * (.5 + .13 * o
      .style))
    const old = {
        x: o.x,
        y: o.y,
        a: o.a,
        z: o.z,
        d: o.d,
        shift: o.shift,
        curve27: o.curve27
      },
      tail = o.tail && {
        ...o.tail
      }
    if (o.fast26) o.fast26 = Math.max(.01, o.fast26 - dt)
    const change = dt * Math.min(2.7, o.speed * .32)
    o.shift += clip24((o.postStop?.shift ?? (o.pass || o.fast26 ? -o.lane : 0)) - o.shift, -change, change)
    pose24(o, dt)
    let blocked = streetLife.occupied&&streetLife.parkedCollision(o)
    for (const b of all) {
      if (b === o) continue
      const hit = contact24(o, b);
      if (!hit) continue
      o.jamContact40 = now;
      if (b !== player) b.jamContact40 = now;
      bounce25(o, b, hit)
      if (!o.loose) {
        o.braking = true;
        o.hold = .2
      }
      break
    }
    if (o.loose) continue
    if (!blocked && !o.z && D < radius + 40) blocked = parts24(o).some(t => obstacle24(t))
    if (blocked) {
      Object.assign(o, old);
      if (tail) Object.assign(o.tail, tail)
      o.speed = 0;
      o.braking = true;
      o.hold = .28
      if (o.reverse27 > 0) o.reverse27 = 0
      else if ((o.retry27 || 0) < now) {
        const g = guide27(o)
        reverse27(o, wrap24(Math.atan2(g.y - o.y, g.x - o.x) - o.a), now)
      }
    } else {
      while (o.route.length > 1 && o.d >= o.route[0].L) {
        o.previous27 = o.route.shift();
        o.d -= o.previous27.L
      }
      o.d = Math.min(o.d, o.route[0].L)
      o.odo += Math.hypot(o.x - old.x, o.y - old.y) / 1000
    }
    o.wait = !o.postStop?.driver && o.speed < .25 && !o.reverse27 ? o.wait + dt : 0
    // Only recover from a recent collision; a car waiting at a red light or
    // behind ordinary traffic should never randomly reverse.
    if (o.wait > 3.5 && now-(o.jamContact40 || -1e9)<12000 &&
        (o.retry27 || 0)<now && !o.reverse27 && !o.loose) {
      const goal=guide27(o), angle=wrap24(Math.atan2(goal.y-o.y,goal.x-o.x)-o.a);
      reverse27(o, Math.abs(angle)<.21 ? (o.jamSide40||1)*.5 : angle, now);
      o.jamSide40=-(o.jamSide40||1); o.retry27=now+2000;
      if (o.reverse27) {o.wait=0; o.hold=0;}
    }
  }
  if (touched25) {
    settle25(all);
    touched25 = false
  }
  populate24(radius, now)
}

function renderCars24(upper, w, h, z) {
  for (const o of cars24) {
    if (!tunnelVisibleT(o)||!!(o.z > 0 || o.flat || o.z<0&&deck19?.tunnelT) !== upper || Math.abs(o.x - x) > w / (2 * z) + 20 || Math.abs(o.y - y) > h / (2 * z) + 20)
      continue
    g.save();
    g.translate(o.x,o.y);
    g.rotate(o.a);
    g.scale(1 + o.z * .024, 1 + o.z * .024);
    drawRig24(g,o);
    g.restore()
  }
}

const cyclePaths86=/*@data cycling*/null;
const cyclists86=[], cycleBins86=new Map(), cycleNodes86=new Map();let cycleReady86=false, cycleSpawn86=0;
function cycleKey86(x,y,id,i){return stream99.endpointR(id,i,[Math.round(x*10)/10,Math.round(y*10)/10])}
function cycleBuild86(){if(cycleReady86)return;cycleReady86=true;
 function add(X,Y,U,V,w,path,id,r,k,j,n){const L=Math.hypot(U-X,V-Y);if(L<.2)return;const c=(U-X)/L,s=(V-Y)/L,e={X,Y,L,c,s,a:Math.atan2(s,c),w,path,id,r,k,from:cycleKey86(X,Y,r?.ext||id,j),to:cycleKey86(U,V,r?.ext||id,n)};put24(cycleNodes86,e.from,e);for(let i=0;i<Math.ceil(L/64);i++){const d=Math.min(L-.1,i*64+32);put24(cycleBins86,cell24(X+c*d,Y+s*d),{e,d})}}
 for(const e of edges24)if(e.k<5&&e.v<27&&e.r.w>=3)add(e.X,e.Y,e.X+e.c*e.L,e.Y+e.s*e.L,e.r.w,false,0,e.r,e.k,e.fromR,e.toR);
 for(const [id,w,p,one] of cyclePaths86)for(let i=1;i<p.length;i++){if(one>=0)add(...p[i-1],...p[i],w,true,id,null,0,i-1,i);if(one<=0)add(...p[i],...p[i-1],w,true,id,null,0,i,i-1)}
}
function cycleNext86(e){let options=cycleNodes86.get(e.to)||[];let best=null,score=-1;for(const n of options){if(n.to===e.from)continue;const dot=e.c*n.c+e.s*n.s;if(dot<-.65)continue;const v=Math.random()*(n.path?4:1)*(1+Math.max(0,dot)*2);if(v>score){best=n;score=v}}return best}
// Sample the bike's footprint along the route, including the front wheel.
// Prefer the usual lane and slide towards a clear part of the same path.
function cycleClear86(o,e,d,offset){
  const u=e.X+e.c*d-e.s*offset,v=e.Y+e.s*d+e.c*offset
  return !wall24({x:u,y:v,a:e.a,L:o.L+.16,B:o.B+.16},blocks24.get((u>>6)*512+(v>>6))||[])
}
function cyclePose86(o){
  const e=o.route[0],edge=Math.max(0,e.w/2-o.B/2-.12)
  const side=e.path?Math.min(.45,e.w*.19):Math.min(edge,Math.max(.45,e.w*.34))
  let offset=clip24((o.club?o.packOffset88??side:side)+o.extra,-edge,edge)
  if(!o.z){
    const ahead=Math.min(e.L,o.d+1.6)
    if(!cycleClear86(o,e,o.d,offset)||!cycleClear86(o,e,ahead,offset)){
      search:for(let i=.24;i<=2*edge+.24;i+=.24)for(const sign of [-1,1]){
        const alt=clip24(offset+i*sign,-edge,edge)
        if(cycleClear86(o,e,o.d,alt)&&cycleClear86(o,e,ahead,alt)){
          offset=alt;break search
        }
      }
    }
  }
  return [e.X+e.c*o.d-e.s*offset,e.Y+e.s*o.d+e.c*offset]
}
function cyclePack88(o,e,oncoming,t){const edge=Math.max(0,e.w/2-o.B/2-.12),outer=Math.min(edge,e.path?e.w*.22:e.w*.39);const wide=o.pack88.wide&&!oncoming&&!e.path&&e.w>=5.5;const span=Math.min(outer+(wide?edge*.75:0),Math.max(0,(o.cols88-1)*1.02));const narrow=e.path||e.w<4;const fraction=o.cols88>1?o.col88/(o.cols88-1):0;return clip24(outer-(narrow?Math.min(span,.35):span)*fraction+Math.sin(t*.0012+o.pack88.phase+o.col88)*.10,-edge,edge)}
function cycleHeight86(o){const e=o.route[0];let b=e.r?roadDeck63(e.r,o.x,o.y):bridges19.find(b=>b.path70&&b.source70===e.id);o.z=0;if(b){const p=project19(b,o.x,o.y);if(p.d<b.rail+1)o.z=height20(b,p.s)}}
function cycleStep86(dt,now,w,h,z){if(race52.noTraffic61){cyclists86.length=0;return}cycleBuild86();const radius=Math.hypot(w,h)/(2*z),hour=weather40.minutes/60,night=hour<6||hour>=21;const urban=urban24.get(cell24(x,y))||0,cap=count24===0?0:Math.min(45,Math.round((night?5:18+Math.min(15,urban))*count24/2));
 if(now>cycleSpawn86&&cyclists86.length<cap){cycleSpawn86=now+650;const candidates=[];for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)for(const q of cycleBins86.get(cell24(x+i*128,y+j*128))||[]){const e=q.e,D=Math.hypot(e.X+e.c*q.d-x,e.Y+e.s*q.d-y);if(D>radius+35&&D<radius+270)candidates.push(q)}if(candidates.length){let q=candidates[Math.random()*candidates.length|0];for(let i=0;i<4&&!q.e.path;i++){const t=candidates[Math.random()*candidates.length|0];if(t.e.path)q=t}const e=q.e,club=!night&&!e.path&&e.k>=2&&Math.random()<.30,group=club?6+(Math.random()*11|0):Math.random()<.27?2:1,model=club?25:Math.random()<.65?22:Math.random()<.7?24:23,color=Math.random()*6|0,pace=club?9+Math.random()*2:3.6+Math.random()*2.5;const route=[e];while(route.length<80&&route.reduce((a,b)=>a+b.L,0)<450){const n=cycleNext86(route.at(-1));if(!n)break;route.push(n)}const pack=club?{wide:Math.random()<.30,phase:Math.random()*6}:null,cols=club?Math.max(1,Math.min(pack.wide?4:3,Math.floor((e.w*(pack.wide?.8:.48))/.85))):1;for(let i=0;i<Math.min(group,cap-cyclists86.length+ i);i++){let D=q.d+Math.floor(i/cols)*3.1+(club?(i%cols)*.38:0),j=0;while(j<route.length-1&&D>route[j].L){D-=route[j].L;j++}if(D>route[j].L)break;const m=fleet[model],o={m,L:m.L,B:m.B,color:club?color:Math.random()*6|0,route:route.slice(j),d:D,extra:0,speed:pace,pace,a:route[j].a,z:0,pedal82:Math.random()*6,club,avoid:0,pack88:pack,col88:i%cols,cols88:cols};if(club)o.packOffset88=cyclePack88(o,route[j],false,0);[o.x,o.y]=cyclePose86(o);cycleHeight86(o);if((o.z||!obstacle24(o))&&Math.hypot(o.x-x,o.y-y)>radius+20&&!cyclists86.some(b=>(club&&b.pack88===pack?contact24(o,b):Math.hypot(b.x-o.x,b.y-o.y)<2))&&!cars24.some(b=>contact24(o,b)))cyclists86.push(o)}}}
 for(let i=cyclists86.length-1;i>=0;i--){const o=cyclists86[i];if(Math.hypot(o.x-x,o.y-y)>radius+420||o.dead){cyclists86.splice(i,1);continue}const e=o.route[0];const fleeing=player.m.spider&&Math.hypot(o.x-x,o.y-y)<210;let want=fleeing?(spider.blocked(o)?0:o.pace*1.45):Math.min(o.pace,signalSpeed40(o,now));let threat=null;for(const b of player.m.spider?cars24:[player,...cars24]){if(Math.abs(b.z-o.z)>1.65)continue;const dx=b.x-o.x,dy=b.y-o.y,D=Math.hypot(dx,dy);if(D>18)continue;const f=dx*e.c+dy*e.s,l=dy*e.c-dx*e.s;if(f>0&&Math.abs(l)<(b.B+o.B)/2+.5)want=Math.min(want,Math.max(0,(f-b.L/2-2)*1.3));if(D<9&&b.speed>2&&Math.cos(b.a-Math.atan2(-dy,-dx))>.5)threat=b;const hit=contact24(o,b);if(hit&&!o.fall){cycleImpact87(o,b,hit);if(o.fall)break;want=0}}
 if(o.fall){const f=o.fall;f.t+=dt;if(f.slide>0){const step=Math.min(f.slide,dt*Math.max(1,f.slide*2.8));o.x+=f.ux*step;o.y+=f.uy*step;f.slide-=step;o.a+=f.spin*dt;f.spin*=Math.exp(-dt*3);for(const b of [player,...cars24]){const h=contact24(o,b);if(h){o.x-=h.i*(h.d+.04);o.y-=h.j*(h.d+.04);f.slide=0}}}if(f.t>.8){const dx=o.x-f.rx,dy=o.y-f.ry,D=Math.hypot(dx,dy);if(D>.15){f.rx+=dx/D*Math.min(D,dt*1.6);f.ry+=dy/D*Math.min(D,dt*1.6)}else if(f.t>1.8&&!threat&&f.slide<.15&&! [player,...cars24].some(b=>contact24(o,b))){delete o.fall;o.speed=0}}continue}
 for(const b of cyclists86){if(b===o)continue;const dx=b.x-o.x,dy=b.y-o.y,f=dx*e.c+dy*e.s,l=dy*e.c-dx*e.s;if(f>0&&f<6&&Math.abs(l)<.8)want=Math.min(want,Math.max(0,b.speed+(f-2.7)*1.4))}
 if(o.club){const oncoming=[player,...cars24].some(b=>{const dx=b.x-o.x,dy=b.y-o.y;return Math.abs(b.z-o.z)<1.65&&dx*e.c+dy*e.s>0&&Math.hypot(dx,dy)<35&&Math.cos(b.a-e.a)<-.5});const target=cyclePack88(o,e,oncoming,now);o.packOffset88+=(target-o.packOffset88)*Math.min(1,dt*1.8)}if(threat){o.avoid=1.5;want=Math.min(want,2.5)}else o.avoid=Math.max(0,o.avoid-dt);o.extra+=( (o.avoid?Math.min(1.6,e.w*.4):0)-o.extra)*Math.min(1,dt*3);o.speed+=clip24(want-o.speed,-dt*5,dt*1.8);const oldD=o.d,oldRoute=o.route.slice();o.d+=o.speed*dt;while(o.d>=o.route[0].L){if(o.route.length<2){const n=cycleNext86(o.route[0]);if(n)o.route.push(n);else{ o.dead=true;break}}o.d-=o.route[0].L;o.route.shift()}if(o.dead)continue;const [X,Y]=cyclePose86(o),dx=X-o.x,dy=Y-o.y,D=Math.hypot(dx,dy);if(D>.03){const oldA=o.a,a=Math.atan2(dy,dx);o.a+=wrap24(a-o.a)*Math.min(1,dt*7);const step=Math.min(D,dt*(o.speed+2));const oldX=o.x,oldY=o.y;o.x+=dx/D*step;o.y+=dy/D*step;
 if(!o.z&&obstacle24(o)){
   o.x=oldX;o.y=oldY;o.a=oldA;o.d=oldD;o.route=oldRoute;o.speed=0
   continue
 }
 for(const b of [player,...cars24]){const hit=contact24(o,b);if(hit){o.x=oldX;o.y=oldY;o.d=oldD;o.route=oldRoute;cycleImpact87(o,b,hit);o.speed=0;break}}}o.pedal82+=dt*o.speed*1.6;cycleHeight86(o);
 }
}
function cycleDraw86(upper,w,h,z){
  for(const o of cyclists86){
    if(!tunnelVisibleT(o)||!!(o.z>.1||o.z<0&&deck19?.tunnelT)!==upper||Math.abs(o.x-x)>w/(2*z)+5||Math.abs(o.y-y)>h/(2*z)+5)continue
    const f=o.fall
    g.save();g.translate(o.x,o.y);g.rotate(o.a)
    if(f)drawBikeFall(g,o,f)
    else{
      drawRig24(g,o)
      if(weather40.minutes<420||weather40.minutes>1200){
        for(const side of [-1,1]){
          g.fillStyle=side>0?'#fff9d0':'#ff3030'
          g.beginPath();g.arc(side*(o.L/2-.055),0,.038,0,Math.PI*2);g.fill()
        }
      }
    }
    g.restore()
    if(f)pedDraw40({u:f.rx,v:f.ry,h:Math.atan2(o.y-f.ry,o.x-f.rx),phase:f.t*9,look:f.look,state:f.t<.8?'idle':'walk'})
  }
}

function cycleImpact87(o,b,h){const [u,v]=velocity25(b),rx=u-o.speed*Math.cos(o.a),ry=v-o.speed*Math.sin(o.a),impact=Math.max(0,-rx*h.i-ry*h.j);if(impact>2.1){const dirX=-h.i,dirY=-h.j;o.fall={t:0,side:Math.sign(dirY*Math.cos(o.a)-dirX*Math.sin(o.a))||1,rx:o.x,ry:o.y,look:streetLife.riderLook(o),ux:dirX,uy:dirY,slide:Math.min(16,1.1+impact*.65),spin:(Math.random()-.5)*8};o.x+=dirX*(h.d+.06);o.y+=dirY*(h.d+.06);o.speed=0}else{const overlap=contact24(o,b);if(overlap){o.x-=overlap.i*(overlap.d+.04);o.y-=overlap.j*(overlap.d+.04)}o.speed=0}}

// NPC water rescue: detached from traffic routing once submerged.
const waterRescueM=[];
function npcWetM(u,v,fs){return fs.some(f=>f.color==='#537f91'&&bounds13(f,u,v)&&inside(f.p,u,v))}
function npcRoadM(u,v,rs){return stream99.pavedQ(u,v)||rs.some(r=>!r.fixed&&r.p.some((p,i)=>{if(!i)return false;const q=r.p[i-1],dx=p[0]-q[0],dy=p[1]-q[1],t=clip24(((u-q[0])*dx+(v-q[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(u-q[0]-t*dx,v-q[1]-t*dy)<r.w*.5+.35}))}
function npcShoreM(u,v,fs){
 for(let r=1;r<=180;r+=r<20?1:3)for(let i=0;i<32;i++){const a=i*Math.PI/16,U=u+r*Math.cos(a),V=v+r*Math.sin(a);if(!stream99.has(U,V)||npcWetM(U,V,fs)||!pedFree40(U,V))continue;return [U,V]}
 return null;
}
function npcWaterStepM(dt,w,h,z){
 const radius=Math.max(220,Math.hypot(w,h)/(2*z)+50),fs=nearFields(radius+200).filter(f=>f.color==='#537f91'),rs=nearRoads(radius+20);
 for(const list of [cars24,cyclists86])for(let i=list.length-1;i>=0;i--){const o=list[i];if(Math.abs(o.z)>.1||o.flat||Math.hypot(o.x-x,o.y-y)>radius||!npcWetM(o.x,o.y,fs)||npcRoadM(o.x,o.y,rs))continue;
 const look=parkLook69();look.umbrella=false;look.backpack=false;const shore=npcShoreM(o.x,o.y,fs);waterRescueM.push({o,t:0,u:o.x,v:o.y,h:o.a,look,shore,walk:0});list.splice(i,1);if(Math.hypot(o.x-x,o.y-y)<65)splash14(o.speed||3);
 }
 for(let i=waterRescueM.length-1;i>=0;i--){const p=waterRescueM[i];p.t+=dt;if(Math.hypot(p.u-x,p.v-y)>radius+220||p.t>180){waterRescueM.splice(i,1);continue}if(p.t<1.4)continue;
 if(!p.shore){if(Math.floor(p.t)!==Math.floor(p.t-dt))p.shore=npcShoreM(p.u,p.v,fs);continue}
 const dx=p.shore[0]-p.u,dy=p.shore[1]-p.v,D=Math.hypot(dx,dy);if(D>.08){p.h=Math.atan2(dy,dx);const step=Math.min(D,dt*1.7);p.u+=dx/D*step;p.v+=dy/D*step}else{p.walk+=dt;if(p.walk>12)waterRescueM.splice(i,1);else if(p.walk<3){const U=p.u+Math.cos(p.h)*dt*1.2,V=p.v+Math.sin(p.h)*dt*1.2;if(!npcWetM(U,V,fs)&&pedFree40(U,V)){p.u=U;p.v=V;p.shore=[U,V]}}}
 }
}
function npcWaterDrawM(){for(const p of waterRescueM){const o=p.o,t=p.t;if(t<3.65){const f=clip24((t-.35)/3.3,0,1);g.save();g.translate(o.x,o.y);g.rotate(o.a);g.globalAlpha=1-f*f*(3-2*f);g.scale(1-.12*f,1-.10*f);drawRig24(g,o);g.restore();g.save();g.strokeStyle='rgba(200,240,240,'+(.55*(1-f))+')';g.lineWidth=.16;g.beginPath();g.ellipse(o.x,o.y,1+t*1.7,.7+t*1.2,0,0,Math.PI*2);g.stroke();g.restore()}
 if(t<1.4)continue;if(p.walk){pedDraw40({u:p.u,v:p.v,h:p.h,phase:t*8,look:p.look,state:p.walk<3?'walk':'idle'});continue}
 g.save();g.translate(p.u,p.v);g.rotate(p.h);const a=Math.sin(t*8);pedOval40(-.13,0,.38,.20,p.look.shirt);for(const k of [-1,1]){const b=a*k;pedOval40(.05+b*.24,k*.28,.29,.085,p.look.skin,b*k*.6)}pedOval40(.31,0,.15,.14,p.look.skin);pedOval40(.35,0,.09,.13,p.look.hair);g.strokeStyle='rgba(215,245,245,.65)';g.lineWidth=.09;for(const k of [-1,1]){g.beginPath();g.arc(-.28,k*.24,.32+.1*a,1.4,4.7);g.stroke()}g.restore();
 }}
