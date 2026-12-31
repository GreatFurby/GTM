let sink = null,
  safeRoad = null,
  dry = [],
  clouds = [],
  tick13 = 0,
  prevTrail = null
const splinters = new Map()
let wetStreamK=false, streamPrevK=null;

function restartTerrain() {
  sink = safeRoad = prevTrail = null;
  wetStreamK=false;streamPrevK=null;
  dry = [];
  clouds = []
}

function bounds13(f, u, v) {
  return u >= f.l && u <= f.r && v >= f.t && v <= f.b
}

function wave(f, rx, ry) {
  const time = tick13 * .001
  poly(f.p, (f.seaWest||f.p.some(q => q[1] === -20000)) ? '#26738c' : '#357b83')
  g.save();
  g.clip();
  g.lineJoin = 'round'
  if(f.joinsP){
    g.beginPath()
    f.p.forEach(([u,v],i)=>!i||f.joinsP.includes(i)?g.moveTo(u,v):g.lineTo(u,v))
  }
  if(!f.seaWest)for (const [w, col] of [
      [10, '#42b5ad5c'],
      [4, '#8fd4bf77'],
      [1, '#e1f3d9aa']
    ]) {
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke()
  }
  const l = Math.max(x - rx, f.l),
    r = Math.min(x + rx, f.r),
    t = Math.max(y - ry, f.t),
    b = Math.min(y + ry, f.b)
  for (let k = 0; k < 3; k++) {
    g.beginPath()
    for (let j = Math.floor(t / 5) - 1; j <= b / 5 + 1; j++)
      for (let i = Math.floor(l / 12) - 1; i <= r / 12 + 1; i++) {
        const seed = rnd(i * 573 + j * 7 + k * 3121),
          phase = time * (.92 + seed) + seed * 30
        const u = i * 12 + seed * 10 + Math.sin(phase) * 1.5,
          v = j * 5 + k * 1.6 + Math.cos(phase) * .72
        const d = (1.15 + .83 * Math.sin(phase * 1.7)) * (k === 0 ? 2.3 : 1)
        g.moveTo(u - d, v);
        g.lineTo(u, v - .19);
        g.lineTo(u + d, v + .08)
      }
    g.strokeStyle = ['#113f5a2e', '#83e4e54a', '#d7ffff92'][k];
    g.lineWidth = [.74, .34, .15][k];
    g.stroke()
  }
  g.restore()
  if ((f.seaWest||f.p.some(q => q[1] === -20000))) surf30(f, rx, ry)
}

function sound13(water) {
  if (!audio || muted) return
  const {
    ctx,
    master
  } = audio, at = ctx.currentTime
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    amp = ctx.createGain()
  const n = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate),
    d = n.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (water ? 1 : .6 + .4 * Math.sin(i * .004))
  src.buffer = n;
  filter.frequency.setValueAtTime(water ? 5500 : 3200, at)
  const end = at + (water ? .94 : .26)
  filter.frequency.exponentialRampToValueAtTime(water ? 230 : 740, end)
  amp.gain.setValueAtTime(.9, at);
  amp.gain.exponentialRampToValueAtTime(.002, end)
  src.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  src.start(at);
  src.stop(end)
}

function fences(f, rx, ry, pass = 1, sections) {
  if (f.id !== 6 && f.id !== 7) return
  if (!f.rails) {
    f.rails = []
    for (const path of f.lines28 || []) {
      let run = 0
      for (let i = 1; i < path.length; i++) {
        const [u, v] = path[i - 1], [U, V] = path[i], L = Math.hypot(U - u, V - v)
        if (L < .35) continue
        const n = Math.ceil(L / 4.2),
          dx = (U - u) / n,
          dy = (V - v) / n
        for (let j = 0; j < n; j++) {
          const X = u + j * dx,
            Y = v + j * dy
          const section = run;
          run += L / n
          if (f.stock === undefined && (section % 78 < 4 || rnd(Math.floor(section / 25) + f.seed * 97) < .51)) continue
          if (railClear28(X, Y, dx, dy, false)) f.rails.push({
            u: X,
            v: Y,
            dx,
            dy
          })
        }
      }
    }
  }
  for (const q of f.rails) {
    const {
      u,
      v,
      dx,
      dy
    } = q
    if (Math.abs(x - u) > rx || Math.abs(y - v) > ry) continue
    // Test cached field and garden boundaries too, including their damage pass.
    if(stream99.nearTrack(u,v)||stream99.nearTrack(u+dx*.5,v+dy*.5)||stream99.nearTrack(u+dx,v+dy))continue
    if(airports.onSurface(u+dx*.5,v+dy*.5,true))continue
    if (pass === 1 && !onFoot && !bench && !splinters.has(q) && !sink && vx * vx + vy * vy > .1 && Math.abs(x - u) < 9 && Math.abs(y -
        v) < 9) {
      for (let i = 0; i <= 4; i++) {
        const X = u + dx * i / 4 - x,
          Y = v + dy * i / 4 - y
        if (Math.abs(X * Math.cos(a) + Y * Math.sin(a)) < impactPart.L / 2 + .1 && Math.abs(Y * Math.cos(a) - X * Math.sin(
            a)) < impactPart.B / 2 + .1) {
          rememberDamage(splinters, q, {
            start: tick13,
            angle: Math.atan2(vy, vx)
          }, u, v);
          sound13(false);
          break
        }
      }
    }
    if (pass === 1) continue
    if (!bench && splinters.has(q)) {
      if (pass === 0) continue
      const o = splinters.get(q),
        s = Math.min(1, (tick13 - o.start) / 590),
        m = s * (2 - s)
      for (let j = 0; j < 6; j++) {
        const dir = o.angle + Math.sin(j * 13) * .98,
          D = (2 + j * .64) * m
        const X = u + dx * j / 6 + D * Math.cos(dir),
          Y = v + dy * j / 6 + D * Math.sin(dir) - 3 * s * (1 - s)
        line(X, Y, X + Math.cos(j + m * 5) * 1.3, Y + Math.sin(j + m * 5) * 1.3, q.hedge ? (j % 2 ? '#326337' : '#87ae50') :
          j % 2 ? '#734524' : '#d99d57', .22)
      }
      continue
    }
    if(pass===0)sections.push(q)
  }
}

