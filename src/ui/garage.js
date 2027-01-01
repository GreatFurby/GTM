const garage = $('garage'),
  model24 = $('model24'),
  cat24 = $('cat24'),
  paint24 = $('paint24')
let paintId = 6

function preview24() {
  if(model24.value==='heli'){
    flight.preview($('preview24'),'rescue')
    $('stats24').textContent='Rescue helicopter · E to lift off, A to descend. Z/S for speed, Q/D to steer.'
    $('msg24').textContent=''
    paint24.replaceChildren()
    return
  }
  const m = fleet[+model24.value],
    o = make24(m, paintId = clip24(paintId, 0, m.paint.length - 1), 0, 0, 0),
    q = $('preview24').getContext('2d')
  const len = length24(m),
    z = Math.min(560 / (len + .9), 212 / (m.B + .8))
  q.resetTransform();
  q.clearRect(0, 0, 600, 240);
  q.translate(300 + z * (len - m.L) / 2, 120);
  q.scale(z, z);
  if(m.cabrio)o.preview=true
  if(m.bike||m.horse)o.rider15=streetLife.look
  if(m.spider)spider.preview(q,o)
  else drawRig24(q, o)
  $('stats24').innerHTML = '<b>' + m.max + ' km/h</b> &nbsp; ' + (m.horse ? 'Horse powered · H: call' : m.bike ? 'Pedal powered · H: bell' : m.hp + ' HP &nbsp; ' + m.fuel + ' L') + '<br>' + len.toFixed(2) +
    ' × ' + m.B + ' m &nbsp; · &nbsp; ' + m.mass.toLocaleString('en') + ' kg<br>Acceleration ' + m.acc +
    ' m/s² &nbsp; · &nbsp; Brakes ' + m.brake + ' m/s²<br>Turn radius ' + m.radius + ' m &nbsp; · &nbsp; Off-road ' + Math
    .round(m.dirt * 100) + '%'
  $('msg24').textContent = ''
  if(m.spider)$('stats24').innerHTML='<b>Spidermech · '+m.max+' km/h</b> · 120 m tall · 240 m stance<br>Turn in place · Space to anchor · G to slam<br>Leaving the mech restores the neighbourhood.'
  paint24.replaceChildren()
  if (m.club || m.taxi || m.postVan) return
  m.paint.forEach((v, i) => {
    const b = document.createElement('button');
    const flames=m.monster&&i===m.paint.length-1;
    b.style.background = flames?'linear-gradient(125deg,#101114 30%,#e83b18 48%,#ffb32a 63%,#101114 82%)':v;
    if(flames)b.title='Black & Flames';
    b.textContent = i === paintId ? '✓' : '';
    b.ariaLabel = flames?'Black & Flames':'Paint ' + (i + 1)
    b.onclick = () => {
      paintId = i;
      preview24()
    };
    paint24.append(b)
  })
}

function models24() {
  model24.replaceChildren()
  for (const m of fleet)
    if (+cat24.value === m.category) model24.add(new Option(vehicleNameNL(m.name), m.i))
  if(+cat24.value===5)model24.add(new Option('Rescue helicopter','heli'))
  preview24()
}
cat24.onchange = models24;
model24.onchange = () => {
  if(fleet[+model24.value]?.spider)paintId=0
  preview24()
}
$('test24').onclick = () => {
  clearInputs();
  closeMenu();
  cat24.value = player.m.category;
  paintId = player.color
  models24();
  model24.value = player.m.i;
  paintId = player.color;
  preview24();
  garage.showModal();
  volume();
  garage.scrollTop = 0
}
$('drive24').onclick = () => {
  if(model24.value==='heli')return flight.here()
  const o = make24(fleet[+model24.value], paintId, x, y, a);
  o.z = altitude20()
  const blocks = nearBuildings(Math.max(45,length24(o.m)+10))
  if (air20 || sink || !o.m.spider && (parkedNear74(o.x,o.y,length24(o.m)+10).some(b=>contact24(o,b)) || cars24.some(b => contact24(o, b)) || parts24(o).some(t => wall24(t, blocks) || deck19 && railClip24(
      t, deck19, false) || !deck19 && (
      obstacle24(t, true) ||
      nearby19(50).some(b => {
        let p = project19(b, t.x, t.y);
        return p.s > 0 && p.s < b.length && p.d < b.rail && height20(b, p.s) > .25 && !opening22(b, p, t.x, t.y)
      }))))) {
    $('msg24').textContent = 'No room here. Move to a clear stretch of road and try again.';
    return
  }
  const switching = player.m.spider || o.m.spider
  if(onFoot)streetLife.leaveFoot()
  else streetLife.releaseSource(player)
  player = o;
  if(switching){
    spider.reset()
    deck19=bankT=null
    restartTerrain()
    zoom=driveZoom(0)
    cam.snap=true
  }
  vx = vy = 0;
  prevTrail = null;
  clearInputs();
  garage.close()
}
count24 = 2;
garage.onclose = () => {
  clearInputs();
  volume()
}
