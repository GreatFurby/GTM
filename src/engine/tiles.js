const screen17 = g,
  world17 = document.createElement('canvas'),
  worldCtx = world17.getContext('2d', {
    alpha: false
  })
const quality = $('quality'),
  choices = ['Auto', 'Native', '75%', '50%']
let qualityIndex = 0,
  miniCache = null,
  detail17 = 4
try {
  qualityIndex = Number(localStorage.getItem('ss-quality')) || 0;
  if (!choices[qualityIndex]) qualityIndex = 0
} catch {}

function pixelRatio17() {
  return qualityIndex ? [1, 1, .75, .5][qualityIndex] : Math.min(1, Math.sqrt(1000000 / (innerWidth * innerHeight)))
}

function label17() {
  quality.textContent = choices[qualityIndex] + (qualityIndex ? '' : ' ' + Math.round(pixelRatio17() * 100) + '%')
  quality.title = 'Render resolution • click to change'
}
quality.onclick = () => {
  if (bench) return
  qualityIndex = (qualityIndex + 1) % choices.length;
  label17();
  quality.blur()
  try {
    localStorage.setItem('ss-quality', qualityIndex)
  } catch {}
}
label17();
addEventListener('resize', label17)

function map17(scale) {
  if (!miniCache || miniCache.s !== scale || Math.abs(x - miniCache.x) > 140 || Math.abs(y - miniCache.y) > 140) {
    const canvas = miniCache?.canvas || document.createElement('canvas')
    const size = Math.ceil(960 * scale * 2);
    canvas.width = canvas.height = size
    const q = canvas.getContext('2d')
    q.setTransform(scale * 2, 0, 0, scale * 2, size / 2 - x * scale * 2, size / 2 - y * scale * 2)
    for (const r of nearRoads(490).slice().sort((a,b)=>(a.lowerT||0)-(b.lowerT||0))) {
      q.setLineDash(r.lowerT?[5,4]:[])
      q.beginPath()
      for (let j = 0; j < r.p.length; j++) {
        const p = r.p[j];
        if (j) q.lineTo(p[0], p[1]);
        else q.moveTo(p[0], p[1])
      }
      q.strokeStyle = r.w >= 9 ? '#ffcd79' : r.w >= 6 ? '#ccd8df' : '#738692'
      q.lineWidth = Math.max(1.3 / scale, r.w);
      q.stroke()
    }
    miniCache = {
      x,
      y,
      canvas,
      s: scale,
      size: size / 2
    }
  }
  const m = miniCache
  g.drawImage(m.canvas, (m.x - x) * scale - m.size / 2, (m.y - y) * scale - m.size / 2, m.size, m.size)
}
const atlas = new Map(),
  boundaries = new Map()
let cap17 = 24

function dirty17(u, v, kind) {
  for (let i = Math.floor((u - 7) / 100); i <= Math.floor((u + 7) / 100); i++)
    for (let j = Math.floor((v - 7) / 100); j <= Math.floor((v + 7) / 100); j++) {
      const key = i * 512 + j
      if (kind === 'bale') {
        const old = atlas.get(key);
        if (old) old.dirty = true
      } else if (!kind) {
        const old = boundaries.get(key);
        if (old) old.dirty = true
      }
    }
}

function tile17(cache, key) {
  let tile = cache.get(key)
  if (tile) cache.delete(key)
  else {
    if (cache.size >= cap17) {
      const old = cache.keys().next().value;
      tile = cache.get(old);
      cache.delete(old)
    } else tile = {}
    tile.dirty = true;
    tile.newRoads = true
  }
  cache.set(key, tile);
  return tile
}

function raster17(canvas, i, j, d) {
  const size = d * 100 + 4
  if (!canvas) canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  g = canvas.getContext('2d')
  g.setTransform(d, 0, 0, d, 2 - i * d * 100, 2 - j * d * 100)
  g.lineCap = g.lineJoin = 'round'
  return canvas
}

