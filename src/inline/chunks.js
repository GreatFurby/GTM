// Derived from the original OSM bridge/layer tags and the final road deck profiles.
const pathElevation70=/*@data elevation*/null;
function groundPath70(f){
 if(f.bridgeR&&spansU.has(f.id))return []
 const pieces=pathElevation70.ground[f.id]
 if(!pieces)return [f]
 return pieces.filter(p=>p.length>1).map(p=>{
  const us=p.map(q=>q[0]),vs=p.map(q=>q[1]),r=f.w/2
  return {...f,p,box:[Math.min(...us)-r,Math.min(...vs)-r,Math.max(...us)+r,Math.max(...vs)+r]}
 })
}
// Absolute metres east/south. Reuse shared geometry until its last tile leaves the ring.
const resident40 = new Map(),
  pending40 = new Map(),
  active40 = new Map()
let lastSet40 = '',
  nearPaving40 = () => [],
  failure40 = 0
async function json40(url) {
 if(url.startsWith('map/tiles/')||url.startsWith('map/inspect/')){
 const id=url.split("/").pop().split(".")[0],q=stream99.chunks.get(id)||stream99.tile(id);if(q)return url.startsWith('map/inspect/')?q.raw:q
 }
  const r = await fetch(url)
  if (!r.ok) throw Error(url + ' ' + r.status)
  return r.json()
}

function keys40(u, v, r) {
  return stream99.ids(u,v,r)
}

function directV(id){
 const q=stream99.chunks.get(id)||stream99.tile(id)
 if(q)resident40.set(id,q)
 return q
}
function request40(id) {
  if(!resident40.has(id))directV(id)
  if (resident40.has(id)) return Promise.resolve(resident40.get(id))
  if (!pending40.has(id)) {
    pending40.set(id, json40('map/tiles/' + id + '.json').then(data => {
      resident40.set(id, stream99.chunks.get(id)||stream99.tile(id)||data)
      return data
    }).finally(() => pending40.delete(id)))
  }
  return pending40.get(id)
}

function ready40() {
 if(!stream99.has(x,y)){ $('load40').hidden=false;$('load40').textContent='Loading nearby streets…';return false }
  const radius = Math.max(415, Math.max(innerWidth, innerHeight) / 8 + 195)
  const hotV=keys40(x,y,radius),bufferV=keys40(x,y,radius+115)
  if(!race52.running&&lastSet40&&hotV.every(k=>lastSet40.split(',').includes(k))&&lastSet40.split(',').every(k=>bufferV.includes(k))){
    $('load40').hidden=true;return true
  }
  const group = race52.tiles57(keys40(x, y, radius+55),50),
    signature = group.join()
  if (signature === lastSet40) {
    $('load40').hidden = true;
    return true
  }
  const need = group.filter(k => !resident40.has(k)&&!directV(k))
  if (need.length) {
    $('load40').hidden = false
    if (Date.now() > failure40) {
      $('load40').textContent = 'Loading surroundings…'
      for (const k of need)
        if (!pending40.has(k)) request40(k).catch(() => {
          failure40 = Date.now() + 2500;
          $('load40').textContent = 'Map unavailable · retrying…'
        })
    }
    return false
  }
  $('load40').hidden = true
  const blocks = new Map(),
    paths = new Map()
  for (const k of group) {
    const tile = resident40.get(k)
    for (const [id, p, code, seed] of tile.b) {
      if (blocks.has(id)) continue
      const shape = active40.get(id) || trimFrontage28(p)
      shape.code = code;
      shape.roof = id % 4;
      shape.uid = id
      if (seed != null) oldSeed28.set(shape, seed)
      blocks.set(id, shape)
    }
    for (const f of tile.s) paths.set(f.id, f)
  }
  blocks24.clear();
  lots.clear()
  const groundPaths=joinsR([...paths.values()].filter(f=>!f.tunnelR).flatMap(groundPath70))
  indexVerges673(groundPaths)
  buildings = []
  for (const id of [...blocks.keys()].sort((a, b) => a - b)) {
    const p = blocks.get(id);
    buildings.push(p)
    registerLot40(p);
    active40.set(id, p)
    registerBlock40(p)
  }
  for (const id of active40.keys())
    if (!blocks.has(id)) active40.delete(id)
  nearBuildings = index(buildings)
  nearPaving40 = index(groundPaths.sort((a, b) => b.w - a.w || a.id - b.id))
  lastSet40 = signature
  const keep = race52.tiles57(keys40(x, y, radius + 405),140)
  carBlast.pruneWrecks(keep);fuel.prune(keep)
  for (const k of resident40.keys())
    if (!keep.includes(k)) resident40.delete(k)
  for (const k of keep)
    if (!resident40.has(k) && !pending40.has(k)&&!directV(k)) request40(k).catch(() => {})
  return true
}

