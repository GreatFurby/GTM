const bridges19 = [],
  ends19 = new Map()
for (const [idx, id, level, kind] of base40.bridges) {
  const r = roads[idx];
  r.level = level;
  r.way = id
  if (!kind) continue
  r.fixed = true;
  r.level = Math.max(1, level)
  const parts = [],
    rail = r.w / 2 + 1.25
  let length = 0
  for (let i = 1; i < r.p.length; i++) {
    const [u, v] = r.p[i - 1], [X, Y] = r.p[i], len = Math.hypot(X - u, Y - v)
    if (len < .01) continue
    parts.push({
      u,
      v,
      fx: (X - u) / len,
      fy: (Y - v) / len,
      len,
      start: length
    })
    length += len
  }
  if (!parts.length) {
    r.fixed = false;
    continue
  }
  const b = {
    r,
    parts,
    length,
    rail,
    id,
    p: r.p,
    height: Math.min(6.5, 1.8 + length * .065),
    skids: new Map()
  }
  bridges19.push(b)
  for (const point of [r.p[0], r.p.at(-1)]) {
    const k = point.join(',')
    if (!ends19.has(k)) ends19.set(k, [])
    ends19.get(k).push(b)
  }
}
bridges19.sort((a, b) => a.r.level - b.r.level)
const pins20 = new Map()
for (const r of roads)
  for (let i = 0; i < r.p.length; i++) {
    const key = r.p[i].join(',')
    if (!pins20.has(key)) pins20.set(key, [])
    pins20.get(key).push([r, i])
  }

function extend20(b, end) {
  const pts = b.p,
    base = end ? pts.at(-1) : pts[0],
    e = end ? b.parts.at(-1) : b.parts[0]
  let fx = e.fx * (end ? 1 : -1),
    fy = e.fy * (end ? 1 : -1),
    point = base,
    remain = Math.min(62, b.height * 9.5),
    length = 0
  const extra = []
  if (ends19.get(base.join(',')).some(q=>q!==b&&q.group63===b.group63)) return {
    extra,
    length
  }
  for (let i = 0; i < 45 && remain > .01; i++) {
    const opts = []
    for (const [r, j] of pins20.get(point.join(',')) || []) {
      if (r.fixed) continue
      for (const n of [j - 1, j + 1]) {
        const q = r.p[n];
        if (!q) continue
        const dx = q[0] - point[0],
          dy = q[1] - point[1],
          L = Math.hypot(dx, dy)
        if (L > .02 && (dx * fx + dy * fy) / L > -.35) opts.push({
          q,
          L,
          dx,
          dy,
          road:r,score: (dx * fx + dy * fy) / L
        })
      }
    }
    if (opts.length !== 1 || opts[0].score < .66) break
    const {
      q,
      L,
      dx,
      dy
    } = opts[0], m = Math.min(L, remain)
    const road=opts[0].road
    if(!links63.has(road))links63.set(road,new Set())
    links63.get(road).add(b)
    fx = dx / L;
    fy = dy / L
    point = m === L ? q : [point[0] + fx * m, point[1] + fy * m]
    length += m;
    remain -= m;
    extra.push(point)
  }
  return {
    extra,
    length
  }
}
const crossingCells = new Map();
for (const r of roads)
  for (let i = 1; i < r.p.length; i++) {
    const A = r.p[i - 1],
      B = r.p[i];
    for (let u = Math.floor(Math.min(A[0], B[0]) / 128); u <= Math.floor(Math.max(A[0], B[0]) / 128); u++)
      for (let v = Math.floor(Math.min(A[1], B[1]) / 128); v <= Math.floor(Math.max(A[1], B[1]) / 128); v++) {
        const k = u + ',' + v;
        if (!crossingCells.has(k)) crossingCells.set(k, []);
        crossingCells.get(k).push({
          r,
          A,
          B
        });
      }
  }

function crossesRoad(b) {
  b.openings = [];
  for (const e of b.parts) {
    const X = e.u + e.fx * e.len,
      Y = e.v + e.fy * e.len;
    for (let u = Math.floor(Math.min(e.u, X) / 128); u <= Math.floor(Math.max(e.u, X) / 128); u++)
      for (let v = Math.floor(Math.min(e.v, Y) / 128); v <= Math.floor(Math.max(e.v, Y) / 128); v++)
        for (const {
            r,
            A,
            B
          }
          of crossingCells.get(u + ',' + v) || []) {
          if (r === b.r || (r.level || 0) >= b.r.level) continue;
          const dx = B[0] - A[0],
            dy = B[1] - A[1],
            det = e.fx * dy - e.fy * dx;
          if (Math.abs(det) < .25 * Math.hypot(dx, dy)) continue;
          const ax = A[0] - e.u,
            ay = A[1] - e.v,
            t = (ax * dy - ay * dx) / det,
            k = (ax * e.fy - ay * e.fx) / det;
          if (t >= -.01 && t <= e.len + .01 && k >= 0 && k <= 1) {
            const along = e.start + t;
            if (along > 1 && along < b.length - 1) b.openings.push({
              s: along,
              half: (r.w / 2 + 2.5) * Math.hypot(dx, dy) / Math.abs(det),
              r,
              A,
              B
            });
          }
        }
  }
  return b.openings.length > 0;
}
for (const b of bridges19) {
  const crossing = crossesRoad(b);
  b.flat = b.id === 115913098 || (!crossing && b.id !== 30082439);
  if (b.flat) b.height = 0;
}
crossingCells.clear();
// A way boundary can be a name change or a fork on the same structure.
const deckRoads63=new Map(), links63=new Map()
function group63(){
 const seen=new Set()
 for(const start of bridges19){
  if(seen.has(start))continue
  const group=new Set([start])
  let h=0
  for(const b of group){
   seen.add(b)
   if(!b.flat)h=Math.max(h,b.height)
   for(const p of [b.p[0],b.p.at(-1)])
    for(const n of ends19.get(p.join(','))||[])if(n.r.level===b.r.level)group.add(n)
  }
  if(h)for(const b of group){b.flat=false;b.height=h;b.group63=group}
 }
}
group63()
// Where two facing ramps would overlap on a short, unbranched link,
// carry the deck across it. Never join roads by spatial proximity alone.
for(const [i,r] of roads.entries()){
 if(r.fixed||r.p.length<2||r.p.slice(1,-1).some(p=>pins20.get(p.join(',')).length!==1))continue
 const sides=[r.p[0],r.p.at(-1)].map((p,k)=>{
  const q=k?r.p.at(-2):r.p[1],dx=q[0]-p[0],dy=q[1]-p[1]
  return (ends19.get(p.join(','))||[]).find(b=>{
   if(b.flat||Math.abs(b.r.w-r.w)>3)return false
   const first=b.p[0].join(',')===p.join(','),e=first?b.parts[0]:b.parts.at(-1)
   return (first?-1:1)*(dx*e.fx+dy*e.fy)>.6*Math.hypot(dx,dy)
  })
 })
 const [a,b]=sides
 if(!a||!b||a===b||a.r.level!==b.r.level)continue
 const len=r.p.slice(1).reduce((s,p,j)=>s+Math.hypot(p[0]-r.p[j][0],p[1]-r.p[j][1]),0)
 if(len<.1||len>Math.min(62,9.5*a.height)+Math.min(62,9.5*b.height)+4)continue
 r.fixed=true;r.level=a.r.level
 const link={r,id:'link-'+i,link63:true,length:len,parts:[],rail:r.w/2+1.25,p:r.p,height:Math.max(a.height,b.height),skids:new Map(),openings:[],flat:false}
 for(let j=1;j<r.p.length;j++){const [x0,y0]=r.p[j-1],dx=r.p[j][0]-x0,dy=r.p[j][1]-y0,L=Math.hypot(dx,dy);if(L)link.parts.push({fx:dx/L,fy:dy/L})}
 bridges19.push(link)
 for(const p of [r.p[0],r.p.at(-1)])ends19.get(p.join(',')).push(link)
}
group63()
for(const b of bridges19)if(!b.flat)deckRoads63.set(b.r,b)
function roadDeck63(r,X,Y){
 if(r?.ext&&byIdT.has(r.ext))return byIdT.get(r.ext)
 const b=deckRoads63.get(r)
 if(b)return b
 let best=null,near=Infinity
 for(const q of links63.get(r)||[]){
  const p=project19(q,X,Y)
  if(p.d<Math.min(near,q.rail)&&p.s>=0&&p.s<=q.length&&(p.s<=q.left+.5||p.s>=q.length-q.right-.5)){
   best=q;near=p.d
  }
 }
 return best
}

