const stream99=(()=>{
const basePropsWest=nearProps,baseLanesWest=new Map(lanes),baseClearWest=new Map(clearGrid28)
let propsWest=new Map()
function restoreWest(dest,src){
 dest.clear()
 for(const [k,v] of src)dest.set(k,v.slice())
}
const pastureBase99=pastures.length;const bundled=Object.fromEntries(/*@data packs*/null.map(k=>[k,true])), live=new Map(),chunks=new Map(),fail=new Map(),cache=new Map(),F=Math.floor,
 key=(i,j)=>i+'_'+j, ij=k=>k.split('_').map(Number), home=()=>false,
 has=(u,v)=>home(F(u/500),F(v/500))||chunks.has(key(F(u/500),F(v/500))),
 geo=(u,v)=>[(51.1835+(7500-v)/111250).toFixed(6),(2.842+(u-7500)/69900).toFixed(6)],
 original=[roads.length,fields.length,waterways.length,missingCatalog71.length,nodes24.length,edges24.length],
 look=[nearRoads,nearFields,nearWater], joins=new Map(),basePoints=new Set(),point=p=>p.map(q=>Math.round(q*2)).join(',')
roads.forEach((r,i)=>r.p.forEach((p,j)=>{if(true){basePoints.add(point(p));if(base40.graph[i])joins.set(point(p),base40.graph[i][6][j])}}))
for(const k of ["0_20", "4_20", "4_16", "0_24", "20_4", "16_8", "12_12", "8_12", "20_8", "24_4", "24_8", "16_4", "20_24", "16_24", "12_16", "8_16", "8_20", "8_24", "12_24", "16_20", "12_8", "24_0", "20_16", "12_20", "16_16", "24_24", "20_12", "24_16", "24_20", "4_24", "0_16", "24_12", "16_12", "20_20", "4_12", "8_8", "20_0", "4_8", "12_0", "12_4", "16_0"])bundled[k]=true;let cx=15,cy=21,busy='',limit=64,root='',allowed=new Set(),hits=0,tries=0,bytes=0,lastBytes=0,largest=0,nDown=0,ms=0,proc=0,notice='',disk,edge=0
const storage=(op,k,v)=>new Promise((resolve,reject)=>{
 const tx=disk.transaction('packs',op==='get'||op==='getAll'?'readonly':'readwrite'),s=tx.objectStore('packs'),q=op==='put'?s.put(v,k):k===undefined?s[op]():s[op](k)
 tx.oncomplete=()=>resolve(q.result);tx.onabort=()=>reject(tx.error)
})
const used=()=>[...cache.values()].reduce((s,q)=>s+q.size,0)
async function trim(){for(const q of [...cache.values()].sort((a,b)=>a.t-b.t)){if(used()<=limit*1048576)break;await storage('delete',q.id);cache.delete(q.id)}}
const init=Promise.resolve()
function save(){try{localStorage.ss99=JSON.stringify({root,limit,ids:[...allowed]})}catch{notice='Settings temporary'}}
function rect(p){let l=Infinity,r=-Infinity,t=l,b=r;for(const [u,v] of p){l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v)}return [l,t,r,b]}
function makeRegionalBridges(roads,rows,links63){
const bridges19 = [],
  ends19 = new Map()
for (const [idx, id, level, kind] of rows) {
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
    height: Math.min(6.5, 1.8 + length * .065)+Math.min(2,r.level-1)*4.5,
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
          if (r === b.r || r.lowerT || (r.level || 0) >= b.r.level) continue;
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
 const h=Math.min([...group][0].height,Math.max(2.6+Math.min(2,[...group][0].r.level-1)*4.5,Math.min(...runs)*.215))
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

return bridges19}
const [relations,relationKeys]=/*@data relations*/null
const [shore,seaPacks]=/*@data coastline*/null
for(let n=1;n<shore.length;n++){
 const [a,b]=shore[n-1],[c,d]=shore[n]
 for(let i=F(Math.min(a,c)/100)-2;i<=F(Math.max(a,c)/100)+2;i++)
 for(let j=F(Math.min(b,d)/100)-2;j<=F(Math.max(b,d)/100)+2;j++){
  
  ;(coast30[i*512+j]??=[]).push([a,b,c,d])
 }
}
const rules=window.streetSceneryRules
if(!rules){alert('Extract scenery.js beside index.html and reopen the game.');throw Error('Missing scenery.js')}
soccer77.length=playground79.length=boules81.length=eq97.length=cyclePaths86.length=0;for(const k of Object.keys(parkedCells73))delete parkedCells73[k];
const initial=new Map([eq97,soccer77,playground79,boules81,cyclePaths86,industryFields65,base40.mappedJunctions,bridges19].map(q=>[q,q.length]))
const nativeBins=new Map([signalBins40,shrubGrid69,yards66].map(m=>[m,new Map(m)]))
const originalPark={...parkedCells73},dynamicPark=new Set(),origProps=nearProps
let taxiPlaces=[]
let surfaceWest=()=>[],statsWest={},exampleWest={},lastRoads=[],oldDecks=[],assetCount=0
function drawWest(cemeteriesOnly=false,parkingMask=false){
 for(const f of surfaceWest(85)){
  if(f.bikeRack||!!f.cemetery100!==cemeteriesOnly||parkingMask&&!f.parkingLot)continue
  if(f.l>x+53||f.r<x-53||f.u>y+53||f.b<y-53)continue
  g.save();g.beginPath()
  for(const ring of [f.p,...f.holes]){
   g.moveTo(...ring[0]);for(let i=1;i<ring.length;i++)g.lineTo(...ring[i]);if(f.closed)g.closePath()
  }
  if(parkingMask)g.fill('evenodd')
  else f.draw(g,f)
  g.restore()
 }
}
window.drawWest=drawWest
function* sceneryV(staged,extra){
 const {live,chunks,scenery,addProp,waterways}=staged,S=0,lanes=new Map(),clearGrid28=new Map()
 const has=(u,v)=>chunks.has(key(F(u/500),F(v/500)))
 let workV=0
 const urban24=new Map(base40.urban),pedHouses40=new Map(base40.urban),signalBins40=new Map(),shrubGrid69=new Map(),graveV=new Map(),cyclePaths86=[],playground79=[],eq97=[],soccer77=[],boules81=[],junctionV=base40.mappedJunctions.slice(0,initial.get(base40.mappedJunctions)),dynamicPark=new Set(),parkedCells73={},cratesV=[]
 restoreWest(lanes,baseLanesWest);restoreWest(clearGrid28,baseClearWest)
 for(let i=0;i<extra.length;i+=64){yield;streetLotsWest(extra.slice(i,i+64).filter(r=>!r.lowerT),lanes)}
 for(const r of extra){if(!(++workV%64))yield;if(!r.lowerT)register28(r.p,r.w*.5,false,clearGrid28,groundStreet28(r))}
 for(const w of waterways.slice(S))register28(w.p,w.w*.5,true,clearGrid28)
 for(const r of extra){
 if(!(++workV%32))yield;
 if(r.lowerT||r.w<5||r.w>10)continue
 let dist=10+16*rnd(r.ext),side=rnd(r.ext+1)>.5?1:-1
 for(let i=1;i<r.p.length;i++){
 const [u,v]=r.p[i-1],[a,b]=r.p[i],dx=a-u,dy=b-v,L=Math.hypot(dx,dy)
 if(!L)continue
 for(;dist<L;dist+=32){
 const offset=side*(r.w/2+.52),U=u+(dx*dist-dy*offset)/L,V=v+(dy*dist+dx*offset)/L
 side=-side
 if(!has(U,V))continue
 const tile=chunks.get(key(F(U/500),F(V/500)))
 if(!tile||!tile.b.length)continue
 if(!tile.boundsWest)tile.boundsWest=tile.b.map(q=>rect(q[1]))
 if(tile.boundsWest.some(([l,t,r,b],n)=>U>=l&&U<=r&&V>=t&&V<=b&&inside(tile.b[n][1],U,V)))continue
 let valid=true
 for(const e of clearGrid28.get((U>>6)*512+(V>>6))||[]){
 const X=U-e.u,Y=V-e.v,t=Math.max(0,Math.min(1,(X*e.dx+Y*e.dy)/e.L))
 if((X-t*e.dx)**2+(Y-t*e.dy)**2<(e.r+.3)**2){valid=false;break}
 }
 if(valid)addProp(U,V,0,Math.atan2(dy,dx)+side*Math.PI/2)
 }
 dist-=L
 }
 }
 const spansLocalU=[],pathsT=[],segments=new Map(),cemeteryPaths=new Map(),cemeteryAreas=new Map(),cemeteryOutlines=new Set(),buildingsWest=new Map(),lookup=new Map(),terrain=[],crossings=[...crossingItems40],signals=[...signalApproaches40],places=[],shops=[...storeSites40],pumps=[...fuelSites40],bridgeRows=[]
 const bucket=(u,v)=>F(u/32)+','+F(v/32)
 function bin(m,l,t,r,b,o){
  for(let i=F(l/32);i<=F(r/32);i++)for(let j=F(t/32);j<=F(b/32);j++)put24(m,i+','+j,o)
 }
 for(const [i,r] of extra.entries()){if(!(++workV%64))yield;
  lookup.set(r.ext,i);
  for(let j=1;j<r.p.length;j++){
   const [u,v]=r.p[j-1],[a,b]=r.p[j],dx=a-u,dy=b-v,L=dx*dx+dy*dy
   if(L)bin(segments,Math.min(u,a)-15,Math.min(v,b)-15,Math.max(u,a)+15,Math.max(v,b)+15,{u,v,dx,dy,L,w:r.w,a:Math.atan2(dy,dx),aisle:r.aisle,walkway:sidewalkRoad28(r),raised:r.lowerT||r.bridgeR||r.hiddenQ||r.layerQ!=='0'})
  }
 }
 function nearest(X,Y){
  let out=null,best=225
  for(const e of segments.get(bucket(X,Y))||[]){
   const t=Math.max(0,Math.min(1,((X-e.u)*e.dx+(Y-e.v)*e.dy)/e.L)),U=e.u+t*e.dx,V=e.v+t*e.dy,d=(U-X)**2+(V-Y)**2
   if(d<best){best=d;out={U,V,d,a:e.a,w:e.w}}
  }
  return out
 }
 function building(X,Y){return buildingsWest.get(bucket(X,Y))?.find(o=>inside(o.p,X,Y))}
 const seen=new Set(),candidates=[],matched=new Set()
 const statsWest={},exampleWest={}
 for(const [name] of rules)statsWest[name]=[0,0]
 function visit(id,t,p,holes=[],uid=id){
  if(seen.has(uid))return;seen.add(uid)
  if(p.length&&postOfficeTags(t)){
   const [l,u,r,b]=rect(p),X=(l+r)/2,Y=(u+b)/2
   const uid=t.building?id+10000000:building(X,Y)?.id
   shops.push({postal:true,dedicated:!!t.building,q:[X,Y,'bpost',uid,id],p:[[X,Y]]})
  }
  if(p.length&&(t.amenity||t.tourism||t.building==='church'||t.building==='hospital')){
   const kind=({restaurant:1,cafe:1,bar:1,place_of_worship:3,hospital:6,library:7,townhall:7,school:7,theatre:7})[t.amenity]??
    ({hotel:4,attraction:4,museum:4})[t.tourism]??({church:3,hospital:6})[t.building]
   if(Number.isInteger(kind)){
    const [l,u,r,b]=rect(p)
    places.push({x:(l+r)/2,y:(u+b)/2,kind,name:t.name||t.amenity?.replaceAll('_',' ')||t.tourism||t.building})
   }
  }
  if(t.building&&p.length>3){
   const [l,u,r,b]=rect(p),X=(l+r)/2,Y=(u+b)/2
   if(!home(F(X/500),F(Y/500))){
    bin(buildingsWest,l,u,r,b,{id:id+10000000,p})
    if(!['garage','shed','garages','roof'].includes(t.building)){
     const k=cell24(X,Y),n=(urban24.get(k)||0)+1;urban24.set(k,n);pedHouses40.set(k,n)
    }
   }
  }
  const walking=['footway','path','pedestrian','steps','cycleway','bridleway'].includes(t.highway);
  if(p.length>3&&(t.amenity==='parking'||walking&&t.area==='yes')){
   const [l,u,r,b]=rect(p);bin(cemeteryAreas,l,u,r,b,{p})
  }
  if(walking&&p.length>1){
   const span=spanU(id,t,p);if(span)spansLocalU.push(span)
   
   for(let j=1;j<p.length;j++){
    const [u,v]=p[j-1],[a,b]=p[j],dx=a-u,dy=b-v,L=dx*dx+dy*dy;
    if(L)bin(cemeteryPaths,Math.min(u,a)-3,Math.min(v,b)-3,Math.max(u,a)+3,Math.max(v,b)+3,{u,v,dx,dy,L,w:Math.min(5,Math.max(1.2,parseFloat(t.width)||1.75))})
   }
  }
  if(lookup.has(id)&&t.bridge&&t.bridge!=='no')bridgeRows.push([lookup.get(id),id,Number(t.layer)||1,1])
  for(const [name,test,build] of rules){
   if(!test(t))continue
   const [l,u,r,b]=rect(p),X=(l+r)/2,Y=(u+b)/2
   const closed=p.length>3&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1]
   let a=0,max=0
   for(let j=1;j<p.length;j++){
    const dx=p[j][0]-p[j-1][0],dy=p[j][1]-p[j-1][1],d=dx*dx+dy*dy
    if(d>max){max=d;a=Math.atan2(dy,dx)}
   }
   let L=0,B=0
   const c=Math.cos(a),s=Math.sin(a)
   for(const [x,y] of p){L=Math.max(L,Math.abs((x-X)*c+(y-Y)*s));B=Math.max(B,Math.abs((y-Y)*c-(x-X)*s))}
   if(B>L){[B,L]=[L,B];a+=Math.PI/2}
   const at=(i,j)=>[X+i*Math.cos(a)-j*Math.sin(a),Y+i*Math.sin(a)+j*Math.cos(a)]
   const contains=(x,y)=>inside(p,x,y)&&!holes.some(h=>inside(h,x,y))
   candidates.push([name,build,{id,t,p,holes,uid,closed,l,u,r,b,X,Y,a,L,B,at,contains,local:home(F(X/500),F(Y/500))}])
   statsWest[name][0]++
  }
 }
 for(const [key,rows] of live){
  for(const [id,t,p] of rows){if(!(++workV%96))yield;visit(id,t,p)}
  for(const n of relationKeys[key]||[]){const [id,t,p,h]=relations[n];visit(20000000000+id,t,p,h,'r'+n)}
 }
 const levelR=new Set(),railListR=[]
 for(const rows of live.values())for(const [id,t,p] of rows){if(!(++workV%256))yield;
  if(id<0&&['level_crossing','crossing','tram_level_crossing'].includes(t.railway))levelR.add(p[0].join(','))
 }
 for(const r of extra)if(!r.hiddenQ&&r.layerQ==='0'&&!r.bridgeR)for(const p of r.p)levelR.add(p.join(','))
 // Reserve mapped stalls before filling the larger parking areas.
 const parkingProps=new Map()
 for(const [[u,v],r] of scenery){
   if(!(++workV%256))yield
   bin(parkingProps,u-4,v-4,u+4,v+4,{x:u,y:v,L:r ? .98 : .56,B:r ? .98 : .56,a:0})
 }
 const baskets=[]
 const spaces=new Map(),spacePaint=[],spaceCars=new Map()
 function parkCar(X,Y,a,model,color){
   const k=F(X/64)+','+F(Y/64)
   if(!dynamicPark.has(k)){dynamicPark.add(k);parkedCells73[k]=[...(originalPark[k]||[])]}
   parkedCells73[k].push([X,Y,a,model,color])
 }
 function reserve(grid,box){
   const d=Math.hypot(box.L,box.B)/2+4
   bin(grid,box.x-d,box.y-d,box.x+d,box.y+d,box)
 }
 function spaceBlocks(X,Y){
   const result=new Set()
   for(let i=F((X-10)/32);i<=F((X+10)/32);i++)for(let j=F((Y-10)/32);j<=F((Y+10)/32);j++)
    for(const o of buildingsWest.get(i+','+j)||[])result.add(o.p)
   return [...result]
 }
 function clearSpace(box,blocks,keepWalk=false){
   if(wall24(box,blocks))return false
   for(const e of segments.get(bucket(box.x,box.y))||[]){
     if(!e.raised&&overlap24(box,{x:e.u+e.dx/2,y:e.v+e.dy/2,a:e.a,L:Math.sqrt(e.L),B:e.w+(keepWalk&&e.walkway&&!e.aisle?4.4:0)}))return false
   }
   return true
 }
 function pointSpace(f,blocks){
   const {t}=f
   let [X,Y]=f.p[0]
   let angle,best=12,road=false,side=0
   function edge(u,v,dx,dy,w){
     const L=dx*dx+dy*dy
     if(L<1)return
     const k=Math.max(0,Math.min(1,((X-u)*dx+(Y-v)*dy)/L))
     const gap=Math.hypot(X-u-k*dx,Y-v-k*dy)-w/2
     if(gap<best){
       best=gap;angle=Math.atan2(dy,dx);road=w>0
       side=Math.sign((Y-v)*dx-(X-u)*dy)
     }
   }
   for(const e of segments.get(bucket(X,Y))||[])if(!e.raised)edge(e.u,e.v,e.dx,e.dy,e.w)
   for(const p of blocks)for(let i=1;i<p.length;i++){
     const [u,v]=p[i-1]
     edge(u,v,p[i][0]-u,p[i][1]-v,0)
   }
   if(angle===undefined)return
   const L=parseFloat(t['parking_space:length'])||5.3,B=parseFloat(t['parking_space:width'])||2.6
   if(L<3||L>9||B<1.6||B>5)return
   const cross=t.orientation==='perpendicular'||(!t.orientation&&best>L/2&&(!road||best<6))
   const a=angle+(cross?Math.PI/2:t.orientation==='diagonal'?Math.PI/4:0)
   // Road widths are often estimated. Snap a kerbside point out of the
   // carriageway on its mapped side, never across it or past another bay.
   if(road&&a===angle&&side&&best<B/2+.25){
     const shift=B/2+.25-best
     if(shift>3.5)return
     X-=side*Math.sin(a)*shift;Y+=side*Math.cos(a)*shift
   }
   const box={x:X,y:Y,L,B,a}
   if(!clearSpace(box,blocks)||(spaces.get(bucket(X,Y))||[]).some(b=>overlap24(box,b)))return
   const c=Math.cos(a),s=Math.sin(a),at=(i,j)=>[X+i*c-j*s,Y+i*s+j*c]
   const p=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>at(i*L/2,j*B/2))
   const [l,u,r,b]=rect(p)
   return {...f,X,Y,p,l,u,r,b,closed:true,L:L/2,B:B/2,a,at,contains:(x,y)=>inside(p,x,y)}
 }
 const greenPlants=new Map()
 function plantGreen(f){
   // Try several positions per plant so paths and irregular edges stay clear.
   const target=Math.min(80,Math.ceil(f.L*f.B/40))
   let placed=0
   for(let i=0;i<target*6&&placed<target;i++){
     const [X,Y]=f.at((rnd(f.id+i*71)-.5)*2*f.L,(rnd(f.id+i*13+2)-.5)*2*f.B)
     const tree=target>1&&placed%3===0,r=tree?1.8+rnd(X)*1.1:.65+rnd(Y)*.6
     const cell=bucket(X,Y)
     if(!has(X,Y)||!f.contains(X,Y)||building(X,Y))continue
     if(![-1,1].every(d=>f.contains(X+d*r,Y)&&f.contains(X,Y+d*r)))continue
     if(cemeteryAreas.get(cell)?.some(q=>inside(q.p,X,Y)))continue
     if(cemeteryPaths.get(cell)?.some(e=>onStroke13(X-e.u,Y-e.v,e.dx,e.dy,e.w/2+r)))continue
     if(spaces.get(cell)?.some(b=>overlap24(b,{x:X,y:Y,a:0,L:2*r,B:2*r})))continue
     const e=nearest(X,Y)
     if(e&&e.d<(e.w/2+r+.7)**2)continue
     if(greenPlants.get(cell)?.some(q=>Math.hypot(X-q.X,Y-q.Y)<r+q.r+1))continue
     bin(greenPlants,X-7,Y-7,X+7,Y+7,{X,Y,r})
     if(tree)addProp(X,Y,r,rnd(Y)*6)
     else put24(shrubGrid69,F(X/16)*1024+F(Y/16),[[X,Y],r,rnd(X)*6,0])
     placed++
   }
 }
 const tools={
  farmyard(f){
   if(!f.closed)return false
   tools.decorate({...f,farmyard:true},farmyards.ground)
  },
  decorate(f,draw){terrain.push({...f,draw})},
  cemetery(f){
   if(!f.closed)return false;
   // A tagged multipolygon and its tagged outer way can describe the same site.
   const signature=[f.l,f.u,f.r,f.b].map(n=>Math.round(n*10)).join(':');
   if(cemeteryOutlines.has(signature))return false;
   cemeteryOutlines.add(signature);
   const layout=cemeteryLayout100(f,(X,Y)=>{
    if(building(X,Y)||cemeteryAreas.get(bucket(X,Y))?.some(q=>inside(q.p,X,Y)))return false;
    const e=nearest(X,Y);if(e&&e.d<(e.w/2+.4)**2)return false;
    for(const e of cemeteryPaths.get(bucket(X,Y))||[]){
     const t=Math.max(0,Math.min(1,((X-e.u)*e.dx+(Y-e.v)*e.dy)/e.L));
     if((X-e.u-t*e.dx)**2+(Y-e.v-t*e.dy)**2<(e.w/2+.35)**2)return false;
    }
    return true;
   },graveV);
   tools.decorate({...f,cemetery100:true},(g,f)=>cemeteryGround100(g,f,layout));
   return true;
  },
  crossing(f){
   if(f.local||f.t.crossing==='unmarked'||f.t['crossing:markings']==='no')return false
   const e=nearest(f.X,f.Y)
   if(!e||e.d>49||crossings.some(o=>Math.abs(o.q[0]-e.U)<3&&Math.abs(o.q[1]-e.V)<3))return false
   crossings.push({p:[[e.U,e.V]],q:[e.U,e.V,e.a,e.w,f.id,false]})
  },
  signal(f){
   if(f.local)return false
   const e=nearest(f.X,f.Y);if(!e||e.d>64)return false
   const jid=junctionV.push([e.U,e.V,e.a,Math.abs(f.id)])-1
   for(const a of [e.a,e.a+Math.PI]){
    const c=Math.cos(a),s=Math.sin(a),X=e.U+4*c,Y=e.V+4*s
    const o={p:[[X,Y]],q:[X,Y,a,e.w,jid,0],stopX:X,stopY:Y,postX:X+s*(e.w/2+.7),postY:Y-c*(e.w/2+.7)}
    signals.push(o);put24(signalBins40,F(X/100)+','+F(Y/100),o)
   }
  },
  cycle(f){
   const t=f.t
   if(f.local||f.id<0||t.area==='yes'||t.bicycle==='no'||t.access==='private'||t.tunnel&&t.tunnel!=='no')return false
   const dir=t['oneway:bicycle']||t.oneway
   cyclePaths86.push([f.id,surfaceR(f.id,t,f.p,null,false).w,f.p,dir==='yes'||dir==='1'?1:dir==='-1'?-1:0])
  },
  restaurant(f){
   const {X,Y,t,id}=f
   if(t.level&&+t.level!==0||t.location==='underground')return false
   const uid=t.building?id+10000000:building(X,Y)?.id
   const name=String(t.name||t.brand||'Restaurant').replaceAll('_',' ').trim()
   shops.push({restaurant:true,q:[X,Y,name,uid,id],p:[[X,Y]]})
  },
  store(f){
   const X=f.X,Y=f.Y,t=f.t
   if(t.amenity==='fuel')return false
   if(shops.some(o=>Math.hypot(X-o.q[0],Y-o.q[1])<5))return false
   const id=f.local?null:building(X,Y)?.id
   const name=String(t.brand||t.name||t.shop).replaceAll('_',' ').toUpperCase().slice(0,26)
   shops.push({q:[X,Y,name,id,f.id],p:[[X,Y]]})
  },
  fuel(f){
   if(pumps.some(o=>Math.hypot(f.X-o.q[0],f.Y-o.q[1])<24))return false
   pumps.push({p:[[f.X,f.Y]],q:[f.X,f.Y,(f.t.brand||f.t.name||'FUEL').slice(0,20),f.id]})
  },
  play(f){
   if(playground79.some(q=>q[0]===f.id||Math.hypot(q[1]-f.X,q[2]-f.Y)<5))return false
   const {X,Y,a}=f,items=[]
   const p=f.closed?f.p:[[X-4,Y-4],[X+4,Y-4],[X+4,Y+4],[X-4,Y+4],[X-4,Y-4]]
   const L=f.closed?f.L:4,B=f.closed?f.B:4
   for(let j=0;j<90&&items.length<Math.min(10,1+L*B/32);j++){
    const [u,v]=j?f.at((rnd(f.id+j*3)-.5)*2*L,(rnd(f.id+j*7)-.5)*2*B):[X,Y]
    if(![[2,0],[-2,0],[0,2],[0,-2]].every(([dx,dy])=>inside(p,u+dx,v+dy))||items.some(e=>Math.hypot(e[1]-u,e[2]-v)<5)||building(u,v)||f.holes.some(h=>inside(h,u,v)))continue
    items.push(Object.assign([['slide','swing','bench','seesaw','round','net','spring','bin','bench','swing'][items.length],u,v,1.9,a],{west:true}))
   }
   if(!items.length)return false
   playground79.push(Object.assign([f.id,X,Y,a,L,B,p,items,f.t.surface||'sand'],{west:true}))
  },
  riding(f){
   if(!f.closed||f.local||f.L>160||f.B<6)return false
   eq97.push(makeRiding([f.p,[f.l,f.u,f.r,f.b],4*f.L*f.B],f.id))
  },
  pitch(f){
   if(f.t.sport==='equestrian'||!f.closed||f.B<1||soccer77.some(q=>q[0]===f.id)||boules81.some(q=>q[0]===f.id))return false
   const {id,X,Y,a,L,B,p,t}=f
   if(t.sport==='soccer'&&L>10&&B>5){soccer77.push(Object.assign([id,X,Y,a,L*.96,B*.96,p],{west:true}));return}
   if(t.sport==='boules'){
    const items=[]
    for(let i=1;i<p.length;i++){
     const [x,y]=p[i-1],dx=p[i][0]-x,dy=p[i][1]-y,n=Math.ceil(Math.hypot(dx,dy)/1.8)
     for(let j=0;j<n;j++)items.push(Object.assign(['border',x+dx*(j+.5)/n,y+dy*(j+.5)/n,.88,Math.atan2(dy,dx)],{west:true}))
    }
    boules81.push([id,X,Y,a,L,B,p,items]);return
   }
   tools.decorate(f,g=>{
    g.fillStyle=t.sport==='tennis'?'#af6647':t.sport==='basketball'?'#61848a':'#569661';g.fill('evenodd');g.clip('evenodd')
    g.translate(X,Y);g.rotate(a);g.strokeStyle='#f6f1d8';g.lineWidth=.14;g.strokeRect(-L+.6,-B+.6,2*L-1.2,2*B-1.2)
    g.beginPath();g.moveTo(0,-B+.6);g.lineTo(0,B-.6);g.stroke()
    if(t.sport==='tennis')g.strokeRect(-L*.53,-B*.7,L*1.06,1.4*B)
    else{g.beginPath();g.arc(0,0,B*.3,0,Math.PI*2);g.stroke()}
   })
  },
  wasteBasket(f){
   const [u,v]=f.id<0?f.p[0]:[f.X,f.Y]
   baskets.push({u,v,id:f.uid,p:[[u,v]],a:nearest(u,v)?.a??rnd(f.id)*Math.PI})
  },
  bikeParking(f){
   const rack=makeBikeRack(f)
   if(!rack)return false
   terrain.push({...f,bikeRack:rack})
  },
  parkingSpace(f){
   const {t}=f
   if(t.building||t.indoor==='yes'||+t.layer||+t.level||t.location==='underground'||['underground','multi-storey','rooftop'].includes(t.parking))return false
   const blocks=spaceBlocks(f.X,f.Y)
   if(!f.closed){
     if(f.id>=0)return false
     f=pointSpace(f,blocks)
     if(!f)return false
   }
   const {X,Y}=f,length=2*f.L,width=2*f.B
   if(width<1||length<2)return false
   const count=Math.max(1,Math.min(30,parseInt(t.capacity,10)||1))
   // Divide along the long edge for a row of bays, or across a short
   // shared frontage when two side-by-side cars fit the original length.
   const across=count>1&&width/count>=2.15&&length<=7&&Math.abs(width/count-2.6)<Math.abs(length/count-2.6)
   const span=(across?width:length)/count,depth=across?length:width
   const dividers=[]
   reserve(spaces,{x:X,y:Y,a:f.a,L:length,B:width})
   for(let i=0;i<count;i++){
     const d=(i-(count-1)/2)*span
     if(i&&span>=2)dividers.push(across?[f.at(-f.L,d-span/2),f.at(f.L,d-span/2)]:[f.at(d-span/2,-f.B),f.at(d-span/2,f.B)])
     const [x,y]=across?f.at(0,d):f.at(d,0)
     if(Math.max(span,depth)>8||Math.min(span,depth)>4.8||rnd(x*13+y*7)>.53)continue
     const alongLength=across?depth>=span:span>=depth
     const a=f.a+(alongLength?0:Math.PI/2)
     const c=Math.cos(a),s=Math.sin(a)
     for(let model=F(rnd(x-y)*4);model>=0;model--){
       const box={x,y,a,L:fleet[model].L+.28,B:fleet[model].B+.28}
       if(![-.5,.5].every(i=>[-.5,.5].every(j=>f.contains(x+c*i*box.L-s*j*box.B,y+s*i*box.L+c*j*box.B))))continue
       if(!clearSpace(box,blocks)||(spaceCars.get(bucket(x,y))||[]).some(b=>overlap24(b,box)))continue
       reserve(spaceCars,box)
       parkCar(x,y,a+(rnd(x)>.5?Math.PI:0),model,F(rnd(y)*fleet[model].paint.length))
       break
     }
   }
   spacePaint.push({...f,parkingLot:true,draw(g){
     g.fillStyle=asphalt64();g.fill('evenodd');g.clip('evenodd')
     g.strokeStyle='#f2f1e6';g.lineWidth=.16;g.stroke()
     for(const [a,b] of dividers)line(...a,...b,'#f2f1e6',.1)
   }})
  },
  parking(f){
   if(f.local||!f.closed||['underground','multi-storey','rooftop'].includes(f.t.parking)||f.t.building||f.B<2.3)return false
   const bays=[]
   function bay(X,Y,a,seed){
     const box={x:X,y:Y,a,L:4.8,B:2.65},k=bucket(X,Y)
     const c=Math.cos(a),s=Math.sin(a)
     for(const i of [-2.4,0,2.4])for(const j of [-1.325,0,1.325]){
       if(!f.contains(X+i*c-j*s,Y+i*s+j*c))return
     }
     if(spaces.get(k)?.some(b=>overlap24(b,box))||parkingProps.get(k)?.some(b=>overlap24(b,box)))return
     if(!clearSpace(box,spaceBlocks(X,Y),true))return
     for(const e of cemeteryPaths.get(k)||[]){
       if(overlap24(box,{x:e.u+e.dx/2,y:e.v+e.dy/2,L:Math.sqrt(e.L),B:e.w,a:Math.atan2(e.dy,e.dx)}))return
     }
     reserve(spaces,box)
     bays.push([X,Y,a])
     if(rnd(seed)>.55)return
     const model=F(rnd(X*7+Y)*3)
     parkCar(X,Y,a+(rnd(X)>.5?Math.PI:0),model,F(rnd(X+Y)*fleet[model].paint.length))
   }
   // Anchor rows to internal access aisles, even when the lot outline
   // steps in and out. Reserve explicit spaces before generating any bays.
   const aisles=new Set()
   for(let i=F(f.l/32);i<=F(f.r/32);i++)for(let j=F(f.u/32);j<=F(f.b/32);j++){
     for(const e of segments.get(i+','+j)||[])if(e.aisle&&!e.raised)aisles.add(e)
   }
   for(const e of aisles){
     const length=Math.sqrt(e.L),c=e.dx/length,s=e.dy/length
     const mid=(f.X-e.u)*c+(f.Y-e.v)*s,radius=Math.hypot(f.L,f.B)
     const start=Math.max(0,mid-radius),end=Math.min(length,mid+radius)
     for(let d=1.4+Math.ceil(start/2.7)*2.7;d<=end-1.3&&bays.length<150;d+=2.7){
       const u=e.u+c*d,v=e.v+s*d
       if(!f.contains(u,v))continue
       for(const side of [-1,1]){
         const offset=side*(e.w/2+2.53)
         bay(u-s*offset,v+c*offset,e.a+side*Math.PI/2,f.id+d*19+side*7+e.u)
       }
     }
   }
   // Retain the original grid for open lots and deeper sections beyond an aisle.
   for(let j=-f.B+2.7;j<=f.B-2.2&&bays.length<150;j+=10.8)for(let i=-f.L+1.6;i<=f.L-1.2&&bays.length<150;i+=2.75){
     const [X,Y]=f.at(i,j),e=nearest(X,Y)
     if(e&&e.d<(e.w/2+2.6)**2)continue
     bay(X,Y,f.a+Math.PI/2,f.id+i*19+j*8)
   }
   if(!bays.length&&!spaces.get(bucket(f.X,f.Y))?.some(b=>f.contains(b.x,b.y)))return false
   tools.decorate({...f,parkingLot:true},g=>{
    g.fillStyle=asphalt64();g.fill('evenodd');g.clip('evenodd')
    g.lineWidth=.11;g.strokeStyle='#e7e4d6'
    for(const [x,y,a] of bays){g.save();g.translate(x,y);g.rotate(a);g.strokeRect(-2.4,-1.325,4.8,2.65);g.restore()}
   })
  },
  green(f){
   if(!f.closed||f.B<2)return false
   if(f.t.landuse==='village_green')return plantGreen(f)
   const dense=f.t.natural==='wood'||f.t.landuse==='forest'
   const n=Math.min(300,Math.ceil(f.L*f.B/(dense?15:55)))
   for(let i=0;i<n;i++){
    const [X,Y]=f.at((rnd(f.id+i*71)-.5)*2*f.L,(rnd(f.id+i*13+2)-.5)*2*f.B)
    if(!f.contains(X,Y)||building(X,Y))continue
    const e=nearest(X,Y);if(e&&e.d<(e.w/2+3)**2)continue
    if(i%3&&!f.local){const q=[[X,Y],1.6+rnd(X)*1.8,rnd(Y)*6];q.p=[q[0]];scenery.push(q)}
    else if(!f.local)put24(shrubGrid69,F(X/16)*1024+F(Y/16),[[X,Y],.6+rnd(Y),rnd(X)*6,0])
   }
   if(f.local)return false
  },
  industry(f){
   if(!f.closed||f.local)return false
   for(let j=0;j<Math.min(100,f.L*f.B/350);j++){
    const [X,Y]=f.at((rnd(j+f.id)-.5)*2*f.L,(rnd(j*17+f.id+2)-.5)*2*f.B)
    if(!f.contains(X,Y)||building(X,Y)||nearest(X,Y))continue
    cratesV.push([['crate',X,Y,f.a,2],f.id*1000+j])
   }
  },
  rail(f){
   if(f.id<0||f.t.tunnel&&f.t.tunnel!=='no'||f.p.length<2||f.t.location==='underground')return false
   const deckR=!!f.t.bridge&&f.t.bridge!=='no'||!f.t.bridge&&Number(f.t.layer)>0
   const atGradeR=!deckR&&(!f.t.layer||f.t.layer==='0')?f.p.filter(p=>levelR.has(p.join(','))):[]
   const streetRail=f.t.railway==='tram'&&(!f.t.layer||f.t.layer==='0')
   railListR.push({...f,deckR,atGradeR,streetRail})
   if(!deckR)tools.decorate(f,()=>railPaintR(f))
  },
  beach(f){if(!f.closed||f.local)return false;if(f.holes.length)tools.decorate(f,g=>{g.fillStyle=sand30();g.fill('evenodd')})}
 }
 // Prefer multipolygons with their holes over an identically tagged outer way.
 const cemeteryCandidates=candidates.filter(q=>q[0]==='Cemeteries').sort((a,b)=>b[2].holes.length-a[2].holes.length||String(a[2].uid).localeCompare(String(b[2].uid)));
 const stalls=candidates.filter(q=>q[0]==='Parking spaces').sort((a,b)=>Number(b[2].closed)-Number(a[2].closed))
 for(const [name,build,f] of cemeteryCandidates.concat(stalls,candidates.filter(q=>q[0]!=='Cemeteries'&&q[0]!=='Parking spaces'))){
  if(!(++workV%12))yield; if(build(f,tools)!==false){
   statsWest[name][1]++;if(name!=='Greenery'&&name!=='Industry')matched.add(name==='Parking spaces'||name==='Restaurants'||name==='Waste baskets'?Math.abs(f.id):f.id)
   const d=Math.hypot(f.X-x,f.Y-y)
   if(!exampleWest[name]||exampleWest[name].d>d)exampleWest[name]={d,X:f.X,Y:f.Y,id:f.id}
  }
 }
 for(const f of spacePaint)terrain.push(f)
 return {places,spansLocalU,terrain,baskets,crossings,signals,shops,pumps,bridgeRows,matched,railListR,statsWest,exampleWest,urban24,pedHouses40,signalBins40,shrubGrid69,graveV,cyclePaths86,playground79,eq97,soccer77,boules81,junctionV,dynamicPark,parkedCells73,cratesV,lanes,clearGrid28}
}
function populateWest(extra,meta,fieldsWest,scenery,geoV,V){
 approachesByEdge40=new WeakMap()
 resetGraves100()
 for(const [a,n] of initial)a.length=n
 for(const [m,b] of nativeBins)restoreWest(m,b)
 for(const r of lastRoads){pedKind40.delete(r);links63.delete(r);deckRoads63.delete(r);flat24.delete(r)}
 lastRoads=extra
 for(const key of dynamicPark){
  if(originalPark[key])parkedCells73[key]=originalPark[key];else delete parkedCells73[key]
  for(const o of parkedCache73.get(key)||[]){moved74.delete(o);alarms74.delete(o)}
  parkedCache73.delete(key)
 }
 dynamicPark.clear();industryCells65.clear()
 for(const m of [playActive79,soccerActive77,playBroken80,boulesBroken81])for(const q of m.keys())if(q.west)m.delete(q)
 urban24.clear();pedHouses40.clear()
 for(const [k,n] of base40.urban){urban24.set(k,n);pedHouses40.set(k,n)}
 const {spansLocalU,terrain,crossings,signals,shops,pumps,bridgeRows,matched,railListR}=V
 statsWest=V.statsWest;exampleWest=V.exampleWest
 for(const [a,items] of [[eq97,V.eq97],[cyclePaths86,V.cyclePaths86],[soccer77,V.soccer77],[playground79,V.playground79],[boules81,V.boules81],[base40.mappedJunctions,V.junctionV.slice(initial.get(base40.mappedJunctions))]])for(const item of items)a.push(item)
 for(const [a,b] of [[signalBins40,V.signalBins40],[shrubGrid69,V.shrubGrid69],[graveBins100,V.graveV],[urban24,V.urban24],[pedHouses40,V.pedHouses40]])for(const [k,q] of b)a.set(k,q)
 for(const q of V.cratesV)add66(...q)
 for(const k of V.dynamicPark){dynamicPark.add(k);parkedCells73[k]=V.parkedCells73[k];parkedCache73.delete(k)}
 extra.forEach((r,i)=>pedKind40.set(r,meta[i]?.[0]||1))
 nearParks69=index(parks69.concat(fieldsWest.filter(f=>f.color==='#628847'&&area69(f)>70)))
 nearPonds69=index(ponds69.concat(fieldsWest.filter(f=>f.color==='#537f91'&&!f.seaWest&&Math.max(f.r-f.l,f.b-f.t)<500&&area69(f)>55)))
 for(const f of fieldsWest)if(f.color==='#8a877d')industryFields65.push(f)
 for(let i=missingCatalog71.length-1;i>=original[3];i--)if(matched.has(+missingCatalog71[i].id.split('/')[1]))missingCatalog71.splice(i,1)
 railOverR=index(railListR.filter(f=>!f.deckR&&(f.streetRail||f.atGradeR.length)))
 railSpans=index(railListR.filter(f=>f.deckR))
 trackCells=V.trackCells
 taxiPlaces=V.places
 surfaceWest=V.surfaceIndex
 wasteBaskets.near=V.basketIndex
 postOffices.load(shops.filter(s=>s.postal))
 restaurants.load(shops.filter(s=>s.restaurant))
 nearStores40=index(shops.filter(s=>!s.restaurant&&!s.postal));fuel.include(pumps)
 nearSignalApproaches40=index(signals);nearCrossings40=index(crossings)
 cycleReady86=false;cycleBins86.clear();cycleNodes86.clear();cyclists86.length=0
 for(const r of extra)if(r.lowerT)r.fixed=true
 for(const b of oldDecks)for(const pt of [b.p[0],b.p.at(-1)]){
  const k=pt.join(','),a=ends19.get(k)?.filter(o=>o!==b)
  if(a?.length)ends19.set(k,a);else ends19.delete(k)
 }
 const decks=geoV.decks;for(const [r,bs] of geoV.links)links63.set(r,bs)
 for(const b of decks)if(!b.flat)for(const pt of [b.p[0],b.p.at(-1)])put24(ends19,pt.join(','),b)
 installV(geoV.bores,decks);decks.push(...spansLocalU)
 for(const b of decks){bridges19.push(b);if(b.flat)flat24.add(b.r);else deckRoads63.set(b.r,b)}
 if(deck19&&oldDecks.includes(deck19))deck19=decks.find(q=>q.id===deck19.id)||null
 oldDecks=decks
 nearby19=index(bridges19.filter(b=>!b.flat))
 statsWest.Bridges=[bridgeRows.length,decks.length]
 statsWest['Parked cars']=['—',[...dynamicPark].reduce((n,k)=>n+parkedCells73[k].length-(originalPark[k]?.length||0),0)]
 assetCount=matched.size
}

