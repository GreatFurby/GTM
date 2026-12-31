// Reusable transparent detail layers. Base colours come from each lot or street.
const frontagePatterns = new Map()
function frontagePattern(kind) {
  if (frontagePatterns.has(kind)) return frontagePatterns.get(kind)
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const q = tile.getContext('2d')
  const grass = kind === 'grass'
  if (grass) {
    for (let i = 0; i < 180; i++) {
      q.fillStyle = i % 2 ? '#29491a17' : '#ddda7217'
      const u = rnd(i + 73) * 256, v = rnd(i + 231) * 256
      for (const a of [u, u - 256, u + 256]) for (const b of [v, v - 256, v + 256]) {
        if (a < -13 || b < -13 || a > 269 || b > 269) continue
        q.beginPath()
        q.ellipse(a, b, 13, 8, i, 0, Math.PI * 2)
        q.fill()
      }
    }
  } else {
    const [w, h] = {slab:[32,32], flagstone:[32,16], paver:[16,8], brick:[32,12.8], longBrick:[64,16]}[kind]
    for (let j = 0; j < Math.round(256 / h); j++) {
      const offset = j % 2 && kind !== 'slab' ? w / 2 : 0
      for (let i = -offset; i < 256; i += w) {
        const tone = rnd(j * 271 + (i + 256) % 256)
        q.fillStyle = tone < .3 ? '#391d1838' : tone < .65 ? '#fff1be22' : '#572e2312'
        q.fillRect(i, j*h, w, h)
        q.fillStyle = '#352e2b65'
        q.fillRect(i, j*h, 1.4, h)
        q.fillRect(i, j*h, w, 1.4)
        q.fillStyle = '#fff6db80'
        q.fillRect(i, j*h + 1.4, w, 1)
      }
    }
  }
  for (let i = 0; i < 5600; i++) {
    q.fillStyle = i % 2 ? '#29351e39' : '#fff3be40'
    q.fillRect(rnd(i + 480) * 256, rnd(i + 8932) * 256, 1, grass ? 2.5 : 1)
  }
  const pattern = g.createPattern(tile, 'repeat')
  pattern.setTransform(new DOMMatrix().scale(grass ? .054 : kind === 'flagstone' ? .029 : kind === 'slab' || kind === 'paver' ? .022 : .011))
  frontagePatterns.set(kind, pattern)
  return pattern
}

// Fine materials are generated once, in metres, so they stay fixed as the camera moves.
const fineMaterials17=new Map()
function fineMaterial17(kind){
  if(fineMaterials17.has(kind))return fineMaterials17.get(kind)
  const c=document.createElement('canvas'),S=512
  c.width=c.height=S
  const q=c.getContext('2d'),grass=kind==='grass'
  let seed=341
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  if(kind==='street'||kind==='yard'){
    // Keep broad wear patches, then add a much finer layer of stone and binder.
    const source=makeAsphalt64(kind==='street',true)
    q.drawImage(source,0,0)
    const pixel=q.getImageData(0,0,S,S),a=pixel.data
    for(let i=0;i<a.length;i+=4){
      const fleck=(random()+random()-1)*20+(random()<.018?24:0)
      for(let j=0;j<3;j++)a[i+j]+=fleck
    }
    q.putImageData(pixel,0,0)
  }else if(grass){
    q.lineCap='round'
    for(let i=0;i<16500;i++){
      const u=random()*S,v=random()*S,dx=random()*4-2,dy=1+random()*4
      q.strokeStyle=['#294c1e49','#e5e88454','#d4c86136','#3e5a1b50'][i%4]
      q.lineWidth=.6+random()*1.1
      q.beginPath();q.moveTo(u,v);q.lineTo(u+dx,v-dy);q.stroke()
    }
  }else{
    if(kind==='stripe'){
      q.fillStyle='#eee8d2';q.fillRect(0,0,S,S)
    }
    for(let i=0;i<43000;i++){
      q.fillStyle=i%2?'#38312738':'#fff7dd52'
      q.fillRect(random()*S,random()*S,1.3,1.1)
    }
  }
  const p=g.createPattern(c,'repeat')
  p.setTransform(new DOMMatrix().scale(1/64))
  fineMaterials17.set(kind,p)
  return p
}

