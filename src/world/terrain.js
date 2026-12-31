let waterways = base40.streams,
  nearWater = index(waterways)
const crops = [
  ['#d4ad59', '#a77939', '#ffe096'],
  ['#63843e', '#33542d', '#a4b95b'],
  ['#927044', '#614c31', '#8ea749'],
  ['#638843', '#394e2a', '#99b855'],
  ['#946647', '#70462e', '#c38e62'],
  ['#c8a667', '#a67f49', '#f1d594'],
  ['#79984e', '#446f38', '#b5c775'],
  ['#78984f', '#4c743a', '#e9d178'],
  ['#738c49', '#526e39', '#a2b666'],
  ['#698e49', '#405f36', '#b3cc79'],
  ['#638846', '#395f35', '#b3c470'],
  ['#517542', '#304d30', '#97b569'],
  ['#4d703f', '#324f2e', '#92b065']
]
const tiles = new Map()

function tile(id) {
  if (tiles.has(id)) return tiles.get(id)
  const bitmap = document.createElement('canvas'),
    S = id >= 9 ? 768 : 384
  bitmap.width = bitmap.height = S
  const q = bitmap.getContext('2d'),
    [base, dark, light] = crops[id]
  let state = 741 + id
  const rand = () => ((state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296)
  q.fillStyle = base;
  q.fillRect(0, 0, S, S)
  for (let i = 0; i < (id >= 9 ? 400 : 100); i++) {
    const u = rand() * S,
      v = rand() * S,
      r = 8 + rand() * 33
    q.fillStyle = i % 2 ? '#fff5b50a' : '#22241109'
    for (const dx of [-S, 0, S])
      for (const dy of [-S, 0, S]) {
        q.beginPath();
        q.ellipse(u + dx, v + dy, r, r * .5, 0, 0, 7);
        q.fill()
      }
  }
  if (id < 6) {
    const step = [6, 12, 16, 12, 8, 8][id]
    for (let j = 0; j < S; j += step) {
      q.globalAlpha = id === 0 || id === 5 ? .26 : .58
      q.fillStyle = dark;
      q.fillRect(j, 0, step * .26, S)
      q.fillStyle = light;
      q.fillRect(j + step * .43, 0, step * .23, S)
      if (id >= 1 && id <= 3)
        for (let k = 0; k < S; k += 7) {
          q.globalAlpha = .68;
          q.fillStyle = id === 2 ? '#547234' : dark;
          q.fillRect(j + 3, k, 7, 5)
          q.fillStyle = light;
          q.fillRect(j + 3 + rand() * 2, k, 4, 3)
        }
    }
    q.globalAlpha = .28
    for (const j of [88, 103]) {
      q.fillStyle = dark;
      q.fillRect(j, 0, 4, S)
      q.fillStyle = '#372f21';
      q.fillRect(j, 0, 1.4, S)
    }
  }
  for (let i = 0; i < (id >= 9 ? 19600 : 4900); i++) {
    const u = rand() * S,
      v = rand() * S
    q.globalAlpha = .14 + rand() * .32;
    q.fillStyle = i % 2 ? dark : light
    q.fillRect(u, v, 1 + rand() * 2, 1 + rand() * 4)
    if (id >= 6 && i % 19 === 0) {
      q.fillStyle = dark;
      q.fillRect(u - 2, v - 2, 1, 3)
      if (id === 7 || i % 152 === 0) {
        q.fillStyle = ['#fff5cf', '#e48452', '#ffe17b', '#b4a1ef'][i % 4];
        q.globalAlpha = .95;
        q.fillRect(u, v, 2.4, 2.4)
      }
    }
  }
  const surface=id===1||id===3?cropRows.texture(bitmap,id):bitmap
  const pat = g.createPattern(surface, 'repeat');
  tiles.set(id, pat);
  return pat
}

function prepareLand(f, i) {
  let l = Infinity,
    r = -Infinity,
    t = Infinity,
    b = -Infinity,
    long = 0,
    angle = 0
  f.p.forEach(([u, v], j) => {
    l = Math.min(l, u);
    r = Math.max(r, u);
    t = Math.min(t, v);
    b = Math.max(b, v)
    if (j&&!f.p.breaksO?.has(j)) {
      const dx = u - f.p[j - 1][0],
        dy = v - f.p[j - 1][1],
        d = dx * dx + dy * dy
      if (d > long) {
        long = d;
        angle = Math.atan2(-dx, dy)
      }
    }
  })
  const seed = rnd(i + 300)
  const id = f.color === '#80954e' ? Math.floor(seed * 6) : f.color === '#77964c' ? (seed < .24 ? 7 : 6) : f.color ===
    '#639048' ? 8 : f.color === '#628847' ? 9 + (seed > .5) : f.color === '#49683d' ? 11 + (seed > .5) : -1
  Object.assign(f, {
    l,
    r,
    t,
    b,
    angle,
    id,
    seed
  })
}
fields.forEach(prepareLand)

const beach30Ids = new Set([967, 989, 1284, 3329, 3347, 3348, 3478, 3850, 3866, 3877]),
  coast30 = base40.coast;
for (const i of beach30Ids) if(fields[i])fields[i].beach30 = true;
let sand30Pattern;

function sand30() {
  if (!sand30Pattern) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const q = c.getContext('2d');
    q.fillStyle = '#dbc38e';
    q.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 18000; i++) {
      q.fillStyle = i % 2 ? '#9e794526' : '#fff1c63b';
      q.fillRect(rnd(i + 711) * 512, rnd(i + 37111) * 512, 1 + rnd(i + 9) * 2, 1 + rnd(i + 81) * 2)
    }
    for (let i = 0; i < 90; i++) {
      q.strokeStyle = '#b89a6420';
      q.beginPath();
      const u = rnd(i + 51) * 512,
        v = rnd(i + 601) * 512;
      q.moveTo(u, v);
      q.quadraticCurveTo(u + 14, v - 3, u + 32, v + 2);
      q.stroke()
    }
    sand30Pattern = g.createPattern(c, 'repeat');
    sand30Pattern.setTransform(new DOMMatrix().scale(1 / 8));
  }
  return sand30Pattern;
}

