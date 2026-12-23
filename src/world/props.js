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
const crowns29 = new Map()

function crown29(u, v, r, t) {
  const key = Math.floor(t * 24) % 25
  let sprite = crowns29.get(key)
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = 72
    const q = sprite.getContext('2d')
    q.translate(36, 36);
    q.scale(32, 32)
    const dot = (x, y, r, c) => {
      q.fillStyle = c;
      q.beginPath();
      q.arc(x, y, r, 0, 7);
      q.fill()
    }
    dot(0, 0, 1.08, '#193f32')
    for (let j = 0; j < 6; j++) {
      const a = key / 24 + j * Math.PI / 3,
        dx = Math.cos(a),
        dy = Math.sin(a)
      dot(.49 * dx, .49 * dy, .56, dx + dy < 0 ? '#508442' : '#2e643a')
    }
    dot(-.13, -.18, .68, '#679949')
    dot(-.32, -.39, .34, '#95b952')
    crowns29.set(key, sprite)
  }
  const s = r * 1.125
  g.drawImage(sprite, u - s, v - s, s * 2, s * 2)
}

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
  crown29(0,0,r,t)
  // Fine foliage highlights give the ball of leaves a little depth.
  for(let j=0;j<7;j++){
    const a=t+j*2.399, d=r*(.22+.48*rnd(j+t*59))
    disc(Math.cos(a)*d,Math.sin(a)*d,r*(.09+.07*rnd(j+18+t)),j%2?'#b4cc6b88':'#234f315e')
  }
  g.restore()
}
function shrubsDraw69(w,h,z){
 const rx=w/(2*z)+5,ry=h/(2*z)+5,lens=Math.max(65,innerWidth/(2*z)*1.25)
 for(const q of shrubsNear69(x,y,Math.max(rx,ry)+3)){
   const [[u,v],r,t]=q
   if(Math.abs(u-x)>rx || Math.abs(v-y)>ry || !bench&&debris.has(q))continue
   const H=.6+r*.78,k=depth?H/lens:0,U=u+(u-x)*k,V=v+(v-y)*k
   disc(u+H*sunShadow28.x,v+H*sunShadow28.y,r*.99,'#13213755')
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
      disc(u + 1.9, v + 2.4, r, '#17201460')
      disc(u, v, r, '#204631')
      disc(u - r * .23, v + r * .16, r * .72, '#336136')
      disc(u + r * .26, v - r * .22, r * .65, '#497b3b')
      disc(u - r * .31, v - r * .36, r * .53, '#699541')
      disc(u - r * .46, v - r * .51, r * .22, '#95b858')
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