// Separate world-aligned patterns for streets and lighter industrial paving.
let industrialAsphalt64, streetAsphalt;
function asphalt64(street = false) {
  if(closePaint17)return fineMaterial17(street?'street':'yard')
  if (street) return streetAsphalt ??= makeAsphalt64(true)
  return industrialAsphalt64 ??= makeAsphalt64(false)
}
function makeAsphalt64(street,bitmap=false) {
    const c = document.createElement('canvas'), S = 512;
    c.width = c.height = S;
    const q = c.getContext('2d');
    q.fillStyle = street ? '#45494b' : '#777775'; q.fillRect(0, 0, S, S);
    if (street) {
      // Fine aggregate beneath the larger chips and worn patches.
      const pixels = q.getImageData(0, 0, S, S)
      let state = 173
      for (let i = 0; i < pixels.data.length; i += 4) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0
        const grain = (state >>> 27) - 16
        for (let k = 0; k < 3; k++) pixels.data[i + k] += grain
      }
      q.putImageData(pixels, 0, 0)
    }
    for (let i = 0; i < 18000; i++) {
      q.fillStyle = street ? (i % 2 ? '#0c111751' : '#bdbbb52b') : (i % 2 ? '#25292b32' : '#c7c7bd32');
      q.fillRect(rnd(i+6400)*S, rnd(i+86400)*S, 1+rnd(i+31)*2, 1+rnd(i+91)*2);
    }
    for (let i = 0; i < 65; i++) {
      const u = rnd(i+620)*S, v = rnd(i+830)*S;
      const r = 9+rnd(i+50)*27;
      for (const dx of [-S,0,S]) for (const dy of [-S,0,S]) {
        const grad = q.createRadialGradient(u+dx,v+dy,0,u+dx,v+dy,r);
        grad.addColorStop(0,street ? (i%2?'#10141838':'#bdbbb51b') : (i%2?'#35383b19':'#d0ccc319')); grad.addColorStop(1,'#77777500');
        q.fillStyle=grad; q.fillRect(u+dx-r,v+dy-r,r*2,r*2);
      }
    }
    if(bitmap)return c
    const pattern = g.createPattern(c,'repeat');
    pattern.setTransform(new DOMMatrix().scale(street ? .085 : .055));
    return pattern
}
function industrialGround64(u,v) {
  const fs=nearFields(Math.max(Math.abs(x-u),Math.abs(y-v))+1)
  for(let i=fs.length-1;i>=0;i--){
    const f=fs[i]
    if(u>=f.l&&u<=f.r&&v>=f.t&&v<=f.b&&inside(f.p,u,v))return f.color==='#8a877d'
  }
  return false
}

function ground17(fields, w, h, z) {
  const rx = w / (2 * z) + 10,
    ry = h / (2 * z) + 10
  g.fillStyle = paint(8, 0);
  g.fillRect(x - rx, y - ry, rx * 2, ry * 2)
  if(closePaint17){
    g.fillStyle=fineMaterial17('grass')
    g.fillRect(x-rx,y-ry,rx*2,ry*2)
  }
  for (const f of fields) {
    if (f.l > x + rx || f.r < x - rx || f.t > y + ry || f.b < y - ry) continue
    if (f.id >= 9) {
      poly(f.p, paint(f.id, f.angle));
      if(closePaint17)poly(f.p,fineMaterial17("grass"))
      continue
    }
    if (f.color === '#8a877d') {
      poly(f.p, asphalt64());
      continue
    }
    if (f.color === '#928c76') {
      poly(f.p, paint(8, 0));
      if(closePaint17)poly(f.p,fineMaterial17("grass"))
      continue
    }
    if (f.color === "#537f91") continue;
    if (f.color === "#dbc38e") {
      beachPaint30(f, rx, ry);
      continue
    }
    if (f.id < 0) {
      poly(f.p, f.color);
      continue
    }
    poly(f.p, paint(f.id, f.angle))
    if(closePaint17)poly(f.p,fineMaterial17('grass'))
    g.save();
    g.clip()
    if (f.id < 6) {
      g.lineWidth = 4;
      g.strokeStyle = '#9eaa5999';
      g.stroke();
      g.lineWidth = .52;
      g.strokeStyle = '#545b34';
      g.stroke()
    }
    if (f.id === 5)
    for (let i = Math.floor((x - rx) / 29); i <= (x + rx) / 29; i++)
      for (let j = Math.floor((y - ry) / 24); j <= (y + ry) / 24; j++) {
        const n = i * 733 + j * 13
        const U = i * 29 + rnd(n) * 11,
          V = j * 24 + rnd(n + 1) * 9;
        if ((bench || !debris.has("b" + n)) && bale28(f, U, V)) bale(U, V)
      }
    g.restore()
  }

}

