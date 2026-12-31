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

function lampLens(color){
  g.beginPath();g.roundRect(-.34,-.156,.68,.312,.095)
  g.fillStyle=color;g.fill()
}

// U,V is the projected mast tip. The bend ends at full height.
function streetLamp(u,v,U,V,t,z,broken=false){
  const dx=U-u,dy=V-v,detail=z>=16
  g.save();g.translate(u,v)
  g.lineCap='round'
  disc(.035,.045,.276,'#18212a55')
  disc(0,0,.255,'#25323a')
  disc(-.01,-.015,.213,'#879599')
  if(detail)for(const i of [-1,1])for(const j of [-1,1])disc(i*.126,j*.126,.032,'#37464b')
  disc(0,0,.153,'#394950')
  g.save();g.rotate(Math.atan2(dy,dx))
  const length=Math.hypot(dx,dy)*.82
  if(length>.01){
    g.beginPath();g.moveTo(0,-.139);g.lineTo(length,-.087)
    g.lineTo(length,.087);g.lineTo(0,.139);g.closePath()
    g.fillStyle='#394950';g.fill()
    line(0,-.023,length,-.013,'#94a5aa',.116)
    if(detail)line(0,-.062,length,-.05,'#e1e8e5',.033)
    line(0,0,length*.14,0,'#394950',.254)
    line(0,-.045,length*.14,-.045,'#667a81',.064)
  }
  g.restore()
  g.translate(dx,dy);g.rotate(t)
  const c=Math.cos(t),s=Math.sin(t),reach=broken?1.6:1.9
  const bx=-.18*(dx*c+dy*s),by=.18*(dx*s-dy*c)
  function arm(offset,width,color){
    g.beginPath();g.moveTo(bx,by+offset)
    g.quadraticCurveTo(0,offset,.4,offset);g.lineTo(reach-.52,offset)
    g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  arm(0,.178,'#34434a');arm(-.014,.115,'#98a9ae')
  if(detail)arm(-.043,.032,'#e1ebe9')
  g.translate(reach,0)
  g.fillStyle='#42535a';g.fillRect(-.78,-.108,.28,.216)
  g.fillStyle='#86979c';g.fillRect(-.745,-.085,.17,.052)
  // Cast aluminium housing, narrow at the mounting socket.
  g.beginPath();g.moveTo(-.64,-.105)
  g.bezierCurveTo(-.43,-.29,-.16,-.275,.29,-.244)
  g.bezierCurveTo(.59,-.22,.59,.22,.29,.244)
  g.bezierCurveTo(-.16,.275,-.43,.29,-.64,.105)
  g.closePath();g.fillStyle='#2c393f';g.fill()
  if(detail){
    g.beginPath();g.moveTo(-.57,-.105);g.quadraticCurveTo(-.36,-.275,.29,-.21)
    g.strokeStyle='#a7b9ba';g.lineWidth=.025;g.stroke()
    for(let i=0;i<3;i++)line(-.55+i*.055,-.074,-.55+i*.055,.074,'#687980',.021)
  }
  lampLens(broken?'#788484':'#e6dabb')
  if(detail&&!broken){
    for(let i=0;i<6;i++)for(const j of [-1,1]){
      g.fillStyle='#fff9de';g.fillRect(-.29+i*.1,j*.062-.043,.08,.086)
    }
  }
  g.restore()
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
      g.restore()
      streetLamp(u,v,u,v,t,z)
    }
  }
}