function stamp17(canvas, i, j, d, z, w, h) {
  if (!canvas) return
  // Project native world coordinates without screen-axis rounding. Include a
  // one-texel gutter from the padded raster to cover rotated antialiased seams.
  g.drawImage(canvas, 1, 1, d * 100 + 2, d * 100 + 2,
    i * 100 - 1/d, j * 100 - 1/d, 100 + 2/d, 100 + 2/d)
}

function localObjects(i, j) {
  const key = i * 512 + j
  let obj = districts.get(key)
  if (obj) {
    districts.delete(key);
    districts.set(key, obj);
    return obj
  }
  const rails = [],
    trees = [],
    plans = []
  for (const h of around16(lots, i, j)) {
    if (Math.abs(h.U - i * 100 - 50) > 100 || Math.abs(h.V - j * 100 - 50) > 100) continue
    const lot = plan16(h);
    if (!lot) continue
    plans.push(lot)
    for (const q of lot.rails)
      if (Math.floor(q.u / 100) === i && Math.floor(q.v / 100) === j) rails.push(q)
    for (const q of lot.trees)
      if (Math.floor(q[0][0] / 100) === i && Math.floor(q[0][1] / 100) === j) trees.push(q)
  }
  obj = {
    rails,
    trees,
    plans,
    id: 6
  };
  districts.set(key, obj)
  if (districts.size > 128) districts.delete(districts.keys().next().value)
  return obj
}

function local17(rx, ry, fn) {
  for (let i = Math.floor((x - rx) / 100); i <= Math.floor((x + rx) / 100); i++)
    for (let j = Math.floor((y - ry) / 100); j <= Math.floor((y + ry) / 100); j++) fn(localObjects(i, j))
}

function hit17(fields) {
  if (bench || sink || vx * vx + vy * vy < .1) return
  local17(10, 10, tile => {
    fences(tile, 10, 10, 1)
    for (const obj of tile.trees) {
      const [
        [u, v], r
      ] = obj
      if (Math.abs(x - u) < 9 && Math.abs(y - v) < 9) collide(obj, u, v, 'tree', r, tick13)
    }
  })
  for (const f of fields)
    if (f.l < x + 10 && f.r > x - 10 && f.t < y + 10 && f.b > y - 10) fences(f, 10, 10, 1)
}