const originalFixed=new Map(fixed24);let revision=0;function* stageV(live){
 const chunks=new Map(),roads=[],fields=[],waterways=[],missingCatalog71=[],meta=[],prev=new Map(),bridges=new Map(),paths=[],bridgeRows=[]
 const S=0,L=0,N=original[4],seen=new Set(),newNodes=new Map()
 const has=(u,v)=>chunks.has(key(F(u/500),F(v/500)))
 for(const f of globalFieldsV())prev.set(f.osm,f)
 let next=N
 const node=(p,i,id)=>{const k=roadKeyQ(id,i,p);if(!newNodes.has(k))newNodes.set(k,next++);return newNodes.get(k)}
 let counter=0
 const scenery=[],keepProps=new Map()
 function addProp(u,v,r,t){
  if(!has(u,v)||home(F(u/500),F(v/500)))return
  const k=Math.round(u*10)+':'+Math.round(v*10)
  if(keepProps.has(k))return
  const q=propsWest.get(k)||[[u,v],r,t];if(!q.p)q.p=[q[0]]
  keepProps.set(k,q);scenery.push(q)
 }
 for(const k of live.keys()){const [i,j]=ij(k);for(let a=i;a<i+4;a++)for(let b=j;b<j+4;b++)if(!home(a,b))chunks.set(key(a,b),{b:[],s:[],raw:[]})}
 for(const k of [...live.keys()].sort())for(const [id,t,p] of live.get(k)){
  if(!(++counter%128))yield
  if(seen.has(id))continue;seen.add(id)
  if(id>0&&t.bridge&&t.bridge!=='no')bridges.set(id,+t.layer||1)
  if(id>0&&['cycleway','footway','path','pedestrian','steps','bridleway'].includes(t.highway)&&p.length>1&&!layerT(t)&&t.area!=='yes')paths.push({p,w:surfaceR(id,t,p,null,false).w||2,pathT:true})
  const box=rect(p),[l,u,r,b]=box,h=t.highway,closed=p.length>3&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1]
  
  const list=[],record=id<0?['node',-id,t,[p[0]]]:['way',t.wayR||id,t,p]
  for(let i=F((l-6)/500);i<=F((r+6)/500);i++)for(let j=F((u-6)/500);j<=F((b+6)/500);j++){
   const tile=chunks.get(key(i,j));if(tile){tile.raw.push(record);list.push(tile)}
  }
  if(!list.length)continue
 if(id<0){
 const cat=['amenity','tourism','historic','leisure','man_made','memorial','artwork_type','emergency'].find(k=>t[k])
 if(cat&&t.amenity!=='fuel'&&t.leisure!=='playground'){
  missingCatalog71.push({id:'node/'+(-id),tag:cat+'='+t[cat],tags:t,p:[p[0]],box,at:p[0],closed:false,area:0,flags:['model'],reason:'Mapped point · check for a dedicated model',dest:null})
 }
 if(t.natural==='tree'||t.highway==='street_lamp')addProp(...p[0],t.natural==='tree'?1.65+rnd(-id)*1.3:0,rnd(-id)*6.28)
 continue
 }
  if(t.building&&closed){
   const code=({church:4,chapel:4,apartments:3,industrial:2,warehouse:2,barn:2,garage:1,shed:1}[t.building]||0)+8*Math.min(45,Math.max(0,parseInt(t['building:levels'])||0))
   const q=[id+10000000,p,code,id];for(const d of list)d.b.push(q);continue
  }
  if(h&&t.area!=='yes'&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|track|road)(_link)?$/.test(h)){
   const level=/^motorway/.test(h)?5:/^(trunk|primary)/.test(h)?4:/^(secondary|tertiary)/.test(h)?3:/^(service|track)/.test(h)?2:1
   // Match the original road classes while respecting explicit surveyed widths.
   const cls=h.replace(/_link$/,'')
   const nominal=({motorway:11,trunk:10,primary:10,secondary:10,tertiary:9,residential:7,unclassified:7,living_street:6,service:5,track:4})[cls]||6
   const w=Math.min(18,Math.max(3,parseFloat(t.width)||nominal))
   const marked=w>=9||(level>=3&&w>=5.5&&t.lanes!=='1')
   const one=t.oneway==='-1'?-1:(t.oneway==='yes'||t.junction==='roundabout'||h==='motorway')?1:0
   const walk={street:cls==='residential'||cls==='living_street'||cls==='unclassified'&&t['zone:traffic']==='BE-VLG:urban',
     name:t.name,sides:t.sidewalk,left:t['sidewalk:left'],right:t['sidewalk:right'],surface:t['sidewalk:surface']||t['sidewalk:both:surface']}
   roads.push({p,w,marked,walk,aisle:cls==='service'||t.service==='parking_aisle',lowerT:Math.min(0,layerT(t)),layerQ:t.layer||'0',bridgeR:!!t.bridge&&t.bridge!=='no',hiddenQ:!!(t.tunnel&&t.tunnel!=='no'),noStripeQ:t.junction==='roundabout'&&!(+t.lanes>1)||t.lanes==='1',l17:l,r17:r,t17:u,b17:b,ext:id})
   meta.push(h==='track'||t.access==='private'||t.motor_vehicle==='no'?0:[level,parseInt(t.maxspeed)||[0,50,30,70,70,120][level],one,+t.lanes||2,0,+(t.junction==='roundabout'),p.map((pt,i)=>node(pt,i,id)),0,0,0,0]);continue
  }
  if(h&&/^(cycleway|footway|path|pedestrian|bridleway|steps)$/.test(h)||closed&&t.amenity==='parking'){
   const f=surfaceR(id,t,p,box,closed)
   for(const d of list)d.s.push(f)
   if(f.w)continue
  }
  if(t.waterway&&!closed){const ch=channelP(id,t,p,closed,box);if(ch)waterways.push(ch);continue}
  if(!closed)continue
  if(t.sport||['playground','pitch','sports_centre','track'].includes(t.leisure)){
 const f={id,p,box,w:0,hard:false,kind:t.leisure||'sport',color:t.leisure==='playground'?'#d9b477':t.sport==='tennis'?'#b86845':'#499769'}
 for(const d of list)d.s.push(f)
 }
 const color=landColorS(t)
  if(typeof color==='string'&&!outerS.has(id)){let f=prev.get(id);if(!f){f={p,color,osm:id,lines28:[],joinsP:t._joinP};prepareLand(f,id);if(f.id===6||f.id===7)f.lines28=[p];if(t.natural==='beach')f.beach30=true}fields.push(f)}
  const tag=['leisure','amenity','sport','natural','landuse','tourism'].find(k=>t[k])
  if(tag&&(!color||t.sport)&&!t.building){
   const at=[(l+r)/2,(u+b)/2],area=Math.abs(p.slice(1).reduce((s,[x,y],i)=>s+p[i][0]*y-p[i][1]*x,0))/2
   missingCatalog71.push({id:'way/'+id,tag:tag+'='+t[tag]+(t.sport&&tag!=='sport'?' · sport='+t.sport:''),tags:t,p,box,at,closed,area,flags:['flat'],reason:'Streamed area · inspect detail',dest:null})
  }
 }
 for(const taper of mouthsP(waterways.slice(S)))waterways.push(taper)
 const seenLandS=new Set();for(const k of live.keys())addLandS(k,chunks,fields,seenLandS,true)
 const plazaSetR=new Set();for(const k of live.keys())plazaR(k,chunks,plazaSetR)
 const seenBuildingsO=new Set();for(const k of live.keys())addRelationBuildingsO(k,chunks,seenBuildingsO)
 for(const k of live.keys())if(seaPacks[k]){
 const f={p:seaPacks[k],color:'#537f91',seaWest:true,osm:'sea'+k,lines28:[]};prepareLand(f,42);fields.push(f)
}
 const orderedS=fields.slice(L).sort(orderS);for(let i=0;i<orderedS.length;i++)fields[L+i]=orderedS[i]

 roads.forEach((r,i)=>{if(bridges.has(r.ext))bridgeRows.push([i,r.ext,bridges.get(r.ext),1])})
 return {live,chunks,roads,fields,waterways,missingCatalog71,meta,scenery,keepProps,addProp,paths,bridgeRows}
}
function* finishV(staged,geo){
 const V=staged.V
 V.nodes=[];V.edges=[];V.bins=new Map()
 yield* routeV(staged.meta,0,geo.roads,V.nodes,V.edges,V.bins,V.urban24)
 V.patches=new Map()
 prepareQ(geo.roads,V.patches);yield
 V.roadIndex=index(geo.roads);yield
 V.landIndex=index(staged.fields);yield
 V.waterIndex=index(staged.waterways);yield
 V.propIndex=index(staged.scenery);yield
 V.surfaceIndex=index(V.terrain);yield
 V.basketIndex=index(V.baskets)
 V.trackCells=new Map()
 for(const f of V.railListR){
  for(let i=1;i<f.p.length;i++){
   const [u,v]=f.p[i-1],[a,b]=f.p[i],dx=a-u,dy=b-v
   const segment={u,v,dx,dy,len:dx*dx+dy*dy||1}
   for(let j=Math.floor((Math.min(u,a)-4)/24);j<=Math.floor((Math.max(u,a)+4)/24);j++)
    for(let k=Math.floor((Math.min(v,b)-4)/24);k<=Math.floor((Math.max(v,b)+4)/24);k++)
     put24(V.trackCells,j*65536+k,segment)
  }
 }
 yield
 V.fixed=new Map()
 restoreWest(V.fixed,originalFixed)
 let n=0
 for(const q of staged.scenery){
  if(!(++n%128))yield
  const [u,v]=q[0]
  for(let i=(u-11)>>6;i<=(u+11)>>6;i++)for(let j=(v-11)>>6;j<=(v+11)>>6;j++)put24(V.fixed,i*512+j,q)
 }
 return true
}
function globalFieldsV(){return fields.slice(original[1])}
function build(staged,geoV){
 const [R,L,S,M,N,E]=original
 const {meta,scenery,keepProps,addProp}=staged
 roads.length=R;fields.length=L;waterways.length=S;missingCatalog71.length=M
 for(let i=E;i<edges24.length;i++){
  const e=edges24[i],a=nodes24[e.from];if(e.from<N&&a)a.splice(a.indexOf(e),1)
 }
 nodes24.length=N;edges24.length=E
 for(const [k,list] of bins24)if(list.some(q=>q.e.r.ext)){const rest=list.filter(q=>!q.e.r.ext);if(rest.length)bins24.set(k,rest);else bins24.delete(k)}

 live.clear();for(const [k,q] of staged.live)live.set(k,q)
 chunks.clear();for(const [k,q] of staged.chunks)chunks.set(k,q)
 for(const r of geoV.roads)roads.push(r)
 for(const f of staged.fields)fields.push(f)
 for(const w of staged.waterways)waterways.push(w)
 for(const q of staged.missingCatalog71)missingCatalog71.push(q)
 pastures.length=pastureBase99;extendPastures99(fields.slice(L));const extra=roads.slice(R)
 // Road destinations for streamed assets are resolved when the inspector opens.
 restoreWest(lanes,staged.V.lanes);restoreWest(clearGrid28,staged.V.clearGrid28)
 propsWest=keepProps
 const merge=(a,b)=>r=>a(r).concat(b(r))
 populateWest(extra,meta,fields.slice(L),scenery,geoV,staged.V);
 const V=staged.V
 fixed24.clear();for(const [k,q] of V.fixed)fixed24.set(k,q)
 nearProps=merge(basePropsWest,V.propIndex);nearRoads=merge(look[0],V.roadIndex);nearFields=merge(look[1],V.landIndex);nearWater=merge(look[2],V.waterIndex)
 cellsQ.clear();for(const [k,q] of V.patches)cellsQ.set(k,q)
 race52.refreshWaterP()
 for(let i=N;i<V.nodes.length;i++)nodes24[i]=V.nodes[i]
 for(const e of V.edges)edges24.push(e)
 for(const [k,list] of V.bins){if(bins24.has(k))bins24.set(k,bins24.get(k).concat(list));else bins24.set(k,list)}
 revision++;sx24=sy24=-1
 for(const k of resident40.keys()){
  const q=chunks.get(k)||tile(k);if(q)resident40.set(k,q);else resident40.delete(k)
 }
 lastSet40='';miniCache=null;for(const q of atlas.values()){q.dirty=true;q.newRoads=true}
}
async function decode(blob,k){
 const start=performance.now()
 if(blob.size>8e6)throw Error('Oversized pack')
 const stream=blob.stream().pipeThrough(new DecompressionStream('gzip')),reader=stream.getReader(),parts=[]
 let n=0
 for(;;){let {done,value}=await reader.read();if(done)break;if((n+=value.length)>32e6){reader.cancel();throw Error('Oversized map')}parts.push(value)}
 const [name,rows]=JSON.parse(await new Blob(parts).text())
 const [i,j]=ij(k)
 if(name!==k||!Array.isArray(rows)||rows.length>160000||rows.some(([id,t,p])=>!Number.isSafeInteger(id)||!t||typeof t!=='object'||!Array.isArray(p)||p.length<2||p.some(a=>!Array.isArray(a)||a.length!==2||!a.every(Number.isFinite)||Math.abs(a[0]-i*500)>23000||Math.abs(a[1]-j*500)>23000)))throw Error('Invalid map data')
 proc=performance.now()-start;return rows
}
const region=new Map(),catalog=new Map(),empty={b:[],s:[],raw:[]}
const pack=(i,j)=>key(4*F(i/4),4*F(j/4)),insideWindow=(i,j)=>Math.max(Math.abs(i-cx),Math.abs(j-cy))<=15
const covers=(U,V)=>insideWindow(F(U/500),F(V/500))&&region.has(pack(F(U/500),F(V/500)))
let pending=[],target=new Set(),detailKeys='',generation=0,version=0,kept=0,evicted=0,travelling=false
const known=new Set([...Object.keys(bundled),...Object.keys(seaPacks)])
const [waterAreasN,waterPacksN]=/*@data waterways*/null;
function channelP(id,t,p,closed,box){
 if(id<0||closed||!t.waterway||/^(lock_gate|dam|weir|flow_control|waterfall|log_flume)$/.test(t.waterway)||
   (t.tunnel&&t.tunnel!=='no')||t.covered==='yes'||t.location==='underground'||t.building)return null
 const [l,u,r,b]=box,width=parseFloat(t.width)
 const w=Number.isFinite(width)&&width>0?Math.min(40,width):t.waterway==='river'?12:t.waterway==='canal'?8:t.waterway==='stream'?3:2
 return {id,p,w,bank:[],l,t:u,r,b,layerP:t.layer||'0'}
}
// Use the same short round strokes for shallow-water physics and rendering.
function mouthsP(channels){
 const ends=new Map(),out=[]
 for(const f of channels)for(const j of [0,f.p.length-1]){
  const k=f.layerP+'|'+f.p[j].join(',')
  if(!ends.has(k))ends.set(k,[])
  ends.get(k).push([f,j])
 }
 for(const list of ends.values()){
  if(list.length<2)continue
  const wide=Math.max(...list.map(([f])=>f.w))
  for(const [f,j] of list){
   if(wide-f.w<.5)continue
   const [x,y]=f.p[j],[a,b]=f.p[j?j-1:1],L=Math.hypot(a-x,b-y)
   if(L<1)continue
   const length=Math.min(L*.5,wide*1.35,22),n=8
   const at=h=>[x+(a-x)*length*h/(L*n),y+(b-y)*length*h/(L*n)]
   for(let h=0;h<n;h++)out.push({...f,p:[at(h),at(h+1)],w:f.w+(wide-f.w)*(1-(h+.5)/n)})
  }
 }
 return out
}
function addRelationBuildingsO(k,tiles,seen){
 for(const n of relationKeys[k]||[]){
  const [osm,t,outer,holes]=relations[n]
  if(!t.building||t.building==='no'||outer.length<4||seen.has(n))continue
  seen.add(n)
  const [l,u,r,b]=rect(outer),id=40000000000+n
  const p=outer.slice()
  if(holes.length){
   const area=q=>q.reduce((a,[x,y],i)=>i?a+q[i-1][0]*y-q[i-1][1]*x:a,0)
   p.breaksO=new Set()
   const sign=area(outer)
   for(const ring of holes){
    if(ring.length<4)continue
    p.breaksO.add(p.length)
    p.push(...(sign*area(ring)>0?ring.slice().reverse():ring))
   }
   p.breaksO.add(p.length);p.push(p[0])
  }
  const code=({church:4,chapel:4,apartments:3,industrial:2,warehouse:2,barn:2,garage:1,shed:1}[t.building]||0)+8*Math.min(45,Math.max(0,parseInt(t['building:levels'])||0))
  const block=[id,p,code,osm]
  for(let i=F((l-6)/500);i<=F((r+6)/500);i++)for(let j=F((u-6)/500);j<=F((b+6)/500);j++){
   const tile=tiles.get(key(i,j))
   if(tile){tile.b.push(block);tile.raw.push(['relation',osm,t,outer])}
  }
 }
}
const [railPartsR,railPacksR]=/*@data rail*/null
const aliasesR={"315897959":{"3":6640754889,"4":3220252980},"706687852":{"1":6640754889},"105342518":{"7":2979605193,"8":4687254827},"519577690":{"2":5066054646},"574767162":{"2":5516385166,"3":5066054646},"248675253":{"0":2554328480,"1":10172462240},"248675271":{"0":2554328480},"77451879":{"1":911591190,"3":911591218},"77451881":{"0":911591125},"77451884":{"1":911591126,"2":911591160},"77451887":{"0":911591125},"77451890":{"4":911591192,"7":911591139},"77451891":{"4":911591214,"7":911591125},"1454278577":{"0":911591190},"784842979":{"13":9251784246,"14":7398083648},"668577053":{"3":4944906598,"4":12819292035},"288849213":{"21":10827745163,"22":10827745190},"1156216090":{"0":10827745163},"474863057":{"0":4687254827},"474863542":{"0":4687254827},"795685915":{"2":7442457508},"795686424":{"0":7442457508,"1":7442457509},"795686425":{"0":7442457509},"789309378":{"0":7380258118,"1":1032054155},"738815352":{"2":7880940111},"844743497":{"2":7880940103},"667686803":{"0":6251704278,"1":6251704270,"2":6251704249,"3":6251704277,"4":6251704278},"11841935":{"0":14443908164},"13204703":{"0":14443908164,"1":106153724},"153159656":{"4":8345303376},"1307422043":{"1":12107712233},"111539596":{"0":1270504943},"857618259":{"2":1270504943,"3":7995764261},"324035611":{"22":8375202848,"23":4972762456},"90358249":{"2":7385519510,"3":10292820909},"666608602":{"0":6241262693},"890290230":{"11":6241262693,"12":4857266804},"1526510187":{"18":13912972215,"19":13912959794},"1526510188":{"0":13912972215}}
function endpointR(id,j,p){return aliasesR[id]?.[j]??p.join(',')}
function surfaceR(id,t,p,box,closed){
 const h=t.highway
 const kind=h==='path'&&t.bicycle==='designated'?'cycleway':h||'parking'
 const width=parseFloat(t.width),bike=kind==='cycleway'
 const w=closed&&(!h||t.area==='yes')?0:Number.isFinite(width)&&width>0?Math.max(bike?1.1:.7,Math.min(width,spansU.has(id)?6:5)):bike?2.4:1.75
 const bridge=!!t.bridge&&t.bridge!=='no'
 const tunnel=!!t.tunnel&&t.tunnel!=='no'
 const cross=!bridge&&!tunnel&&(!t.layer||t.layer==='0')&&t.crossing!=='unmarked'&&t['crossing:markings']!=='no'&&(t.cycleway==='crossing'||t.footway==='crossing'||t.path==='crossing')
 return {id,p,box,kind,w,hard:true,color:bike?'#ba8070':h?'#d8cbb1':'#888783',surfaceR:t.surface,bridgeR:bridge,tunnelR:tunnel,crossR:cross,layerR:t.layer||'0'}
}
let railOverR=()=>[],railSpans=()=>[],trackCells=new Map()
function nearTrack(u,v,r=2.7){
 const segments=trackCells.get(Math.floor(u/24)*65536+Math.floor(v/24))
 if(!segments)return false
 for(const e of segments){
  const x=u-e.u,y=v-e.v,t=Math.max(0,Math.min(1,(x*e.dx+y*e.dy)/e.len))
  if((x-t*e.dx)**2+(y-t*e.dy)**2<r*r)return true
 }
 return false
}
function railBridges(w,h,z){
 const rx=w/(2*z)+5,ry=h/(2*z)+5
 const spans=railSpans(Math.max(rx,ry)).filter(f=>f.l<x+rx&&f.r>x-rx&&f.u<y+ry&&f.b>y-ry)
 if(!spans.length)return
 g.save()
 g.lineCap='butt';g.lineJoin='round'
 for(const f of spans){
  g.save();g.translate(1.7,2.1);path(f.p);g.strokeStyle='#10141c66';g.lineWidth=4.8;g.stroke();g.restore()
  path(f.p);g.strokeStyle='#41494d';g.lineWidth=4.55;g.stroke()
  g.strokeStyle='#b9b7a9';g.lineWidth=4.08;g.stroke()
 }
 for(const f of spans){path(f.p);railPaintR(f)}
 g.restore()
}
function railPaintR(f,embedded=false){
 g.lineJoin='round';g.lineCap='butt'
 const tram=f.t.railway==='tram',gauge=parseFloat(f.t.gauge)/1000||(tram?1:1.435)
 const grass=tram&&/grass|turf/.test(f.t.surface||f.t['embedded_rails:surface']||'')
 function stroke(color,width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
 if(!embedded){
  stroke('#534e47',gauge+1.85)
  stroke(grass?'#75904f':tram?'#938c7d':'#82786b',gauge+1.61)
  g.setLineDash([.21,.47]);g.lineDashOffset=f.t.phaseR||0
  stroke(grass?'#52653d':f.t.service?'#514034':'#514c46',gauge+1.02)
  stroke(grass?'#799755':'#a39986',gauge+.73)
  g.setLineDash([]);g.lineDashOffset=0
 }else if(!tram){
  stroke('#313338',gauge+1.4);stroke('#5a5856',gauge+1.15)
 }
 // Offset each steel rail separately, preserving asphalt between tram grooves.
 if(tram||f.t.electrified==='contact_line')stroke('#151e2860',.075)
 for(const sign of [-1,1]){
  g.beginPath()
  for(let i=0;i<f.p.length;i++){
   const [u,v]=f.p[i],a=f.p[i-1]||f.p[i],b=f.p[i+1]||f.p[i]
   const dx=b[0]-a[0],dy=b[1]-a[1],s=sign*gauge*.5/(Math.hypot(dx,dy)||1)
   g.lineTo(u-dy*s,v+dx*s)
  }
  stroke(embedded?'#171a1d':'#422e23',embedded ? .43 : .38)
  stroke(f.t.service?'#b59b83':'#e2e6e5',.19)
 }
}
function overTracksR(){
 for(const f of railOverR(78)){
  if(f.l>x+65||f.r<x-65||f.u>y+65||f.b<y-65)continue
  g.save()
  if(!f.deckR&&!f.streetRail){
   g.beginPath()
   for(const [u,v] of f.atGradeR){g.moveTo(u+11,v);g.arc(u,v,11,0,Math.PI*2)}
   g.clip()
  }
  path(f.p);railPaintR(f,!f.deckR);g.restore()
 }
}
const [plazasR,plazaKeysR]=/*@data plazas*/null
function plazaR(k,tiles,seen){
 for(const i of plazaKeysR[k]||[]){
  if(seen.has(i))continue
  seen.add(i)
  const [rel,t,rings]=plazasR[i],p=rings[0].slice(),id=51000000000+i
  if(rings.length>1){
   p.breaksO=new Set()
   for(const ring of rings.slice(1)){p.breaksO.add(p.length);p.push(...ring)}
   p.breaksO.add(p.length);p.push(p[0])
  }
  const box=rect(p),[l,u,r,b]=box
  const f={id,rel,p,box,kind:'pedestrian',w:0,hard:true,color:'#d8cbb1'}
  for(let a=F((l-6)/500);a<=F((r+6)/500);a++)for(let j=F((u-6)/500);j<=F((b+6)/500);j++){
   const tile=tiles.get(key(a,j))
   if(tile){tile.s.push(f);tile.raw.push(['relation',rel,t,p])}
  }
 }
}
const landSetS=new Set(/*@data terrain-ids*/null),outerS=new Set([296156288, 1370359247, 155888231, 155888808, 675172102, 319381305, 120777970, 320879147, 320879174, 778242039, 778242040, 778242041, 778242042, 313107396, 134443931, 272757831, 320485181, 320518820, 852044999, 1284964238, 120777957, 120777961, 320880543, 320880551, 771603234, 771603235, 874155186, 41767306, 320458364, 320458372, 320485177, 320485182, 771891062, 771891063, 771891064, 771891065, 771994161, 771994162, 771994163, 771994164, 771994165, 131338081, 319381320, 727870158, 183012085])
function landColorS(t){return ({beach:'#dbc38e',sand:'#dbc38e',farmland:'#80954e',meadow:'#77964c',grass:'#628847',village_green:'#628847',park:'#628847',forest:'#49683d',wood:'#49683d',water:'#537f91',industrial:'#8a877d',commercial:'#8a877d',residential:'#928c76',orchard:'#639048',grassland:'#77964c'}[t.natural==='water'&&!['lock_gate','dam','weir'].includes(t.landuse)?'water':t.landuse||t.natural||t.leisure])}
function orderS(a,b){
 const rank=f=>f.color==='#537f91'?2:f.color==='#928c76'?0:1
 const area=f=>(f.r-f.l)*(f.b-f.t)
 const x=String(a.osm??a.id),y=String(b.osm??b.id)
 return rank(a)-rank(b)||area(b)-area(a)||(x<y?-1:x>y?1:0)
}
function addLandS(k,tiles,land,seen,local=false){
 for(const n of relationKeys[k]||[]){
  if(!landSetS.has(n)||seen.has(n))continue
  seen.add(n)
  const [rel,t,outer,holes]=relations[n],id=60000000000+n,color=landColorS(t)
  const p=outer.slice()
  if(holes.length){
   p.breaksO=new Set()
   for(const h of holes){p.breaksO.add(p.length);p.push(...h)}
   p.breaksO.add(p.length);p.push(p[0])
  }
  const [l,u,r,b]=rect(outer)
  if(local){
   const f={osm:id,relS:rel,p,color,lines28:[],beach30:t.natural==='beach'}
   prepareLand(f,id)
   if(f.id===6||f.id===7)f.lines28=[outer,...holes]
   land.push(f)
  }else land.push({id,relS:rel,p,color,l,t:u,r,b})
  for(let i=F(l/500);i<=F(r/500);i++)for(let j=F(u/500);j<=F(b/500);j++)
   tiles.get(key(i,j))?.raw.push(['relation',rel,t,p])
 }
}
function indexPack(k,rows){const it=indexStepsV(k,rows);for(;;){const q=it.next();if(q.done)return q.value}}
function* indexStepsV(k,rows){
 if(railPacksR[k])rows=rows.concat(railPacksR[k].map(i=>railPartsR[i]));
 if(waterPacksN[k])rows=rows.concat(waterPacksN[k].map(i=>waterAreasN[i]));
 const [I,J]=ij(k),tiles=new Map(),ways=[],land=[],assets=[],channels=[],tracksR=[],postOffices=[]
 for(let i=I;i<I+4;i++)for(let j=J;j<J+4;j++)tiles.set(key(i,j),{b:[],s:[],raw:[]})
 let countV=0
 for(const [id,t,p] of rows){
  if(!(++countV%128))yield
  const box=rect(p),[l,u,r,b]=box,h=t.highway,closed=p.length>3&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1]
  const raw=id<0?['node',-id,t,[p[0]]]:['way',t.wayR||id,t,p]
  if(postOfficeTags(t))
   postOffices.push({id,x:(l+r)/2,y:(u+b)/2,name:t.name||'Postkantoor',operator:t.operator||t.brand||''})
  const ch=channelP(id,t,p,closed,box);if(ch)channels.push(ch)
  if(id>0&&['rail','light_rail','tram','narrow_gauge'].includes(t.railway)&&(!t.tunnel||t.tunnel==='no')&&t.location!=='underground')tracksR.push({id,p,l,t:u,r,b})
  let block,surface
  if(t.building&&closed)block=[id+10000000,p,({church:4,chapel:4,apartments:3,industrial:2,warehouse:2,barn:2,garage:1,shed:1}[t.building]||0),id]
  if(id>0&&h&&t.area!=='yes'&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|track|road)(_link)?$/.test(h)){
   const level=/^motorway/.test(h)?5:/^(trunk|primary)/.test(h)?4:/^(secondary|tertiary)/.test(h)?3:/^(service|track)/.test(h)?2:1
   // Match the original road classes while respecting explicit surveyed widths.
   const cls=h.replace(/_link$/,'')
   const nominal=({motorway:11,trunk:10,primary:10,secondary:10,tertiary:9,residential:7,unclassified:7,living_street:6,service:5,track:4})[cls]||6
   const w=Math.min(18,Math.max(3,parseFloat(t.width)||nominal))
   const marked=w>=9||(level>=3&&w>=5.5&&t.lanes!=='1')
   const one=t.oneway==='-1'?-1:(t.oneway==='yes'||t.junction==='roundabout'||h==='motorway')?1:0

   ways.push({p,w,l17:l,r17:r,t17:u,b17:b,ext:id,level,one,t})
  }
  if(id>0&&(/^(cycleway|footway|pedestrian|steps|path|bridleway)$/.test(h)||t.amenity==='parking'&&closed))
   surface=surfaceR(id,t,p,box,closed)
  for(let i=Math.max(I,F((l-6)/500));i<=Math.min(I+3,F((r+6)/500));i++)
   for(let j=Math.max(J,F((u-6)/500));j<=Math.min(J+3,F((b+6)/500));j++){
    const tile=tiles.get(key(i,j));tile.raw.push(raw);if(block)tile.b.push(block);if(surface)tile.s.push(surface)
   }
 const color=landColorS(t)
  if(closed&&typeof color==='string'&&!outerS.has(id))land.push({p,l,t:u,r,b,color,id})
  const tag=(id<0?['amenity','tourism','historic','leisure','man_made','memorial','artwork_type','emergency']:['leisure','amenity','sport','natural','landuse','tourism']).find(q=>t[q])
  if(!tag||block||id>0&&(!closed||color&&!t.sport))continue
  const at=[(l+r)/2,(u+b)/2],model=id<0
  const complete=rules.some(([,test])=>test(t))
  assets.push({id:raw[0]+'/'+raw[1],tag:tag+'='+t[tag]+(t.sport&&tag!=='sport'?' · sport='+t.sport:''),tags:t,p:raw[3],box,at,closed,area:closed?Math.abs(p.slice(1).reduce((s,[x,y],i)=>s+p[i][0]*y-p[i][1]*x,0))/2:0,flags:[model?'model':'flat'],reason:complete?'Scenery rule available · check placement':model?'Check for a dedicated model':'Inspect surface detail',complete:false,covered:complete,dest:null})
 }
 if(seaPacks[k]){const p=seaPacks[k],[l,t,r,b]=rect(p);land.push({p,l,t,r,b,color:'#537f91',id:k})}
 addLandS(k,tiles,land,new Set());plazaR(k,tiles,new Set());addRelationBuildingsO(k,tiles,new Set())
 return {rows,tiles,ways,land,assets,channels,tracksR,postOffices}
}
function selectRegion(U,V,force=false){
 const i=F(U/500),j=F(V/500)
 if(!force&&generation&&Math.max(Math.abs(i-cx),Math.abs(j-cy))<(pilot?.alt>500?8:12))return
 cx=i;cy=j;generation++;version++;kept=evicted=0
 target=new Set()
 for(let a=i-15;a<=i+15;a++)for(let b=j-15;b<=j+15;b++){
  const k=pack(a,b);if(known.has(k))target.add(k)
 }
 for(const k of region.keys())if(!target.has(k)){region.delete(k);evicted++}else kept++
 for(const k of fail.keys())if(!target.has(k))fail.delete(k)
 pending=[...target].filter(k=>!region.has(k))
 for(const k of target)if(!bundled[k]&&seaPacks[k]&&!region.has(k))region.set(k,indexPack(k,[]))
 catalog.clear()
 race52.regionChanged()
}
function tile(k){const [i,j]=ij(k);return insideWindow(i,j)?region.get(pack(i,j))?.tiles.get(k):null}
function regionIds(U,V,r){
 const a=[]
 for(let i=Math.max(cx-15,F((U-r)/500));i<=Math.min(cx+15,F((U+r)/500));i++)
 for(let j=Math.max(cy-15,F((V-r)/500));j<=Math.min(cy+15,F((V+r)/500));j++)if(region.has(pack(i,j)))a.push(key(i,j))
 return a
}
function list(type){
 const groups=new Map()
 for(const q of region.values())for(const o of q[type]){
  if(type==='assets'?!covers(...o.at):(o.r17??o.r)<(cx-15)*500||(o.l17??o.l)>=(cx+16)*500||(o.b17??o.b)<(cy-15)*500||(o.t17??o.t)>=(cy+16)*500)continue
  groups.set(o.ext??o.id,o)
 }
 const out=[...groups.values()];return type==='land'?out.sort(orderS):out
}
let inspectRevP=-1,inspectChannelsP=[]
function regionWaterP(){
 if(inspectRevP!==version){
  const q=list('channels');inspectChannelsP=q.concat(mouthsP(q));inspectRevP=version
 }
 return inspectChannelsP
}
function assetList(){
 const active=new Map(missingCatalog71.map(q=>[q.id,q]))
 // Preserve covered assets for the inspector's toggle. A locally unresolved
 // scenery placement takes precedence over a generic matching rule.
 return list('assets').map(q=>{
  const local=active.get(q.id)
  const entry=local||q
  if(entry.tags.amenity==='bench'){
   entry.complete=true
   entry.reason='Destructible bench · street seating'
  }else if(!local&&q.covered){
   q.complete=true
  }
  return entry
 })
}
function roadGrid(){
 const bins=new Map()
 for(const r of list('ways')){
  for(let i=F(r.l17/250);i<=F(r.r17/250);i++)for(let j=F(r.t17/250);j<=F(r.b17/250);j++)put24(bins,key(i,j),r)
 }
 return ([X,Y])=>{
  const out=new Set()
  for(let i=F(X/250)-2;i<=F(X/250)+2;i++)for(let j=F(Y/250)-2;j<=F(Y/250)+2;j++)for(const r of bins.get(key(i,j))||[])out.add(r)
  return out
 }
}
function raceEdges(){
 const nodes=new Map(),edges=[],byId=new Map(roads.map(r=>[r.ext,r]))
 const node=(id,i,p)=>{const k=roadKeyQ(id,i,p);if(!nodes.has(k))nodes.set(k,nodes.size);return nodes.get(k)}
 for(const way of list('ways')){
  const {p,t,one,level,w}=way,r=byId.get(way.ext)||way
  if(t.highway==='track'||t.access==='private'||t.motor_vehicle==='no')continue
  for(let i=1;i<p.length;i++){
   const A=p[i-1],B=p[i],L=Math.hypot(B[0]-A[0],B[1]-A[1])
   if(L<.01||!covers(...A)||!covers(...B))continue
   function add([X,Y],[u,v],j,k){
    const c=(u-X)/L,s=(v-Y)/L
    edges.push({X,Y,L,c,s,a:Math.atan2(s,c),from:node(way.ext,j,p[j]),to:node(way.ext,k,p[k]),k:level,v:(parseInt(t.maxspeed)||[0,50,30,70,70,120][level])/3.6,one,side:one?0:w*.243,multi:false,ban:0,circle:t.junction==='roundabout',r})
   }
   if(one>=0)add(A,B,i-1,i);if(one<=0)add(B,A,i,i-1)
  }
 }
 return edges
}
const perfV={builds:0,commit:0,prep:0,pack:0,waits:0,worker:'idle',ahead:0}
let anchorV=null,jobV=null,workerV=null,serialV=0
const callsV=new Map()
function geometryV(roads,paths,rows,identityQ){
 const links=new Map()
 for(const r of roads)if(r.lowerT)r.fixed=true
 const decks=makeRegionalBridges(roads,rows,links)
 const bores=corridorT(roads,paths,decks,(id,i,p)=>{
  const n=identityQ[id]?.[i]
  return n?'n'+n:Math.round(p[0]*10)*2000000+Math.round(p[1]*10)
 },links)
 return {roads,decks,bores,links}
}
function disableV(){
 workerV?.terminate();workerV=null;perfV.worker='fallback'
 for(const q of callsV.values()){clearTimeout(q.timer);q.reject(Error('Worker unavailable'))}
 callsV.clear()
}
async function runV(type,args){
 const fallback=()=>type==='decode'?decode(...args):geometryV(...args)
 if(perfV.worker==='fallback'||typeof Worker==='undefined'){perfV.worker='fallback';return fallback()}
 try{
  if(!workerV){
   const code='let proc=0;const ij=k=>k.split("_").map(Number);\n'+
    [decode,geometryV,makeRegionalBridges,corridorT,project19,height20,at20,entrancesU,put24].map(f=>f.toString()).join('\n')+
    '\nonmessage=async({data:{id,type,args}})=>{try{postMessage({id,value:type==="decode"?await decode(...args):geometryV(...args)})}catch(e){postMessage({id,error:String(e)})}}'
   const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
   try{workerV=new Worker(url)}finally{URL.revokeObjectURL(url)}
   workerV.onerror=disableV
   workerV.onmessage=({data})=>{
    const q=callsV.get(data.id);if(!q)return
    callsV.delete(data.id);clearTimeout(q.timer)
    if(data.error)q.reject(Error(data.error));else q.resolve(data.value)
   }
   perfV.worker='on'
  }
  return await new Promise((resolve,reject)=>{
   const id=++serialV
   callsV.set(id,{resolve,reject,timer:setTimeout(disableV,15000)})
   workerV.postMessage({id,type,args})
  })
 }catch(e){disableV();return fallback()}
}
async function slicesV(it,job){
 let start=performance.now()
 for(;;){
  if(job?.cancel)return null
  const q=it.next()
  if(q.done)return q.value
  if(performance.now()-start>=2.5){
   await new Promise(ok=>setTimeout(ok,0));start=performance.now()
  }
 }
}
function planV(U,V,force=false){
 const speed=Math.hypot(vx,vy),lead=Math.min(1200,250+speed*24)
 perfV.ahead=Math.round(lead)
 const axis=(v,c,vel)=>{
  const bias=force?0:Math.min(210,lead*.19)*vel/Math.max(1,speed)
  if(!force&&c!=null&&Math.abs(v-c)<1280&&Math.abs(v+bias-c)<1280)return c
  return Math.round(v/2000)*2000
 }
 const a=axis(U,anchorV?.a,vx),b=axis(V,anchorV?.b,vy)
 const keys=[]
 for(const i of [a/500-4,a/500])for(const j of [b/500-4,b/500]){
  const k=key(i,j);if(known.has(k))keys.push(k)
 }
 keys.sort()
 return {a,b,keys,sig:keys.join('|'),lead}
}
function cancelV(){
 if(jobV)jobV.cancel=true
 jobV=null
}
function detail(U=x,V=y,force=false){
 const dest=planV(U,V,force)
 if(jobV?.partial&&jobV.a===dest.a&&jobV.b===dest.b)return jobV.task
 if(jobV&&jobV.sig!==dest.sig)cancelV()
 if(dest.sig===detailKeys&&has(U,V))return true
 if(jobV)return jobV.task
 if(!region.has(pack(F(U/500),F(V/500))))return false
 if(!dest.keys.every(k=>region.has(k))){
  if(force||has(U,V)||dest.keys.some(k=>!region.has(k)&&!fail.has(k)))return false
  dest.keys=dest.keys.filter(k=>region.has(k));dest.sig=dest.keys.join('|');dest.partial=true
 }
 const job=jobV={...dest,cancel:false}
 job.task=(async()=>{
  const start=performance.now(),next=new Map(job.keys.map(k=>[k,region.get(k).rows]))
  const staged=await slicesV(stageV(next),job)
  if(!staged||job.cancel)return false
  const ids={}
  for(const r of staged.roads)if(identityQ[r.ext])ids[r.ext]=identityQ[r.ext]
  const [geo,V]=await Promise.all([runV('geometry',[staged.roads,staged.paths,staged.bridgeRows,ids]),slicesV(sceneryV(staged,staged.roads),job)])
  staged.V=V
  if(job.cancel||!job.keys.every(k=>region.get(k)?.rows===next.get(k)))return false
  if(!force&&!job.partial&&planV(x,y).sig!==job.sig)return false
  if(!await slicesV(finishV(staged,geo),job)||job.cancel)return false
  if(!force&&!job.partial&&planV(x,y).sig!==job.sig)return false
  const t=performance.now()
  perfV.prep=t-start
  build(staged,geo)
  anchorV={a:job.a,b:job.b};detailKeys=job.sig
  perfV.commit=performance.now()-t;perfV.builds++
  return true
 })().finally(()=>{if(jobV===job)jobV=null})
 return job.task
}
// Local pack scripts share one callback. Serialize script reads even when
// the delivery planner is previewing a town beyond the streaming window.
let packRead=Promise.resolve()
async function readRows(k){
  const read=packRead.then(()=>new Promise((ok,no)=>{
   const el=document.createElement('script');let value
   window.westPack=v=>value=v;el.src='map/'+k+'.js'
   el.onload=el.onerror=()=>{el.remove();delete window.westPack;value?ok(value):no(Error('Missing local pack'))}
   document.head.append(el)
  }))
  packRead=read.then(()=>{},()=>{})
  const data=await read
  const raw=atob(data),arr=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)arr[i]=raw.charCodeAt(i)
  const blob=new Blob([arr]);bytes+=blob.size
  return runV('decode',[blob,k])
}
async function previewRows(u,v,radius,accept,active){
 for(let i=F((u-radius)/2000);i<=F((u+radius)/2000);i++)
  for(let j=F((v-radius)/2000);j<=F((v+radius)/2000);j++){
   const k=key(i*4,j*4)
   if(!active())return
   if(!bundled[k])continue
   const rows=region.get(k)?.rows||await readRows(k)
   for(const [id,t,p] of rows){
    if(!(t.highway||t.building||t.entrance))continue
    if(!p.some(([x,y])=>Math.abs(x-u)<=radius+100&&Math.abs(y-v)<=radius+100))continue
    accept(id<0?'node':'way',id<0?-id:t.wayR||id,t,p)
   }
  }
}
async function load(k){
 if(!known.has(k)||region.has(k))return
 busy=k
 try{
  const startV=performance.now(),rows=await readRows(k)
  if(!target.has(k))return
  const prepared=await slicesV(indexStepsV(k,rows))
  proc=perfV.pack=performance.now()-startV
  if(target.has(k)){region.set(k,prepared);fail.delete(k);version++}
 }catch(e){fail.set(k,{after:Date.now()+30000});notice=k+' · '+e.message;console.error(e)}
 finally{busy=''}
}
let timer=0,ready=true
function tick(){
 if(travelling)return
 if(!inspector40.active)selectRegion(x,y)
 if(!inspector40.active)Promise.resolve(detail()).catch(e=>console.error("Detail preparation failed",e))
 if(busy)return
 const i=F(x/500),j=F(y/500)
 const plan=planV(x,y),speed=Math.max(1,Math.hypot(vx,vy))
 const u=(x+plan.lead*vx/speed)/500,v=(y+plan.lead*vy/speed)/500
 const score=k=>{const [a,b]=ij(k);return k===pack(i,j)?-100:(plan.keys.includes(k)?-50:0)+Math.hypot(a+2-u,b+2-v)}
 pending=[...target].filter(k=>!region.has(k)&&!(fail.get(k)?.after>Date.now())).sort((a,b)=>score(a)-score(b))
 if(pending.length&&(!jobV||has(x,y)))load(pending.shift()).then(()=>{clearTimeout(timer);timer=setTimeout(tick,5)})
}
async function settle(){
 tick()
 while(busy||pending.length||travelling||jobV){await new Promise(ok=>setTimeout(ok,35));tick()}
}
async function travel(U,V){
 travelling=true;cancelV()
 try{
  while(busy)await new Promise(ok=>setTimeout(ok,15))
  selectRegion(U,V,true)
  const k=pack(F(U/500),F(V/500));await load(k)
  if(!region.has(k)){selectRegion(x,y,true);return false}
  for(const other of planV(U,V,true).keys)if(!region.has(other))await load(other)
  const ok=await detail(U,V,true);if(!ok)selectRegion(x,y,true);return ok
 }finally{travelling=false}
}
setInterval(tick,220)
function guard(u,v){
 if(has(u,v))return [u,v]
 edge=Date.now()+1800;vx*=.72;vy*=.72
 if(has(u,y))return [u,y]
 if(has(x,v))return [x,v]
 return [x,y]
}
function ids(u,v,r){
 const a=[]
 for(let i=F((u-r)/500);i<=F((u+r)/500);i++)for(let j=F((v-r)/500);j<=F((v+r)/500);j++)if(home(i,j)||chunks.has(key(i,j)))a.push(key(i,j))
 return a
}
const btn=document.createElement('button'),panel=document.createElement('section')
btn.textContent='World Streaming Inspector';btn.hidden=true
panel.hidden=true;menu.append(panel)
panel.innerHTML=`<style>#ws99{font:13px system-ui;color:#d9ecf4;line-height:1.55}#ws99 *{touch-action:pan-y}#ws99 canvas{position:static;width:min(100%,290px);height:auto;display:block;margin:auto}#ws99 pre{white-space:pre-wrap;font:12px/1.5 monospace}#ws99 button,#ws99 input,#ws99 select{font:600 13px system-ui;padding:9px;margin:3px 0;max-width:100%}#ws99 input{user-select:text;touch-action:auto;width:100%}#ws99 a{color:#7ee5dc}</style>
<button id=wBack>‹ Testing</button> <strong>World Streaming Inspector</strong>
<canvas id=wGrid width=310 height=310></canvas>
<div>🟩 Local detail · 🟦 Loaded geography · 🟨 Loading · 🟥 Failed · Grey outside coverage · White dot driver · Outline active detail</div>
<details><summary>Scenery · active packs</summary><pre id=assetAudit></pre></details><pre id=wStats></pre>
<button id=wJump>Drive east to Gistel</button> <button id=wHome>Slijpe</button>
<p>31 × 31 chunks · 500 m each · recentres with 3 chunks left</p>
<select id=townWest></select> <button id=driveWest>Drive here</button><div hidden><label>Disk limit <select id=wLimit>${[0,16,64,128,256,512].map(n=>'<option value="'+n+'">'+n+' MiB</option>').join('')}</select></label>
<button id=wClear>Clear disk cache</button> <button id=wRetry>Retry failures</button>
<details><summary>Optional static map server</summary><button id=wLocal>Use adjacent maps folder</button><br>Use a trusted HTTPS folder containing .ss99 files. Enter pack origins separated by spaces. New packs load as you approach. Clear disk first when changing datasets.
<input id=wRoot placeholder="https://example.org/maps/"><input id=wIds placeholder="42_16 42_20"><button id=wSave>Save source</button></details>
</div><p>© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors · ODbL</a> · Belgium via Geofabrik. <button hidden id=wExport>Export extension data</button></p>`
panel.id='ws99'
const towns=/*@data towns*/null
for(const name of Object.keys(towns).sort())panel.querySelector('#townWest').add(new Option(name,name))
const cityPanel=document.createElement('section');cityPanel.id='cityTeleport102';cityPanel.hidden=true;menu.append(cityPanel);
cityPanel.innerHTML=`<button id=cityBack102>‹ Testing</button><h3>City teleport</h3><input id=citySearch102 type=search placeholder="Search villages and cities" aria-label="Search villages and cities" style="width:100%;padding:10px;user-select:text;touch-action:auto"><p id=cityStatus102 role=status></p><div id=cityList102 style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:5px;max-height:48vh;overflow:auto;touch-action:pan-y"></div>`;
const cityStatus=$('cityStatus102'),cityList=$('cityList102'),citySearch=$('citySearch102');let cityBusy=false;
const cityNames=Object.keys(towns).sort((a,b)=>a.localeCompare(b,'nl'));
function cityFilter(){const q=citySearch.value.trim().toLocaleLowerCase();const names=cityNames.filter(n=>n.toLocaleLowerCase().includes(q));cityList.replaceChildren();for(const n of names){const b=document.createElement('button');b.textContent=n;b.disabled=cityBusy;b.onclick=()=>cityGo(n);cityList.append(b)}if(!cityBusy)cityStatus.textContent=names.length+' destinations';}
async function cityGo(name){
 if(cityBusy||travelling)return;
 if(race52.running||race52.locked||race52.results){cityStatus.textContent='Finish or cancel the race first.';return}
 cityBusy=true;citySearch.disabled=true;cityFilter();cityStatus.textContent='Loading '+name+'…';
 const [u,v]=towns[name],origin=[x,y];
 try{
  if(!await travel(u,v))throw Error('Map unavailable');
  let best=1500**2,target;
  for(const r of roads)for(let i=1;i<r.p.length;i++){
   const [X,Y]=r.p[i], [P,Q]=r.p[i-1],dx=X-P,dy=Y-Q,l=dx*dx+dy*dy;if(!l)continue;
   const f=Math.max(0,Math.min(1,((u-P)*dx+(v-Q)*dy)/l)),U=P+f*dx,V=Q+f*dy,d=(U-u)**2+(V-v)**2;
   if(d<best&&has(U,V)){best=d;target=[U,V,Math.atan2(dy,dx)]}
  }
  if(!target)throw Error('No nearby loaded road');
  reset();[x,y,a]=target;sync24(true);closeMenu();tick();
 }catch(e){try{await travel(...origin)}catch(_){}cityStatus.textContent='Could not teleport to '+name+': '+e.message;}
 finally{cityBusy=false;citySearch.disabled=false;for(const b of cityList.children)b.disabled=false;}
}
panel.querySelector('#driveWest').onclick=()=>cityGo($('townWest').value);
$('cityTeleportBtn102').onclick=()=>{$('testing53').hidden=true;cityPanel.hidden=false;citySearch.value='';cityFilter();menu.scrollTop=0;};
citySearch.addEventListener('input',cityFilter);
function cityBack(){if(cityBusy)return;cityPanel.hidden=true;show53(true)}
$('cityBack102').onclick=cityBack;
menu.addEventListener('cancel',e=>{if(cityBusy)e.preventDefault()});
menu.addEventListener('close',()=>{cityPanel.hidden=true});

