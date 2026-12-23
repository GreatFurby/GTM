function line(u, v, U, V, color, width) {
  g.beginPath();
  g.moveTo(u, v);
  g.lineTo(U, V);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke()
}

function design(p, l, r, t, b) {
  const bits = p.code,
    type = bits & 7,
    lv = (bits >> 3) & 63,
    height = (bits >> 9) & 63,
    shape = bits >> 15
  const seed = rnd(oldSeed28.get(p) ?? (l * 3.1 + t)),
    church = type === 4,
    block = type === 3
  const floors = lv || [seed < .52 ? 1 : 2, 1, 1, 3 + Math.floor(seed * 5), 1, 2][type]
  const H = Math.min(38, height || [floors * 3.05, 2.45, 4.7, floors * 3.12, 9, 3.55 * floors][type])
  let angle = 0,
    longest = 0
  for (let i = 1; i < p.length; i++) {
    const dx = p[i][0] - p[i - 1][0],
      dy = p[i][1] - p[i - 1][1],
      q = dx * dx + dy * dy
    if (q > longest) {
      angle = Math.atan2(dy, dx);
      longest = q
    }
  }
  let cs = Math.cos(angle),
    sn = Math.sin(angle)
  if (cs < 0) {
    cs = -cs;
    sn = -sn
  }
  const X = (l + r) / 2,
    Y = (t + b) / 2
  let lo = Infinity,
    hi = -Infinity,
    min = Infinity,
    max = -Infinity
  for (const [u, v] of p) {
    const m = (u - X) * cs + (v - Y) * sn,
      n = (v - Y) * cs - (u - X) * sn
    lo = Math.min(lo, m);
    hi = Math.max(hi, m);
    min = Math.min(min, n);
    max = Math.max(max, n)
  }
  let L = (hi - lo) / 2,
    W = (max - min) / 2
  const U = X + cs * (hi + lo) / 2 - sn * (min + max) / 2,
    V = Y + sn * (hi + lo) / 2 + cs * (min + max) / 2
  if (W > L) {
    [L, W] = [W, L];
    [cs, sn] = [sn, -cs]
  }
  const style = shape || (church ? 2 : block || type === 5 || type === 1 || type === 0 && seed < .09 ? 1 : seed > .71 &&
    type === 0 ? 3 : 2)
  const palette = church ? ['#485363', '#283344'] : type === 2 ? ['#99a5a4', '#657578'] : style === 1 ? ['#a29e94',
    '#7e817e'] : [
    ['#cc7050', '#914531'],
    ['#68717a', '#424953'],
    ['#b55538', '#7b3423'],
    ['#996751', '#704532']
  ][Math.floor(rnd(l + t) * 4)]
  return {
    l,
    r,
    t,
    b,
    H,
    type,
    seed,
    floors,
    church,
    block,
    style,
    cs,
    sn,
    U,
    V,
    L,
    W,
    palette
  }
}
const oldSeed28 = new WeakMap()