function gap40(p, u, v) {
  let best = Infinity
  for (let j = 1; j < p.length; j++) {
    if(p.breaksO?.has(j))continue;
    const [a, b] = p[j - 1], dx = p[j][0] - a, dy = p[j][1] - b
    const t = Math.max(0, Math.min(1, ((u - a) * dx + (v - b) * dy) / (dx * dx + dy * dy || 1)))
    best = Math.min(best, (u - a - dx * t) ** 2 + (v - b - dy * t) ** 2)
  }
  return Math.sqrt(best)
}

// Close narrow seams only where a paved boundary faces a wall. Keep the
// surveyed outline unchanged for the inspector and parking layout.
const pavingJoins40=new WeakMap()
function frontageJoins40(f){
  if(f.w||!f.hard||f.bridgeR||f.tunnelR||!['parking','pedestrian','footway'].includes(f.kind))return []
  const cached=pavingJoins40.get(f)
  if(cached?.source===nearBuildings)return cached.joins
  const joins=[],p=f.p
  for(let i=1;i<p.length;i++){
    if(p.breaksO?.has(i))continue
    const [u,v]=p[i-1],[a,b]=p[i],L=Math.hypot(a-u,b-v)
    if(L<.1)continue
    const c=(a-u)/L,s=(b-v)/L,N=Math.ceil(L/.65)
    const sign=inside(p,(u+a)/2-s*.03,(v+b)/2+c*.03)?-1:1
    const n=-s*sign,m=c*sign
    for(let j=0;j<N;j++){
      const d=(j+.5)*L/N,X=u+c*d,Y=v+s*d
      let gap=Infinity
      for(const block of blocks24.get((X>>6)*512+(Y>>6))||[]){
        const box=block.box24
        if(X<box.l-1.1||X>box.r+1.1||Y<box.t-1.1||Y>box.b+1.1)continue
        gap=Math.min(gap,edgeDistance28(block,X,Y,n,m,1.1))
      }
      if(!Number.isFinite(gap))continue
      const half=L/N/2+.035
      const at=(d,w)=>[X+c*d+n*w,Y+s*d+m*w]
      joins.push([at(-half,-.05),at(half,-.05),at(half,gap+.12),at(-half,gap+.12)])
    }
  }
  pavingJoins40.set(f,{source:nearBuildings,joins})
  return joins
}

function hard40(u, v, pad = 0) {
  for (const f of nearPaving40(Math.max(Math.abs(x - u), Math.abs(y - v)) + 16)) {
    const margin=pad+(f.w?f.w/2:1.25); if (!f.hard || u < f.box[0] - margin || u > f.box[2] + margin || v < f.box[1] - margin || v > f.box[3] + margin) continue
    if ((!f.w && inside(f.p, u, v)) || gap40(f.p, u, v) <= f.w / 2 + pad) return true
    if(!f.w&&frontageJoins40(f).some(p=>inside(p,u,v)))return true
  }
  return false
}
// World-anchored joint lines carry seamlessly across 100 metre raster cache boundaries.
let pavers40

function paving40() {
  if (!pavers40) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 64
    const q = tile.getContext('2d')
    q.fillStyle = '#d8cbb1';
    q.fillRect(0, 0, 64, 64)
    for (let i = 0; i < 8; i++)
      for (let j = -1; j < 4; j++) {
        q.fillStyle = 'rgba(100,75,60,' + (.03 + rnd(i * 13 + j) * .065) + ')'
        q.fillRect(j * 16 + (i % 2) * 8, i * 8, 15, 7)
      }
    pavers40 = g.createPattern(tile, 'repeat')
    pavers40.setTransform(new DOMMatrix().rotate(-32).scale(.072))
  }
  return pavers40
}

