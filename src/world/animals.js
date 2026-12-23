const pastures = [],
  species18 = ['Cows', 'Sheep', 'Horses']
for (const f of fields) {
  if (f.color !== '#77964c' || f.l < 0 || f.t < 0 || f.r > W || f.b > W || f.r - f.l < 20 || f.b - f.t < 20 || rnd(f.seed *
      419) > .61) continue
  let area = 0
  for (let i = 1; i < f.p.length; i++) {
    if(f.p.breaksO?.has(i))continue
    const [u, v] = f.p[i - 1], [a, b] = f.p[i]
    area += u * b - v * a
  }
  area = Math.abs(area) / 2
  if (area < 1100) continue
  const n = rnd(f.seed * 619)
  f.stock = n < .49 ? 0 : n < .83 ? 1 : 2
  f.count = Math.min([10, 15, 6][f.stock], Math.max(3, Math.floor(area / 850) + [3, 5, 1][f.stock]))
  pastures.push(f)
}
pastures.sort((p, q) => Math.hypot(p.l - spawn[0], p.t - spawn[1]) - Math.hypot(q.l - spawn[0], q.t - spawn[1]))

function inField(f, u, v, r) {
  if (f.stock !== undefined && !roadClear28(u, v, 3.8 + r)) return false
  if (!inside(f.p, u, v)) return false
  if (f.color) {
    const tile = localObjects(Math.floor(u / 100), Math.floor(v / 100))
    for (const lot of tile.plans) {
      const dx = u - lot.U,
        dy = v - lot.V
      if (Math.abs(dx) > 50 || Math.abs(dy) > 50) continue
      const m = dx * lot.cs + dy * lot.sn,
        n = dx * lot.fx + dy * lot.fy
      if (Math.abs(m) <= lot.W && n >= -lot.R && n <= lot.F && inside(lot.shape, m, n)) return false
    }
  }
  for (let i = 1; i < f.p.length; i++) {
    if(f.p.breaksO?.has(i))continue
    const A = f.p[i - 1],
      B = f.p[i],
      dx = B[0] - A[0],
      dy = B[1] - A[1]
    const k = Math.max(0, Math.min(1, ((u - A[0]) * dx + (v - A[1]) * dy) / (dx * dx + dy * dy || 1)))
    if ((u - A[0] - k * dx) ** 2 + (v - A[1] - k * dy) ** 2 < r * r) return false
  }
  return true
}

function herd18(f) {
  if (f.herd) return f.herd
  const group = f.herd = [],
    r = [1.77, 1.12, 2.04][f.stock]
  let U, V
  for (let i = 0; i < 320 && group.length < f.count; i++) {
    const n = f.seed * 12345 + i * 11
    const u = group.length && i < 220 ? U + (rnd(n) - .5) * 39 : f.l + (.12 + .76 * rnd(n)) * (f.r - f.l)
    const v = group.length && i < 220 ? V + (rnd(n + 1) - .5) * 39 : f.t + (.12 + .76 * rnd(n + 1)) * (f.b - f.t)
    if (!inField(f, u, v, group.length ? r + .4 : 6) || group.some(o => (o.u - u) ** 2 + (o.v - v) ** 2 < 26)) continue
    if (!group.length) {
      U = u;
      V = v
    }
    const h = rnd(n + 2) * 6.28
    group.push({
      u,
      v,
      r,
      h,
      dir: h,
      kind: f.stock,
      phase: h,
      color: n,
      seed: n,
      wait: rnd(n + 3) * 3,
      walking: i % 2 === 0,
      panic: 0,
      pace: 0
    })
  }
  return group
}
let next18 = 0
$('animals').onclick = () => {
  $('animals').blur();
  if (bench || sink) return
  for (const f of pastures) {
    if (f.stock !== next18) continue
    const group = herd18(f)
    if (!group.length) continue
    const o = group[0]
    for (const d of [21, 16, 12, 9])
      for (let i = 0; i < 16; i++) {
        const ang = i * Math.PI / 8,
          u = o.u - d * Math.cos(ang),
          v = o.v - d * Math.sin(ang)
        if (!inField(f, u, v, 4) || group.some(q => Math.hypot(q.u - u, q.v - v) < 8)) continue
        const X = x,
          Y = y;
        x = u;
        y = v
        const bad = nearBuildings(10).some(p => inside(p, u, v)) || nearFields(10).some(p => p.color === '#537f91' &&
          inside(p.p, u, v))
        x = X;
        y = Y;
        if (bad) continue
        clearInputs();
        reset();
        x = u;
        y = v;
        a = ang
        $('animals').textContent = species18[next18] + ' ›';
        next18 = (next18 + 1) % 3;
        return
      }
  }
}

