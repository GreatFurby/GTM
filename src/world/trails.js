const patches = new Map(),
  paintCache = new Map()
let segments = 0,
  cleanX = -9999,
  cleanY = -9999
const surfaceInk = ['#93702c', '#46522a', '#654125', '#425628', '#55321e', '#997442', '#436334', '#466135', '#86613d',
  '#996538', '#17191c', '#9c8058'
]

function patchAt(u, v) {
  const i = Math.floor(u / 100),
    j = Math.floor(v / 100),
    key = i * 512 + j
  let b = patches.get(key)
  if (!b) {
    b = {
      key,
      u: i * 100,
      v: j * 100,
      lines: new Map(),
      objects: new Set(),
      rails: new Set()
    };
    patches.set(key, b)
  }
  return b
}

function rememberDamage(map, id, obj, u, v) {
  const b = patchAt(u, v)
  if (map === debris) b.objects.add(id);
  else b.rails.add(id)
  dirty17(u, v, obj.kind);
  map.set(id, obj)
  if (map.size > 6000) {
    const old = map.keys().next().value,
      o = map === debris ? map.get(old) : old
    const q = patchAt(o.u, o.v);
    (map === debris ? q.objects : q.rails).delete(old);
    dirty17(o.u, o.v, o.kind);
    map.delete(old)
  }
}

function sweep() {
  if ((x - cleanX) ** 2 + (y - cleanY) ** 2 < 16) return
  cleanX = x;
  cleanY = y;
  for (const b of bridges19)
    if ((b.skids.size || b.damage.size) && project19(b, x, y).d > 2000) {
      b.skids.clear();
      b.damage.clear()
    }
  for (const [key, b] of patches) {
    const d = Math.hypot(x - b.u - 50, y - b.v - 50)
    if (d < 1929) continue
    const far = o => !o || d > 2071 || (x - o.u) ** 2 + (y - o.v) ** 2 > 4000000
    for (const id of b.objects)
      if (far(debris.get(id))) {
        if (debris.has(id)) dirty17(debris.get(id).u, debris.get(id).v, debris.get(id).kind);
        debris.delete(id);
        b.objects.delete(id)
      }
    for (const q of b.rails)
      if (far(q)) {
        dirty17(q.u, q.v);
        splinters.delete(q);
        b.rails.delete(q)
      }
    if (d > 2071) {
      segments -= b.lines.size;
      b.lines.clear()
    } else
      for (const [id, m] of b.lines)
        if (far(m)) {
          b.lines.delete(id);
          segments--;
          paintCache.delete(key)
        }
    if (!b.lines.size && !b.objects.size && !b.rails.size) {
      patches.delete(key);
      paintCache.delete(key)
    }
  }
}

function ink(ctx, m) {
  ctx.strokeStyle = surfaceInk[m.id];
  ctx.lineWidth = m.p.bikeWidth || (m.id === 10 ? .59 : 1.04)
  ctx.globalAlpha = .35 + .095 * m.level
  ctx.beginPath()
  for (const s of (m.p.bikeWidth ? [0] : m.side ? [m.side*m.p.track] : [-m.p.track, m.p.track])) {
    ctx.moveTo(m.p.x - s * Math.sin(m.p.a), m.p.y + s * Math.cos(m.p.a))
    ctx.lineTo(m.u - s * Math.sin(m.a), m.v + s * Math.cos(m.a))
  }
  ctx.stroke()
}

function recordPath(p, q, side=0, id=q.id) {
  if (deck19) {
    const marks = deck19.skids
    marks.set(Math.round(q.x * 2) * 40000 + Math.round(q.y * 2), {
      p,
      u: q.x,
      v: q.y,
      a: q.a,
      id: 10,
      level: 2
    })
    if (marks.size > 500) marks.delete(marks.keys().next().value)
    return
  }
  const b = patchAt(q.x, q.y),
    slot = (Math.floor(q.x * 1.5) * 30000 + Math.floor(q.y * 1.5)) * 8 + ((Math.round(q.a * 8 / Math.PI) % 8 + 8) % 8)
  const trailSlot = slot * 4 + (p.bikeWidth ? 1 : side<0 ? 2 : side>0 ? 3 : 0)
  let m = b.lines.get(trailSlot)
  if (m && m.level >= 4) return
  if (m) {
    m.level++;
    paintCache.delete(b.key);
    return
  }
  m = {
    p,
    u: q.x,
    v: q.y,
    a: q.a,
    id, side,
    level: 1
  }
  b.lines.set(trailSlot, m);
  segments++
  if (paintCache.has(b.key)) ink(paintCache.get(b.key), m)
  if (b.lines.size > 3000) {
    for (const key of b.lines.keys()) {
      b.lines.delete(key);
      segments--;
      if (b.lines.size <= 2700) break
    }
    paintCache.delete(b.key)
  }
  if (segments > 48000) {
    let far = -1,
      drop
    for (const z of patches.values())
      if (z.lines.size) {
        const d = (z.u + 50 - x) ** 2 + (z.v + 50 - y) ** 2
        if (d > far) {
          far = d;
          drop = z
        }
      }
    segments -= drop.lines.size;
    drop.lines.clear();
    paintCache.delete(drop.key)
  }
}

