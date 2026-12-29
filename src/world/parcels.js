const districts = new Map(),
  lots = new Map(),
  lanes = new Map()

function group16(map, i, j, item) {
  const k = i * 512 + j
  if (!map.has(k)) map.set(k, [])
  map.get(k).push(item)
}

function registerLot40(p) {
  const type = p.code & 7
  if (type === 1) return
  let l = Infinity,
    r = -Infinity,
    t = Infinity,
    b = -Infinity
  for (const [u, v] of p) {
    l = Math.min(l, u);
    r = Math.max(r, u);
    t = Math.min(t, v);
    b = Math.max(b, v)
  }
  if ((r - l) * (b - t) < 28) return
  const U = (l + r) / 2,
    V = (t + b) / 2
  group16(lots, Math.floor(U / 100), Math.floor(V / 100), {
    p,
    U,
    V,
    type
  })
}
for (const r of roads)
  if (r.w >= 5)
    for (let k = 1; k < r.p.length; k++) {
      const [u, v] = r.p[k - 1], [a, b] = r.p[k], dx = a - u, dy = b - v, L = Math.hypot(dx, dy)
      if (!L) continue
      const edge = {
        u,
        v,
        dx,
        dy,
        L,
        w: r.w
      }
      for (let i = Math.floor(Math.min(u, a) / 100); i <= Math.floor(Math.max(u, a) / 100); i++)
        for (let j = Math.floor(Math.min(v, b) / 100); j <= Math.floor(Math.max(v, b) / 100); j++) group16(lanes, i, j, edge)
    }

function around16(map, i, j) {
  const out = []
  for (let a = i - 1; a <= i + 1; a++)
    for (let b = j - 1; b <= j + 1; b++) {
      const group = map.get(a * 512 + b);
      if (group) out.push(...group)
    }
  return out
}

function cut16(poly, A, B, D) {
  const out = []
  let p = poly[poly.length - 1]
  for (const q of poly) {
    const u = A * p[0] + B * p[1] - D,
      v = A * q[0] + B * q[1] - D
    if ((u > 0) != (v > 0)) out.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)])
    if (v <= 0) out.push(q)
    p = q
  }
  return out
}

// Rebuild with the streamed map so cached lot plans never depend on camera position.
const verges673=new Map()
function indexVerges673(paths){
 verges673.clear()
 for(const f of paths)if(f.kind==='cycleway'&&f.w){
  for(let k=1;k<f.p.length;k++){
   const [u,v]=f.p[k-1],[a,b]=f.p[k],dx=a-u,dy=b-v,L=dx*dx+dy*dy
   if(!L)continue
   const e={u,v,dx,dy,L,r:f.w/2+2}
   for(let i=Math.floor(Math.min(u,a)/100);i<=Math.floor(Math.max(u,a)/100);i++)
   for(let j=Math.floor(Math.min(v,b)/100);j<=Math.floor(Math.max(v,b)/100);j++)group16(verges673,i,j,e)
  }
 }
}
function garden673(shape,U,V,cs,sn,fx,fy,i,j){
 for(const e of around16(verges673,i,j)){
  const a=e.u-U,b=e.v-V,t=Math.max(0,Math.min(1,-(a*e.dx+b*e.dy)/e.L))
  const dx=a+t*e.dx,dy=b+t*e.dy,d=Math.hypot(dx,dy)
  if(d>55)continue
  if(d<=e.r)return []
  // The supporting line of the buffered segment keeps the house side of the lot.
  const A=(dx*cs+dy*sn)/d,B=(dx*fx+dy*fy)/d,D=d-e.r
  if(!shape.some(([m,n])=>A*m+B*n>D))continue
  const C=e.dx*cs+e.dy*sn,H=e.dx*fx+e.dy*fy
  const proj=([m,n])=>C*m+H*n-(a*e.dx+b*e.dy)
  if(shape.every(p=>proj(p)<-e.r*Math.sqrt(e.L))||shape.every(p=>proj(p)>e.L+e.r*Math.sqrt(e.L)))continue
  shape=cut16(shape,A,B,D)
  if(shape.length<3)return []
 }
 return shape
}
function treeClear673(u,v,i,j){
 for(const e of around16(verges673,i,j)){
  const a=u-e.u,b=v-e.v,t=Math.max(0,Math.min(1,(a*e.dx+b*e.dy)/e.L))
  if((a-t*e.dx)**2+(b-t*e.dy)**2<(e.r+2.2)**2)return false
 }
 return true
}

