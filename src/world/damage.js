const debris = new Map()
let noiseHit, treeBlocked = false

function crash(kind, speed) {
  if (!audio || muted) return
  const {
    ctx,
    master
  } = audio, t = ctx.currentTime
  if (!noiseHit) {
    noiseHit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseHit.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }

  function play(hz, cut, dt, vol, delay = 0) {
    const src = hz ? ctx.createOscillator() : ctx.createBufferSource(),
      amp = ctx.createGain(),
      filter = ctx.createBiquadFilter(),
      at = t + delay
    if (hz) src.frequency.value = hz
    else src.buffer = noiseHit
    filter.frequency.value = cut
    amp.gain.setValueAtTime(vol * Math.min(1, .38 + speed / 35), at)
    amp.gain.exponentialRampToValueAtTime(.0001, at + dt)
    src.connect(filter);
    filter.connect(amp);
    amp.connect(master);
    src.start(at);
    src.stop(at + dt)
  }
  if (kind === 'metal') {
    play(0, 5400, .13, .86);
    play(0, 670, .39, 1.35);
    play(108, 340, .24, .43);
    play(641, 1900, .28, .09, .04);
    play(0, 3200, .18, .39, .09)
  } else if (kind === 'stone') {
    play(0, 1500, .32, 1.2);
    play(68, 150, .27, .54);
    play(0, 3600, .18, .39, .05)
  } else if (kind === 'lamp') {
    play(0, 6000, .27, .87);
    play(932, 3000, .72, .24);
    play(1460, 4000, .45, .17);
    play(0, 3400, .28, .7, .5)
  } else if (kind === 'tree') {
    play(0, 3600, .23, 1);
    play(0, 1800, .3, .86, .09);
    play(0, 480, .66, 1.8, .61);
    play(76, 300, .32, .4, .62)
  } else if (kind === 'shrub') {
    play(0, 4400, .19, .45);
    play(0, 1700, .35, .58, .04);
    play(82, 280, .16, .15)
  } else {
    play(0, 1900, .56, .73);
    play(111, 400, .23, .33)
  }
}

function collide(id, u, v, kind, r, now) {
  if (debris.has(id)) return
  const dx = u - x,
    dy = v - y,
    c = Math.cos(a),
    s = Math.sin(a)
  const width = kind === 'tree' ? .45 : kind === 'lamp' ? .24 : kind === 'shrub' ? r*.83 : .93
  const forward=Math.abs(dx*c+dy*s), sideGap=Math.abs(dy*c-dx*s)
  if (kind==='shrub' ? Math.hypot(Math.max(0,forward-impactPart.L/2),Math.max(0,sideGap-impactPart.B/2))>width :
      forward>impactPart.L/2+width || sideGap>impactPart.B/2+width) return
  const speed = Math.hypot(vx, vy)
  if (speed < .0001 || impactPart === player && dx * vx + dy * vy <= 0) return
  if((impactPart===player||impactPart===player.tail||player.m.bus)&&(kind==='tree'||kind==='lamp')){
    const D=Math.hypot(dx,dy)||1
    carBody.damage(player,(dx*vx+dy*vy)/D,dx/D,dy/D,u,v,kind==='tree'?.48:.17,0,impactPart)
  }
  if (kind === 'tree') {
    if (speed < 3.4) {
      treeBlocked = true;
      vx = vy = 0;
      return
    }
    const retain = r < 2.1 ? .90 : r < 2.65 ? .75 : .55
    const carry = retain ** Math.min(1.3, 1600 / player.m.mass);
    vx *= carry;
    vy *= carry
    const side = (dy * c - dx * s) * Math.sign(vx * c + vy * s)
    player.spin25 = clip24((player.spin25 || 0) + side * (1 - carry) * 2.1, -3, 3)
    shake25 = Math.max(shake25, Math.min(5, speed * (1 - carry)))
  }
  const angle = Math.atan2(vy, vx)
  if(kind==='shrub'){
    const carry=(.94-Math.min(.12,r*.06))**Math.min(1.3,1600/player.m.mass)
    vx*=carry;vy*=carry
    shake25=Math.max(shake25,Math.min(2,speed*(1-carry)*.7))
  }
  rememberDamage(debris, id, {
    u,
    v,
    kind,
    r,
    now,
    speed,
    angle,
    tint: kind==='shrub' ? id[2] : 0
  }, u, v)
  crash(kind, speed)
}

