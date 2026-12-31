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

function releaseCell17(tile){
  for(const canvas of [tile.base,tile.roads,tile.canvas])if(canvas)canvas.width=1
}
function trimAtlas17(cache){
  while(cache.size>cap17){
    const oldest=cache.keys().next().value
    releaseCell17(cache.get(oldest))
    cache.delete(oldest)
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
    garden = [],
    plans = []
  for (const h of around16(lots, i, j)) {
    if (Math.abs(h.U - i * 100 - 50) > 100 || Math.abs(h.V - j * 100 - 50) > 100) continue
    const lot = plan16(h);
    if (!lot) continue
    plans.push(lot)
    if(lot.type===0)gardens16.collect(lot,i,j,garden)
    for (const q of lot.rails)
      if (Math.floor(q.u / 100) === i && Math.floor(q.v / 100) === j) rails.push(q)
    for (const q of lot.trees)
      if (Math.floor(q[0][0] / 100) === i && Math.floor(q[0][1] / 100) === j) trees.push(q)
  }
  obj = {
    rails,
    trees,
    plans,
    garden,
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
      if (Math.abs(x - u) < 9 && Math.abs(y - v) < 9) collide(obj, u, v, 'tree', r, tick13,true)
    }
  })
  for (const f of fields)
    if (f.l < x + 10 && f.r > x - 10 && f.t < y + 10 && f.b > y - 10) fences(f, 10, 10, 1)
}

function baseCell17(i,j){
  const fs = nearFields(60)
  ground17(fs, 100, 100, 1)
  for (const lot of localObjects(i, j).plans) plot16(g, lot)
  window.drawWest?.(true);paintSurfaces40();window.drawWest?.()
  airports.ground()
}
function edgeCell17(){
  const sections=[]
  local17(57, 57, o => fences(o, 57, 57, 0, sections))
  for (const f of nearFields(58))
    if (f.l < x + 58 && f.r > x - 58 && f.t < y + 58 && f.b > y - 58) fences(f, 58, 58, 0, sections)
  return sections
}
function roadCell17(tile,i,j,d){
  const rs = nearRoads(85).filter(q => !q.fixed && q.l17 < x + 85 && q.r17 > x - 85 && q.t17 < y + 85 && q.b17 > y -
    85)
  const overlaysR=stream99.railOverR(78).some(f=>f.l<x+65&&f.r>x-65&&f.u<y+65&&f.b>y-65)||nearPaving40(75).some(f=>f.bridgeR&&f.box[0]<x+55&&f.box[2]>x-55&&f.box[1]<y+55&&f.box[3]>y-55)
  if (rs.length||overlaysR) {
    if(tile)tile.roads = raster17(tile.roads, i, j, d);
    if(rs.length)roads17(rs, 100, 100, 1)
    topPathsR()
    if(overlaysR)stream99.overTracksR()
  } else if(tile)tile.roads = null
}

