// Exclusion distances are measured from the actual asphalt edge. Static indexes
// are independent of the camera so the same test works on neighbouring tiles.
const clearGrid28 = new Map()

function register28(p, r, wet = false, cellsV=clearGrid28) {
  for (let i = 1; i < p.length; i++) {
    const [u, v] = p[i - 1], [a, b] = p[i], dx = a - u, dy = b - v, L = dx * dx + dy * dy
    if (!L) continue
    const e = {
      u,
      v,
      dx,
      dy,
      L,
      r,
      wet
    }
    for (let m = (Math.min(u, a) - r - 6) >> 6; m <= (Math.max(u, a) + r + 6) >> 6; m++)
      for (let n = (Math.min(v, b) - r - 6) >> 6; n <= (Math.max(v, b) + r + 6) >> 6; n++) put24(cellsV, 512 * m + n, e)
  }
}
for (const r of roads) register28(r.p, r.w * .5)
for (const b of bridges19)
  if (!b.flat)
    for (const e of b.parts) {
      const X = e.u + e.fx * e.len,
        Y = e.v + e.fy * e.len
      const n = Math.ceil(e.len / 4),
        p = []
      for (let i = 0; i <= n; i++) p.push([e.u + (X - e.u) * i / n, e.v + (Y - e.v) * i / n])
      for (let i = 1; i <= n; i++) {
        const s = e.start + e.len * (i - .5) / n
        register28([p[i - 1], p[i]], b.rail + (!b.path70&&(s < b.left || s > b.length - b.right) ? 1.8 * height20(b, s) : 0))
      }
    }

function roadClear28(u, v, margin) {
  if (hard40(u, v, Math.min(margin, 1.5))) return false
  for (const e of clearGrid28.get((u >> 6) * 512 + (v >> 6)) || []) {
    const X = u - e.u,
      Y = v - e.v,
      t = clip24((X * e.dx + Y * e.dy) / e.L, 0, 1)
    if ((X - t * e.dx) ** 2 + (Y - t * e.dy) ** 2 < (e.r + (e.wet ? Math.min(margin, .71) : margin)) ** 2) return false
  }
  return true
}

function free28(u, v, size) {
  if (wetGrid28.get((u >> 6) * 512 + (v >> 6))?.some(f => bounds13(f, u, v) && inside(f.p, u, v))) return false
  return !obstacle24({
    x: u,
    y: v,
    L: size,
    B: size,
    a: 0
  })
}

function railClear28(u, v, dx, dy, garden) {
  const margin = garden ? 3.05 : 3.38
  for (let j = 0; j <= 4; j++) {
    const U = u + j * dx / 4,
      V = v + j * dy / 4
    if (!roadClear28(U, V, margin) || garden && !free28(U, V, 1.35)) return false
  }
  return true
}

function bale28(f, u, v) {
  if (!roadClear28(u, v, 4) || !free28(u, v, 3)) return false
  return inField(f, u, v, 1.52)
}
for (const f of waterways)
  for (const q of f.bank)
    if (q[2] && !roadClear28(q[0], q[1], 3)) q[2] = 0
const wetGrid28 = new Map()
for (const f of fields)
  if (f.color === '#537f91') {
    for (let i = Math.max(0, f.l >> 6); i <= Math.min(235, f.r >> 6); i++)
      for (let j = Math.max(0, f.t >> 6); j <= Math.min(235, f.b >> 6); j++) put24(wetGrid28, i * 512 + j, f)
  }
for (const f of waterways) register28(f.p, f.w * .5 + .9, true)