function impacts(now, fields) {
  treeBlocked = false;
  hit17(fields);
  yardImpact65(now);
  gravesImpact100(now);
  for (const q of nearProps(10)) {
    const [u, v] = q[0]
    if (Math.abs(u - x) < 9 && Math.abs(v - y) < 9) collide(q, u, v, q[1] ? 'tree' : 'lamp', q[1], now)
  }
  for(const q of shrubsNear69(x,y,Math.max(5,impactPart.L/2+2.5)))
    collide(q,q[0][0],q[0][1],'shrub',q[1],now)
  for (const f of nearWater(10))
    for (const q of f.bank) {
      if (q[2] && Math.abs(q[0] - x) < 9 && Math.abs(q[1] - y) < 9) collide(q, q[0], q[1], 'tree', 2.7, now)
    }
  for (let i = Math.floor((x - 6) / 29); i <= Math.floor((x + 6) / 29); i++)
    for (let j = Math.floor((y - 6) / 24); j <= Math.floor((y + 6) / 24); j++) {
      const n = i * 733 + j * 13,
        u = i * 29 + rnd(n) * 11,
        v = j * 24 + rnd(n + 1) * 9
      if (Math.abs(u - x) < 9 && Math.abs(v - y) < 9 && fields.some(f => f.id === 5 && bounds13(f, u, v) && bale28(f, u, v)))
        collide('b' + n, u, v, 'bale', 1, now)
    }
}

function drawHits(now, w, h, z) {
  if (bench) return
  for (const {
      u,
      v,
      kind,
      r,
      now: born,
      speed,
      angle,
      tint
    }
    of visibleDamage(w, h, z)) {
    if (kind === 'grave') continue;
    if (Math.abs(u - x) > w / (2 * z) + 95 || Math.abs(v - y) > h / (2 * z) + 95) continue
    const t = Math.max(0, (now - born) / 1000),
      tree = kind === 'tree',
      lamp = kind === 'lamp'
    g.save();
    g.translate(u, v);
    g.rotate(angle)
    if(kind==='shrub'){
      const time=.65+Math.min(1.6,speed*.08),p=Math.min(1,t/time)
      const dist=Math.min(17,1.3+speed*time*.32)*p*(2-p)
      const hop=Math.abs(Math.sin(p*15))*r*.37*(1-p),side=r*.42*Math.sin(p*4)
      // Exposed root ball remains at the original ground position.
      disc(0,0,r*.39,'#746448');disc(-.12,.06,r*.2,'#947c53')
      disc(dist+.25,side+.35,r*.93,'#182c2255')
      shrubCrown69(dist,side-hop,r*.95,tint||0,dist/Math.max(.3,r))
      if(p<.45) for(let j=0;j<5;j++)disc(dist*.35+Math.cos(j*2.4)*r*p*5,Math.sin(j*2.4)*r*p*4,.10*(1-p),'#7a9e49')
    } else if (!tree && !lamp) {
      const time = .85 + speed * .065,
        p = Math.min(1, t / time),
        dist = speed * time * .43 * p * (2 - p)
      g.save();
      g.translate(dist, -Math.abs(Math.sin(t * 12)) * .5 * (1 - p));
      g.rotate(Math.sin(dist) * .15);
      bale(0, 0)
      line(-.7, Math.sin(dist) * .66, .7, Math.sin(dist) * .66, '#85532b', .15);
      g.restore()
    } else {
      const p = Math.min(1, Math.max(0, (t - (tree ? .11 : 0)) / (tree ? .52 : .5)))
      const fall = 1 - Math.cos(p * 1.571),
        len = tree ? 3 + r * 1.7 : 6.4
      const k = depth ? len * (1 - fall) / Math.max(65, w / (2 * z) * 1.25) : 0
      const U = len * fall + ((u - x) * Math.cos(angle) + (v - y) * Math.sin(angle)) * k
      const V = ((v - y) * Math.cos(angle) - (u - x) * Math.sin(angle)) * k + (tree ? Math.sin(48 * t) * (1 - p) * .42 : 0)
      line(.18, .28, U + .22, V + .34, '#19202466', tree ? 1 : .59)
      line(0, 0, U, V, tree ? '#543727' : '#303842', tree ? .82 : .4)
      line(0, -.08, U, V - .08, tree ? '#976b42' : '#bdcbcb', tree ? .28 : .16)
      if (tree) {
        disc(0, 0, .49, '#bd935c')
        disc(U + .35, V + .45, r * 1.13, '#152c2466')
        for (let j = 0; j < 7; j++) {
          const m = j * 2.4
          disc(U + r * .6 * Math.cos(m), V + r * .55 * Math.sin(m), r * .62, ['#284b31', '#477537', '#729948'][j % 3])
        }
      } else {
        line(U, V, U, V + 1.6, '#465055', .35);
        disc(U, V + 1.6, .47, '#30363c');
        disc(U, V + 1.6, .26, '#afb4ab')
      }
    }
    const life = lamp ? .43 : 1
    if (t < life) {
      g.globalAlpha = 1 - t / life
      for (let j = 0; j < 16; j++) {
        const d = (1 - (1 - t / life) ** 2) * (1 + 5 * rnd(j + 2)),
          m = rnd(j + 61) * 5 - 2.5
        const X = d * Math.cos(m) + t * speed * .12,
          Y = d * Math.sin(m)
        line(X, Y, X + .52 * Math.cos(m), Y + .52 * Math.sin(m), lamp ? '#ffde72' : tree || kind==='shrub' ? ['#89ad46', '#305a32', '#825630'][
          j % 3
        ] : '#ffe289', tree ? .32 : .17)
      }
    }
    g.restore()
  }
}