function plan16(h) {
  if (h.plan !== undefined) return h.plan
  if (h.type === 0) h.p.entry16 = null
  const {
    U,
    V,
    p,
    type
  } = h, i = Math.floor(U / 100), j = Math.floor(V / 100), seed = rnd(U * 2 + V)
  let road = null,
    d = 40,
    fx, fy
  const streets = around16(lanes, i, j)
  for (const e of streets) {
    const n = Math.max(0, Math.min(1, ((U - e.u) * e.dx + (V - e.v) * e.dy) / (e.L * e.L)))
    const dx = e.u + n * e.dx - U,
      dy = e.v + n * e.dy - V,
      len = Math.hypot(dx, dy)
    if (len < d && len > 1) {
      d = len;
      road = e;
      fx = dx / len;
      fy = dy / len
    }
  }
  if (!road) return h.plan = null
  const cs = -fy,
    sn = fx
  let w = 0,
    rear = 0,
    front = 0
  for (const [u, v] of p) {
    w = Math.max(w, Math.abs((u - U) * cs + (v - V) * sn))
    const q = (u - U) * fx + (v - V) * fy
    rear = Math.max(rear, -q);
    front = Math.max(front, q)
  }
  const W = Math.min(26, w + 2.3 + seed * 4),
    F = d - road.w * .5 - 1.6,
    R = Math.min(39, rear + 9 + 15 * rnd(U))
  if (F < 0) return h.plan = null
  let shape = [
    [-W, -R],
    [W, -R],
    [W, F],
    [-W, F]
  ]
  for (const q of around16(lots, i, j)) {
    const dx = q.U - U,
      dy = q.V - V,
      S = dx * dx + dy * dy
    if (S < 1 || S > 9604) continue
    shape = cut16(shape, dx * cs + dy * sn, dx * fx + dy * fy, S * .5)
  }
  if(type!==2&&type!==4&&type!==5)shape=garden673(shape,U,V,cs,sn,fx,fy,i,j)
  if (shape.length < 3) return h.plan = null
  // Follow the centre of the garden path back from the street to the first wall.
  if (type === 0) {
    let nearest = -Infinity
    for (let k = 1; k < p.length; k++) {
      if (p.breaksO?.has(k)) continue
      const [a, b] = p[k - 1], dx = p[k][0] - a, dy = p[k][1] - b
      const across = dx * cs + dy * sn
      if (Math.abs(across) < .01) continue
      const t = ((U - a) * cs + (V - b) * sn) / across
      if (t < 0 || t > 1) continue
      const depth = (a + dx * t - U) * fx + (b + dy * t - V) * fy
      if (depth <= nearest) continue
      nearest = depth
      const length = Math.hypot(dx, dy)
      p.entry16 = length >= 1.6 ? {edge:k, at:Math.max(.7, Math.min(length - .7, t * length))} : null
    }
  }
  const world = (m, n) => [U + cs * m + fx * n, V + sn * m + fy * n]
  const rails = [],
    trees = []

  function clear(u, v) {
    for (const e of streets) {
      const n = Math.max(0, Math.min(1, ((u - e.u) * e.dx + (v - e.v) * e.dy) / (e.L * e.L)))
      if ((u - e.u - n * e.dx) ** 2 + (v - e.v - n * e.dy) ** 2 < (e.w * .5 + 2.6) ** 2) return false
    }
    return true
  }
  if (type === 0) {
    for (let k = 0; k < shape.length; k++) {
      const A = shape[k],
        B = shape[(k + 1) % shape.length],
        mx = (A[0] + B[0]) / 2,
        my = (A[1] + B[1]) / 2
      if (Math.hypot(A[0] - B[0], A[1] - B[1]) < 2 || my > F - .4 || mx < -.2 && Math.abs(mx) > Math.abs(my) * .6 || rnd(U +
          k) < .13) continue
      const [u, v] = world(...A), [X, Y] = world(...B), N = Math.ceil(Math.hypot(X - u, Y - v) / 3.3)
      const dx = (X - u) / N,
        dy = (Y - v) / N
      for (let n = 0; n < N; n++) {
        const a = u + n * dx,
          b = v + n * dy
        if (clear(a, b) && railClear28(a, b, dx, dy, true)) rails.push({
          u: a,
          v: b,
          dx,
          dy,
          hedge: seed < .69
        })
      }
    }
    const m = (seed - .5) * W,
      n = -rear - 6 - 4 * rnd(V),
      [u, v] = world(m, n)
    if (seed < .53 && inside(shape, m, n) && treeClear673(u,v,i,j) && clear(u, v) && roadClear28(u, v, 3.8) && free28(u, v, 2.4)) trees.push([
      [u, v], 1.65 + seed, 0
    ])
  }
  return h.plan = {
    U,
    V,
    cs,
    sn,
    fx,
    fy,
    W,
    F,
    R,
    front,
    rear,
    w,
    shape,
    type,
    seed,
    rails,
    trees
  }
}

