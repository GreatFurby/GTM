// Independent top-down camera. Never mutate the driver's coordinates during inspection.
const inspector40 = (() => {
  const lab = document.createElement('section')
  lab.id = 'lab40';
  lab.hidden = true
  lab.innerHTML = `<canvas aria-label="World map"><\/canvas>
 <header><strong>WORLD INSPECTOR<\/strong><button id="back40">← Drive<\/button><button id="home40">Car<\/button><button id="minus40">−<\/button><button id="plus40">+<\/button><\/header>
 <aside><button id="go40" disabled>Teleport here<\/button> <button id="copy40">Copy<\/button>
 <details><summary>Map layers<\/summary><\/details><pre><\/pre><\/aside><footer><\/footer>`
  document.body.append(lab)
  const view = lab.querySelector('canvas'),
    ctx = view.getContext('2d'),
    out = lab.querySelector('pre')
  const local = id => lab.querySelector('#' + id)
  const flags = {
    Terrain: true,
    Roads: true,
    Buildings: true,
    Vegetation: true,
    Collisions: false,
    Chunks: false,
    Original: false
  }
  for (const name in flags) {
    const row = document.createElement('label'),
      check = document.createElement('input')
    check.type = 'checkbox';
    check.checked = flags[name]
    check.onchange = () => {
      flags[name] = check.checked;
      schedule()
    }
    row.append(check, ' ' + name);
    lab.querySelector('details').append(row)
  }
  let cx, cy, z, focus, assetFocus71=null, queued = false,
    raw = [],
    shown = [],
    state = '',
    picked = [],
    seq = 0
  const pointers = new Map(),
    pressed = new Set(),
    tiles = new Map()
  const clamp = (n, min = -45000, max = 90000) => Math.min(max, Math.max(min, n))

  function world(u, v) {
    return [clamp(cx + (u - innerWidth / 2) / z), clamp(cy + (v - innerHeight / 2) / z)]
  }

  function geometry(p, fill, stroke, width = 1 / z) {
    ctx.beginPath()
    if (p.length === 1) ctx.arc(...p[0], 2.5 / z, 0, 7)
    else
      p.forEach(([u,v],i)=>p.breaksO?.has(i)?ctx.moveTo(u,v):ctx.lineTo(u,v))
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill()
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke()
    }
  }

  function draw() {
    if (lab.hidden) return
    const [I,J]=stream99.centre;cx=clamp(cx,(I-15)*500,(I+16)*500);cy=clamp(cy,(J-15)*500,(J+16)*500)
    const w = view.width = innerWidth,
      h = view.height = innerHeight
    const rx = w / (2 * z),
      ry = h / (2 * z)
    ctx.translate(w / 2, h / 2);
    ctx.scale(z, z);
    ctx.translate(-cx, -cy)
    ctx.beginPath();
    ctx.rect((I-15)*500,(J-15)*500,15500,15500);
    ctx.clip()
    ctx.fillStyle = flags.Terrain ? '#879957' : '#233443';
    ctx.fillRect(-45000,-45000,140000,140000)
    const visible = (u, v) => Math.abs(u - cx) < rx + 5 && Math.abs(v - cy) < ry + 5
    const used = new Set()
    if (flags.Terrain)
      for (const f of stream99.list("land"))
        if (f.l <= cx + rx && f.r >= cx - rx && f.t <= cy + ry && f.b >= cy - ry) geometry(f.p, f.color ===
          '#928c76' ? '#899b60' : f.color)
    if (flags.Terrain)
      for (const f of stream99.regionWaterP()) if(f.l<=cx+rx+20&&f.r>=cx-rx-20&&f.t<=cy+ry+20&&f.b>=cy-ry-20) geometry(f.p, null, '#40878e', f.w)
    for (const k of shown)
      for (const f of tiles.get(k)?.s || [])
        if (!used.has(f.id)) {
          used.add(f.id);
          if (flags.Terrain) geometry(f.p, f.w ? null : f.color, f.w ? f.color : null, f.w)
        }
    if(flags.Roads)for(const r of stream99.list('tracksR')){
      if(r.l>cx+rx+3||r.r<cx-rx-3||r.t>cy+ry+3||r.b<cy-ry-3)continue
      geometry(r.p,null,'#5d5755',2.4);geometry(r.p,null,'#bdb9ac',.85)
    }
    if (flags.Roads)
      for (const r of stream99.list("ways").sort((a,b)=>layerT(a.t)-layerT(b.t)))
        if (r.l17 <= cx + rx + 10 && r.r17 >= cx - rx - 10 && r.t17 <= cy + ry + 10 && r.b17 >= cy - ry - 10)
          {const k=layerT(r.t);ctx.save();if(k<0)ctx.setLineDash([5,3]);geometry(r.p,null,k<0?'#687680':k>0?'#263946':'#414d54',r.w);ctx.restore()}
    used.clear()
    for (const k of shown)
      for (const [id, p, code] of tiles.get(k)?.b || [])
        if (!used.has(id)) {
          used.add(id)
          if (flags.Buildings || flags.Collisions) geometry(p, flags.Buildings ? (code & 7 ? '#88817b' :
            '#b76947') : null, flags.Collisions ? '#ff5257' : '#4c433b')
        }
    if (flags.Vegetation || flags.Collisions)
      for (const [
          [u, v], r
        ] of props24)
        if (visible(u, v)) {
          ctx.beginPath();
          ctx.arc(u, v, flags.Collisions ? (r ? .45 : .24) : r || .45, 0, 7)
          ctx.fillStyle = flags.Collisions ? '#ff5257' : r ? '#306341' : '#eee';
          ctx.fill()
        }
    if (flags.Vegetation)
      for (const [
          [u, v], r
        ] of base40.low)
        if (visible(u, v)) {
          ctx.beginPath();
          ctx.arc(u, v, r, 0, 7);
          ctx.fillStyle = '#61843b';
          ctx.fill()
        }
    if(flags.Chunks)for(let I=Math.floor((cx-rx)/500);I<=Math.floor((cx+rx)/500);I++)for(let J=Math.floor((cy-ry)/500);J<=Math.floor((cy+ry)/500);J++){
        const k=I+'_'+J;ctx.fillStyle=stream99.status(I,J)+'52';ctx.fillRect(I*500,J*500,500,500)
        const [i, j] = k.split('_').map(Number)
        ctx.strokeStyle = '#ffcb70';
        ctx.lineWidth = 2 / z;
        ctx.strokeRect(i * 500, j * 500, 500, 500)
        ctx.font = 14 / z + 'px monospace';
        ctx.fillStyle = '#111';
        ctx.fillText(k, i * 500 + 5, j * 500 + 18 / z)
      }
    if (flags.Original)
      for (const q of raw) {
        const t = q[2],
          p = q[3],
          other = !t.highway && !t.building && !t.natural && !t.landuse && !t.leisure && !t.waterway
        geometry(p, other && p.length > 3 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1] ? '#967ab260' :
          null, '#b495da', 1.5 / z)
      }
    if(assetFocus71)geometry(assetFocus71.p,assetFocus71.closed?'#ffe17535':null,'#ffe175',3/z);
    for (const q of picked) geometry(q[3], null, '#ffe175', 2 / z)
    for (const [u, v, col] of [
        [x, y, '#ef594b'], ...(focus ? [
          [...focus, '#3effda']
        ] : [])
      ]) {
      ctx.beginPath();
      ctx.arc(u, v, 6 / z, 0, 7);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = '#123';
      ctx.lineWidth = 2 / z;
      ctx.stroke()
    }
    lab.querySelector('footer').textContent = '© OpenStreetMap contributors · ' + Math.round(cx) + ' E  ' + Math
      .round(cy) + ' S · ' + z.toFixed(1) + ' px/m ' + state
  }

  function schedule() {
    if (queued || lab.hidden) return
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (lab.hidden) return

      shown = stream99.regionIds(cx, cy, Math.max(innerWidth, innerHeight) / (2 * z) + 5)
      for (const k of tiles.keys())
        if (!shown.includes(k)) tiles.delete(k)
      draw()
      for (const k of shown)
        if (!tiles.has(k)) {
          tiles.set(k, null)
          json40('map/tiles/' + k + '.json').then(data => {
            if (tiles.has(k)) {
              tiles.set(k, data);
              repaint()
            }
          }).catch(() => {
            tiles.delete(k);
            state = '· Tile failed';
            repaint()
          })
        }
    })
  }
  let dirty = false

  function repaint() {
    if (!dirty) {
      dirty = true;
      requestAnimationFrame(() => {
        dirty = false;
        draw()
      })
    }
  }
  async function select(u, v) {
    const n = ++seq;
    focus = [u, v];
    picked = [];
    raw = [];
    local('go40').disabled = true
    const k = stream99.regionIds(u,v, 0)[0];if(!k){out.textContent='Outside loaded coverage';return}
    out.textContent = 'Reading features…';
    draw()
    try {
      const [source, tile] = await Promise.all([json40('map/inspect/' + k + '.json'), tiles.get(k) || json40(
        'map/tiles/' + k + '.json')])
      if (n !== seq) return
      raw = source
      const lines = [u.toFixed(2) + ' m E   ' + v.toFixed(2) + ' m S  ·  ' + k,
        (51.1835 + (7500 - v) / 111250).toFixed(6) + ', ' + (2.842 + (u - 7500) / 69900).toFixed(6), '', 'GAME'
      ]
      for (const [i, f] of stream99.list("land").entries())
        if (bounds13(f, u, v) && inside(f.p, u, v)) lines.push('Field #' + i + ' · ' + f.color + ' · texture ' + f
          .id)
      for (const f of tile.s)
        if (f.w ? gap40(f.p, u, v) <= f.w / 2 : inside(f.p, u, v)) lines.push(f.kind + (f.rel?' · relation '+f.rel:' · way '+f.id) + ' · ' +
          (f.w ? f.w + ' m' : 'area') + ' · ' + f.color)
      const blocked = tile.b.filter(([, p]) => inside(p, u, v))
      for (const [id, p, code] of blocked) lines.push('Building #' + id + ' · type ' + (code & 7) + ' · ' + p
        .length + ' vertices')
      for (const [i, r] of stream99.list("ways").entries())
        if (gap40(r.p, u, v) <= r.w / 2) lines.push(roadInfoT(r,u,v))
      for (const [
          [a, b], r, t, k
        ] of [...props24, ...base40.low])
        if (Math.hypot(u - a, v - b) < Math.max(.7, r)) lines.push((k === 0 ? 'Shrub' : k === 2 ? 'Reeds' : r ?
          'Tree' : 'Lamp') + ' · ' + a + ', ' + b + ' m')
      for (const f of stream99.regionWaterP())
        if (u>=f.l-20&&u<=f.r+20&&v>=f.t-20&&v<=f.b+20&&gap40(f.p, u, v) <= f.w / 2) lines.push('Waterway · ' + f.w + ' m')
      if(Math.hypot(u-x,v-y)<100){
        const walk=nearRoads(110).find(r=>r.p.some((pt,i)=>i&&onSidewalk28(r,i,u,v)))
        if(walk)lines.push('Sidewalk · '+sidewalkStyle28(walk)[2])
      }
      if (lines.length === 4) lines.push('Default ground')
      lines.push('', 'OSM · original tags')
      for (const q of raw) {
        const [kind, id, t, p] = q
        const closed = p.length > 3 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1]
        if (!(closed && inside(p, u, v)) && (p.length === 1 ? Math.hypot(u - p[0][0], v - p[0][1]) : gap40(p, u,
            v)) > Math.max(4 / z, t.highway ? 4 : .45) && !tile.s.some(f => f.id === id && (!f.w ? inside(f.p, u,
            v) : gap40(f.p, u, v) <= f.w / 2))) continue
        picked.push(q);
        lines.push('', kind + ' ' + id + ' · ' + p.length + ' pts', ...Object.entries(t).map(([a, b]) => a +
          ' = ' + b))
      }
      if (!picked.length) lines.push('No tagged feature selected')
      if (blocked.length) lines.push('', 'Teleport blocked by building')
      local('go40').disabled = assetFocus71 ? !assetFocus71.dest : !!blocked.length
      out.textContent = lines.join('\n');
      draw()
    } catch {
      if (n === seq) out.textContent = 'Tile unavailable. Tap to retry.'
    }
  }

  function change(f, u = innerWidth / 2, v = innerHeight / 2) {
    const [a, b] = world(u, v);
    z = clamp(z * f, Math.min(innerWidth,innerHeight)/16500, 28)
    cx = clamp(a - (u - innerWidth / 2) / z);
    cy = clamp(b - (v - innerHeight / 2) / z);
    schedule()
  }

  function home() {
    cx = x;
    cy = y;
    z = 3;
    schedule()
  }

  function close() {
    lab.hidden = true;
    seq++;
    pressed.clear();
    pointers.clear();
    tiles.clear();
    raw = [];
    picked = [];
    clearInputs();
    volume()
  }
  local('back40').onclick = close;
  local('home40').onclick = home
  local('plus40').onclick = () => change(1.5);
  local('minus40').onclick = () => change(1 / 1.5)
  local('go40').onclick = async () => {
    if (focus && (assetFocus71||stream99.covers(...focus))) {
      if(assetFocus71){const q=assetFocus71;if(!q.dest||race52.running||race52.locked||race52.results)return;reset();[x,y,a]=q.dest;player.turn=0;sync24(true);for(let i=cars24.length-1;i>=0;i--)if(Math.hypot(cars24[i].x-x,cars24[i].y-y)<25)cars24.splice(i,1);missingHighlight71=q;close();return}
      const dest=focus.slice(),go=local('go40')
      if(!stream99.has(...dest)){
       go.disabled=true
       try{if(!await stream99.travel(...dest)){out.textContent='Map unavailable. Select another destination.';return}}
       finally{go.disabled=false}
      }
      reset();
      x = dest[0];
      y = dest[1];
      sync24(true);
      close()
    }
  }
  local('copy40').onclick = async e => {
    try {
      await navigator.clipboard.writeText(out.textContent);
      e.target.textContent = 'Copied'
    } catch {
      const s = getSelection();
      s.selectAllChildren(out);
      e.target.textContent = 'Select & copy'
    }
    setTimeout(() => e.target.textContent = 'Copy', 1500)
  }
  view.onwheel = e => {
    e.preventDefault();
    change(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY)
  }
  view.onpointerdown = e => {
    view.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, {
      u: e.clientX,
      v: e.clientY,
      d: 0
    })
    if (pointers.size > 1)
      for (const p of pointers.values()) p.d = 20
  }
  view.onpointermove = e => {
    const p = pointers.get(e.pointerId);
    if (!p) return
    const u = e.clientX,
      v = e.clientY,
      other = [...pointers.values()].find(q => q !== p)
    if (other) change(Math.hypot(other.u - u, other.v - v) / Math.max(1, Math.hypot(other.u - p.u, other.v - p
      .v)), (u + other.u) / 2, (v + other.v) / 2)
    else {
      cx = clamp(cx + (p.u - u) / z);
      cy = clamp(cy + (p.v - v) / z)
    }
    p.d += Math.hypot(p.u - u, p.v - v);
    p.u = u;
    p.v = v;
    schedule()
  }
  view.onpointerup = e => {
    const p = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (p && p.d < 6) {assetFocus71=null;select(...world(p.u, p.v))}
  }
  view.onpointercancel = e => pointers.delete(e.pointerId)
  for (const name of ['keydown', 'keyup']) addEventListener(name, e => {
    if (lab.hidden) return
    e.stopImmediatePropagation()
    if (e.key === 'Escape') close()
    else if (name === 'keydown') pressed.add(e.key.toLowerCase());
    else pressed.delete(e.key.toLowerCase())
  }, true)

  function pan() {
    if (lab.hidden) return
    if (pressed.size) {
      cx = clamp(cx + 9 * (pressed.has('d') - pressed.has('a')) / z);
      cy = clamp(cy + 9 * (pressed.has('s') - pressed.has('w')) / z);
      schedule()
    }
    requestAnimationFrame(pan)
  }
  addEventListener('resize', schedule);
  addEventListener('blur', () => pressed.clear())
  document.getElementById('inspect40').onclick = async () => {await stream99.settle();
    if (typeof lastSet40 === 'undefined' || !lastSet40 || bench) return
    clearInputs();
    closeMenu();
    lab.hidden = false;
    volume();
    focus = null;assetFocus71=null;
    state = '';
    local('go40').disabled = true
    out.textContent =
      'Drag or WASD to move · Scroll or pinch to zoom.\nTap to inspect all overlapping features.\nOriginal shows source geometry for the tapped tile.\nCollisions shows building footprints and tree or lamp contact radii.'
    home();
    pan()
  }
  return {
    openAsset(q){
      if(typeof lastSet40==='undefined'||!lastSet40||bench)return;
      clearInputs();closeMenu();lab.hidden=false;volume();assetFocus71=q;
      cx=q.at[0];cy=q.at[1];z=clamp(Math.min(innerWidth*.65/Math.max(30,q.box[2]-q.box[0]),innerHeight*.65/Math.max(30,q.box[3]-q.box[1])),.5,12);
      state='';select(cx,cy);schedule();pan();
    },
    get active() {
      return !lab.hidden
    }
  }
})()