// Source materials keyed by OSM way. The renderer runs only on terrain cache builds.
const cycleTags67=/*@data cycle-tags*/null, cyclePatterns67=new Map()
const cyclePalette67={
 asphalt:[171,87,68,12], paved:[142,111,101,11],
 concrete:[178,175,161,8], 'concrete:plates':[165,164,154,9],
 paving_stones:[163,85,66,9],sett:[140,136,127,14],
 wood:[155,119,81,12],fine_gravel:[194,170,129,19],
 gravel:[178,156,122,28],compacted:[177,144,105,14]
}
function cycleTexture67(kind,shade){
 const key=kind+shade
 if(cyclePatterns67.has(key))return cyclePatterns67.get(key)
 const c=document.createElement('canvas'),S=128
 c.width=c.height=S
 const q=c.getContext('2d'),im=q.createImageData(S,S),data=im.data
 const [R,G,B,grain]=cyclePalette67[kind]
 let seed=73+shade*11+R
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296-.5}
 // Periodic coarse and fine noise, sampled at the terrain atlas resolution.
 const grid=Array.from({length:256},noise)
 function cloud(i,j){
   const u=i>>3,v=j>>3,h=(i%8)/8,k=(j%8)/8
   const row=n=>grid[(n&15)*16+u]*(1-h)+grid[(n&15)*16+((u+1)&15)]*h
   return row(v)*(1-k)+row(v+1)*k
 }
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){
   const k=(j*S+i)*4,l=shade*6+cloud(i,j)*18+(noise()+noise())*grain
   data[k]=R+l;data[k+1]=G+l;data[k+2]=B+l;data[k+3]=255
 }
 q.putImageData(im,0,0)
 const pat=g.createPattern(c,'repeat')
 pat.setTransform(new DOMMatrix().scale(.25))
 cyclePatterns67.set(key,pat)
 return pat
}
// Only taper paths which share a mapped endpoint on the same level.
function joinsR(paths){
 const groups=new Map(),add=[]
 for(const f of paths){
  if(!f.w||!['cycleway','footway','path','pedestrian'].includes(f.kind)||f.tunnelR||f.bridgeR||f.p.length<2)continue
  for(const i of [0,f.p.length-1]){
   const k=[f.layerR,f.kind==='cycleway'?'b':'w',stream99.endpointR(f.id,i,f.p[i])].join('|')
   if(!groups.has(k))groups.set(k,[])
   groups.get(k).push([f,i])
  }
 }
 for(const group of groups.values()){
  if(group.length<2)continue
  const W=Math.max(...group.map(([f])=>f.w))
  for(const [f,i] of group){
   if(W-f.w<.15)continue
   const [u,v]=f.p[i],[a,b]=f.p[i?i-1:1],D=Math.hypot(a-u,b-v)
   if(D<.4)continue
   const len=Math.min(D*.48,(W-f.w)*2.5+1,5),at=k=>[u+(a-u)*len*k/(6*D),v+(b-v)*len*k/(6*D)]
   for(let j=0;j<6;j++){
    const p=[at(j),at(j+1)],w=f.w+(W-f.w)*(1-(j+.5)/6)
    add.push({...f,p,w,box:[Math.min(u,a),Math.min(v,b),Math.max(u,a),Math.max(v,b)],taperR:true})
   }
  }
 }
 return paths.concat(add)
}
function topPathsR(){
 const list=nearPaving40(75).filter(f=>f.w&&(f.crossR||f.bridgeR)&&!f.tunnelR&&f.box[0]<=x+55&&f.box[2]>=x-55&&f.box[1]<=y+55&&f.box[3]>=y-55&&!pathElevation70.ground[f.id])
 if(!list.length)return
 g.save();g.lineJoin=g.lineCap='round'
 for(const f of list)if(f.kind!=='cycleway'){
  path(f.p);g.strokeStyle=paving40();g.lineWidth=Math.max(.4,f.w-.18);g.stroke()
 }
 for(const f of list)if(f.kind==='cycleway'&&f.bridgeR)paintCycle67(f,0)
 for(const f of list)if(f.kind==='cycleway')paintCycle67(f,1)
 g.restore()
}

function paintCycle67(f,pass){
 const kind=Object.hasOwn(cyclePalette67,f.surfaceR)?f.surfaceR:cycleTags67[f.id]||'asphalt',w=f.w,p=f.p
 const loose=kind==='gravel'||kind==='fine_gravel'||kind==='compacted'
 const brick=kind==='paving_stones'||kind==='sett',wood=kind==='wood'
 const concrete=kind.startsWith('concrete')
 const shade=0
 path(p)
 function coat(width,color){g.lineWidth=width;g.strokeStyle=color;g.stroke()}
 if(pass===0){coat(w,loose?'#877551':wood?'#644633':'#65574b')
 if(!loose)coat(w-.21,wood?'#aa855c':concrete?'#d1cdbd':'#cebaa1');return}
 const width=w-(loose?.26:.52)
 coat(width,cycleTexture67(kind,shade))


 if(f.taperR||!(brick||wood||concrete))return
 // Run masonry courses, decking and expansion joints across the local tangent.
 const pitch=brick?.5:wood?.48:kind==='concrete:plates'?2.8:4.6
 const rows=brick?Math.max(2,Math.round(width/.48)):1
 let dist=0
 g.save();g.lineCap='butt';g.beginPath()
 function seam(u,v,c,s,m,n,M,N){
   g.moveTo(u+c*m-s*n,v+s*m+c*n);g.lineTo(u+c*M-s*N,v+s*M+c*N)
 }
 for(let i=1;i<p.length;i++){
   const [u,v]=p[i-1],[U,V]=p[i],len=Math.hypot(U-u,V-v)
   if(len<.001)continue
   const c=(U-u)/len,s=(V-v)/len
   if(Math.min(u,U)<x+56&&Math.max(u,U)>x-56&&Math.min(v,V)<y+56&&Math.max(v,V)>y-56){
     for(let j=0;j<rows;j++){
       const n=width*(j/rows-.5),N=n+width/rows
       if(j)seam(u,v,c,s,0,n,len,n)
       const gap=brick?pitch*2:pitch,phase=brick?(j%2)*pitch:pitch*.5
       for(let m=Math.ceil((dist-phase)/gap)*gap+phase-dist;m<len;m+=gap)seam(u,v,c,s,m,n,m,N)
     }
   }
   dist+=len
 }
 coat(brick?.13:wood?.105:.135,brick?'#481f1799':wood?'#402718ad':'#605c528a')
 g.restore()
}