// Match the round-ended asphalt and individual sidewalk strokes in roads17.
// A fixed verge would also turn grass beside rural roads into asphalt.
function onStroke13(x,y,dx,dy,radius){
  const t=clip24((x*dx+y*dy)/(dx*dx+dy*dy||1),0,1)
  return (x-t*dx)**2+(y-t*dy)**2<=radius*radius
}
function onSidewalk28(r,i,u,v){
  if(!sidewalkRoad28(r))return false
  const [X,Y]=r.p[i-1],[U,V]=r.p[i]
  if(!onStroke13(u-X,v-Y,U-X,V-Y,r.w/2+3.75))return false
  for(const [x0,y0,x1,y1,n,m,width] of walk28(r,i,X,Y,U,V)){
    const offset=(r.w+width)/2
    if(onStroke13(u-x0-n*offset,v-y0-m*offset,x1-x0,y1-y0,width/2+.07))return true
  }
  return false
}
function pavedTire13(u,v,roads){
  if(bankT||deck19)return true
  for(const r of roads){
    const half=r.w/2
    for(let i=1;i<r.p.length;i++){
      const [X,Y]=r.p[i-1],[U,V]=r.p[i]
      const dx=U-X,dy=V-Y
      if(onStroke13(u-X,v-Y,dx,dy,half+.35))return true
      if(onSidewalk28(r,i,u,v))return true
    }
  }
  return paved652(u,v)||stream99.parkingAt(u,v)
}

