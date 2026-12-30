// Exclusion distances are measured from the actual asphalt edge. Static indexes
// are independent of the camera so the same test works on neighbouring tiles.
const clearGrid28 = new Map()

function register28(p, r, wet = false, cellsV=clearGrid28, street=false) {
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
      wet,
      street
    }
    for (let m = (Math.min(u, a) - r - 6) >> 6; m <= (Math.max(u, a) + r + 6) >> 6; m++)
      for (let n = (Math.min(v, b) - r - 6) >> 6; n <= (Math.max(v, b) + r + 6) >> 6; n++) put24(cellsV, 512 * m + n, e)
  }
}
function groundStreet28(r){
  return !r.fixed&&!r.lowerT&&!r.hiddenQ&&!r.bridgeR&&!r.boreT&&
    !Number(r.layerQ)&&!deckRoads63.has(r)
}
for (const r of roads) register28(r.p, r.w * .5,false,clearGrid28,groundStreet28(r))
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

// Find the closest pair on the footprint and a finite road segment. At a
// junction the nearest point may be the end of the road, not its extension.
function cutStreet28(p,e,reach,courtyard){
  let best=reach*reach,nx=0,ny=0
  function check(dx,dy){
    const d=dx*dx+dy*dy
    if(d<best){best=d;nx=dx;ny=dy}
  }
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],u=a[0]-e.u,v=a[1]-e.v
    const t=clip24((u*e.dx+v*e.dy)/e.L,0,1)
    check(u-t*e.dx,v-t*e.dy)
    const dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy
    if(!len)continue
    for(let k=0;k<2;k++){
      const x=u-k*e.dx,y=v-k*e.dy,f=clip24(-(x*dx+y*dy)/len,0,1)
      check(x+f*dx,y+f*dy)
    }
  }
  if(best>=(reach-.001)**2||best<1e-8)return p
  const d=Math.sqrt(best)
  nx/=d;ny/=d
  const offset=Math.max(0,e.dx*nx+e.dy*ny)+reach
  function side(q){
    const gap=(q[0]-e.u)*nx+(q[1]-e.v)*ny-offset
    // Adjacent segments can share the same tangent. Snap before classifying
    // so an existing boundary vertex is kept exactly once.
    return Math.abs(gap)<.001?0:gap
  }
  const out=[]
  let cuts=0
  // Clip only one continuous frontage. Never join separate wings across a
  // courtyard or slice a building in two along a through passage.
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],da=side(a),db=side(b)
    if(da < -reach-.001)return p
    if(da>=0)out.push(a)
    if((da<0)===(db<0))continue
    if(++cuts>2)return p
    if(!da||!db)continue
    const t=da/(da-db)
    out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
  }
  if(cuts!==2||out.length<3)return p
  if(courtyard&&courtyard.some(q=>side(q)<.1))return p
  out.push(out[0])
  return out
}

function footprintArea28(p){
  let twice=0
  for(let i=1;i<p.length;i++)twice+=p[i-1][0]*p[i][1]-p[i-1][1]*p[i][0]
  return Math.abs(twice)*.5
}

function trimFrontage28(source){
  if(source.length<4)return source
  const end=source.breaksO?.values().next().value
  const outer=end?source.slice(0,end):source
  const courtyard=end?source.slice(end,-1):null
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
  for(const [u,v] of source){
    l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v)
  }
  let shape=outer,minimum
  const seen=new Set()
  for(let i=l>>6;i<=r>>6;i++)for(let j=t>>6;j<=b>>6;j++){
    for(const e of clearGrid28.get(i*512+j)||[]){
      if(!e.street||seen.has(e))continue
      seen.add(e)
      // roads17 draws up to two metres of paving on 6–10 m streets.
      const reach=e.r+(e.r>=3&&e.r<=5?2.2:.7)
      if(Math.max(e.u,e.u+e.dx)<l-reach||Math.min(e.u,e.u+e.dx)>r+reach||
         Math.max(e.v,e.v+e.dy)<t-reach||Math.min(e.v,e.v+e.dy)>b+reach)continue
      let cut=cutStreet28(shape,e,reach,courtyard)
      if(cut===shape)continue
      minimum??=Math.max(3,footprintArea28(outer)*.45)
      // On shallow plots allow walk28 to narrow the pavement instead.
      if(footprintArea28(cut)<minimum&&reach>e.r+1)
        cut=cutStreet28(shape,e,e.r+1,courtyard)
      if(footprintArea28(cut)<minimum)
        cut=cutStreet28(shape,e,e.r+.25,courtyard)
      if(footprintArea28(cut)>=minimum)shape=cut
    }
  }
  if(shape===outer)return source
  if(courtyard){
    const shift=shape.length-end
    shape.breaksO=new Set([...source.breaksO].map(i=>i+shift))
    shape.push(...courtyard,shape[0])
  }
  return shape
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