function livestock18(fields, dt, nx, ny, w, h) {
  const speed = Math.hypot(vx, vy),
    fx = speed > .1 ? vx / speed : Math.cos(a),
    fy = speed > .1 ? vy / speed : Math.sin(a)
  let blocked = false
  const rx = Math.max(72, Math.hypot(w,h) / (2 * zoom) + 16),
    ry = rx
  for (const f of fields) {
    if (f.stock === undefined || f.l > x + rx || f.r < x - rx || f.t > y + ry || f.b < y - ry) continue
    const group = herd18(f)
    for (const o of group) {
      const dx = o.u - x,
        dy = o.v - y,
        d = Math.hypot(dx, dy)
      if (Math.abs(dx) > rx + 5 || Math.abs(dy) > ry + 5) continue
      // Ambient calls even if the player is idling nearby. The shared sound
      // cooldown limits simultaneous animals, so a herd cannot swamp the mix.
      if(d<48 && tick13>=(o.ambient69||0)){
        o.ambient69=tick13+6500+rnd(++o.seed)*10500
        call25(o,d)
      }
      const along = dx * fx + dy * fy,
        cross = dy * fx - dx * fy
      const risk = speed > .22 && (d < 11 || along > 0 && along < 12 + speed * 1.35 && Math.abs(cross) < 8)
      o.wait -= dt;
      o.panic = Math.max(0, o.panic - dt)
      const startled = risk && o.panic <= 0
      if (risk) {
        const side = cross >= 0 ? 1 : -1
        o.dir = Math.atan2(dy / (d || 1) * .52 + fx * side, dx / (d || 1) * .52 - fy * side)
        o.panic = .68
      } else if (o.wait <= 0 && o.panic <= 0) {
        o.walking = !o.walking;
        o.wait = 1.6 + rnd(++o.seed) * 5
        o.dir = o.h + (rnd(++o.seed) - .5) * 3.9
        const leader = group[0]
        if (Math.hypot(leader.u - o.u, leader.v - o.v) > 25) o.dir = Math.atan2(leader.v - o.v, leader.u - o.u)
      }
      const pace = o.panic > 0 ? Math.min(18, [6.5, 7.8, 10][o.kind] + speed * .23) : (o.walking ? .72 + rnd(o.seed) * .65 :
        0)
      o.pace = 0
      if (pace > 0) {
        const step = pace * dt
        for (const turn of [0, .54, -.54, 1.13, -1.13, 1.62, -1.62, 2.5, -2.5, Math.PI]) {
          const dir = o.dir + turn,
            u = o.u + Math.cos(dir) * step,
            v = o.v + Math.sin(dir) * step
          if (Math.hypot(u - x, v - y) < 4.4 + o.r && Math.hypot(u - x, v - y) < d) continue
          if (!inField(f, u, v, o.r + .18) || group.some(q => q !== o && (u - q.u) ** 2 + (v - q.v) ** 2 < (o.r + q.r +
              .14) ** 2)) continue
          if (startled) call25(o, d);
          o.u = u;
          o.v = v;
          o.pace = pace;
          o.phase += step * 3.4
          o.h += Math.atan2(Math.sin(dir - o.h), Math.cos(dir - o.h)) * Math.min(1, dt * (o.panic ? 18 : 5))
          if (turn !== 0) o.dir = dir
          break
        }
      }
      // Test the swept car footprint, including sideways drift and reverse.
      if (d < 9) {
        const c = Math.cos(a),
          s = Math.sin(a)

        function gap(u, v) {
          const X = o.u - u,
            Y = o.v - v
          return Math.hypot(Math.max(0, Math.abs(X * c + Y * s) - player.L / 2), Math.max(0, Math.abs(Y * c - X * s) - player
            .B / 2))
        }
        const before = gap(x, y),
          after = gap(nx, ny)
        if (Math.min(gap((x + nx) / 2, (y + ny) / 2), after) < o.r + .12 && after <= before + .0001) blocked = true
      }
    }
  }
  return blocked
}