function info28(p) {
  if (!p.info) {
    const {
      l,
      r,
      t,
      b
    } = p.box24
    p.info = design(p, l, r, t, b)
  }
  return p.info
}
// Cache geometry in metres. Only projection and camera-facing tests vary between frames.
function facades28(p) {
  const info = info28(p)
  if (info.walls) return info.walls
  const {
    H,
    type,
    seed,
    floors,
    church,
    block
  } = info
  const brick = factory65(p,info.U,info.V,info.L,info.W,type) ? '#929da0' : church ? '#95664a' : block ? '#e1d6c3' : ['#cb926d', '#d6b69a', '#bd7656', '#e4dac4'][Math.floor(seed * 4)]
  const walls = info.walls = []
  let area = 0
  for (let i = 1; i < p.length; i++) area += p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1]
  const sign = area >= 0 ? 1 : -1
  for (let i = 1; i < p.length; i++) {
    const [u, v] = p[i - 1], [X, Y] = p[i], len = Math.hypot(X - u, Y - v)
    if (len < .01 || p.breaksO?.has(i)) continue
    const c = (X - u) / len,
      s = (Y - v) / len,
      nx = s * sign,
      ny = -c * sign
    const windows = len >= 4 && type !== 1 && type !== 2
    const columns = windows ? Math.min(block ? 10 : church ? 5 : 3, Math.max(1, Math.floor(len / (block ? 4 : 5.5)))) : 0
    const rows = Math.max(1, floors),
      level = H / rows
    const adjacent = new Set(),
      splits = [0, len],
      heights = new Set([0, H])
    for (let k = 0; k <= Math.ceil(len / 24); k++) {
      const d = Math.min(k * 24, len)
      for (const q of blocks24.get(((u + c * d) >> 6) * 512 + ((v + s * d) >> 6)) || []) {
        if (q === p || adjacent.has(q)) continue
        const box = q.box24
        if (box.l > Math.max(u, X) + 12 || box.r < Math.min(u, X) - 12 || box.t > Math.max(v, Y) + 12 || box.b < Math.min(v,
            Y) - 12) continue
        const h = info28(q).H
        if (h < H) heights.add(h)
        if (box.l > Math.max(u, X) + .2 || box.r < Math.min(u, X) - .2 || box.t > Math.max(v, Y) + .2 || box.b < Math.min(v,
            Y) - .2) continue
        adjacent.add(q)
        // Intersect a parallel line just outside this wall with neighbouring footprints.
        for (let j = 1; j < q.length; j++) {
          const [a, b] = q[j - 1], [A, B] = q[j], da = (a - u) * nx + (b - v) * ny - .12, db = (A - u) * nx + (B - v) * ny -
            .12
          if ((da < 0) === (db < 0)) continue
          const t = da / (da - db),
            at = (a + (A - a) * t - u) * c + (b + (B - b) * t - v) * s
          if (at > .01 && at < len - .01) splits.push(at)
        }
      }
    }
    splits.sort((a, b) => a - b)
    const cuts = [...heights].sort((a, b) => a - b)
    const pieces = []
    for (let j = 1; j < splits.length; j++) {
      const lo = splits[j - 1],
        hi = splits[j],
        mid = (lo + hi) / 2
      if (hi - lo < .005) continue
      let base = 0
      for (const q of adjacent)
        if (inside(q, u + c * mid + nx * .12, v + s * mid + ny * .12)) base = Math.max(base, q.info.H)
      if (base >= H) continue
      const prev = pieces.at(-1)
      if (prev && prev.base === base && Math.abs(prev.hi - lo) < .01) prev.hi = hi
      else pieces.push({
        lo,
        hi,
        base
      })
    }
    for (const {
        lo,
        hi,
        base
      }
      of pieces) {
      const panes = []
      for (let j = 0; j < columns; j++) {
        const mid = len * (j + .5) / columns
        if (mid - .62 >= lo && mid + .62 <= hi) panes.push(mid)
      }
      const face = {
        u,
        v,
        c,
        s,
        nx,
        ny,
        len,
        lo,
        hi,
        base,
        rows,
        level,
        brick,
        block,
        church,
        panes,
        i,
        bands: []
      }
      let bottom = base
      for (const top of cuts) {
        if (top <= bottom) continue
        const count = Math.ceil((top - bottom) / 4),
          step = (top - bottom) / count
        for (let j = 0; j < count; j++) {
          const a = bottom + j * step,
            b = j === count - 1 ? top : a + step
          face.bands.push({
            face,
            low: a,
            high: b,
            H: b,
            order: 0
          })
        }
        bottom = top
      }
      walls.push(face)
    }
  }
  return walls
}

function wall28(band, lens) {
  const {
    face,
    low,
    high
  } = band
  const {
    u,
    v,
    c,
    s,
    len,
    lo,
    hi,
    level,
    rows,
    brick,
    block,
    church,
    panes
  } = face
  const ax = (u - x) / lens,
    ay = (v - y) / lens
  // Project the four corners separately so windows follow the taper of the wall.
  function patch(l, r, a, b, color) {
    const ka = 1 + a / lens,
      kb = 1 + b / lens
    g.beginPath();
    g.moveTo(u + ax * a + c * l * ka, v + ay * a + s * l * ka)
    g.lineTo(u + ax * a + c * r * ka, v + ay * a + s * r * ka)
    g.lineTo(u + ax * b + c * r * kb, v + ay * b + s * r * kb)
    g.lineTo(u + ax * b + c * l * kb, v + ay * b + s * l * kb)
    g.closePath();
    g.fillStyle = color;
    g.fill()
  }
  const start = Math.max(face.base, low - .065)
  patch(lo, hi, start, high, brick)
  if (Math.abs(s) > Math.abs(c)) patch(lo, hi, start, high, '#33203140')
  if (!panes.length) return
  for (let k = Math.floor(low / level); k < rows && k * level < high; k++) {
    const floor = k * level
    const a = Math.max(low, floor + .22 * level),
      b = Math.min(high, floor + (church ? .90 : .67) * level)
    if (b > a && floor + .22 * level >= face.base)
      for (const m of panes) patch(m - .62, m + .62, a, b, church ? '#252f45' : '#405262')
    if (block && floor >= low && floor < high && hi - lo > .6) patch(lo + .3, hi - .3, floor, Math.min(floor + .13, high),
      '#efe6d5')
  }
}