for (const b of bridges19) {
  const head = b.flat ? {
      extra: [],
      length: 0
    } : extend20(b, false),
    tail = b.flat ? {
      extra: [],
      length: 0
    } : extend20(b, true)
  b.left = head.length;
  b.right = tail.length;
  for (const o of b.openings) o.s += b.left;
  b.span = b.length;
  // If a junction leaves no room outside the span, taper inside it,
  // stopping before the first road underneath.
  const exposed=i=>!ends19.get(b.p.at(i?-1:0).join(',')).some(q=>q!==b&&b.group63===q.group63)
  const taper=i=>Math.max(0,Math.min(b.length*.48,b.height*9.5,...b.openings.map(o=>(i?b.length-o.s+b.left:o.s-b.left)-o.half)))
  b.in63=!b.flat&&!b.left&&exposed(0)?taper(0):0
  b.out63=!b.flat&&!b.right&&exposed(1)?taper(1):0
  b.damage = new Map()
  b.p = [...head.extra.reverse(), ...b.p, ...tail.extra]
  b.parts = [];
  b.length = 0
  for (let j = 1; j < b.p.length; j++) {
    const [u, v] = b.p[j - 1], [X, Y] = b.p[j], len = Math.hypot(X - u, Y - v)
    if (!len) continue
    b.parts.push({
      u,
      v,
      fx: (X - u) / len,
      fy: (Y - v) / len,
      len,
      start: b.length
    })
    b.length += len
  }
  b.left+=b.in63;b.right+=b.out63;b.span-=b.in63+b.out63
  b.edges = []
  for (const e of b.parts) {
    const N = Math.ceil(e.len / 3.8)
    for (let j = 0; j < N; j++) b.edges.push(e.start + j * e.len / N)
  }
  b.edges.push(b.left,b.length-b.right,b.length);
  for (const o of b.openings)
    for (const v of [o.s - o.half, o.s + o.half])
      if (v > 0 && v < b.length) b.edges.push(v);
  b.edges = [...new Set(b.edges)].sort((a, b) => a - b)
}
for (const b of bridges19)
  if (b.flat) {
    b.r.fixed = false;
    b.r.level = 0;
  }
pins20.clear()
// Keep short urban approaches driveable without introducing a step at the next joint.
for(const group of new Set(bridges19.filter(b=>!b.flat).map(b=>b.group63))){
 const runs=[...group].flatMap(b=>[b.left,b.right]).filter(v=>v>0)
 const h=Math.min([...group][0].height,Math.max(2.6,Math.min(...runs)*.215))
 for(const b of group)b.height=h
}
// If the lower road straddles a joint, cut the opening on both sides.
for(const b of bridges19)if(!b.flat){
 for(const [i,p] of [b.p[0],b.p.at(-1)].entries()){
  for(const q of ends19.get(p.join(','))||[]){
   if(q===b||q.group63!==b.group63)continue
   const other=q.p[0].join(',')===p.join(',')?0:q.length
   for(const o of q.openings){
    const gap=Math.abs(other-o.s)
    if(o.shared63||gap>=o.half||b.openings.some(z=>z.r===o.r&&Math.abs(z.s-(i?b.length:0))<o.half))continue
    b.openings.push({...o,shared63:true,s:i?b.length+gap:-gap})
    b.edges.push(i?b.length-(o.half-gap):o.half-gap)
   }
  }
 }
 b.edges=[...new Set(b.edges.filter(s=>s>=0&&s<=b.length))].sort((a,b)=>a-b)
}

function height20(b, s) {
  if(b.profile70)return profileHeight70(b,s)
  const p = Math.max(0, Math.min(1, b.left ? s / b.left : 1, b.right ? (b.length - s) / b.right : 1))
  return b.height * p * p * (3 - 2 * p)
}

function at20(b, s, k = 0) {
  const e = b.parts.find(q => q.start + q.len >= s) || b.parts.at(-1)
  return [e.u + e.fx * (s - e.start) - e.fy * k, e.v + e.fy * (s - e.start) + e.fx * k]
}

function altitude20() {
  if (air20) return air20.h
  if(bankT&&!deck19)return bankHeightT(bankT,x,y)
  return deck19 ? height20(deck19, project19(deck19, x, y).s) : (pumpAir89?.h ?? pumpSample89(x,y).h)
}

function break20(b, t, sign, v) {
  if(b.tunnelT)return false
  const id = sign * (1 + Math.floor(t.s / 4)),
    old = b.damage.get(id)
  if (old === 2) return true
  if (v >= (old ? 3.5 : 6)) {
    for (let n = -2; n <= 2; n++)
      if (Math.abs(id) + n > 0) b.damage.set(id + sign * n, 2)
    const [u, vv] = at20(b, t.s, sign * b.rail)
    shards20.push({
      u,
      v: vv,
      start: tick13,
      angle: Math.atan2(vy, vx)
    })
    crash('lamp', v);
    vx *= .96;
    vy *= .96
    return true
  }
  if (v > 2.5 && !old) {
    b.damage.set(id, 1);
    crash('lamp', v)
  }
  return false
}

function fly20(dt, buildings, fields, roads, now) {
  const o = air20
  o.t += dt;
  o.h = Math.max(0, o.initial - 4.905 * o.t * o.t)
  const [nx,ny]=stream99.guard(x+vx*dt,y+vy*dt)
  if (buildings.some(p => inside(p, nx, ny))) {
    vx *= -.23;
    vy *= -.23
  } else if (o.h < 1.6 && livestock18(fields, dt, nx, ny, innerWidth, innerHeight)) {
    vx = vy = 0
  } else {
    x = nx;
    y = ny
  }
  const floorT=o.bank&&bankHeightT(o.bank,x,y)
  if(o.h>0&&(!floorT||o.h>floorT))return
  if(floorT){bankT=o.bank;air20=null;landed20=now;prevTrail=null
    const loss=Math.max(.56,1-o.t*.38);vx*=loss;vy*=loss
    if(o.t>.36)crash('bale',Math.round(o.t*32))
    return
  }
  air20 = null;
  prevTrail = null
  const asphalt = stream99.pavedQ(x,y)||roads.some(r => r.p.some((p, i) => i && dist(p, r.p[i - 1]) < r.w / 2 + .4))
  terrainStep(now, roads, fields)
  if (sink) return
  const loss = asphalt ? .84 : .61
  vx *= loss;
  vy *= loss
  landed20 = now
  crash('bale', 35)
  if (audio && !muted) {
    const {
      ctx,
      master
    } = audio, osc = ctx.createOscillator(), amp = ctx.createGain(), t = ctx.currentTime
    osc.frequency.setValueAtTime(115, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + .28)
    amp.gain.setValueAtTime(.85, t);
    amp.gain.exponentialRampToValueAtTime(.001, t + .31)
    osc.connect(amp);
    amp.connect(master);
    osc.start(t);
    osc.stop(t + .32)
  }
  for (let i = 0; i < 10; i++) clouds.push({
    x,
    y,
    now,
    n: rnd(i),
    power: 1,
    dx: Math.sin(i * 2.4) * 9,
    dy: Math.cos(i * 2.4) * 9,
    color: asphalt ? '#b9babc' : '#dab987'
  })
}

function vehicle20(now) {
  const h = altitude20(),
    t = (now - landed20) / 1000
  for (const hit of shards20) {
    const age = (now - hit.start) / 1000
    if (age < 0 || age > 1.3) continue
    g.save();
    g.globalAlpha = Math.min(1, 2 * (1.3 - age))
    for (let i = 0; i < 13; i++) {
      const dir = hit.angle + Math.sin(i) * 1.3,
        d = age * (3 + i)
      const U = hit.u + Math.cos(dir) * d,
        V = hit.v + Math.sin(dir) * d - 8 * age * (1.3 - age)
      line(U, V, U + Math.cos(i + age * 9) * 1.65, V + Math.sin(i + age * 9) * 1.65, i % 3 ? '#dce4e5' : '#515d60', .26)
    }
    g.restore()
  }
  shards20 = shards20.filter(o => now - o.start < 1300)
  if (air20) {
    g.save();
    g.translate(x + h * .85, y + h * 1.14);
    g.rotate(a)
    g.fillStyle = '#12203180';
    g.fillRect(-player.L / 2, -player.B / 2, player.L, player.B);
    g.restore()
  }
  g.save();
  g.translate(x, y)
  const bounce = t >= 0 && t < .55 ? .08 * Math.sin(t * 35) * Math.exp(-t * 6) : 0
  const scale = 1 + h * .024 + bounce
  g.scale(scale, scale);
  g.rotate(a)
  if (air20) g.scale(1 - .12 * air20.t, 1)
}

