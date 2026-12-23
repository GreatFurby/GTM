let depth = true,
  bench = null,
  stamp = 0,
  count = 0
const modeButton = $('depth'),
  run = $('run'),
  meter = $('fps'),
  report = $('report')

function mode(v) {
  depth = v;
  modeButton.textContent = v ? '3D ▾' : '2D ▾'
}
mode(true)
$('visit').onclick = () => {
  if (bench) return
  const p = base40.church,
    u = p.reduce((q, r) => q + r[0], 0) / p.length,
    v = p.reduce((q, r) => q + r[1], 0) / p.length
  let best = Infinity,
    spot
  for (const r of roads)
    for (let i = 1; i < r.p.length; i++) {
      const [X, Y] = r.p[i - 1], dx = r.p[i][0] - X, dy = r.p[i][1] - Y
      if (Math.hypot(X - u, Y - v) > 500) continue
      const f = Math.max(0, Math.min(1, ((u - X) * dx + (v - Y) * dy) / (dx * dx + dy * dy || 1)))
      const a = X + dx * f,
        b = Y + dy * f,
        d = Math.hypot(a - u, b - v)
      if (d < best && !inside(p, a, b)) {
        best = d;
        spot = [a, b, Math.atan2(dy, dx)]
      }
    }
  if (spot) {
    clearInputs();
    reset();
    [x, y, a] = spot;
    mode(true)
  }
  $('visit').blur()
}
modeButton.onclick = () => {
  if (!bench) mode(!depth);
  modeButton.blur()
}

function finishTest() {
  atlas.clear();
  boundaries.clear();
  const b = bench;
  [x, y, a, vx, vy, zoom, deck19] = b.saved
  mode(b.depth);
  bench = null;
  clearInputs();
  run.textContent = 'Test';
  $('resetBtn').disabled = modeButton.disabled = false
  report.hidden = false
  report.textContent = b.results.length === 2 ? b.results.join('  ·  ') + '  ×' : 'Test stopped  ×'
  stamp = count = 0
}
report.onclick = () => report.hidden = true
run.onclick = () => {
  run.blur();
  if (sink || air20) return;
  atlas.clear();
  boundaries.clear()
  if (bench) return finishTest()
  clearInputs();
  report.hidden = true
  bench = {
    saved: [x, y, a, vx, vy, zoom, deck19],
    depth,
    results: [],
    start: null,
    times: [],
    prev: 0
  }
  deck19 = null;
  run.textContent = 'Stop';
  $('resetBtn').disabled = modeButton.disabled = true
}
addEventListener('visibilitychange', () => {
  if (bench && document.hidden) finishTest()
})
addEventListener('resize', () => {
  if (bench) finishTest()
})

function sample(now) {
  if (!stamp) {
    stamp = now;
    count = 0
  }
  if (++count && now - stamp >= 500) {
    meter.textContent = Math.round((count - 1) * 1000 / (now - stamp)) + ' FPS · ' + (segments > 999 ? (segments / 1000)
      .toFixed(1) + 'k' : segments) + ' seg'
    count = 1;
    stamp = now
  }
  const b = bench
  if (!b) return
  if (b.start === null) {
    b.start = now;
    mode(b.results.length === 1)
  }
  const elapsed = now - b.start
  if (elapsed >= 1000) {
    if (b.prev) b.times.push(now - b.prev)
    b.prev = now
  }
  if (elapsed >= 11000 && b.times.length) {
    const t = b.times.sort((a, b) => a - b)
    const fps = 1000 * t.length / t.reduce((s, n) => s + n, 0)
    b.results.push((depth ? '3D ' : '2D ') + fps.toFixed(1) + ' fps / ' + Math.round(t[Math.ceil(.95 * t.length) - 1]) +
      ' ms p95')
    if (b.results.length === 2) return finishTest()
    b.start = null;
    b.times = [];
    b.prev = 0
  }
  const p = roads[5664].p
  let dist = elapsed * .026
  for (let i = 1; i < p.length; i++) {
    const [u, v] = p[i - 1], du = p[i][0] - u, dv = p[i][1] - v, len = Math.hypot(du, dv)
    if (dist > len || !len) {
      dist -= len;
      continue
    }
    x = u + du * dist / len;
    y = v + dv * dist / len;
    a = Math.atan2(dv, du);
    vx = 26 * Math.cos(a);
    vy = 26 * Math.sin(a);
    zoom = 5.7;
    break
  }
}