function house(p, lens) {
  const {
    H,
    type,
    seed,
    floors,
    church,
    block,
    style,
    cs,
    sn,
    U,
    V,
    L,
    W,
    palette
  } = p.info
  const scale = 1 + H / lens

  function point(m, n, h = H) {
    const k = 1 + h / lens
    return [x + (U + cs * m - sn * n - x) * k, y + (V + sn * m + cs * n - y) * k]
  }
  const roof = p.map(([u, v]) => [x + (u - x) * scale, y + (v - y) * scale])
  if(p.breaksO)roof.breaksO=p.breaksO
  poly(roof, palette[1])
  g.save();
  g.clip()
  if (factory65(p,U,V,L,W,type)) {
    factoryRoof65(p,point,L,W,seed,tick13);
  } else if (style !== 1) {
    const inset = style === 3 ? Math.min(W, L * .85) : 0
    const rise = Math.min(church ? 7 : type === 2 ? 2 : 4, W * (church ? 1 : .64))
    const A = point(-L + inset, 0, H + rise),
      B = point(L - inset, 0, H + rise)
    const side = cs - sn > 0 ? -1 : 1
    poly([point(-L, side * W), point(L, side * W), B, A], palette[0])
    if (inset) {
      for (const sign of [-1, 1]) poly([point(sign * L, -W), point(sign * L, W), sign < 0 ? A : B], sign < 0 ? '#ffffff35' :
        '#20152444')
    }
    line(...A, ...B, '#ffe5c488', .23)
    if (type === 0 && seed > .28 && L > 3) {
      const [u, v] = point(-L * .44, W * .24, H)
      g.fillStyle = '#402928';
      g.fillRect(u, v, .85, 1.1);
      g.fillStyle = '#deb699';
      g.fillRect(u - .2, v - .2, .83, .68)
    }
    if (type === 2)
      for (let m = -L; m < L; m += 2) line(...point(m, -W), ...point(m, W), '#ffffff33', .13)
  } else if (block || type === 5) {
    const [u, v] = point(0, 0);
    g.fillStyle = '#626768';
    g.fillRect(u, v, 2.6, 2);
    g.fillStyle = '#d2cfc0';
    g.fillRect(u - .4, v - .4, 2.4, 1.8)
  }
  g.restore();
  path(roof);
  g.closePath();
  g.strokeStyle = '#493936';
  g.lineWidth = .25;
  g.stroke()
}

function steeple(p, lens) {
  const {
    U,
    V,
    L,
    W,
    cs,
    sn,
    H
  } = p.info
  const R = Math.max(1.3, Math.min(3.9, L * .36, W * .54))
  let m = -L + R * 1.35
  for (let i = 0; i < 8 && !inside(p, U + cs * m, V + sn * m); i++) m += L * .2
  const u = U + cs * m,
    v = V + sn * m
  const top = H + R * 3.7,
    peak = top + R * 4.3

  function at(i, j, h) {
    return [x + (u + R * (i * cs - j * sn) - x) * (1 + h / lens), y + (v + R * (i * sn + j * cs) - y) * (1 + h / lens)]
  }
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1]
  ]
  const base = corners.map(q => at(...q, H)),
    rim = corners.map(q => at(...q, top)),
    tip = at(0, 0, peak)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    poly([base[i], base[j], rim[j], rim[i]], i % 2 ? '#875337' : '#c59167')
    for (const d of [.38, .62]) {
      const [a, b] = rim[i].map((n, k) => n * (1 - d) + rim[j][k] * d)
      line(a, b, a + (base[i][0] - rim[i][0]) * .45, b + (base[i][1] - rim[i][1]) * .45, '#362f33', .68)
    }
  }
  const order = [0, 1, 2, 3].sort((a, b) => Math.hypot(rim[b][0] - x, rim[b][1] - y) - Math.hypot(rim[a][0] - x, rim[a][1] -
    y))
  for (const i of order) poly([rim[i], rim[(i + 1) % 4], tip], ['#78869a', '#354058', '#212940', '#506078'][i])
  const [a, b] = tip;
  line(a, b - 1, a, b + 1, '#ffdb7a', .28);
  line(a - .64, b - .34, a + .64, b - .34, '#ffdb7a', .28)
}