// Path structures are separate narrow decks. Their longitudinal height profiles
// reuse the road bridge elevations, or follow independently mapped bridge spans.
const pathDecks70=[]
function buildPathDecks70(){
 const byId=new Map(bridges19.map(b=>[b.id,b]))
 for(const spec of pathElevation70.decks){
  const p=spec.p.map(q=>q.slice(0,2)),parts=[],profile=[],edges=[]
  let length=0
  profile.push([0,spec.p[0][2]])
  for(let i=1;i<p.length;i++){
   const [u,v]=p[i-1],dx=p[i][0]-u,dy=p[i][1]-v,len=Math.hypot(dx,dy)
   if(len<.001)continue
   parts.push({u,v,fx:dx/len,fy:dy/len,len,start:length})
   edges.push(length);length+=len;profile.push([length,spec.p[i][2]])
  }
  if(!parts.length)continue
  edges.push(length)
  const H=Math.max(...profile.map(q=>q[1]))
  const first=profile.find(q=>q[1]>=H-.04),last=profile.slice().reverse().find(q=>q[1]>=H-.04)
  const left=profile[0][1]>.08?0:first[0],right=profile.at(-1)[1]>.08?0:length-last[0]
  const us=p.map(q=>q[0]),vs=p.map(q=>q[1]),W=spec.w
  const r={p,w:W,level:1,fixed:true,l17:Math.min(...us)-W,r17:Math.max(...us)+W,t17:Math.min(...vs)-W,b17:Math.max(...vs)+W}
  const b={id:'path-'+spec.id+'-'+spec.n,r,p,parts,length,left,right,span:Math.max(0,length-left-right),rail:W/2+.38,height:H,
    profile70:profile,path70:true,source70:spec.id,kind70:spec.kind,parent70:byId.get(spec.parent),flat:false,
    edges,damage:new Map(),skids:new Map(),openings:[],group63:null}
  for(const [s,half,w,A,B] of spec.open||[]){
   b.openings.push({s,half,r:{w},A,B})
   for(const e of [s-half,s+half])if(e>0&&e<length)b.edges.push(e)
  }
  b.edges=[...new Set(b.edges)].sort((a,b)=>a-b)
  pathDecks70.push(b)
  for(const point of [p[0],p.at(-1)]){
   const key=point.join(',')
   if(!ends19.has(key))ends19.set(key,[])
   ends19.get(key).push(b)
  }
 }
 // Join only path structures at identical endpoints and compatible height.
 // Never silently switch a driver onto the adjoining car carriageway.
 for(const b of pathDecks70){
  if(b.group63)continue
  const group=new Set([b]);b.group63=group
  for(const q of group)for(const p of [q.p[0],q.p.at(-1)]){
   const h=p===q.p[0]?q.profile70[0][1]:q.profile70.at(-1)[1]
   if(h<.08)continue
   for(const n of ends19.get(p.join(','))||[]){
    if(!n.path70||n.group63)continue
    const nh=n.p[0].join(',')===p.join(',')?n.profile70[0][1]:n.profile70.at(-1)[1]
    if(Math.abs(h-nh)<.18){n.group63=group;group.add(n)}
   }
  }
 }
 // Ground-level tracks under elevated motorways must have real openings, too.
 for(const [id,way,s,half,w,A,B] of pathElevation70.under){
  const b=byId.get(id)
  if(!b||b.flat||b.openings.some(o=>o.path70===way&&Math.abs(o.s-s)<.2))continue
  b.openings.push({s,half,r:{w},A,B,path70:way})
  b.edges=[...new Set(b.edges.concat([s-half,s+half].filter(t=>t>0&&t<b.length)))].sort((a,b)=>a-b)
 }
 bridges19.push(...pathDecks70)
}
buildPathDecks70()
function profileHeight70(b,s){
 const p=b.profile70
 if(s<=0)return p[0][1]
 if(s>=b.length)return p.at(-1)[1]
 let lo=0,hi=p.length-1
 while(hi-lo>1){const m=(lo+hi)>>1;if(p[m][0]<=s)lo=m;else hi=m}
 const A=p[lo],B=p[hi],t=(s-A[0])/(B[0]-A[0]||1)
 return A[1]+(B[1]-A[1])*t
}

let nearby19 = index(bridges19.filter(b => !b.flat))

function project19(b, X, Y) {
  let best = Infinity,
    p
  for (const e of b.parts) {
    const dx = X - e.u,
      dy = Y - e.v,
      s = dx * e.fx + dy * e.fy,
      side = dy * e.fx - dx * e.fy
    const err = s - Math.max(0, Math.min(e.len, s)),
      d = side * side + err * err
    if (d < best) {
      best = d;
      p = {
        e,
        side,
        d: Math.sqrt(d),
        s: e.start + (e === b.parts[0] && s < 0 || e === b.parts.at(-1) && s > e.len ? s : Math.max(0, Math.min(e.len, s)))
      }
    }
  }
  return p
}

function opening22(b, p, X, Y) {
  return b.spanU&&p.s>=0&&p.s<=b.length||protectedT(b,X,Y)||!b.flat && b.openings.some(o => Math.abs(p.s - o.s) <= o.half && (() => {
    const dx = o.B[0] - o.A[0],
      dy = o.B[1] - o.A[1],
      L = Math.hypot(dx, dy);
    return Math.abs((X - o.A[0]) * dy - (Y - o.A[1]) * dx) / L <= o.r.w / 2 + 2.5
  })());
}

function rail19(nx, ny) {
  if(!deck19&&!air20)deck19=enterT(nx,ny)
  if(deck19?.tunnelT)return tunnelMoveT(deck19,nx,ny)
  if(bankT&&!deck19){
   const t=project19(bankT,nx,ny)
   if(Math.abs(t.side)<bankT.rail&&t.s>=0&&t.s<=bankT.length){
    if(bankT.damage.get(Math.sign(t.side)*(1+Math.floor(t.s/4)))!==2){vx*=-.15;vy*=-.15;return [x,y]}
    deck19=bankT;bankT=null;return [nx,ny]
   }
   if(bankHeightT(bankT,nx,ny))return [nx,ny]
   const h=bankHeightT(bankT,x,y);bankT=null
   if(h>.35)air20={initial:h,h,t:0}
   return [nx,ny]
  }
  let b = deck19
  // Prefer a narrow path ramp when the car is actually centred on it.
  // This avoids the neighbouring road embankment claiming the cycle lane.
  if(!b)for(const q of nearby19(45)){
   if(q.spanU&&Math.abs(q.parts[0].fx*Math.cos(a)+q.parts[0].fy*Math.sin(a))<.7)continue
   if(!q.path70||player.B>q.rail*2+.05)continue
   const p=project19(q,x,y),t=project19(q,nx,ny)
   if(t.s>=0&&t.s<=q.length&&Math.abs(t.side)<Math.max(.18,q.rail-player.B/2+.12)&&
      t.d<q.rail&&height20(q,t.s)<.24&&height20(q,p.s)<.28){
    b=q;break
   }
  }
  if (!b) {
    for (const q of nearby19(80)) {
      const p = project19(q, x, y),
        t = project19(q, nx, ny)
      if ((q.spanU||protectedT(q,nx,ny))&&Math.abs(t.e.fx*Math.cos(a)+t.e.fy*Math.sin(a))<.88)continue
      if (t.d > q.rail || Math.abs(t.side) > q.rail - .45 || q.path70&&player.B>q.rail*2+.05) continue
      if (((p.s <= 0 && t.s > 0) || (p.s >= q.length && t.s < q.length)) && height20(q, t.s) < .35) {
        b = q;
        break
      }
    }
  }
  if(!b){
    // Give the actual approach priority over the flank of a parallel ramp.
    let apron=false
    for(const q of nearby19(80)){
      const p=project19(q,nx,ny)
      if(q.spanU||protectedT(q,nx,ny)||q.path70&&player.B>q.rail*2+.05||Math.abs(p.side)>q.r.w*.5||Math.abs(p.e.fx*Math.cos(a)+p.e.fy*Math.sin(a))<.8)continue
      if(q.left&&p.s<0&&p.s> -24||q.right&&p.s>q.length&&p.s<q.length+24)apron=true
      if(p.s>=0&&p.s<=q.length&&height20(q,p.s)<.18&&p.d<q.rail-1){b=q;break}
    }
    if(apron&&!b)return null
  }
  if (!b) {
    for (const q of nearby19(80)) {
      const p = project19(q, x, y),
        t = project19(q, nx, ny);
      if (t.s < 0 || t.s > q.length || protectedT(q,nx,ny)) continue;
      if(bankHeightT(q,nx,ny)&&bankHeightT(q,nx,ny)<.48){bankT=q;return [nx,ny]}
      const H = height20(q, t.s),
        ramp = t.s < q.left || t.s > q.length - q.right;
      if (q.flat && Math.abs(t.side) < q.rail - .5 && Math.abs(p.side) < q.rail + .5) {
        b = q;
        break;
      }
      if (!q.flat && H > .12 && Math.abs(t.side) < q.rail + (q.path70 ? .32 : (ramp ? widthT(q,t.s) : 0) + .1) && !opening22(q, t, nx, ny)) {
        if (ramp && height20(q, p.s) < .18 && Math.abs(t.side) < q.rail - (q.path70?.18:1.0) && Math.abs(p.side) < q.rail && (!q.path70||player.B<=q.rail*2+.05)) {
          b = q;
          break;
        }
        if (!opening22(q, p, x, y) && Math.abs(t.side) > Math.abs(p.side) && height20(q, p.s) > .12) continue;
        race52.hit61(player)
        vx *= -.18;
        vy *= -.18;
        return [x, y];
      }
    }
  }
  if (!b) return null
  let t = project19(b, nx, ny)
  // At forks, follow the branch actually driven as the roads diverge.
  if(b.group63.size>1&&Math.min(t.s,b.length-t.s)<9){
    const node=b.p.at(t.s<b.length/2?0:-1)
    for(const q of ends19.get(node.join(','))||[]){
      if(q===b||q.group63!==b.group63)continue
      const j=project19(q,nx,ny)
      if(j.s>=0&&j.s<=q.length&&j.d+.18<t.d){b=q;t=j}
    }
  }
  if (t.s < 0 || t.s > b.length) {
    const end = t.s < 0 ? b.p[0] : b.p.at(-1)
    let next = null,
      best = Infinity
    for (const q of ends19.get(end.join(',')) || []) {
      if (q === b || q.flat || q.group63!==b.group63) continue
      const j = project19(q, nx, ny)
      const sign=q.p[0].join(',')===end.join(',')?1:-1
      const score=j.d+3*(1-sign*(j.e.fx*(nx-x)+j.e.fy*(ny-y))/(Math.hypot(nx-x,ny-y)||1))
      if (j.s >= -1.5 && j.s <= q.length+1.5 && j.d<=q.rail && score < best) {
        next = q;
        best = score
      }
    }
    if(!next&&height20(b,t.s)>0&&Math.abs(t.s<0?t.s:t.s-b.length)<1.5)next=b
    if (!next) {
      deck19 = null;
      return null
    }
    b = next;
    t = project19(b, nx, ny)
  }
  deck19 = b
  const {
    fx,
    fy
  } = t.e
  const lateral = Math.abs(Math.sin(a) * fx - Math.cos(a) * fy)
  const along = Math.abs(Math.cos(a) * fx + Math.sin(a) * fy)
  const limit = Math.max(.05, b.rail - .24 - player.L * .5 * lateral - player.B * .5 * along)
  const excess = t.side - Math.max(-limit, Math.min(limit, t.side))
  if (excess) {
    const vn = vy * fx - vx * fy,
      sign = Math.sign(excess)
    const height = height20(b, t.s)
    if(vn*sign>.5)race52.hit61(player)
    carBody.damage(player,vn*sign,-fy*sign,fx*sign,null,null,.57)
    if (break20(b, t, sign, vn * sign > 1.5 ? Math.max(vn * sign, Math.hypot(vx, vy) * .25) : vn * sign)) {
      if (Math.abs(t.side) > b.rail - .18) {
        deck19 = null;
        prevTrail = null
        if(widthT(b,t.s)>1&&Math.abs(vn)<8&&height>.15){
          bankT=b
          vx*=.86;vy*=.86;landed20=tick13
          const offset=sign*(b.rail+.05)-t.side
          return [nx-fy*offset,ny+fx*offset]
        }
        if (height > .15) air20 = {
          initial: height,bank:b,
          h: height,
          t: 0
        }
      }
      return [nx, ny]
    }
    nx += fy * excess;
    ny -= fx * excess
    if (vn * excess > 0) {
      effects25(nx, ny, Math.abs(vn));
      vx += fy * vn * 1.16;
      vy -= fx * vn * 1.16
    }
  }
  return [nx, ny]
}