function trailPaint(w, h, z) {
  if (bench) return
  const rx = w / (2 * z) + 8,
    ry = h / (2 * z) + 8
  for (let i = Math.floor((x - rx) / 100); i <= Math.floor((x + rx) / 100); i++)
    for (let j = Math.floor((y - ry) / 100); j <= Math.floor((y + ry) / 100); j++) {
      const key = i * 512 + j,
        b = patches.get(key)
      if (!b?.lines.size) continue
      let ctx = paintCache.get(key)
      if (ctx) paintCache.delete(key)
      else {
        let tile
        if (paintCache.size >= 24) {
          const old = paintCache.keys().next().value;
          tile = paintCache.get(old).canvas;
          paintCache.delete(old)
        } else tile = document.createElement('canvas')
        tile.width = tile.height = 348;
        ctx = tile.getContext('2d')
        ctx.setTransform(3, 0, 0, 3, 3 * (8 - b.u), 3 * (8 - b.v));
        ctx.lineCap = 'round'
        for (const m of b.lines.values()) ink(ctx, m)
      }
      paintCache.set(key, ctx)
      g.drawImage(ctx.canvas, b.u - 8, b.v - 8, 116, 116)
    }
}

function visibleDamage(w, h, z) {
  const rx = w / (2 * z) + 100,
    ry = h / (2 * z) + 100,
    out = []
  for (let i = Math.floor((x - rx) / 100); i <= Math.floor((x + rx) / 100); i++)
    for (let j = Math.floor((y - ry) / 100); j <= Math.floor((y + ry) / 100); j++) {
      const b = patches.get(i * 512 + j)
      if (b)
        for (const id of b.objects) {
          const obj = debris.get(id);
          if (obj) out.push(obj)
        }
    }
  return out
}

function effects13() {
  if (bench) return
  clouds = clouds.filter(o => tick13 - o.now < (o.life || 1400))
  g.save()
  for (const o of clouds) {
    const t = (tick13 - o.now) / (o.life || 1400)
    g.globalAlpha = (.16 + .23 * o.power) * (1 - t) ** 1.55
    const u = o.x + o.dx * t,
      v = o.y + o.dy * t,
      r = (.64 + (.65 + o.power) * t * 3.1) * (o.size || 1)
    disc(u, v, r, o.color);
    g.globalAlpha *= .55;
    disc(u + r * (o.n - .5), v - r * .49, r * .83, '#fff0cc')
  }
  g.restore()
  if (!sink) return
  const t = (tick13 - sink.start) / 1000
  g.save()
  for (let i = 0; i < 6; i++) {
    const age = t - i * .39
    if (age < 0 || age > 1.7) continue
    const k = (1 - Math.min(1, i * .39 / 1.65)) ** 3
    g.globalAlpha = .9 * (1 - age / 1.7)
    g.beginPath();
    g.ellipse(sink.u + sink.dx * (1 - k), sink.v + sink.dy * (1 - k), 2 + age * 5, 1.6 + age * 4, 0, 0, 7);
    g.strokeStyle = '#c2fbff';
    g.lineWidth = .21;
    g.stroke()
  }
  if (t < 1.1)
    for (let i = 0; i < 46; i++) {
      const age = t / (.65 + rnd(i) * .45)
      if (age > 1) continue
      const r = age * (3 + rnd(i + 7) * 7)
      g.globalAlpha = 1 - age * age
      disc(x + r * Math.cos(i * 2.4), y + r * Math.sin(i * 2.4) - 13 * age * (1 - age), .14 + rnd(i + 5) * .37, '#e1fcff')
    }
  for (let i = 0; i < 21; i++) {
    const age = t - 1.05 - rnd(i) * 1.75
    if (age < 0 || age > .76) continue
    g.globalAlpha = 1 - age / .76
    g.beginPath();
    g.arc(x + 5 * (rnd(i + 8) - .5), y + 4 * (rnd(i + 3) - .5) - age * 2, .1 + age * .37, 0, 7);
    g.strokeStyle = '#baf5ff';
    g.lineWidth = .12;
    g.stroke()
  }
  g.restore()
}