// Crossing fragments and approach bars are derived from the connected cycle network.
// Index by raster tile, including the gutter and stroke width.
const cycleMap672=new Map()
function register672(item,bar){
 const p=bar?item:item.p,us=p.map(a=>a[0]),vs=p.map(a=>a[1])
 for(let i=Math.floor((Math.min(...us)-4)/100);i<=Math.floor((Math.max(...us)+4)/100);i++)
 for(let j=Math.floor((Math.min(...vs)-4)/100);j<=Math.floor((Math.max(...vs)+4)/100);j++){
   const k=i*512+j
   if(!cycleMap672.has(k))cycleMap672.set(k,{cross:[],bars:[]})
   cycleMap672.get(k)[bar?'bars':'cross'].push(item)
 }
}
{
 const data=/*@data cycle-crossings*/null
 for(const f of data.cross)register672(f,false)
 for(const p of data.bars)register672(p,true)
}
function paintNetwork672(crossing=false){
 const tile=cycleMap672.get(Math.floor(x/100)*512+Math.floor(y/100))
 const list=crossing?(tile?.cross||[]):nearPaving40(70).filter(f=>f.kind==='cycleway'&&f.w&&f.box[0]<=x+55&&f.box[2]>=x-55&&f.box[1]<=y+55&&f.box[3]>=y-55)
 if(!list.length&&!tile)return
 g.save()
 g.lineJoin=g.lineCap='round'
 // All outer rims first, then all interiors, so no rim cuts across a branch.
 // Crossing fragments carry surface only. Their ends are internal to a longer path.
 if(!crossing)for(const f of list)paintCycle67(f,0)
 for(const f of list)paintCycle67(f,1)
 if(tile){
   g.lineCap='butt';g.strokeStyle='#faf7e9ed';g.lineWidth=.31
   for(const p of tile.bars){path(p);g.stroke()}
 }
 g.restore()
}

const parkingLayouts72=/*@data parking*/null;
const parkingPaths72=new Map();
function paintParking72(f){
 poly(f.p,asphalt64());
 let marks=parkingPaths72.get(f.id);
 if(!marks){marks=new Path2D();for(const p of parkingLayouts72[f.id]||[]){marks.moveTo(...p[0]);for(let j=1;j<p.length;j++)marks.lineTo(...p[j]);}parkingPaths72.set(f.id,marks);}
 g.save();g.lineWidth=.12;g.lineCap='butt';g.lineJoin='miter';g.strokeStyle='#e7e5d9';g.stroke(marks);g.restore();
}

function paintSurfaces40() {
  g.save();
  g.lineJoin = g.lineCap = 'round'
  for (const f of nearPaving40(70)) {
    if (f.box[0] > x + 55 || f.box[2] < x - 55 || f.box[1] > y + 55 || f.box[3] < y - 55) continue
    if((f.kind==='cycleway'||f.kind==='footway'||f.kind==='path'||f.kind==='pedestrian') && f.w)continue
    const color = f.kind === 'pedestrian' && f.color === '#d8cbb1' ? paving40() : f.color
    if (!f.w) {
      for(const p of frontageJoins40(f))poly(p,f.kind==='parking'?asphalt64():color)
      if(f.kind==='parking'){paintParking72(f);continue;}
      poly(f.p, color);
      continue
    }
    path(f.p);
    g.strokeStyle = color;
    g.lineWidth = f.w;
    g.stroke()
  }
  // Connected paths share a single border and textured interior.
  const walks=nearPaving40(70).filter(f=>(f.kind==='footway'||f.kind==='path'||f.kind==='pedestrian')&&f.w&&f.box[0]<=x+55&&f.box[2]>=x-55&&f.box[1]<=y+55&&f.box[3]>=y-55)
  for(const f of walks){path(f.p);g.lineWidth=f.w;g.strokeStyle='#a89f8c';g.stroke()}
  for(const f of walks){path(f.p);g.lineWidth=Math.max(.2,f.w-.18);g.strokeStyle=paving40();g.stroke()}
  paintNetwork672()
  g.restore()
}