function pathBridgePaint70(b,fade,P){
 const R=b.rail,es=b.edges,active=fade?b.openings.filter(o=>Math.abs(P.s-o.s)<=o.half):[]
 const faded=s=>b.spanU&&fade||active.some(o=>Math.abs(s-o.s)<o.half)
 g.save();g.lineJoin='round';g.lineCap='butt'
 // A connected side deck has a supporting apron to the outer road rail.
 // The original road safety barrier remains between the two traffic surfaces.
 if(b.parent70)for(let i=1;i<es.length;i++){
  const A=es[i-1],B=es[i]
  function join(s){
   const c=at20(b,s),q=project19(b.parent70,...c)
   if(height20(b,s)<.15||q.d>b.parent70.rail+R+7||Math.abs(height20(b.parent70,q.s)-height20(b,s))>.8)return null
   const a=at20(b.parent70,q.s,Math.sign(q.side||1)*(b.parent70.rail+.07))
   const D=Math.hypot(a[0]-c[0],a[1]-c[1])
   if(D<R+.03)return null
   return [a,[c[0]+(a[0]-c[0])*R/D,c[1]+(a[1]-c[1])*R/D]]
  }
  const a=join(A),c=join(B)
  if(a&&c){g.globalAlpha=faded((A+B)/2)?.25:1;poly([a[0],a[1],c[1],c[0]],'#a5a9a5')}
 }
 // Continuous runs prevent raster seams where adjacent height samples meet.
 let start=0
 while(start<es.length-1){
  const alpha=faded((es[start]+es[start+1])/2)?.23:1
  let end=start+1
  while(end<es.length-1&&(faded((es[end]+es[end+1])/2)?.23:1)===alpha)end++
  const run=es.slice(start,end+1)
  g.globalAlpha=alpha
  if(depth&&run.some(s=>height20(b,s)>.08)){
   const rim=run.map(s=>at20(b,s,R))
   poly(rim.concat(rim.slice().reverse().map(([u,v])=>[u+.43,v+.58])),'#51595b')
  }
  poly(run.map(s=>at20(b,s,-R)).concat(run.slice().reverse().map(s=>at20(b,s,R))),'#a5a9a6')
  const points=run.map(s=>at20(b,s))
  if(b.kind70==='cycleway'){
   const f={id:b.source70,w:b.r.w,p:points}
   paintCycle67(f,0);paintCycle67(f,1)
   if(b.spanU){
    line(...at20(b,run[0],2),...at20(b,run.at(-1),2),'#bdb9ac',1.8)
    line(...at20(b,run[0],1.06),...at20(b,run.at(-1),1.06),'#ece9da',.12)
   }
  }else{
   path(points);g.strokeStyle='#a89f8c';g.lineWidth=b.r.w;g.stroke()
   path(points);g.strokeStyle=paving40();g.lineWidth=Math.max(.2,b.r.w-.18);g.stroke()
  }
  start=end
 }
 for(let i=1;i<es.length;i++){
  const A=es[i-1],B=es[i],s=(A+B)/2
  g.globalAlpha=faded(s)?.23:1
  for(const side of [-1,1]){
   const edge=side*(R-.1),state=bench?0:b.damage.get(side*(1+Math.floor(s/4)))
   if(state===2)continue
   const p=at20(b,A,edge),q=at20(b,B,edge)
   line(...p,...q,'#35424a',.26)
   line(p[0]-.04,p[1]-.12,q[0]-.04,q[1]-.12,'#d0dbd9',.13)
   disc(p[0],p[1],.13,'#526169')
  }
 }
 g.globalAlpha=1
 if(!bench)for(const m of b.skids.values())ink(g,m)
 g.restore()
}
function bridgePaint19(w, h, z) {
  under19 = false
  const rx = w / (2 * z) + 45,
    ry = h / (2 * z) + 45
  const visible63=nearby19(Math.max(rx, ry)).filter(b=>b.r.l17<=x+rx+65&&b.r.r17>=x-rx-65&&b.r.t17<=y+ry+65&&b.r.b17>=y-ry-65)
  if(depth)for(const b of visible63){
    const R=b.rail,edges=b.edges
      const shadow = (s, d) => {
        const [u, v] = at20(b, s, d), H = height20(b, s);
        return [u + H * 1.34, v + H * .96]
      }
      poly(edges.map(s => shadow(s, -R - .45)).concat(edges.slice().reverse().map(s => shadow(s, R + .45))), '#10182b70')
  }
  for (const b of visible63) {
    const r = b.r
    if (r.l17 > x + rx + 65 || r.r17 < x - rx - 65 || r.t17 > y + ry + 65 || r.b17 < y - ry - 65) continue
    const P = project19(b, x, y),
      above = deck19 === b
    const fade = above || (b.path70&&deck19?.path70&&deck19.group63===b.group63) || air20 || !opening22(b, P, x, y) || P.d > b.rail + 3 ? 0 : 1
    if (fade > .92) under19 = true
    if(b.path70){pathBridgePaint70(b,fade,P);continue}
    const R = b.rail,
      edges = b.edges
    const coords = edges.map(s => {
      const H = height20(b, s),
        k = 0
      const at = (d, h = 0) => {
        const [u, v] = at20(b, s, d);
        return [u + (u - x) * k, v + (v - y) * k - h]
      }
      return {
        s,
        H,
        at
      }
    })

    function strip(lo, hi, color, range = coords) {
      const pts = range.map(p => p.at(lo)).concat(range.slice().reverse().map(p => p.at(hi)))
      poly(pts, color)
    }

    function edge(d, color, width, dy = 0) {
      path(coords.map(p => p.at(d, dy)));
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke()
    }
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'butt'
    if (depth && !b.flat) {
      for (const sign of [-1, 1]) {
        const q = coords.map(p => p.at(sign * R))
        const foot = coords.map(p => {
          const [u, v] = p.at(sign * R);
          return [u + 1.6 * p.H / b.height, v + 2.25 * p.H / b.height]
        });
        {
          poly(q.concat(foot.slice().reverse()), '#4d555b')
          path(foot);
          g.lineWidth = .25;
          g.strokeStyle = '#29353c';
          g.stroke()
        }
        poly(q.concat(q.slice().reverse().map(([u, v]) => [u + 1.05, v + 1.52])), sign > 0 ? '#384044' : '#596166')
      }
    }
    g.globalAlpha = 1
    for (const sign of [-1, 1]) {
      for (const end of [false, true]) {
        const ramp = coords.filter(p => end ? p.s >= b.length - b.right - .01 : p.s <= b.left + .01)
        if (ramp.length < 2) continue
        const inner = ramp.map(p => p.at(sign * (R - .15)))
        const outer = ramp.map(p => at20(b, p.s, sign * (R + widthT(b,p.s))))
        poly(inner.concat(outer.reverse()), sign < 0 ? '#657e41' : '#8fa759')
        for (let j = 1; j < ramp.length; j++) {
          const p = ramp[j];
          if(widthT(b,p.s)<.55&&p.H>.25){
           line(...ramp[j-1].at(sign*R),...p.at(sign*R),'#737877',.34);continue
          }
          line(...p.at(sign * R), ...at20(b, p.s, sign * (R + widthT(b,p.s)*.93)), '#364c2738', .32)
        }
      }
    }
    for (const s of [b.left, b.length - b.right]) {
      if (s>0 && s<b.length && depth && !b.flat && b.span > 18) {
        for (const sign of [-1, 1]) {
          const A = at20(b, s, sign * (R + 1.2)),
            B = at20(b, s, sign * (R - 1.6))
          line(...A, ...B, '#4e5556', 2.25)
          line(...A, ...B, '#a6a599', 1.45)
        }
      }
    }
    if (depth && !b.flat && b.span >= 65) {
      const s = b.left + b.span * .5
      for (const sign of [-1, 1]) {
        const foot = at20(b, s, sign * (R - 1.6)),
          top = at20(b, s, sign * R)
        const k = 0
        const U = top[0] + (top[0] - x) * k,
          V = top[1] + (top[1] - y) * k
        line(...foot, foot[0] + 6, foot[1] + 5, '#18212c77', 2.35)
        line(...foot, U, V, '#5d6162', 2.4);
        line(foot[0] - .45, foot[1], U - .45, V, '#b9b7aa', 1.18)
      }
    }
    const original = coords.slice();
    const active = fade ? b.openings.filter(o => Math.abs(P.s - o.s) <= o.half) : [];
    if(fade&&protectedT(b,x,y))active.push({s:P.s,half:16})
    const faded = s => active.some(o => Math.abs(s - o.s) < o.half);
    for (let j = 1; j < original.length; j++) {
      const A = original[j - 1],
        B = original[j];
      g.globalAlpha = faded((A.s + B.s) / 2) ? .22 : 1;
      strip(-R, R, asphalt64(true), [A, B]);
    }
    if (r.w >= 6)
      for (let start = 0; start < b.length; start += 12) {
        const end = Math.min(start + 5, b.length);
        for (let t = start; t < end; t += 1) {
          const u = Math.min(t + 1, end);
          g.globalAlpha = faded((t + u) / 2) ? .3 : 1;
          line(...at20(b, t), ...at20(b, u), '#f3eddb', .39);
        }
      }
    g.globalAlpha = 1;
    for (const side of [-1, 1]) {
      for (let j = 1; j < coords.length; j++) {
        const A = coords[j - 1],
          B = coords[j];
        g.globalAlpha = faded((A.s + B.s) / 2) ? .25 : 1;
        strip(side * (R - 1.1), side * R, '#b7b6ac', [A, B]);
        for (const [d, c, w] of [
            [R - 1.39, '#efe9ce', .16],
            [R - .9, '#5f615f', .22]
          ]) line(...A.at(side * d), ...B.at(side * d), c, w);
      }
      for (let i = 1; i < coords.length; i++) {
        const A = coords[i - 1],
          B = coords[i],
          s = (A.s + B.s) / 2
        g.globalAlpha = faded(s) ? .25 : 1;
        const state = bench ? 0 : b.damage.get(side * (1 + Math.floor(s / 4)))
        if (state === 2) continue
        const d = side * (R - .24),
          bend = state ? side * .96 : 0
        const start = A.at(d),
          stop = B.at(d),
          mid = [(start[0] + stop[0]) / 2 + bend, (start[1] + stop[1]) / 2 - .32]
        const path20 = [start, mid, stop]
        path(path20);
        g.lineWidth = .67;
        g.strokeStyle = '#313b43';
        g.stroke()
        path(path20.map(([u, v]) => [u - .07, v - .17]));
        g.lineWidth = .32;
        g.strokeStyle = '#d5dad9';
        g.stroke()
        const [u, v] = start
        g.fillStyle = '#303943';
        g.fillRect(u - .33, v - .48, .65, .95)
        g.fillStyle = i % 3 ? '#f7edd2' : '#ee593c';
        g.fillRect(u - .25, v - .45, .47, .54)
      }
    }
    g.globalAlpha = 1;
    for (const s of [b.left, b.length - b.right]) {
      if(s===0||s===b.length)continue
      const p = coords.reduce((best, q) => Math.abs(q.s - s) < Math.abs(best.s - s) ? q : best)
      for (const d of [0, .38]) line(...p.at(-R, d), ...p.at(R, d), d ? '#b9b8a9' : '#202832', .21)
    }
    if (!bench)
      for (const m of b.skids.values()) {
        const lift = p => {
          const k = 0;
          return {
            ...p,
            x: p.x + (p.x - x) * k,
            y: p.y + (p.y - y) * k
          }
        }
        const q = lift({
          x: m.u,
          y: m.v
        });
        ink(g, {
          ...m,
          p: lift(m.p),
          u: q.x,
          v: q.y
        })
      }
    g.restore()
  }
}
$('bridge').onclick = () => {
  $('bridge').blur()
  if (bench || sink) return
  clearInputs();
  reset()
  const step = visit19++ % 3
  if (step === 1) {
    const road = roads.find(r => r.way === 53560676)
    const A = road.p[2],
      B = road.p[3]
    a = Math.atan2(B[1] - A[1], B[0] - A[0])
    x = 8783;
    y = A[1] + (x - A[0]) * Math.tan(a)
    x -= 30 * Math.cos(a);
    y -= 30 * Math.sin(a)
  } else {
    const b = bridges19.find(q => q.id === (step ? 115913098 : 30082439)),
      e = b.parts[0]
    const D = step ? 7 : 10
    x = e.u - D * e.fx;
    y = e.v - D * e.fy;
    a = Math.atan2(e.fy, e.fx)
  }
  $('bridge').textContent = ['Over ›', 'Under ›', 'Leffinge ›'][step]
}