// Project a ribbed steel bin along its axis, from the foot to the rolled rim.
const wasteBaskets=(()=>{
  const fallen=new Map()
  const finishes=[
    ['#152e2b','#306052','#63917b'],
    ['#20272d','#42525d','#8799a0'],
    ['#24392c','#456349','#8ca277']
  ]
  function impact(now){
    const speed=Math.hypot(vx,vy)
    if(speed<.15)return
    for(const bin of wasteBaskets.near(impactPart.L+2)){
      if(fallen.has(bin.id)||!pedPointInCar40(bin.u,bin.v,impactPart,.285))continue
      const a=Math.atan2(vy,vx),c=Math.cos(a),s=Math.sin(a)
      let slide=0
      const blocks=blocks24.get((bin.u>>6)*512+(bin.v>>6))||[]
      for(let d=.2;d<=Math.min(4,.3+speed*.19);d+=.2){
        if(wall24({x:bin.u+c*(d+.45),y:bin.v+s*(d+.45),a,L:1.04,B:.62},blocks))break
        slide=d
      }
      fallen.set(bin.id,{now,a,slide})
      if(fallen.size>512)fallen.delete(fallen.keys().next().value)
    }
  }
  function model(bin,hit,now,lens,z){
    const {u,v,id}=bin,[dark,body,light]=finishes[Math.floor(rnd(id)*3)]
    const t=hit?Math.min(1,(now-hit.now)/710):0
    const tilt=Math.min(1,t*1.72)*Math.PI/2
    const flat=Math.sin(tilt),up=Math.cos(tilt)
    const a=hit?.a??bin.a,c=Math.cos(a),s=Math.sin(a)
    const travel=hit?hit.slide*t*(2-t):0
    const U=u+c*travel,V=v+s*travel
    const dx=.96*(c*flat+(U-x)*up/lens),dy=.96*(s*flat+(V-y)*up/lens)
    const L=Math.hypot(dx,dy),axis=Math.atan2(dy,dx)
    const sx=.95*sunShadow28.x*up+c*flat,sy=.95*sunShadow28.y*up+s*flat
    g.save();g.lineCap='round'
    line(U,V,U+sx,V+sy,'#0c182754',.57)
    g.translate(U,V);g.rotate(axis)
    function oval(d,r,b,color){
      g.fillStyle=color;g.beginPath();g.ellipse(d,0,r,b,0,0,2*Math.PI);g.fill()
    }
    const cap=Math.max(.08,up/Math.hypot(1,L*up))
    oval(0,.27*cap,.27,'#1a2325')
    if(L>.015){
      const steel=g.createLinearGradient(0,-.294,0,.294)
      for(const [k,color] of [[0,dark],[.21,body],[.37,light],[.59,body],[1,dark]])steel.addColorStop(k,color)
      // Wrap the ribs and bands around the visible half of the cylinder.
      const back=d=>-.274*cap*Math.sqrt(Math.max(0,1-(d/.274)**2))
      function band(from,to,r,color){
        g.fillStyle=color;g.beginPath()
        g.ellipse(from,0,r*cap,r,0,Math.PI/2,1.5*Math.PI)
        g.ellipse(to,0,r*cap,r,0,1.5*Math.PI,Math.PI/2,true)
        g.closePath();g.fill()
      }
      band(0,L,.274,steel)
      if(z>12)for(const d of [-.235,-.18,-.103,-.012,.084,.17,.232]){
        line(back(d),d,L+back(d),d,'#0c181d85',.017)
        line(back(d),d-.012,L+back(d),d-.012,'#ffffff3d',.009)
      }
      band(0,L*.10,.283,dark)
      band(L*.83,L,.29,dark)
      band(L*.8,L*.83,.275,'#b9c5be')
      if(L>.45){
        g.fillStyle='#ebd9a1';g.fillRect(L*.48,-.104,.16,.208)
        g.fillStyle=dark;g.fillRect(L*.52,-.065,.083,.13)
      }
    }
    g.translate(L,0);g.scale(cap,1);g.rotate(bin.a-axis)
    disc(0,0,.318,'#192427');disc(0,0,.298,'#abb8b4')
    disc(0,.012,.28,dark);disc(0,0,.263,body)
    g.fillStyle='#152223';g.beginPath();g.roundRect(-.216,-.164,.432,.328,.105);g.fill()
    g.fillStyle='#090f12';g.beginPath();g.roundRect(-.185,-.125,.37,.242,.077);g.fill()
    line(-.134,.136,.134,.136,light,.023)
    if(z>14)for(const side of [-1,1])disc(side*.247,0,.017,'#d7ded6')
    g.restore()
  }
  function draw(w,h,z,now){
    const rx=w/(2*z)+6,ry=h/(2*z)+6,lens=depth?Math.max(65,innerWidth/(2*z)*1.25):Infinity
    for(const bin of wasteBaskets.near(Math.max(rx,ry))){
      if(Math.abs(bin.u-x)<=rx&&Math.abs(bin.v-y)<=ry)model(bin,fallen.get(bin.id),now,lens,z)
    }
  }
  return {near:()=>[],draw,impact}
})()
