reset();

function path(p) {
  g.beginPath();
  p.forEach(([u, v], i) => i && !p.breaksO?.has(i) ? g.lineTo(u, v) : g.moveTo(u, v))
}

function poly(p, color) {
  path(p);
  g.closePath();
  g.fillStyle = color;
  g.fill()
}

function dist(p, q) {
  let dx = q[0] - p[0],
    dy = q[1] - p[1],
    t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - p[0] - t * dx, y - p[1] - t * dy)
}

function inside(p, X, Y) {
  let b = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if(p.breaksO?.has(i))continue;
    let [u, v] = p[i], [s, t] = p[j];
    if ((v > Y) != (t > Y) && X < (s - u) * (Y - v) / (t - v) + u) b = !b
  }
  return b
}
let props24 = base40.props.map(q => {
    q.p = [q[0]];
    return q
  }),
  nearProps = index(props24)
// Seeded offline against v0.28 parcels, banks and clearance geometry.
// Trees and shrubs use normal prop damage. Reeds stay decorative.
const nearLow29 = index(base40.low.map(q => {
  q.p = [q[0]];
  return q
}))
// Each texture level contains the same nine crowns. Downsample once so dense
// parks don't have to filter hundreds of full-size images on every frame.
const canopy29=(()=>{
  const sheet=new Image(),levels=[],shadows=[]
  function atlas(size,source){
    const c=document.createElement('canvas')
    c.width=c.height=size*3
    const q=c.getContext('2d')
    q.imageSmoothingQuality='high'
    q.drawImage(source,0,0,c.width,c.height)
    return c
  }
  sheet.onload=()=>{
    const full=atlas(384,sheet),q=full.getContext('2d')
    // Feather the tips where neighbouring crowns meet on the sheet.
    q.globalCompositeOperation='destination-in'
    for(let i=0;i<9;i++){
      const x=i%3*384,y=Math.floor(i/3)*384
      const mask=q.createRadialGradient(x+192,y+192,168,x+192,y+192,192)
      mask.addColorStop(0,'black');mask.addColorStop(1,'transparent')
      q.save();q.beginPath();q.rect(x,y,384,384);q.clip()
      q.fillStyle=mask;q.fillRect(x,y,384,384);q.restore()
    }
    levels.push(full)
    for(const size of [192,96,48,24,12])levels.push(atlas(size,levels.at(-1)))
    // Reuse the silhouette for shadows instead of solid circles.
    const shade=atlas(96,levels[2]),ctx=shade.getContext('2d')
    ctx.globalCompositeOperation='source-in';ctx.fillStyle='#101e2b68'
    ctx.fillRect(0,0,shade.width,shade.height)
    shadows.push(shade)
    for(const size of [48,24,12])shadows.push(atlas(size,shadows.at(-1)))
  }
  sheet.src='data:image/webp;base64,@@asset:foliage.webp@@'
  function draw(u,v,r,id,shadow=false){
    const images=shadow?shadows:levels
    if(!images.length){disc(u,v,r,shadow?'#13213755':'#497b3b');return}
    const radius=r*1.14,pixels=radius*2*zoom
    let level=0
    while(level+1<images.length&&images[level+1].width/3>=pixels)level++
    const image=images[level],size=image.width/3
    g.drawImage(image,id%3*size,Math.floor(id/3)*size,size,size,u-radius,v-radius,radius*2,radius*2)
  }
  const trees=[0,1,2,4,5]
  return {draw,tree:(u,v)=>trees[Math.floor(rnd(u*31+v*17)*trees.length)],
    bush:t=>6+Math.floor(rnd(t*71)*3)}
})()

// A small fixed grid keeps physical shrubs cheap to query even inside large parks.
const shrubGrid69=new Map()
for(const q of base40.low) if(q[3]===0){
  const [u,v]=q[0], k=(Math.floor(u/16))*1024+Math.floor(v/16)
  if(!shrubGrid69.has(k)) shrubGrid69.set(k,[])
  shrubGrid69.get(k).push(q)
}
function shrubsNear69(u,v,r){
  const out=[]
  for(let i=Math.floor((u-r)/16);i<=Math.floor((u+r)/16);i++)
    for(let j=Math.floor((v-r)/16);j<=Math.floor((v+r)/16);j++)
      for(const q of shrubGrid69.get(i*1024+j)||[])
        if(Math.abs(q[0][0]-u)<=r&&Math.abs(q[0][1]-v)<=r)out.push(q)
  return out
}
function shrubCrown69(u,v,r,t,rot=0){
  g.save();g.translate(u,v);g.rotate(rot)
  canopy29.draw(0,0,r,canopy29.bush(t))
  g.restore()
}
function shrubsDraw69(w,h,z){
 const rx=w/(2*z)+5,ry=h/(2*z)+5,lens=Math.max(65,innerWidth/(2*z)*1.25)
 for(const q of shrubsNear69(x,y,Math.max(rx,ry)+3)){
   const [[u,v],r,t]=q
   if(Math.abs(u-x)>rx || Math.abs(v-y)>ry || !bench&&debris.has(q))continue
   const H=.6+r*.78,k=depth?H/lens:0,U=u+(u-x)*k,V=v+(v-y)*k
   canopy29.draw(u+H*sunShadow28.x,v+H*sunShadow28.y,r,canopy29.bush(t),true)
   disc(u,v,r*.69,'#385331')
   line(u,v,U,V,'#68543a',Math.max(.12,r*.31))
   shrubCrown69(U,V,r,t)
 }
}
function foliage29(rx,ry,bank){
 if(!bank)return
 for(const [[u,v],r,t,k] of nearLow29(Math.max(rx,ry)+4)){
   if(k!==2 || Math.abs(x-u)>rx+4 || Math.abs(y-v)>ry+4)continue
   for(let j=-2;j<=2;j++){
     const h=r*(.76+.74*rnd(t+j)),X=u+j*.23*r
     line(u+j*.075,v,X,v-h,j?'#657634':'#9a9346',.145*r)
     if(!j||rnd(t+j+6)>.66)line(X,v-h,X,v-h-.28*r,'#c7ab61',.16*r)
   }
 }
}

function disc(u, v, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(u, v, r, 0, Math.PI * 2);
  g.fill()
}

function roadside(w, h, z) {
  const rx = w / (2 * z) + 10,
    ry = h / (2 * z) + 10
  for (const prop of nearProps(Math.max(rx, ry))) {
    if (!bench && debris.has(prop)) continue;
    const [
      [u, v], r, t
    ] = prop
    if (Math.abs(x - u) > rx || Math.abs(y - v) > ry) continue
    if (r) {
      const id=canopy29.tree(u,v)
      canopy29.draw(u+1.9,v+2.4,r,id,true)
      canopy29.draw(u,v,r,id)
    } else {
      g.save();
      g.translate(u, v)
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(3, 4);
      g.strokeStyle = '#10192270';
      g.lineWidth = .38;
      g.stroke()
      disc(0, 0, .49, '#212b31');
      disc(0, 0, .3, '#b4bfc0')
      g.rotate(t);
      g.fillStyle = '#283136';
      g.fillRect(0, -.23, 1.9, .46)
      g.fillStyle = '#bec9cb';
      g.fillRect(0, -.14, 1.9, .24)
      disc(1.9, 0, .83, '#ffec982e');
      disc(1.9, 0, .52, '#394047');
      disc(1.9, 0, .38, '#ffeb9e')
      g.restore()
    }
  }
}