function terrainStep(now, roads, fields) {
  const speed = Math.hypot(vx, vy)
  sweep()
  const road = !!bankT || !!deck19 || paved652(x, y) || roads.some(r => r.p.some((p, i) => i && dist(p, r.p[i - 1]) <= r.w * .5 + .35))
  let ground = null
  for (const f of fields)
    if (bounds13(f, x, y) && inside(f.p, x, y)) {
      ground = f;
      if (f.color === '#537f91') break
    }
  const water = ground?.color === '#537f91'
  if (water && !road) {
    const bank = dry.find(q => Math.hypot(q[0] - x, q[1] - y) >= 6) || dry[0]
    const spot = bank ? [bank[0], bank[1], Math.atan2(bank[1] - y, bank[0] - x)] : safeRoad || spawn
    const dir = speed > .05 ? Math.atan2(vy, vx) : a
    let dx = 0,
      dy = 0
    for (let d = .25; d <= Math.min(16, 3 + speed * .38); d += .25) {
      const u = x + d * Math.cos(dir),
        v = y + d * Math.sin(dir)
      if (!stream99.has(u,v) || !fields.some(f => f.color === '#537f91' && bounds13(f, u, v) && inside(
          f.p, u, v))) break
      dx = u - x;
      dy = v - y
    }
    race52.hit61(player)
    sink = {
      start: now,
      spot,
      u: x,
      v: y,
      dx,
      dy
    };
    vx = vy = 0;
    prevTrail = null;
    clearInputs();
    splash14(speed);
    return
  }
  const lastK=streamPrevK;streamPrevK=[x,y];
  let widthK=0, crossedK=0;
  if(!road&&!water){for(const f of nearWater(22)){if(f.hiddenK)continue;for(let i=1;i<f.p.length;i++){
    const A=f.p[i-1],B=f.p[i],dx=B[0]-A[0],dy=B[1]-A[1],den=dx*dx+dy*dy||1;
    const gap=(u,v)=>{const t=Math.max(0,Math.min(1,((u-A[0])*dx+(v-A[1])*dy)/den));return Math.hypot(u-A[0]-t*dx,v-A[1]-t*dy);};
    if(gap(x,y)<=f.w*.5)widthK=Math.max(widthK,f.w);
    if(lastK&&Math.hypot(x-lastK[0],y-lastK[1])<12)for(let j=1;j<=4;j++){const t=j/4;if(gap(lastK[0]+(x-lastK[0])*t,lastK[1]+(y-lastK[1])*t)<=f.w*.5)crossedK=Math.max(crossedK,f.w);}
  }}}
  if(!wetStreamK&&(widthK||crossedK)&&speed>1){const w=Math.max(widthK,crossedK),heavy=player.m.monster||player.m.category===2,loss=Math.min(.60,.17+w*.045)*(heavy?.45:1);vx*=1-loss;vy*=1-loss;sound13(true);
    for(let j=0;j<8;j++){const n=rnd(now+j),ang=j*Math.PI/4;clouds.push({now,n,power:.65,size:.5,life:500,x,y,dx:Math.cos(ang)*(2+n*4),dy:Math.sin(ang)*(2+n*4),color:'#b9e5e5'});}
  }
  wetStreamK=!!widthK;
  if(widthK){prevTrail=null;return;}
  if (!bankT && !deck19 && !water && (!dry.length || Math.hypot(x - dry[0][0], y - dry[0][1]) > 3)) {
    const heading = road ? roads.reduce((b, r) => {
      for (let i = 1; i < r.p.length; i++) {
        const A = r.p[i - 1],
          B = r.p[i],
          d = dist(A, B)
        if (d < b.d) {
          let h = Math.atan2(B[1] - A[1], B[0] - A[0]);
          if (Math.cos(h - a) < 0) h += Math.PI;
          b = {
            h,
            d
          }
        }
      }
      return b
    }, {
      h: a,
      d: Infinity
    }).h : a
    dry.unshift([x, y, heading, road]);
    if (dry.length > 14) dry.pop()
    const back = dry.find(p => p[3] && Math.hypot(x - p[0], y - p[1]) >= 9)
    if (back) safeRoad = back
  }
  if(player.fall82||speed<.5){prevTrail=null;return}
  const arenaSand = eq97.some(f => x >= f.b[0] && x <= f.b[2] && y >= f.b[1] && y <= f.b[3] && eqInside97(f.p,x,y));
  const id = ground?.id
  const bikeDust = !!(player.m.bike||player.m.horse&&!player.m.carriage), dustScale = bikeDust ? (player.m.dirt >= .8 ? .36 : .25) : 1
  const track=bikeDust?0:player.B*.41
  const left=pavedTire13(x+track*Math.sin(a),y-track*Math.cos(a),roads)
  const right=track?pavedTire13(x-track*Math.sin(a),y+track*Math.cos(a),roads):left
  if ((!left||!right) && !water && speed > 1.3 && (!clouds.length || now - clouds[clouds.length - 1].now >= (bikeDust ? 125 : 45))) {
    const back = player.L * (bikeDust ? .46 : .32) * (vx * Math.cos(a) + vy * Math.sin(a) >= 0 ? 1 : -1)
    for (const side of (bikeDust ? [0] : [-1, 1])) {
      if(side>0?right:left)continue
      const n = rnd(now + side),
        power = Math.min(1, speed / 17) * (1 - Math.min(.9, weatherWet25))
      clouds.push({
        now,
        n,
        power,
        size: dustScale, life: bikeDust ? 650 : 1400,
        x: x - back * Math.cos(a) - side * player.B * .41 * Math.sin(a),
        y: y - back * Math.sin(a) + side * player.B * .41 * Math.cos(a),
        dx: -side * Math.sin(a) * (2 + n * 2) - vx * .08,
        dy: side * Math.cos(a) * (2 + n * 2) - vy * .08,
        color: arenaSand ? '#e5cda5' : id === 4 ? '#d1a479' : id === 0 || id === 5 || ground?.color === '#dbc38e' ? '#ffdda0' : '#e3ceaa'
      })
    }
  }
  const skid = (player.slip25 > .12 || held('drift') || keys[' ']) && speed > 7
  if (left && right && !skid) {
    prevTrail = null;
    return
  }
  const soil = arenaSand ? 11 : ground?.color === '#dbc38e' ? 9 : id >= 0 && id <= 7 ? id : ground?.color === '#49683d' ? 8 : 6
  const pavement=skid?10:null
  if (prevTrail && Math.hypot(prevTrail.x - x, prevTrail.y - y) < .75) return
  const pt = {
    x,
    y,
    a,
    track,
    bikeWidth: bikeDust ? (player.m.dirt >= .95 ? .13 : player.m.dirt >= .8 ? .10 : player.m.dirt >= .5 ? .075 : .045) : 0,
    id:left? pavement:soil,
    right:right? pavement:soil,
    deck: deck19
  }
  if(player.m.horse&&!player.m.carriage){prevTrail=null;return}
  if (prevTrail && prevTrail.deck === deck19 && prevTrail.bikeWidth === pt.bikeWidth && Math.hypot(prevTrail.x - x, prevTrail.y - y) < 5){
    const l=prevTrail.id===pt.id?pt.id:null,r=prevTrail.right===pt.right?pt.right:null
    if(l!==null&&l===r)recordPath(prevTrail,pt)
    else{
      if(l!==null)recordPath(prevTrail,pt,-1,l)
      if(r!==null)recordPath(prevTrail,pt,1,r)
    }
  }
  prevTrail = pt
}