function city(items, w, h, z) {
  const rx = w / (2 * z),
    ry = h / (2 * z),
    lens = Math.max(65, innerWidth / (2 * z) * 1.25)
  const layers = [],
    spires = []
  for (const p of items) {
    if (!p.info) {
      let l = Infinity,
        r = -Infinity,
        t = Infinity,
        b = -Infinity
      for (const [u, v] of p) {
        l = Math.min(l, u);
        r = Math.max(r, u);
        t = Math.min(t, v);
        b = Math.max(b, v)
      }
      p.info = design(p, l, r, t, b)
    }
    const {
      l,
      r,
      t,
      b,
      H
    } = p.info
    if (l > x + rx + 3 || t > y + ry + 3 || r < x - rx - 20 || b < y - ry - 20) continue
    const dx = H * sunShadow28.x,
      dy = H * sunShadow28.y
    g.save();
    g.translate(dx, dy);
    poly(p, '#131e3255');
    g.restore()
    for (const face of facades28(p)) {
      if ((x - face.u) * face.nx + (y - face.v) * face.ny <= 0) continue
      for (const band of face.bands) layers.push(band)
    }
    if (p.info.church) {
      spires.push(p);
      line(p.info.U, p.info.V, p.info.U + 21, p.info.V + 27, "#18213550", 4)
    };
    layers.push({
      p,
      H,
      order: 1
    })
  }
  for (const prop of nearProps(Math.max(rx, ry) + 15)) {
    if (!bench && debris.has(prop)) continue;
    const [
      [u, v], r, t
    ] = prop
    if (Math.abs(x - u) > rx + 15 || Math.abs(y - v) > ry + 15) continue
    const H = r ? 3 + r * 1.7 : 6.4
    line(u, v, u + H * sunShadow28.x, v + H * sunShadow28.y, '#13213766', r ? .46 : .24)
    if (r) disc(u + H * sunShadow28.x, v + H * sunShadow28.y, r * 1.12, '#13213760')
    layers.push({
      u,
      v,
      r,
      t,
      H,
      park: prop[3],
      d: Math.hypot(u - x, v - y)
    })
  }
  // Ground to roof. Equal-height ties keep the fixed map order.
  layers.sort((a, b) => a.H - b.H || (a.order ?? 2) - (b.order ?? 2))
  for (const item of layers) {
    if (item.face) {
      wall28(item, lens);
      continue
    }
    const {
      p,
      H,
      u,
      v,
      r,
      t,
      d
    } = item
    const k = H / lens
    if (p) {
      house(p, lens)
      continue
    }
    const U = u + (u - x) * k,
      V = v + (v - y) * k
    if (d > 145 && r && !item.park) {
      line(u, v, U, V, '#563c28', .76);
      disc(U, V, r * 1.08, '#244d32');
      disc(U - .23, V - .25, r * .87, '#518341');
      disc(U - .51, V - .59, r * .53, '#79a751');
      continue
    }
    if (r) {
      line(u, v, U, V, '#563c28', .76)
      g.save();
      g.globalAlpha = Math.min(1, .32 + Math.max(0, d - r - 1) * .25)
      if (item.park) {
        crown29(U, V, r, t);
        g.restore();
        continue
      }
      disc(U, V, r * 1.08, '#193f32')
      for (let i = 0; i < 6; i++) {
        const angle = t + i * 1.047,
          dx = Math.cos(angle),
          dy = Math.sin(angle)
        disc(U + r * .49 * dx, V + r * .49 * dy, r * .56, dx + dy < 0 ? '#508442' : '#2e643a')
      }
      disc(U - r * .13, V - r * .18, r * .68, '#679949')
      disc(U - r * .32, V - r * .39, r * .34, '#95b952');
      g.restore()
    } else {
      disc(u, v, .44, '#29343b');
      line(u, v, U, V, '#293540', .36);
      line(u - .06, v, U - .06, V, '#dce4e1', .14)
      const X = U + 1.9 * Math.cos(t),
        Y = V + 1.9 * Math.sin(t)
      line(U, V, X, Y, '#263039', .45);
      line(U, V, X, Y, '#c7cfd3', .21)
      disc(X, Y, .52, '#293540');
      disc(X, Y, .34, '#ffe9a4')
    }
  }
  for (const p of spires) steeple(p, lens)
}