function render17(fields, w, h, z) {
  const rx = w / (2 * z) + 1,
    ry = h / (2 * z) + 1
  const list = [],
    main = g,
    X = x,
    Y = y
  const l = Math.floor((x - rx) / 100),
    r = Math.floor((x + rx) / 100),
    t = Math.floor((y - ry) / 100),
    b = Math.floor((y + ry) / 100)
  cap17 = Math.max(12, (r - l + 2) * (b - t + 2))
  const d = player.m.spider || innerWidth * innerHeight > 5000000 ? 2 : railTraffic.driver || innerWidth * innerHeight > 2400000 ? 3 : 4
  if (detail17 !== d) {
    detail17 = d;
    atlas.clear()
  }

  function loadTile(i, j, visible) {
    const key = i * 512 + j,
      tile = tile17(atlas, key),
      edge = tile17(boundaries, key)
    x = i * 100 + 50;
    y = j * 100 + 50
    const U = i * 100,
      V = j * 100
    if (tile.dirty) {
      tile.base = raster17(tile.base, i, j, d)
      const fs = nearFields(60)
      ground17(fs, 100, 100, 1)
      for (const lot of localObjects(i, j).plans) plot16(g, lot)
      window.drawWest?.(true);paintSurfaces40();window.drawWest?.()
      airports.ground()
      if (!tile.roads || tile.newRoads) {
        const rs = nearRoads(85).filter(q => !q.fixed && q.l17 < x + 85 && q.r17 > x - 85 && q.t17 < y + 85 && q.b17 > y -
          85)
        const overlaysR=stream99.railOverR(78).some(f=>f.l<x+65&&f.r>x-65&&f.u<y+65&&f.b>y-65)||nearPaving40(75).some(f=>f.bridgeR&&f.box[0]<x+55&&f.box[2]>x-55&&f.box[1]<y+55&&f.box[3]>y-55)
        if (rs.length||overlaysR) {
          tile.roads = raster17(tile.roads, i, j, d);
          if(rs.length)roads17(rs, 100, 100, 1)
          topPathsR()
          if(overlaysR)stream99.overTracksR()
        } else tile.roads = null
        tile.newRoads = false
      }
      tile.dirty = false
    }
    if (edge.dirty) {
      edge.canvas = raster17(edge.canvas, i, j, 3)
      local17(57, 57, o => fences(o, 57, 57, 0))
      for (const f of nearFields(58))
        if (f.l < x + 58 && f.r > x - 58 && f.t < y + 58 && f.b > y - 58) fences(f, 58, 58, 0)
      edge.dirty = false
    }
    if (visible) list.push({
      i,
      j,
      tile,
      edge
    })
  }
  for (let i = l; i <= r; i++)
    for (let j = t; j <= b; j++) loadTile(i, j, true)
  // Spread work on upcoming rows and columns over multiple frames.
  const dx = vx * .75,
    dy = vy * .75
  if (Math.abs(dx) + Math.abs(dy) > 1) {
    ahead: for (let i = Math.floor((X + dx - rx) / 100); i <= Math.floor((X + dx + rx) / 100); i++)
      for (let j = Math.floor((Y + dy - ry) / 100); j <= Math.floor((Y + dy + ry) / 100); j++) {
        if (!atlas.has(i * 512 + j)) {
          loadTile(i, j, false);
          break ahead
        }
      }
  }
  x = X;
  y = Y;
  g = main
  for (const {
      i,
      j,
      tile,
      edge
    }
    of list) {
    stamp17(tile.base, i, j, d, z, w, h);
    stamp17(edge.canvas, i, j, 3, z, w, h)
  }
  if (!bench)
    for (const m of patchesInView(rx + 12, ry + 12))
      for (const q of m.rails) fences({
        id: 6,
        rails: [q]
      }, rx + 12, ry + 12, 2)
  local17(rx + 6, ry + 6, o => {
    for (const obj of o.trees) {
      const [
        [u, v]
      ] = obj
      if (Math.abs(x - u) < rx + 6 && Math.abs(y - v) < ry + 6 && (bench || !debris.has(obj))) willow(u, v, depth ? Math
        .max(65, innerWidth / (2 * z) * 1.25) : Infinity)
    }
  })
  water17(fields, rx + 10, ry + 10)
  foliage29(rx, ry, true)
  for (const {
      i,
      j,
      tile
    }
    of list) stamp17(tile.roads, i, j, d, z, w, h)
}

function* patchesInView(rx, ry) {
  for (let i = Math.floor((x - rx) / 100); i <= Math.floor((x + rx) / 100); i++)
    for (let j = Math.floor((y - ry) / 100); j <= Math.floor((y + ry) / 100); j++) {
      const b = patches.get(i * 512 + j);
      if (b) yield b
    }
}
for (const r of roads) {
  r.l17 = r.t17 = Infinity;
  r.r17 = r.b17 = -Infinity
  for (const [u, v] of r.p) {
    r.l17 = Math.min(r.l17, u);
    r.r17 = Math.max(r.r17, u);
    r.t17 = Math.min(r.t17, v);
    r.b17 = Math.max(r.b17, v)
  }
}