btn.onclick=()=>{$('testing53').hidden=true;panel.hidden=false;menu.scrollTop=0;update()}
function back(){panel.hidden=true;show53(true)}
$('wBack').onclick=back
const old=$('back53').onclick;$('back53').onclick=()=>!cityPanel.hidden?cityBack():panel.hidden?old():back()
menu.addEventListener('close',()=>panel.hidden=true)
init.then(()=>{$('wLimit').value=limit;$('wRoot').value=root;$('wIds').value=[...allowed].join(' ')})
$('wLocal').onclick=()=>{if(!/^https?:$/.test(location.protocol))return notice='Adjacent folder requires HTTP or HTTPS';$('wRoot').value=new URL('maps/',location.href).href;$('wIds').value='42_16 42_20 46_16 46_20';$('wSave').click()}
$('wSave').onclick=()=>{
 const url=$('wRoot').value.trim(),keys=$('wIds').value.trim().split(/\s+/).filter(Boolean)
 if(url&&url!==new URL('maps/',location.href).href&&!/^https:\/\/[^?#]+\/$/.test(url)||keys.length>100||keys.some(k=>!/^\d{2}_\d{1,2}$/.test(k)||ij(k)[0]<30||ij(k)[0]%4!==2||ij(k)[1]%4||!url))return notice='Check folder and pack origins'
 root=url;allowed=new Set(keys);save();notice='Saved · existing cached packs retained'
}
$('wLimit').onchange=async e=>{limit=+e.target.value;save();await trim()}
$('wClear').onclick=async()=>{if(!disk||busy)return notice='Wait for idle storage';await storage('clear');cache.clear();notice='Disk cleared · active packs stay until unloaded'}
$('wRetry').onclick=()=>{fail.clear();notice='';tick()}
$('wExport').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(bundled)]));a.download='Gistel-OSM-ODbL.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
async function jump(east){
 if(race52.running||race52.locked||race52.results)return notice='End the race first'
 if(!await travel(...(east?[14970,10806.9]:spawn)))return;reset();if(east)[x,y,a]=[14970,10806.9,.002];sync24(true);closeMenu()
}
$('wJump').onclick=()=>jump(true);$('wHome').onclick=()=>jump(false)
function status(i,j){
 const k=key(i,j),pk=key(F(i/4)*4,F(j/4)*4)
 return !insideWindow(i,j)||!known.has(pk)?'#354554':fail.has(pk)?'#d95044':region.has(pk)?chunks.has(k)?'#45856b':'#328ad0':'#edb846'
}
const badge=document.createElement('div')
badge.style='position:fixed;left:50%;top:12%;transform:translateX(-50%);padding:8px 14px;background:#102436ee;color:white;border-radius:12px;z-index:90;pointer-events:none;font:14px system-ui'
badge.hidden=true;document.body.append(badge)
function update(){
 badge.hidden=Date.now()>edge;badge.textContent=busy?'Preparing map…':'End of available map · turn back'
 if(panel.hidden)return
 const ctx=$('wGrid').getContext('2d'),set=new Set(lastSet40.split(',').filter(Boolean))
 ctx.fillStyle='#122333';ctx.fillRect(0,0,310,310)
 let n=0
 for(let i=cx-15;i<=cx+15;i++)for(let j=cy-15;j<=cy+15;j++){
  const l=(i-cx+15)*10,t=(j-cy+15)*10
  ctx.fillStyle=status(i,j);ctx.fillRect(l,t,9,9)
  if(region.has(pack(i,j)))n++
  if(set.has(key(i,j))){ctx.strokeStyle='#fff';ctx.strokeRect(l+.5,t+.5,8,8)}
 }
 ctx.fillStyle='white';ctx.beginPath();ctx.arc((x/500-cx+15)*10,(y/500-cy+15)*10,3,0,7);ctx.fill()
 $('assetAudit').textContent='Detected / newly generated\n'+Object.entries(statsWest).map(([k,v])=>k+'   '+v.join(' / ')).join('\n')+'\nPrebuilt scenery excluded from generated totals.'
 $('wStats').textContent=`${geo(x,y).join(', ')} · centre ${cx}_${cy}
Available ${n}/961 · active detail ${set.size}
Local detail ${chunks.size} · resident ${resident40.size}
Packs ${region.size}/${target.size} · kept ${kept} · released ${evicted}
Chunks to edge ${15-Math.max(Math.abs(F(x/500)-cx),Math.abs(F(y/500)-cy))} · shift at 3
Local map · ${Object.keys(bundled).length} packs
Pending packs ${pending.length+Number(!!busy)} · failed ${fail.size}
Local reads ${(bytes/1048576).toFixed(1)} MiB · build ${proc.toFixed(0)} ms
${notice}`
}
setInterval(update,300)
// Coordinates in packs are decimetres. Resolve the rare coincident nodes using source IDs.
const [identityQ,dashQ]=/*@data road-nodes*/null
function roadKeyQ(id,i,p){
 const node=identityQ[id]?.[i]
 return node?'n'+node:Math.round(p[0]*10)*2000000+Math.round(p[1]*10)
}
const cellsQ=new Map(),activeCellsV=cellsQ
function prepareQ(extra,cellsQ=activeCellsV){
 cellsQ.clear()
 const byNode=new Map()
 for(const r of extra){
  if(r.fixed||r.hiddenQ||r.lowerT)continue
  const p=r.p
  for(let i=0;i<p.length;i++){
   const k=roadKeyQ(r.ext,i,p[i]),prev=byNode.get(k)
   if(!prev){byNode.set(k,{r,i});continue}
   if(!prev.more)prev.more=[]
   prev.more.push({r,i})
  }
 }
 for(const root of byNode.values()){
  if(!root.more)continue
  const [X,Y]=root.r.p[root.i],arms=[]
  for(const {r,i} of [root,...root.more]){
   if(r.layerQ!==root.r.layerQ)continue
   for(const step of [-1,1]){
    const q=r.p[i+step];if(!q)continue
    const dx=q[0]-X,dy=q[1]-Y,L=Math.hypot(dx,dy)
    if(L<.01)continue
    arms.push({r,i,step,c:dx/L,s:dy/L,L,w:r.w/2,a:Math.atan2(dy,dx)})
   }
  }
  if(arms.length<2||arms.length===2&&arms[0].w===arms[1].w)continue
  const obj={X,Y,arms}
  for(let a=F((X-34)/100);a<=F((X+34)/100);a++)for(let b=F((Y-34)/100);b<=F((Y+34)/100);b++){
   const k=a*4096+b
   if(!cellsQ.has(k))cellsQ.set(k,[])
   cellsQ.get(k).push(obj)
  }
 }
}
function shapeQ(o){
 if(o.polys)return o
 const {X,Y,arms}=o,at=(a,d,h)=>[X+a.c*d-a.s*h,Y+a.s*d+a.c*h]
 const polys=o.polys=[],cuts=o.cuts=[],rims=o.rims=[]
 arms.sort((a,b)=>a.a-b.a)
 if(arms.length===2){
  const [u,v]=arms[0].w<arms[1].w?arms:[arms[1],arms[0]]
  if(u.c*v.c+u.s*v.s>-.65)return o
  const L=Math.min(13,u.L*.48,Math.max(4,(v.w-u.w)*4))
  if(L<1)return o
  const ring=[]
  for(const side of [1,-1]){
   const edge=[],rim=[]
   for(let j=0;j<=8;j++){
    const t=j/8,h=v.w+(u.w-v.w)*t*t*(3-2*t)
    edge.push(at(u,t*L,side*h));rim.push(at(u,t*L,side*(h-.45)))
   }
   ring.push(...(side===1?edge:edge.reverse()))
   if(u.r.marked&&v.r.marked)rims.push(rim)
  }
  polys.push(ring)
  return o
 }
 const max=Math.max(...arms.map(a=>a.w))
 for(let i=0;i<arms.length;i++){
  const a=arms[i],b=arms[(i+1)%arms.length]
  a.trim=Math.min(12,max+1.15)
  const sin=a.c*b.s-a.s*b.c,cos=a.c*b.c+a.s*b.s
  if(cos<-.995&&a.r.marked&&b.r.marked&&Math.abs(a.w-b.w)<.05){
   // The uninterrupted outside edge of a through road at a T.
   o.backQ??=[]
   o.backQ.push([a,b])
  }
  if(sin<.12)continue
  // Intersection of the inner offset rays. Round the exposed asphalt corner.
  const A=(b.w+a.w*cos)/sin,B=(a.w+b.w*cos)/sin
  if(A<0||B<0)continue
  a.reach=Math.max(a.reach||0,Math.min(30,A+.55))
  b.reach=Math.max(b.reach||0,Math.min(30,B+.55))
  const D=Math.min(5.5,.9*Math.min(a.w,b.w)+.8,a.L*.92-A,b.L*.92-B,30-Math.max(A,B))
  if(D<.25)continue
  const P=at(a,A+D,a.w),Q=at(b,B+D,-b.w),C=at(a,A,a.w),ring=[[X,Y],P]
  for(let j=1;j<8;j++){
   const t=j/8,u=1-t
   ring.push([u*u*P[0]+2*u*t*C[0]+t*t*Q[0],u*u*P[1]+2*u*t*C[1]+t*t*Q[1]])
  }
  ring.push(Q);polys.push(ring)
  a.reach=Math.max(a.reach,A+D);b.reach=Math.max(b.reach,B+D)
 }
 for(const a of arms){
  if(!a.r.marked)continue
  let left=Math.max(a.trim,a.reach||0),j=a.i
  const p=[[X-a.c*1.65,Y-a.s*1.65],[X,Y]]
  while(left>.01&&a.r.p[j+a.step]){
   const [u,v]=a.r.p[j],[x,y]=a.r.p[j+a.step],L=Math.hypot(x-u,y-v)
   j+=a.step;if(!L)continue
   const t=Math.min(1,left/L);p.push([u+t*(x-u),v+t*(y-v)]);left-=L
  }
  if(p.length>1)cuts.push([p,a.w*2-.38])
 }
 for(const [a,b] of o.backQ||[]){
  const outer=(v,sign)=>at(v,Math.min(v.L,Math.max(v.trim,v.reach||0)+.2),sign*(v.w-.45))
  rims.push([outer(a,1),at(a,0,a.w-.45),outer(b,-1)])
 }
 return o
}
function patchesQ(u,v){return cellsQ.get(F(u/100)*4096+F(v/100))||[]}
function parkingAt(u,v){
 return surfaceWest(8).some(f=>f.parkingLot&&u>=f.l&&u<=f.r&&v>=f.u&&v<=f.b&&f.contains(u,v))
}
function pavedQ(u,v){
 for(const o of patchesQ(u,v)){
  if(Math.abs(o.X-u)>33||Math.abs(o.Y-v)>33)continue
  for(const p of shapeQ(o).polys)if(inside(p,u,v))return true
 }
 return false
}
function paintQ(rs,u,v){
 const nearby=patchesQ(u,v)
 g.save();g.lineJoin='round';g.lineCap='round'
 const pavement=asphalt64(true),stripe=closePaint17?fineMaterial17("stripe"):null
 g.strokeStyle=pavement
 for(const r of rs){path(r.p);g.lineWidth=r.w;g.stroke()}
 // Only paint the two edges. A cap across the end of a way creates a false stop line.
 g.lineCap='butt'
 for(const r of rs){
  if(!(r.marked??(r.w>=9)))continue
  if(!r.edgesQ){
   const sides=[[],[]],p=r.p
   let prev=null
   for(let i=0;i<p.length;i++){
    const [x,y]=p[i],q=p[i+1]
    let next=null
    if(q){const dx=q[0]-x,dy=q[1]-y,L=Math.hypot(dx,dy);if(L>.001)next=[-dy/L,dx/L]}
    const a=prev||next,b=next||prev
    if(!a)continue
    const d=(r.w/2-.45)/Math.max(.85,1+a[0]*b[0]+a[1]*b[1])
    for(let n=0;n<2;n++){const s=n?d:-d;sides[n].push([x+s*(a[0]+b[0]),y+s*(a[1]+b[1])])}
    prev=next||prev
   }
   r.edgesQ=sides
  }
  g.strokeStyle=stripe||'#eee8cd';g.lineWidth=.2
  for(const side of r.edgesQ){path(side);g.stroke()}
 }
 for(const o of nearby){
  for(const p of shapeQ(o).polys)poly(p,pavement)

 }
 g.setLineDash([5,7]);g.strokeStyle=stripe||'#ede9d6';g.lineWidth=.45
 for(const r of rs)if((r.marked??(r.w>=9))&&!r.noStripeQ){
  path(r.p);g.lineDashOffset=dashQ[r.ext]||0;g.stroke()
 }
 g.setLineDash([]);g.lineDashOffset=0;g.strokeStyle=pavement
 for(const o of nearby)for(const [p,w] of o.cuts){path(p);g.lineWidth=w;g.stroke()}
 g.strokeStyle=stripe||'#eee8cd';g.lineWidth=.2
 for(const o of nearby)for(const p of o.rims){path(p);g.stroke()}
 g.restore()
}