function plot16(q, h) {
  const {
    U,
    V,
    cs,
    sn,
    fx,
    fy,
    W,
    F,
    R,
    front,
    rear,
    w,
    shape,
    type,
    seed
  } = h
  q.save();
  q.transform(cs, sn, fx, fy, U, V);
  q.beginPath()
  shape.forEach(([a, b], k) => k ? q.lineTo(a, b) : q.moveTo(a, b));
  q.closePath();
  q.clip()
  const flat = type === 3,
    hard = type === 2 || type === 4 || type === 5

  function rect(color, x, y, w, h) {
    q.fillStyle = color;
    q.fillRect(x, y, w, h)
  }

  function circle(color, u, v, r) {
    q.beginPath();
    q.arc(u, v, r, 0, 7);
    q.fillStyle = color;
    q.fill()
  }
  rect(hard ? (type === 4 ? concrete652() : asphalt64()) : ['#88a655', '#789752', '#93ad60', '#80a161', '#9bb367'][Math.floor(
    seed * 5)], -W, -R, W * 2, F + R)
  if (!hard) {
    for (let m = -W; m < W; m += 3.8) rect('#ffffff0e', m, -R, 1.9, F + R)
    rect(frontagePattern('grass'), -W, -R, W * 2, F + R)
    if(closePaint17)rect(fineMaterial17('grass'),-W,-R,W*2,F+R)
  }
  if (flat || hard) {
    if (flat) rect(concrete652(), -W, front - 2, 2 * W, 10)
    if (type === 4)
      for (let j = -R; j < F; j += 1.2) rect('#766e6536', -W, j, W * 2, .08)
  } else {
    const side = seed < .5 ? -1 : 1,
      drive = side * Math.min(w - .9, W - 2)
    const finish = Math.floor(rnd(U + V * 17) * 4)
    rect(['#a87861','#918e85','#bcb7aa','#6e7071'][finish], drive - 1.48, 0, 2.96, F + .1)
    rect(frontagePattern(finish === 2 ? 'slab' : 'paver'), drive - 1.48, 0, 2.96, F + .1)
    for (const side of [-1, 1]) {
      rect('#514a4366', drive + side * 1.41 - .07, 0, .14, F)
      rect('#352f2a13', drive + side * .82 - .16, 0, .32, F)
    }
    rect('#cdbda4', -.55, 0, 1.1, F + .1)
    rect(frontagePattern('slab'), -.55, 0, 1.1, F + .1)
    const patio = 3.1 + seed * 2.7
    rect('#806e59', -patio / 2 - .14, -rear - 3.1, patio + .28, 5)
    rect(seed > .62 ? '#c18c6c' : '#d7c3a9', -patio / 2, -rear - 3, patio, 5)
    for (let k = 0; k < 5; k++) rect('#74675740', -patio / 2, -rear - 3 + k * .68, patio, .07)
    const edge = -side * (Math.min(w, 5) - .55)
    for (let k = 0; k < 8; k++) {
      const v = -rear - 1 - k * .53
      circle('#426333', edge, v, .51);
      circle(['#fff1c8', '#f59c79', '#dc6176', '#c7b5ee'][Math.floor(seed * 4)], edge - .14, v - .12, .23)
    }
    const n = -rear - 8
    const fits = (w, h) => [-w, w].every(u => [n - h, n + h].every(v => inside(shape, u, v)))
    if (seed > .9 && fits(2.45, 4)) {
      rect('#ede2c5', -2.2, n - 3.8, 4.4, 7.6);
      rect('#419699', -1.86, n - 3.46, 3.72, 6.92)
      rect('#65ccce', -1.59, n - 3.23, 3.45, 6.69)
      for (let k = 0; k < 5; k++) rect('#e3ffff88', -.9 + Math.sin(k) * .6, n - 2 + k, .95, .1)
    } else if (seed > .77 && fits(2.2, 2.2)) {
      circle('#28382660', .65, n + .65, 1.98);
      circle('#327491', 0, n, 1.9);
      circle('#253d44', 0, n, 1.54)
    } else if (seed > .56 && fits(2, 2.2)) {
      for (let k = 0; k < 4; k++) {
        rect('#795538', k * .88 - 1.8, n - 2, .74, 4)
        for (let j = 0; j < 6; j++) circle('#60823c', k * .88 - 1.45, n - 1.65 + j * .65, .29)
      }
    }
  }
  q.restore()
}