let streamCanvasK, streamPatternK, streamFrameK=-1;
function streamPaintK(){
  if(!streamCanvasK){streamCanvasK=document.createElement('canvas');streamCanvasK.width=192;streamCanvasK.height=80;}
  const frame=Math.floor(tick13/65);
  if(frame!==streamFrameK){streamFrameK=frame;const q=streamCanvasK.getContext('2d');q.fillStyle='#357b83';q.fillRect(0,0,192,80);const t=frame*.065;
    for(let k=0;k<3;k++){q.beginPath();for(let j=0;j<4;j++)for(let i=0;i<4;i++){const n=rnd(i*573+j*7+k*3121),phase=t*(.92+n)+n*30,u=i*48+n*40+Math.sin(phase)*6,v=j*20+k*6.4+Math.cos(phase)*2.88,D=(1.15+.83*Math.sin(phase*1.7))*(k===0?2.3:1)*4;for(const dx of [-192,0,192])for(const dy of [-80,0,80]){q.moveTo(u-D+dx,v+dy);q.lineTo(u+dx,v-.76+dy);q.lineTo(u+D+dx,v+.32+dy);}}q.strokeStyle=['#113f5a2e','#83e4e54a','#d7ffff92'][k];q.lineWidth=[2.96,1.36,.6][k];q.stroke();}
  streamPatternK=g.createPattern(streamCanvasK,'repeat');if(streamPatternK)streamPatternK.setTransform(new DOMMatrix().scale(.25));
  }return streamPatternK;
}
function water17(fields, rx, ry) {
  const streams=nearWater(Math.max(rx,ry)+22).filter(f=>!f.hiddenK);
  g.lineCap=g.lineJoin='round';
  // Draw all banks before any water, so junctions never have internal bank lines.
  for(const [extra,col] of [[1.9,'#516733'],[.75,'#897845']])for(const f of streams){path(f.p);g.strokeStyle=col;g.lineWidth=f.w+extra;g.stroke();}
  g.lineCap=g.lineJoin='round';
  for(const f of streams){path(f.p);g.strokeStyle='#357b83';g.lineWidth=f.w;g.stroke();}
  const pattern=streamPaintK();
  if(pattern)for(const f of streams){path(f.p);g.strokeStyle=pattern;g.lineWidth=f.w;g.stroke();}
  for (const f of fields)
    if (f.color === '#537f91' && f.l <= x + rx && f.r >= x - rx && f.t <= y + ry && f.b >= y - ry) wave(f, rx, ry);
  for(const f of streams){
    for (const bank of f.bank) {
      if (!bench && debris.has(bank)) continue;
      const [u, v, tree] = bank
      if (Math.abs(x - u) > rx || Math.abs(y - v) > ry) continue
      if (tree) willow(u, v, depth ? Math.max(65, rx * 1.25) : Infinity)
      else
        for (let j = -1; j <= 1; j++) line(u, v, u + j * .38, v - .72 - rnd(u + j) * .6, j ? '#79863e' : '#c3b25c', .18)
    }
  }
}