function walk28(r, k, u, v, a, b) {
  if (!r.walk28) r.walk28 = []
  if (r.walk28[k]) return r.walk28[k]
  const L = Math.hypot(a - u, b - v),
    pieces = []
  if (L < .01) return pieces
  const c = (a - u) / L,
    s = (b - v) / L,
    N = Math.ceil(L / 5)
  // Sample each side separately. Frontages on one side needn't narrow the other.
  for (let j = 0; j < N; j++) {
    const d = (j + .5) * L / N,
      X = u + c * d,
      Y = v + s * d
    const near = blocks24.get((X >> 6) * 512 + (Y >> 6)) || []
    let town = false
    for (const p of near) {
      const q = p.box24
      if ((p.code & 7) !== 1 && X >= q.l - 23 && X <= q.r + 23 && Y >= q.t - 23 && Y <= q.b + 23) {
        town = true;
        break
      }
    }
    if (!town) continue
    for (const sign of [-1, 1]) {
      const U = X - sign * s * r.w / 2,
        V = Y + sign * c * r.w / 2
      let gap = 2.12
      for (const p of near) {
        const box = p.box24
        if (U < box.l - 2.5 || U > box.r + 2.5 || V < box.t - 2.5 || V > box.b + 2.5) continue
        for (let i = 1; i < p.length; i++) {
          const [A, B] = p[i - 1], [C, D] = p[i], dx = C - A, dy = D - B
          const t = clip24(((U - A) * dx + (V - B) * dy) / (dx * dx + dy * dy || 1), 0, 1)
          gap = Math.min(gap, Math.hypot(A + dx * t - U, B + dy * t - V))
        }
      }
      const width = clip24(gap - .05, .78, 2)
      pieces.push([u + c * j * L / N, v + s * j * L / N, u + c * (j + 1) * L / N, v + s * (j + 1) * L / N, -sign * s, sign *
        c, width
      ])
    }
  }
  return r.walk28[k] = pieces
}

function roads17(roads, w, h, z) {
  g.lineJoin = g.lineCap = 'round'
  for (const r of roads) {
    path(r.p);
    g.strokeStyle = r.w >= 11 ? '#909661' : '#849e54';
    g.lineWidth = r.w + 4.4;
    g.stroke()
    g.strokeStyle = frontagePattern('grass')
    g.stroke()
    g.strokeStyle = '#c2b588';
    g.lineWidth = r.w + 1.12;
    g.stroke()
  }
  for (const r of roads)
    if (r.w >= 6 && r.w <= 10) {
      for (let k = 1; k < r.p.length; k++) {
        const [u, v] = r.p[k - 1], [a, b] = r.p[k]
        if (Math.min(u, a) > x + w / (2 * z) + 10 || Math.max(u, a) < x - w / (2 * z) - 10 || Math.min(v, b) > y + h / (2 *
            z) + 10 || Math.max(v, b) < y - h / (2 * z) - 10) continue
        for (const [x0, y0, x1, y1, n, m, W] of walk28(r, k, u, v, a, b)) {
          const d = r.w / 2 + W / 2,
            U = x0 + n * d,
            V = y0 + m * d,
            X = x1 + n * d,
            Y = y1 + m * d
          line(U, V, X, Y, '#827c71', W + .14);
          line(U, V, X, Y, '#c6bfb1', W)
          // Anchor joints to the whole road segment, including across tile edges.
          g.save()
          g.transform(m, -n, n, m, u + n * d, v + m * d)
          const along = (x0 - u) * m - (y0 - v) * n
          line(along, 0, along + (x1 - x0) * m - (y1 - y0) * n, 0, frontagePattern('slab'), W)
          g.restore()
          const h = r.w / 2
          line(x0 + n * h, y0 + m * h, x1 + n * h, y1 + m * h, '#eee5cf', .52)
        }
      }
    }

  // Pavements may be crossed by any path, including a short access spur.
  g.save()
  g.globalCompositeOperation='source-atop'
  paintNetwork672()
  g.restore()
  stream99.paintQ(roads,x,y)
  // Only through routes are allowed back onto the carriageway.
  g.save()
  g.globalCompositeOperation='source-atop'
  paintNetwork672(true)
  g.restore()
}

function releaseRaster653(){
 for(const cache of [atlas,boundaries]){for(const t of cache.values())for(const c of [t.base,t.roads,t.canvas])if(c){c.width=1;c.height=1;}cache.clear();}
 districts.clear();industryCells65.clear();miniCache=null;
 for(const c of sprites24.values()){c.width=1;c.height=1;}sprites24.clear();
 frontagePatterns.clear();roofPatterns.clear()
 cyclePatterns67.clear();tiles.clear();industrialAsphalt64=streetAsphalt=null;concretePattern652=null;pavers40=null;
 g=screen17; c.width=c.width;world17.width=1;world17.height=1;
}