$('jump20').onclick = () => {
  $('jump20').blur()
  if (bench || sink || air20) return
  clearInputs();
  reset()
  deck19 = bridges19.find(q => q.id === 30082439)
  const s = deck19.left + 7;
  [x, y] = at20(deck19, s, -1.7)
  const e = project19(deck19, x, y).e
  a = Math.atan2(e.fy, e.fx) + 1.08
  vx = 33 * Math.cos(a);
  vy = 33 * Math.sin(a)
}

const pumpPitch89=[[4988.34, 8029.64], [5029.11, 8053.38], [5104.86, 7986.1], [5095.64, 7978.34], [5080.91, 7975.09], [5064.53, 7957.32], [4988.34, 8029.64]];const pumpLoops89=[[[5049.98, 7994.64], [5040.07, 8004.59], [5022.72, 8028.25], [5021.9, 8030.36], [5021.69, 8031.6], [5021.63, 8033.43], [5023.47, 8043.8], [5024.36, 8045.23], [5025.59, 8046.25], [5027.02, 8046.53], [5028.73, 8046.18], [5030.24, 8045.29], [5051.9, 8025.8], [5061.47, 8019.05], [5062.76, 8017.89], [5063.38, 8016.39], [5063.59, 8014.82], [5062.9, 8013.6], [5061.74, 8012.77], [5060.37, 8012.16], [5058.73, 8012.03], [5056.82, 8012.43], [5054.09, 8013.45], [5052.65, 8014.41], [5051.69, 8015.98], [5050.33, 8022.32], [5049.78, 8023.89], [5048.89, 8024.71], [5047.18, 8025.18], [5045.82, 8024.84], [5044.25, 8023.89], [5040.55, 8021.43], [5039.18, 8020.95], [5038.09, 8020.95], [5036.79, 8021.64], [5036.11, 8022.6], [5035.63, 8023.95], [5035.7, 8025.66], [5038.16, 8031.12], [5038.44, 8032.28], [5038.37, 8033.57], [5038.02, 8034.93], [5036.86, 8036.09], [5033.38, 8039.03], [5031.87, 8039.71], [5030.24, 8039.71], [5028.87, 8038.95], [5028.05, 8038.14], [5027.43, 8036.44], [5027.78, 8032.75], [5029.07, 8025.72], [5030.78, 8021.71], [5033.17, 8018.44], [5037.41, 8015.57], [5050.46, 8011.2], [5055.65, 8009.91], [5060.71, 8009.37], [5062.76, 8008.96], [5064.33, 8007.93], [5065.02, 8006.23], [5064.75, 8004.59], [5063.79, 8003.57], [5062.36, 8003.16], [5060.57, 8003.09], [5058.6, 8003.64], [5047.73, 8009.44], [5045.95, 8009.84], [5044.59, 8009.37], [5043.7, 8008.2], [5043.49, 8006.57], [5043.97, 8005.41], [5045.13, 8004.32], [5046.98, 8003.3], [5050.05, 8002.34], [5060.24, 8000.98], [5061.94, 8000.37], [5063.52, 7999.27], [5064.2, 7997.78], [5064.26, 7996.21], [5063.1, 7994.91], [5061.06, 7993.82], [5057.91, 7992.79], [5055.18, 7992.66], [5052.17, 7993.37], [5049.98, 7994.64]], [[5078.41, 8005.14], [5097.89, 7988.5], [5098.71, 7987.13], [5098.78, 7985.5], [5098.03, 7984.2], [5096.94, 7983.53], [5094.75, 7982.98], [5088.18, 7983.46], [5086.0, 7983.11], [5078.55, 7980.87], [5076.57, 7980.8], [5074.59, 7981.55], [5073.22, 7983.11], [5069.26, 7991.36], [5068.91, 7992.59], [5068.84, 7994.57], [5069.4, 7997.5], [5070.28, 7998.59], [5071.79, 7998.93], [5073.02, 7998.66], [5074.04, 7997.78], [5082.52, 7986.32], [5083.88, 7985.64], [5085.59, 7985.29], [5086.95, 7985.84], [5087.71, 7986.86], [5087.98, 7988.3], [5087.57, 7989.87], [5086.75, 7991.91], [5085.45, 7994.03], [5084.09, 7995.25], [5074.72, 8000.44], [5073.7, 8001.86], [5073.29, 8003.64], [5073.7, 8005.21], [5075.13, 8006.23], [5076.77, 8006.23], [5078.41, 8005.14]], [[5065.34, 7978.56], [5066.36, 7978.66], [5067.35, 7978.43], [5068.22, 7977.9], [5068.88, 7977.11], [5069.25, 7976.16], [5069.3, 7975.14], [5069.0, 7974.11], [5068.37, 7973.25], [5069.14, 7972.97], [5070.01, 7972.43], [5070.66, 7971.64], [5071.03, 7970.7], [5071.08, 7969.68], [5070.78, 7968.65], [5070.15, 7967.77], [5069.27, 7967.16], [5068.23, 7966.88], [5067.16, 7966.97], [5066.17, 7967.41], [5065.39, 7968.14], [5064.9, 7969.1], [5064.76, 7970.11], [5064.94, 7971.11], [5065.49, 7972.37], [5065.2, 7972.47], [5064.39, 7972.87], [5063.61, 7973.6], [5063.12, 7974.56], [5063.03, 7975.14], [5062.3, 7974.61], [5061.26, 7974.34], [5060.18, 7974.41], [5059.2, 7974.85], [5058.42, 7975.59], [5057.93, 7976.55], [5057.78, 7977.55], [5057.97, 7978.55], [5058.47, 7979.45], [5058.75, 7979.73], [5058.01, 7980.47], [5057.51, 7981.42], [5057.37, 7982.44], [5057.56, 7983.44], [5058.06, 7984.33], [5058.81, 7985.02], [5059.74, 7985.43], [5060.76, 7985.53], [5061.76, 7985.29], [5062.62, 7984.76], [5063.28, 7983.97], [5063.65, 7983.03], [5063.7, 7982.0], [5063.4, 7980.98], [5062.77, 7980.11], [5063.04, 7979.88], [5063.69, 7979.1], [5064.06, 7978.15], [5064.08, 7977.86], [5064.41, 7978.15], [5065.34, 7978.56]]];
const pumpSegments89=[],pumpRoutes89=[];
for(const p of pumpLoops89){let length=0,edges=[];for(let i=1;i<p.length;i++){const [x,y]=p[i-1],dx=p[i][0]-x,dy=p[i][1]-y,L=Math.hypot(dx,dy);if(L<.01)continue;const e={x,y,dx:dx/L,dy:dy/L,L,s:length};edges.push(e);pumpSegments89.push(e);length+=L}pumpRoutes89.push({edges,length})}
const pumpHeight90=Uint8Array.from(atob('@@asset:pump-height.bin@@'),c=>c.charCodeAt(0));
function pumpSample89(u,v){const a=(u-4984)*3-.5,b=(v-7953)*3-.5,i=Math.floor(a),j=Math.floor(b);if(i<0||j<0||i>=374||j>=314)return {h:0,d:99};const read=(x,y)=>{const k=2*(y*375+x);return (pumpHeight90[k]+256*pumpHeight90[k+1])/1000};const f=a-i,t=b-j,h=(read(i,j)*(1-f)+read(i+1,j)*f)*(1-t)+(read(i,j+1)*(1-f)+read(i+1,j+1)*f)*t;return {h,d:h>.001?0:99}}
let pumpAir89=null,pumpLast89=null;
function pumpPhysics89(dt,now,oldX,oldY){if(deck19||air20||sink||player.fall82){pumpAir89=null;pumpLast89=null;return}const q=pumpSample89(x,y),old=pumpSample89(oldX,oldY);if(Math.hypot(x-oldX,y-oldY)>4){pumpAir89=null;pumpLast89=null;return}if(q.d>8&&old.d>8&&!pumpAir89){pumpLast89=null;return}const slope=(q.h-old.h)/dt,spd=Math.hypot(vx,vy);if(pumpAir89){pumpAir89.v-=9.81*dt;pumpAir89.h+=pumpAir89.v*dt;if(pumpAir89.h<=q.h){pumpAir89=null;landed20=now;vx*=.92;vy*=.92;prevTrail=null}}else{if(spd>4&&pumpLast89!==null&&pumpLast89>1.3&&slope<pumpLast89-1.0){pumpAir89={h:Math.max(old.h,q.h)+.03,v:Math.min(5,pumpLast89)}}else if(spd>.4){const f=clip24(1-9.81*(q.h-old.h)/(spd*spd),.85,1.15);vx*=f;vy*=f}}pumpLast89=slope}
const pumpImage90=new Image();pumpImage90.src='data:image/png;base64,@@asset:pump.png@@';
function pumpGround89(w,h,z){if(Math.abs(x-5050)>w/(2*z)+85||Math.abs(y-8005)>h/(2*z)+85)return;poly(pumpPitch89,paint(8,0));g.save();path(pumpPitch89);g.closePath();g.clip();if(pumpImage90.complete&&pumpImage90.naturalWidth)g.drawImage(pumpImage90,4984,7953,125,105);g.restore()}
let pumpClock89=0;function pumpStep89(dt){if(Math.hypot(x-5050,y-8005)<220)pumpClock89+=dt}
function pumpDraw89(w,h,z){if(weather40.minutes<480||weather40.minutes>=1200||Math.abs(x-5050)>w/(2*z)+85||Math.abs(y-8005)>h/(2*z)+85)return;for(let j=0;j<pumpRoutes89.length;j++){const r=pumpRoutes89[j];for(let i=0;i<2;i++){const s=(pumpClock89*(4+j*.4)+r.length*i/2)%r.length,e=r.edges.find(e=>s>=e.s&&s<e.s+e.L);if(!e)continue;const t=s-e.s,u=e.x+e.dx*t,v=e.y+e.dy*t;if(Math.hypot(u-player.x,v-player.y)<4)continue;const m=fleet[23+j%2];g.save();g.translate(u,v);g.rotate(Math.atan2(e.dy,e.dx));const k=1+pumpSample89(u,v).h*.06;g.scale(k,k);bikeDraw82(g,{m,color:i%m.paint.length,pedal82:pumpClock89*7,turn:0});g.restore()}}}