function stockArt(o) {
  const cow = o.kind === 0,
    sheep = o.kind === 1,
    horse = o.kind === 2
  const coat = cow ? '#fff5dc' : sheep ? '#fff8df' : ['#874325', '#b8663b', '#633624', '#d9be92'][Math.floor(rnd(o.color) *
    4)]
  const dark = cow ? '#262429' : sheep ? '#56463d' : '#372320'
  const stride = Math.sin(o.phase) * Math.min(.32, o.pace * .25)
  g.save();
  g.translate(o.u, o.v)
  disc(.53, .67, o.r * .69, '#1d291b55')
  g.rotate(o.h);
  g.scale(sheep ? .66 : horse ? 1.12 : 1, sheep ? .72 : horse ? .91 : 1)

  function oval(u, v, l, b, col, ang = 0) {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(u, v, l, b, ang, 0, Math.PI * 2);
    g.fill()
  }
  for (const k of [-1, 1])
    for (const j of [-1, 1]) oval(j * .76 + stride * j * k, k * .63, .24, .135, dark)
  const swish = Math.sin(tick13 * .005 + o.color) * .28
  line(-.82, 0, horse ? -1.77 : -1.45, swish, dark, horse ? .28 : .12)
  oval(-.08, 0, 1.19, .73, dark)
  oval(-.08, -.035, 1.13, .685, coat)
  if (cow) {
    oval(-.73, .14, .42, .46, dark, .31);
    oval(.05, -.36, .51, .29, dark, -.12)
    oval(.56, .26, .27, .32, dark);
    oval(-.26, .39, .17, .13, dark)
  } else if (sheep) {
    for (let j = 0; j < 10; j++) oval(.81 * Math.cos(j * .628), .51 * Math.sin(j * .628), .36, .29, j % 3 ? '#fff9e8' :
      '#e7dcc1')
    oval(0, 0, .81, .47, '#fff9e8')
  } else {
    oval(-.64, 0, .65, .69, coat);
    oval(.63, -.04, .55, .57, coat)
    oval(-.58, -.32, .42, .14, '#ffffff3b')
  }
  g.translate(.68, 0);
  g.rotate(Math.sin(tick13 * .003 + o.color) * (o.pace ? .08 : .36))
  const L = horse ? 1.03 : .7
  oval(.34, 0, horse ? .66 : .43, .37, sheep ? dark : coat)
  if (horse) line(-.24, -.12, .84, -.09, dark, .18)
  for (const k of [-1, 1]) oval(L - .2, k * .42, .23, .115, dark, k * .74)
  oval(L, 0, .44, .355, dark)
  oval(L + .03, 0, .38, .29, sheep ? dark : coat)
  oval(L + .31, 0, .19, .27, cow ? '#dd9d93' : dark)
  if (horse) line(L, -.04, L + .25, -.04, '#ffefd2', .1)
  g.restore()
}

function drawStock(fields, w, h, z) {
  for (const f of fields)
    if (f.herd)
      for (const o of f.herd)
        if (Math.abs(o.u - x) < w / (2 * z) + 4 && Math.abs(o.v - y) < h / (2 * z) + 4) stockArt(o)
}

function paint(id, angle) {
  const pat = tile(id)
  pat.setTransform(new DOMMatrix().rotate(angle * 180 / Math.PI).scale(1 / 8))
  return pat
}

function bale(u, v) {
  g.save();
  g.translate(u, v);
  g.rotate(-.43)
  disc(.35, .8, 1.03, '#36251863')
  g.fillStyle = '#93602e';
  g.fillRect(-1, -.82, 2, 1.64)
  g.fillStyle = '#ecc364';
  g.fillRect(-1, -.82, 2, 1.05)
  g.fillStyle = '#fff0a4';
  g.fillRect(-1, -.68, 2, .22)
  g.fillStyle = '#75532e';
  for (const m of [-.62, .45]) g.fillRect(m, -.82, .11, 1.64)
  g.beginPath();
  g.ellipse(1, 0, .39, .82, 0, 0, 7);
  g.fillStyle = '#b17c34';
  g.fill()
  g.strokeStyle = '#ffdb81';
  g.lineWidth = .11;
  g.stroke();
  g.restore()
}
const leaves17 = []

function willow(u, v, lens) {
  const a = u + (u - x) * 4 / lens,
    b = v + (v - y) * 4 / lens
  disc(u + 2.7, v + 3.4, 2.13, '#172a2455')
  line(u, v, a, b, '#48382c', .84);
  disc(a, b, .72, '#564133')
  const id = Math.floor(Math.abs(u) * 10) % 12
  if (!leaves17[id]) {
    const target = g,
      leaf = document.createElement('canvas');
    leaf.width = leaf.height = 52
    g = leaf.getContext('2d');
    g.setTransform(10, 0, 0, 10, 26, 26);
    {
      const u = id * .54,
        a = 0,
        b = 0
      for (let j = 0; j < 7; j++) {
        const m = j * 6.283 / 7 + u,
          n = a + Math.cos(m) * 1.48,
          o = b + Math.sin(m) * 1.48
        line(a, b, n, o, '#644e36', .25)
        disc(n, o, .97, j % 2 ? '#496d40' : '#698947');
        disc(n - .24, o - .32, .58, '#9cb65b')
      }
      disc(a - .27, b - .3, 1.12, '#789b4c')
    }
    g = target;
    leaves17[id] = leaf
  }
  g.drawImage(leaves17[id], a - 2.6, b - 2.6, 5.2, 5.2)
}

function extendPastures99(group){for (const f of group) {
  if (f.color !== '#77964c' || f.l < 0 || f.t < 0 ||  f.r - f.l < 20 || f.b - f.t < 20 || rnd(f.seed *
      419) > .61) continue
  let area = 0
  for (let i = 1; i < f.p.length; i++) {
    if(f.p.breaksO?.has(i))continue
    const [u, v] = f.p[i - 1], [a, b] = f.p[i]
    area += u * b - v * a
  }
  area = Math.abs(area) / 2
  if (area < 1100) continue
  const n = rnd(f.seed * 619)
  f.stock = n < .49 ? 0 : n < .83 ? 1 : 2
  f.count = Math.min([10, 15, 6][f.stock], Math.max(3, Math.floor(area / 850) + [3, 5, 1][f.stock]))
  pastures.push(f)
}
}