// Use the road atlas through normal driving zoom. For closer views rasterise
// just the neighbourhood in stable zoom bands, independent of vehicle changes.
let close17=null, closePaint17=false, revision17=0
function closeGround17(z){
  const minZoom=mobile?12:21
  if(z<minZoom||bench){
    if(close17){close17.base.width=close17.roads.width=1;close17=null}
    return null
  }
  const band=z>=2*minZoom?2*minZoom:minZoom
  const diameter=Math.ceil((Math.hypot(innerWidth,innerHeight)+64)/band)+10
  const d=Math.max(1,Math.min(Math.ceil(band*1.55),Math.floor((mobile?1280:2200)/diameter)))
  const size=diameter*d,half=diameter/2
  const revision=revision17
  if(close17&&close17.d===d&&close17.size===size&&close17.revision===revision&&
    Math.abs(x-close17.cx)<4&&Math.abs(y-close17.cy)<4)return close17
  const cx=Math.round(x),cy=Math.round(y),u=cx-half,v=cy-half
  const base=close17?.base||document.createElement('canvas')
  const roads=close17?.roads||document.createElement('canvas')
  const X=x,Y=y,main=g
  function layer(canvas,paintCell){
    if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size
    g=canvas.getContext('2d')
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,size,size)
    g.setTransform(d,0,0,d,-u*d,-v*d)
    g.lineJoin=g.lineCap='round'
    // Keep parent cell coordinates for paths, rail crossings and lot lookup.
    for(let i=Math.floor(u/100);i*100<u+diameter;i++)
      for(let j=Math.floor(v/100);j*100<v+diameter;j++){
        x=i*100+50;y=j*100+50
        g.save();g.beginPath();g.rect(x-50,y-50,100,100);g.clip()
        paintCell(i,j)
        g.restore()
      }
  }
  closePaint17=true
  try{
    layer(base,baseCell17)
    layer(roads,()=>roadCell17())
  }finally{g=main;x=X;y=Y;closePaint17=false}
  return close17={base,roads,cx,cy,u,v,diameter,d,size,revision}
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
  // Keep the density fixed while accelerating. Limit backing memory using
  // the largest rotated road view, not the current heading or frame speed.
  const span=Math.hypot(innerWidth,innerHeight)
  const roadView=!bench&&z>=5
  const cells=Math.ceil((span+64)/(mobile?630:1090))+1
  const roadDensity=Math.min(mobile?9:16,Math.max(7,Math.floor(Math.sqrt((mobile?850:2000)/(cells*cells+2)))))
  // Bound memory during the opening zoom and very wide aerial views.
  const wide=span>1500&&z<9
  const d=roadView?(wide?Math.min(8,roadDensity):roadDensity):z<3?2:4
  cap17=Math.max(6,(r-l+1)*(b-t+1)+2)
  if(detail17!==d){
    detail17=d
    for(const tile of atlas.values())releaseCell17(tile)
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
    if(tile.dirty||edge.dirty)revision17++
    if (tile.dirty) {
      tile.base = raster17(tile.base, i, j, d)
      baseCell17(i,j)
      if (!tile.roads || tile.newRoads) {
        roadCell17(tile,i,j,d)
        tile.newRoads = false
      }
      tile.dirty = false
    }
    if (edge.dirty || edge.direct!==roadView) {
      edge.direct=roadView
      const sections=edgeCell17()
      if(roadView)edge.sections=sections
      else{
        edge.sections=null
        edge.canvas = raster17(edge.canvas, i, j, 3)
        boundaryArt17.draw(sections)
      }
      edge.dirty = false
    }
    if (visible) list.push({
      i,
      j,
      tile,
      edge
    })
  }
  closePaint17=roadView
  // The rotated bounding box includes whole cells outside the screen.
  // Project onto the two screen axes too, retaining rail and shake margins.
  const cA=Math.cos(cam.a),sA=Math.sin(cam.a)
  const margin=50*(Math.abs(cA)+Math.abs(sA))+8+16/z
  const across=innerWidth/(2*z)+margin,along=innerHeight/(2*z)+margin
  function inView(i,j,u,v){
    const du=i*100+50-u,dv=j*100+50-v
    return Math.abs(du*sA-dv*cA)<=across&&Math.abs(du*cA+dv*sA)<=along
  }
  // Protect existing visible tiles before a new row starts recycling canvases.
  function touch(i,j){
    const key=i*512+j
    for(const cache of [atlas,boundaries]){
      const tile=cache.get(key)
      if(tile){cache.delete(key);cache.set(key,tile)}
    }
  }
  for(let i=l;i<=r;i++)for(let j=t;j<=b;j++)if(inView(i,j,X,Y))touch(i,j)
  for (let i = l; i <= r; i++)
    for (let j = t; j <= b; j++) if(inView(i,j,X,Y))loadTile(i,j,true)
  // Only prefetch as many cells as can stay resident. Otherwise a diagonal
  // approach cycles through the same missing cells every frame.
  const dx = vx * .75,
    dy = vy * .75
  if (Math.abs(dx) + Math.abs(dy) > 1) {
    const upcoming=[]
    for (let i = Math.floor((X + dx - rx) / 100); i <= Math.floor((X + dx + rx) / 100); i++)
      for (let j = Math.floor((Y + dy - ry) / 100); j <= Math.floor((Y + dy + ry) / 100); j++) {
        if(!inView(i,j,X+dx,Y+dy))continue
        if(i>=l&&i<=r&&j>=t&&j<=b&&inView(i,j,X,Y))continue
        const tx=i<l?(X-rx-(i+1)*100)/-dx:i>r?(i*100-X-rx)/dx:0
        const ty=j<t?(Y-ry-(j+1)*100)/-dy:j>b?(j*100-Y-ry)/dy:0
        upcoming.push({i,j,time:Math.max(tx,ty)})
      }
    upcoming.sort((a,b)=>a.time-b.time)
    let next
    for(const cell of upcoming.slice(0,cap17-list.length)){
      if(atlas.has(cell.i*512+cell.j))touch(cell.i,cell.j)
      else if(!next)next=cell
    }
    if(next)loadTile(next.i,next.j,false)
  }
  x = X;
  y = Y;
  g = main
  closePaint17=false
  trimAtlas17(atlas);trimAtlas17(boundaries)
  const close=closeGround17(z)
  if(close)g.drawImage(close.base,close.u,close.v,close.diameter,close.diameter)
  else for (const {
      i,
      j,
      tile,
      edge
    }
    of list) {
    stamp17(tile.base, i, j, d, z, w, h);
    if(!roadView)stamp17(edge.canvas, i, j, 3, z, w, h)
  }
  if(roadView){
    // Neighbouring cells overlap to include rails crossing a tile boundary.
    const visible=new Set()
    for(const {edge} of list)for(const q of edge.sections)
      if(Math.abs(q.u-X)<=rx+7&&Math.abs(q.v-Y)<=ry+7)visible.add(q)
    boundaryArt17.draw(visible,z)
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
  if(close)g.drawImage(close.roads,close.u,close.v,close.diameter,close.diameter)
  else for (const {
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

function sidewalkRoad28(r){
  if(r.fixed||r.lowerT||r.bridgeR||r.hiddenQ)return false
  const t=r.walk
  return r.w>=6&&r.w<=10||r.w>=3.5&&r.w<6&&t?.street||
    !!(t&&(t.left==='yes'||t.right==='yes'||['left','right','both','yes'].includes(t.sides)))
}

function sidewalkStyle28(r){
  if(r.style28)return r.style28
  const t=r.walk,material=t?.surface
  let seed=r.ext||0
  if(t?.name){
    seed=0
    for(const ch of t.name)seed=(seed*31+ch.charCodeAt(0))|0
  }
  const styles=[
    ['#c5bfb3','slab','Concrete slabs'],
    ['#a7a5a0','paver','Grey block paving'],
    ['#b4907c','paver','Clay pavers'],
    ['#bab5a7','flagstone','Stone flags']
  ]
  const i=material==='paving_stones'?1:material==='brick'?2:material==='concrete'?0:Math.floor(rnd(seed)*4)
  return r.style28=styles[i]
}

// Cast out from the kerb, so a nearby corner on a different frontage
// cannot narrow the whole sidewalk or turn a deep front garden into paving.
function edgeDistance28(p,u,v,n,m,limit){
  let width=Infinity
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    if(p.breaksO?.has(i))continue
    const [a,b]=p[j],[c,d]=p[i],dx=c-a,dy=d-b
    const det=n*dy-m*dx
    if(Math.abs(det)<1e-8)continue
    const t=((a-u)*m-(b-v)*n)/det
    if(t<0||t>1)continue
    const distance=((a-u)*dy-(b-v)*dx)/det
    if(distance>=0&&distance<=limit)width=Math.min(width,distance)
  }
  return width
}

// Limit the paving to the bank. Only bridge short gaps on built-up quays.
function bankWidth28(fields,u,v,n,m){
  let width=Infinity
  for(const f of fields){
    if(f.color!=='#537f91'||u<f.l-4||u>f.r+4||v<f.t-4||v>f.b+4)continue
    width=Math.min(width,edgeDistance28(f.p,u,v,n,m,3.65))
  }
  return width
}

function walk28(r, k, u, v, a, b) {
  if (!r.walk28) r.walk28 = []
  if (r.walk28[k]) return r.walk28[k]
  const L = Math.hypot(a - u, b - v),
    pieces = []
  if (L < .01) return pieces
  const c = (a - u) / L,
    s = (b - v) / L,
    N = Math.ceil(L / 2)
  const fields=nearFields(100),tags=r.walk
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
    for (const sign of [-1, 1]) {
      const side=sign>0?'right':'left'
      const rule=tags?.[side]||tags?.sides
      if(rule==='no'||rule==='none'||rule==='separate'||rule===(sign>0?'left':'right'))continue
      if(!town&&rule!=='yes'&&rule!=='both'&&rule!==side)continue
      const U = X - sign * s * r.w / 2,
        V = Y + sign * c * r.w / 2
      const bank=bankWidth28(fields,U,V,-sign*s,sign*c)
      if(bank<.6)continue
      let wall=Infinity
      for(const p of near){
        const box=p.box24
        if(U<box.l-3.1||U>box.r+3.1||V<box.t-3.1||V>box.b+3.1)continue
        wall=Math.min(wall,edgeDistance28(p,U,V,-sign*s,sign*c,3.1))
      }
      // A small overlap hides the join under the building at oblique angles.
      const width=Math.min(bank,Number.isFinite(wall)?Math.max(.55,wall+.12):Number.isFinite(bank)?bank:2)
      pieces.push([u + c * j * L / N, v + s * j * L / N, u + c * (j + 1) * L / N, v + s * (j + 1) * L / N, -sign * s, sign *
        c, width
      ])
    }
  }
  return r.walk28[k] = pieces
}

// The road canvas is composited over the ground. Cut only the generic
// verge out of it, leaving the original paving, bay lines and path textures.
function clearPavedVerges17(){
  g.save()
  g.globalCompositeOperation='destination-out'
  g.strokeStyle=g.fillStyle='#000'
  for(const f of nearPaving40(75)){
    if(!f.hard||f.bridgeR||f.tunnelR||f.box[0]>x+55||f.box[2]<x-55||f.box[1]>y+55||f.box[3]<y-55)continue
    path(f.p)
    if(f.w){g.lineWidth=f.w;g.stroke()}
    else{
      g.fill('evenodd')
      for(const p of frontageJoins40(f))poly(p,'#000')
    }
  }
  window.drawWest?.(false,true)
  for(const f of nearFields(75)){
    if(f.color==='#8a877d'&&f.l<x+55&&f.r>x-55&&f.t<y+55&&f.b>y-55)poly(f.p,'#000')
  }
  for(const h of localObjects(Math.floor(x/100),Math.floor(y/100)).plans){
    if(h.type!==2&&h.type!==4&&h.type!==5)continue
    g.save();g.transform(h.cs,h.sn,h.fx,h.fy,h.U,h.V)
    poly(h.shape,'#000');g.restore()
  }
  g.restore()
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
    if(closePaint17){g.strokeStyle=fineMaterial17('grass');g.stroke()}
    g.strokeStyle = '#c2b588';
    g.lineWidth = r.w + 1.12;
    g.stroke()
  }
  clearPavedVerges17()
  for (const r of roads)
    if (sidewalkRoad28(r)) {
      const [tone,pattern]=sidewalkStyle28(r)
      for (let k = 1; k < r.p.length; k++) {
        const [u, v] = r.p[k - 1], [a, b] = r.p[k]
        if (Math.min(u, a) > x + w / (2 * z) + 10 || Math.max(u, a) < x - w / (2 * z) - 10 || Math.min(v, b) > y + h / (2 *
            z) + 10 || Math.max(v, b) < y - h / (2 * z) - 10) continue
        const walks=walk28(r,k,u,v,a,b)
        for (const [x0, y0, x1, y1, n, m, W] of walks) {
          const d = r.w / 2 + W / 2,
            U = x0 + n * d,
            V = y0 + m * d,
            X = x1 + n * d,
            Y = y1 + m * d
          // Draw just the outer lip. A wide outline leaves a dark semicircle
          // across the pavement at every sampling point.
          line(U+n*W/2,V+m*W/2,X+n*W/2,Y+m*W/2,'#827c71',.14)
          line(U, V, X, Y, tone, W)
          // Anchor joints to the whole road segment, including across tile edges.
          g.save()
          g.transform(m, -n, n, m, u, v)
          const along = (x0 - u) * m - (y0 - v) * n
          line(along, d, along + (x1 - x0) * m - (y1 - y0) * n, d, frontagePattern(pattern), W)
          g.restore()
          const border=W/2-.115
          line(U+n*border,V+m*border,X+n*border,Y+m*border,'#4e4b453d',.19)
          if(closePaint17)line(U,V,X,Y,fineMaterial17('stone'),W)
        }
        // Finish kerbs after all adjoining paving strokes so round caps cannot cover them.
        for(const [x0,y0,x1,y1,n,m] of walks){
          const h = r.w / 2
          line(x0 + n * h, y0 + m * h, x1 + n * h, y1 + m * h, '#eee5cf', .52)
          if(closePaint17){
            line(x0+n*h,y0+m*h,x1+n*h,y1+m*h,fineMaterial17('stone'),.52)
            const rim=h+.235
            line(x0+n*rim,y0+m*rim,x1+n*rim,y1+m*rim,'#70655599',.034)
          }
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
 close17=null;fineMaterials17.clear()
 for(const cache of [atlas,boundaries]){for(const t of cache.values())for(const c of [t.base,t.roads,t.canvas])if(c){c.width=1;c.height=1;}cache.clear();}
 districts.clear();industryCells65.clear();miniCache=null;
 for(const c of sprites24.values()){c.width=1;c.height=1;}sprites24.clear();carBody.clear();
 frontagePatterns.clear();roofPatterns.clear()
 cyclePatterns67.clear();tiles.clear();industrialAsphalt64=streetAsphalt=null;concretePattern652=null;pavers40=null;
 g=screen17; c.width=c.width;world17.width=1;world17.height=1;
}