const monitorV=document.createElement('div')
monitorV.style.cssText='position:fixed;top:56px;left:8px;z-index:60;white-space:pre;background:#091d30df;color:#bcf5dc;padding:7px 10px;border-radius:8px;font:11px/1.5 monospace;pointer-events:none'
monitorV.hidden=true;document.body.append(monitorV)
let framesV=0,sinceV=performance.now(),waitingV=false
$('monitorV').onclick=()=>{
 monitorV.hidden=!monitorV.hidden
 $('monitorV').textContent='Stream monitor · '+(monitorV.hidden?'off':'on')
 sinceV=performance.now();framesV=0
}
function sampleV(ok){
 if(!ok&&!waitingV)perfV.waits++
 waitingV=!ok
 if(monitorV.hidden)return
 if(ok)framesV++
 const now=performance.now(),elapsed=now-sinceV
 if(elapsed<500)return
 monitorV.textContent=Math.round(1000*framesV/elapsed)+' FPS   Worker '+perfV.worker+'   Pauses '+perfV.waits+
 '\nTiles '+resident40.size+'   Packs '+region.size+'/'+target.size+'   Queue '+(pending.length+(busy?1:0))+
 '\nAhead '+perfV.ahead+' m   '+(jobV?'Preparing':'Active')+'   Swaps '+perfV.builds+
 '\nLast prep '+Math.round(perfV.prep)+' ms   Commit '+Math.round(perfV.commit)+' ms'
 framesV=0;sinceV=now
}

return {previewRows,bikeRacks:r=>surfaceWest(r).filter(f=>f.bikeRack),parkingAt,get taxiPlaces(){return taxiPlaces},nearTrack,railBridges,yardRevision:()=>surfaceWest,yards:r=>surfaceWest(r).filter(f=>f.farmyard),sampleV,endpointR,overTracksR,railOverR:radius=>railOverR(radius),paintQ,pavedQ,regionWaterP,region,tile,list,assetList,roadGrid,regionIds,raceEdges,covers,travel,get centre(){return [cx,cy]},audit:()=>({cx,cy,generation,kept,evicted,packs:region.size,target:target.size,stats:statsWest,example:exampleWest,notice,fail:[...fail.keys()],busy,pending:pending.length}),get revision(){return version},settle,get radius(){return 15},townAt:(u,v)=>{
 let name='',best=Infinity
 for(const [n,[a,b]] of Object.entries(towns)){const r=(a-u)**2+(b-v)**2;if(r<best){best=r;name=n}}
 return name
},inWindow:([u,v],X=x,Y=y)=>covers(u,v),ids,has,guard,chunks,live,tick,status,geo,load}
})()