function coastDistance30(u, v) {
  let d = Infinity;
  for (const [A, B, C, D] of coast30[Math.floor(u / 100) * 512 + Math.floor(v / 100)] || []) {
    const dx = C - A,
      dy = D - B,
      t = Math.max(0, Math.min(1, ((u - A) * dx + (v - B) * dy) / (dx * dx + dy * dy || 1)));
    d = Math.min(d, Math.hypot(u - A - t * dx, v - B - t * dy))
  }
  return d
}

function beachPaint30(f, rx, ry) {
  poly(f.p, sand30());
  if (!f.beach30) return;
  g.save();
  g.clip();
  const seg = coast30[Math.floor(x / 100) * 512 + Math.floor(y / 100)] || [];
  for (const [width, col] of [
      [56, '#9b79521a'],
      [40, '#92704b20'],
      [24, '#88634529'],
      [12, '#805e4033']
    ]) {
    g.beginPath();
    for (const [A, B, C, D] of seg) {
      g.moveTo(A, B);
      g.lineTo(C, D)
    }
    g.lineWidth = width;
    g.lineCap = 'round';
    g.strokeStyle = col;
    g.stroke()
  }
  g.restore()
}

function surf30(f, rx, ry) {
  g.save();
  path(f.p);
  g.closePath();
  g.clip();
  const t = tick13 * .001;
  g.lineCap = 'round';
  for (let i = Math.floor((x - rx) / 100); i <= Math.floor((x + rx) / 100); i++)
    for (let j = Math.floor((y - ry) / 100); j <= Math.floor((y + ry) / 100); j++) {
      g.save();
      g.beginPath();
      g.rect(i * 100, j * 100, 100, 100);
      g.clip();
      for (const [A, B, C, D] of coast30[i * 512 + j] || []) {
        const L = Math.hypot(C - A, D - B);
        if (L < .01) continue;
        const nx = -(D - B) / L,
          ny = (C - A) / L;
        for (let k = 0; k < 3; k++) {
          const phase = (t * .24 + k / 3) % 1,
            d = 2 + phase * 14;
          g.beginPath();
          for (const sign of [-1, 1]) {
            g.moveTo(A + nx * d * sign, B + ny * d * sign);
            g.lineTo(C + nx * d * sign, D + ny * d * sign)
          }
          g.strokeStyle = `rgba(231,255,245,${.35*Math.sin(phase*Math.PI)})`;
          g.lineWidth = .35 + phase * .6;
          g.stroke()
        }
      }
      g.restore()
    }
  g.restore()
}

function sandGrip30(fs) {
  // Sand uses the same off-road traction and drag as other terrain.
  return 1
}

const fenceLines28 = base40.rails
fields.forEach((f, i) => f.lines28 = fenceLines28[i] || [])