// Coordinates in metres. Only matching source endpoints can continue a bore.
let nearbyT=()=>[], byIdT=new Map(), bankT=null
function layerT(t){
 if(t.bridge&&t.bridge!=='no')return Math.max(1,+t.layer||1)
 if(+t.layer<0)return +t.layer
 return t.tunnel&& !['no','building_passage','avalanche_protector'].includes(t.tunnel)||t.location==='underground'?-1:+t.layer||0
}
function roadInfoT(r,u,v){
 const k=layerT(r.t),b=byIdT.get(r.ext)||bridges19.find(q=>q.r.ext===r.ext)
 return 'Way '+r.ext+' · '+r.w+' m · '+(k<0?'underpass':r.t.bridge&&r.t.bridge!=='no'?'bridge':'road')+' · layer '+k+
 (b?' · '+height20(b,project19(b,u,v).s).toFixed(1)+' m':'')
}
function corridorT(roads,paths,decks,key,links63){
 const grid=new Map(),ends=new Map(),bores=[]
 
 for(const r of [...roads,...paths]){
  if(r.lowerT)continue
  for(let i=1;i<r.p.length;i++){
   const [u,v]=r.p[i-1],[a,b]=r.p[i],dx=a-u,dy=b-v,L=dx*dx+dy*dy
   if(!L)continue
   const e={r,u,v,dx,dy,L,w:r.w/2}
   for(let j=Math.min(u,a)>>6;j<=Math.max(u,a)>>6;j++)
    for(let k=Math.min(v,b)>>6;k<=Math.max(v,b)>>6;k++)put24(grid,j+','+k,e)
  }
 }
 function close(u,v,fn){
  for(let i=(u-36)>>6;i<=(u+36)>>6;i++)for(let j=(v-36)>>6;j<=(v+36)>>6;j++)
   for(const e of grid.get(i+','+j)||[])fn(e)
 }
 function gap(e,x,y){
  const u=x-e.u,v=y-e.v,t=Math.max(0,Math.min(1,(u*e.dx+v*e.dy)/e.L))
  return Math.hypot(u-t*e.dx,v-t*e.dy)-e.w
 }
 for(const b of decks){
  if(b.flat||b.path70)continue
  b.clearT=new Set()
  const widths=new Map()
  for(const end of [0,1]){
   const len=end?b.right:b.left
   if(!len)continue
   const n=Math.ceil(len),ss=[]
   for(let i=0;i<=n;i++){
    const s=end?b.length-len*i/n:len*i/n,[u,v]=at20(b,s)
    let w=height20(b,s)*1.8
    close(u,v,e=>{
     if(e.r===b.r||links63.get(e.r)?.has(b)||e.r.fixed&&e.r.level>=b.r.level)return
     const d=gap(e,u,v)-b.rail
     if(d<3)b.clearT.add(e)
     w=Math.min(w,d-1.6)
    })
    widths.set(s,Math.max(0,w));ss.push(s)
   }
   for(let j=0;j<2;j++){
    ss.reverse()
    for(let i=1;i<ss.length;i++)widths.set(ss[i],Math.min(widths.get(ss[i]),widths.get(ss[i-1])+.65))
   }
  }
  b.widthsT=[...widths].sort((a,b)=>a[0]-b[0])
  b.edges=[...new Set([...b.edges,...widths.keys()])].sort((a,b)=>a-b)
 }
 for(const r of roads){
  if(!r.lowerT)continue
  let length=0
  const p=r.p,parts=[]
  for(let i=1;i<p.length;i++){
   const [u,v]=p[i-1],dx=p[i][0]-u,dy=p[i][1]-v,len=Math.hypot(dx,dy)
   if(!len)continue
   parts.push({u,v,fx:dx/len,fy:dy/len,len,start:length});length+=len
  }
  if(!length)continue
  const b={r,id:r.ext,p,parts,length,tunnelT:true,rail:r.w/2+.5,height:4.5*Math.max(-2,r.lowerT),skids:new Map(),nextT:[]}
  for(const i of [0,p.length-1]){
   const k=key(r.ext,i,p[i]);if(!ends.has(k))ends.set(k,[])
   const a=ends.get(k);a.push(b);b.nextT.push(a)
  }
  bores.push(b);r.fixed=true;r.boreT=b
 }
 for(const b of bores){
  let group=b.group63||new Set([b])
  if(!b.group63)for(const q of group){
   q.group63=group
   for(const a of q.nextT)for(const c of a)if(c.r.lowerT===b.r.lowerT)group.add(c)
  }
  for(const i of [0,1]){
   let run=b.nextT[i].length>1?0:Math.min(28,b.length*.43)
   // Reach full depth before the first surface crossing.
   for(let d=.5;d<run;d+=.5){
    const s=i?b.length-d:d,[u,v]=at20(b,s),p=project19(b,u,v)
    close(u,v,e=>{
     if(e.r.pathT||Math.abs(e.dx*p.e.fy-e.dy*p.e.fx)<.14*Math.sqrt(e.L))return
     if(gap(e,u,v)<.7)run=Math.min(run,Math.max(.5,d-.5))
    })
   }
   b[i?'right':'left']=run
  }
 }
 entrancesU(bores,roads,key);return bores
}
function installV(bores,decks){nearbyT=index(bores);byIdT=new Map(bores.map(b=>[b.id,b]))
 if(deck19?.tunnelT)deck19=byIdT.get(deck19.id)||null
 if(air20?.bank)air20.bank=decks.find(b=>b.id===air20.bank.id)||null
 if(bankT)bankT=decks.find(b=>b.id===bankT.id)||null
}
function widthT(b,s){
 const w=b.widthsT
 if(!w?.length||s<0||s>b.length||s>b.left&&s<b.length-b.right)return 0
 let l=0,h=w.length-1
 while(h-l>1){const m=(l+h)>>1;if(w[m][0]<s)l=m;else h=m}
 return w[l][1]+(w[h][1]-w[l][1])*(s-w[l][0])/(w[h][0]-w[l][0]||1)
}
function protectedT(b,u,v){
 for(const e of b.clearT||[]){
  const x=u-e.u,y=v-e.v,t=Math.max(0,Math.min(1,(x*e.dx+y*e.dy)/e.L))
  if((x-t*e.dx)**2+(y-t*e.dy)**2<(e.w+1.1)**2)return true
 }
 return false
}
function bankHeightT(b,u,v){
 const p=project19(b,u,v),w=widthT(b,p.s),d=Math.abs(p.side)-b.rail
 return w>.15&&d>=-.3&&d<w?height20(b,p.s)*(1-Math.max(0,d)/w):0
}
function gravityT(dt){
 if(!bankT)return
 const p=project19(bankT,x,y),w=widthT(bankT,p.s)
 if(!bankHeightT(bankT,x,y)||deck19||air20){bankT=null;return}
 const a=Math.sign(p.side)*9.81*dt*Math.sin(Math.atan2(height20(bankT,p.s),w))
 vx-=a*p.e.fy;vy+=a*p.e.fx
}
function enterT(nx,ny){
 let best=Infinity,chosen=null
 for(const b of nearbyT(12)){
  const p=project19(b,x,y),q=project19(b,nx,ny)
  if(q.d>b.rail-.2||q.s<0||q.s>b.length)continue
  const dot=Math.abs(q.e.fx*Math.cos(a)+q.e.fy*Math.sin(a))
  if(dot<.58||!(b.left&&p.s<=.05&&q.s>p.s||b.right&&p.s>=b.length-.05&&q.s<p.s))continue
  const score=q.d+4*(1-dot)
  if(score<best){best=score;chosen=b}
 }
 return chosen
}
function tunnelMoveT(b,nx,ny){
 let p=project19(b,nx,ny)
 if(p.s<0||p.s>b.length){
  let next=null,best=Infinity
  for(const q of b.nextT[+(p.s>b.length)]){
   if(q===b)continue
   const t=project19(q,nx,ny)
   if(t.s>=0&&t.s<=q.length&&t.d<q.rail&&t.d<best){best=t.d;next=q}
  }
  if(!next){deck19=null;return [nx,ny]}
  b=deck19=next;p=project19(b,nx,ny)
 }
 const {fx,fy}=p.e,d=a-Math.atan2(fy,fx)
 const limit=Math.max(.1,b.rail-.14-(player.B*Math.abs(Math.cos(d))+player.L*Math.abs(Math.sin(d)))/2)
 const over=p.side-Math.min(limit,Math.max(-limit,p.side)),vn=vy*fx-vx*fy
 if(vn*over>0){vx+=fy*vn*1.1;vy-=fx*vn*1.1;if(Math.abs(vn)>2)race52.hit61(player)}
 return [nx+fy*over,ny-fx*over]
}
function tunnelVisibleT(o){
 return tubePassU?tubeActorU(o):!tubeActorU(o)&&o.z> -1.65
}
let tubePassU=false
// Supplement the original path profiles using the two surveyed straight spans.
const spansU=new Set([284860906,284860911])
function spanU(id,t,p){
 if(!spansU.has(id)||t.bridge!=='yes'||p.length!==2)return
 const [[u,v],[X,Y]]=p,L=Math.hypot(X-u,Y-v),w=+t.width||6
 const r={p,w,level:1,fixed:true,l17:Math.min(u,X)-w,r17:Math.max(u,X)+w,t17:Math.min(v,Y)-w,b17:Math.max(v,Y)+w}
 const b={id:'cycle'+id,p,r,path70:true,source70:id,kind70:'cycleway',rail:w/2+.38,height:4.5,
  length:L,left:3,right:3,span:L-6,profile70:[[0,0],[3,4.5],[L-3,4.5],[L,0]],parts:[{u,v,fx:(X-u)/L,fy:(Y-v)/L,len:L,start:0}],
  edges:Array.from({length:17},(_,i)=>L*i/16),damage:new Map(),skids:new Map(),openings:[],group63:new Set(),spanU:true}
 b.group63.add(b)
 return b
}
function entrancesU(bores,roads,key){
 const tips=new Map()
 for(const b of bores){
  b.mouths=[]
  for(const end of [0,1]){
   if(!(end?b.right:b.left))continue
   const i=end?b.p.length-1:0
   put24(tips,key(b.id,i,b.p[i]),{b,end})
  }
 }
 for(const r of roads){
  if(r.lowerT||r.fixed)continue
  for(const i of [0,r.p.length-1]){
   const [u,v]=r.p[i]
   for(const {b,end} of tips.get(key(r.ext,i,r.p[i]))||[]){
    const e=end?b.parts.at(-1):b.parts[0],pts=[],dir=i?-1:1
    let d=0
    for(let j=i;r.p[j+dir]&&d<29;j+=dir){
     const [a,c]=r.p[j],[m,n]=r.p[j+dir],L=Math.hypot(m-a,n-c)
     if(!L)continue
     const fx=(m-a)/L,fy=(n-c)/L
     if((fx*e.fx+fy*e.fy)*(end?1:-1)<.83)break
     const len=Math.min(L,29-d),N=Math.ceil(len/1.6)
     for(let k=0;k<=N;k++){
      if(k===0&&d)continue
      const s=len*k/N
      pts.push({u:a+fx*s,v:c+fy*s,fx,fy,d:d+s})
     }
     d+=len
    }
    if(d>2&&(!b.mouths[end]||b.mouths[end].d<d))b.mouths[end]={pts,d,R:Math.min(r.w/2,b.rail-.3)}
   }
  }
 }
}
function drawApproachesU(radius){
 g.save();g.lineCap='butt'
 for(const b of nearbyT(radius+35))for(const m of b.mouths||[]){
  if(!m)continue
  const {pts,d,R}=m,P=pts[0]
  if(Math.hypot(P.u-x,P.v-y)>radius+34)continue
  const at=(p,k,l=0)=>[p.u-p.fy*k+p.fx*l,p.v+p.fx*k+p.fy*l]
  for(let i=1;i<pts.length;i++){
   const A=pts[i-1],B=pts[i],h=1-A.d/d,j=1-B.d/d
   const band=(l,r,L,R,c)=>poly([at(A,l),at(A,r),at(B,R),at(B,L)],c)
   band(-R,R,-R,R,'rgba(5,13,22,'+(.44*h*h)+')')
   for(const side of [-1,1]){
    const k=R*side,H=k+side*(.14+1.25*h),J=k+side*(.14+1.25*j)
    band(k,H,k,J,side>0?'#666d70':'#888b87')
    band(k,k+side*.36*h,k,k+side*.36*j,'#343c42')
    line(...at(A,H),...at(B,J),'#c4c6bf',.22)
    line(...at(A,k),...at(B,k),'#232b30',.17)
    if(i%2)line(...at(A,k),...at(A,H),'#42494b',.07)
    if(i%4===1)disc(...at(A,k+side*.12),.108,'#ffce68')
   }
  }
  const pad=(l,r,a,c,col)=>poly([at(P,l,a),at(P,r,a),at(P,r,c),at(P,l,c)],col)
  const small=Math.min(1,d/7)
  for(let i=0;i<12;i++)pad(-R,R,i*.33*small,(i+1)*.33*small,'rgba(1,5,11,'+(.85*(1-i/12))+')')
  if(deck19?.group63===b.group63)continue
  pad(-R-.45,R+.45,-1.65,.16,'#222b31')
  pad(-R-.5,R+.5,-1.65,-.42,'#929995')
  pad(-R-.5,R+.5,-1.65,-1.42,'#d4d7cf')
  for(const side of [-1,1]){
   const k=R*side
   pad(k,k+side*1.35,-1.65,1.05,'#52595b')
   pad(k+side*.22,k+side*1.35,-1.65,.68,'#adb1ac')
   for(let j=0;j<4;j++)line(...at(P,k+side*.08,j*.38-.63),...at(P,k+side*.45,j*.38-.4),j%2?'#ffcd49':'#17191b',.26)
   line(...at(P,k*.72,.12),...at(P,k*.5,.12),'#ffe3ab',.15)
  }
 }
 g.restore()
}
function shadeU(){
 const b=deck19
 if(!b?.tunnelT)return 0
 const s=project19(b,player.x,player.y).s
 const d=Math.min(b.left?s:Infinity,b.right?b.length-s:Infinity)
 const t=Math.max(0,Math.min(1,d/Math.min(9,b.length*.42)))
 return t*t*(3-2*t)*(b.nextT.every(a=>a.length===1)?Math.min(1,.32+b.length/51):1)
}
function tubeActorU(o){
 if(!deck19?.tunnelT||o.z>=0)return false
 const b=o.deck25||o.boreU||o.route?.[0]?.r?.boreT
 return b&&b.group63===deck19.group63
}
function paintT(w,h,z){
 if(!deck19?.tunnelT)return
 const fade=shadeU(),radius=Math.hypot(w,h)/z+60
 g.save()
 g.globalAlpha=fade;g.fillStyle='#020305';g.fillRect(cam.x-radius,cam.y-radius,2*radius,2*radius)
 g.globalAlpha=1;g.lineJoin='round';g.lineCap='butt'
 for(const b of deck19.group63){
  const R=b.rail
  const stroke=(c,width)=>{path(b.p);g.strokeStyle=c;g.lineWidth=width;g.stroke()}
  stroke('#101419',2*R+2.6);stroke('#555958',2*R+1.9);stroke('#262d32',2*R+.5);stroke('#353b3d',2*R-.42)
  for(const e of b.parts){
   const at=(s,k)=>[e.u+s*e.fx-k*e.fy,e.v+s*e.fy+k*e.fx]
   for(const side of [-1,1]){
    for(const [k,c,width] of [[R+.78,'#9b9b8c',.16],[R+.34,'#79796d',.25],[R-.11,'#181f22',.31],[R-.48,'#ede5c9',.12]]){
     line(...at(0,k*side),...at(e.len,k*side),c,width)
    }
    for(let i=(4-e.start%4)%4;i<e.len;i+=4){
     line(...at(i,side*R),...at(i,side*(R+.9)),'#202328',.09)
     disc(...at(i,side*(R-.27)),.064,'#ffca65')
    }
   }
  }
  if(b.r.marked){g.setLineDash([3,5]);stroke('#e6dfc9',.14);g.setLineDash([])}
  g.save()
  const outline=[]
  for(const side of [1,-1]){
   const pts=b.parts.map(e=>at20(b,e.start,side*(R+.93)));pts.push(at20(b,b.length,side*(R+.93)))
   outline.push(...(side>0?pts:pts.reverse()))
  }
  path(outline);g.closePath();g.clip()
  function glow(u,v,r,c){
   const gr=g.createRadialGradient(u,v,0,u,v,r)
   gr.addColorStop(0,c);gr.addColorStop(1,'rgba(255,230,179,0)')
   g.fillStyle=gr;g.fillRect(u-r,v-r,r*2,r*2)
  }
  for(let s=Math.min(5,b.length/2);s<b.length;s+=10){
   const [u,v]=at20(b,s)
   if(Math.hypot(u-x,v-y)>radius)continue
   glow(u,v,R+2,'#ffd89155')
   for(const side of [-1,1]){
    const k=side*(R+.35)
    glow(...at20(b,s,k),2.3,'#ffcc7488')
    line(...at20(b,s-.72,k),...at20(b,s+.72,k),'#fff1c8',.22)
   }
  }
  if(!player.m.horse&&!player.m.bike){
   g.save();g.translate(x,y);g.rotate(a)
   const gr=g.createLinearGradient(1,0,20,0)
   gr.addColorStop(0,'#fff7d544');gr.addColorStop(1,'#fff7d500')
   g.fillStyle=gr;g.beginPath();g.moveTo(1,-.8);g.lineTo(20,-6);g.lineTo(20,6);g.lineTo(1,.8);g.closePath();g.fill();g.restore()
  }
  if(b.left)glow(...b.p[0],Math.min(15,b.length*.45),'#f4fcffcc')
  if(b.right)glow(...b.p.at(-1),Math.min(15,b.length*.45),'#f4fcffcc')
  g.restore()
 }
 g.restore()
}