let concretePattern652;
function concrete652(){
 if(!concretePattern652){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle='#aaa79d';q.fillRect(0,0,128,128);for(let i=0;i<3500;i++){q.fillStyle=i%2?'#ffffff20':'#48464020';q.fillRect(rnd(i+77)*128,rnd(i+917)*128,1,1);}concretePattern652=g.createPattern(c,'repeat');concretePattern652.setTransform(new DOMMatrix().scale(.055));}return concretePattern652;
}
function parcelSurface652(u,v){
 let surface=null;
 for(const h of localObjects(Math.floor(u/100),Math.floor(v/100)).plans){
 const dx=u-h.U,dy=v-h.V,a=dx*h.cs+dy*h.sn,b=dx*h.fx+dy*h.fy;
 if(!inside(h.shape,a,b))continue;
 const t=h.type;
 surface=t===4?'Concrete':t===2||t===5?'Asphalt':'Grass';
 if(t===3&&b>=h.front-2&&b<=h.front+8)surface='Concrete';
 if(t!==2&&t!==3&&t!==4&&t!==5){const side=h.seed<.5?-1:1,drive=side*Math.min(h.w-.9,h.W-2);if(b>=0&&b<=h.F+.1&&(Math.abs(a-drive)<=1.48||Math.abs(a)<=.55))surface='Paving';const patio=3.1+h.seed*2.7;if(Math.abs(a)<=patio/2+.14&&b>=-h.rear-3.1&&b<=-h.rear+1.9)surface='Paving';}
 }return surface;
}
function surface652(u,v){return hard40(u,v)?'Mapped paving':parcelSurface652(u,v)||(industrialGround64(u,v)?'Asphalt':'Other ground');}
function paved652(u,v){return airports.onSurface(u,v)||stream99.pavedQ(u,v)||['Mapped paving','Asphalt','Concrete','Paving'].includes(surface652(u,v));}

function streetLotsWest(extra,targetV=lanes){for (const r of extra)
  if (r.w >= 5)
    for (let k = 1; k < r.p.length; k++) {
      const [u, v] = r.p[k - 1], [a, b] = r.p[k], dx = a - u, dy = b - v, L = Math.hypot(dx, dy)
      if (!L) continue
      const edge = {
        u,
        v,
        dx,
        dy,
        L,
        w: r.w
      }
      for (let i = Math.floor(Math.min(u, a) / 100); i <= Math.floor(Math.max(u, a) / 100); i++)
        for (let j = Math.floor(Math.min(v, b) / 100); j <= Math.floor(Math.max(v, b) / 100); j++) group16(targetV, i, j, edge)
    }

}
