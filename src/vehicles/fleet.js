// metres, kg, km/h, m/s², degrees, L/100 km (reference only)
const fleet = [
  ['Compact', 155, 80, 35, 3.55, 1.66, 940, 5, 12, 39, 4.2, 9, .5, 5, 17],
  ['Hatchback', 190, 100, 45, 4.18, 1.79, 1280, 6.8, 14, 36, 5, 10, .53, 6, 25],
  ['Sedan', 220, 110, 60, 4.83, 1.83, 1570, 7, 13, 35, 5.6, 10, .46, 7, 18],
  ['Station wagon', 200, 120, 65, 4.95, 1.88, 1650, 6, 12, 34, 5.8, 9, .54, 7, 14],
  ['SUV', 195, 160, 75, 4.87, 2.01, 2140, 5.8, 11, 34, 6, 8, .78, 9, 16],
  ['Sports car', 280, 90, 65, 4.49, 1.94, 1470, 10, 15, 33, 5.5, 12, .32, 11, 2],
  ['Supercar', 340, 85, 85, 4.68, 2.05, 1540, 13, 16, 31, 6.2, 14, .22, 17, .28],
  ['Pickup', 180, 180, 90, 5.5, 2.04, 2390, 5, 10, 35, 6.5, 8, .84, 11, 4],
  ['Van', 160, 150, 80, 5.85, 2.05, 2900, 4.3, 9, 36, 6.8, 8, .51, 10, 9],
  ['Light delivery truck', 120, 220, 100, 6.9, 2.28, 4200, 3.4, 8, 39, 7, 7, .46, 15, 5],
  ['Rigid cargo truck', 100, 350, 250, 10.2, 2.54, 14000, 2.25, 6, 37, 10, 6, .42, 26, 3],
  ['Semi-trailer truck', 100, 450, 600, 5.8, 2.55, 34000, 1.65, 5, 41, 7.8, 6, .36, 33, 4, 12.7],
  ['Fuel tanker', 100, 400, 500, 5.8, 2.53, 31000, 1.85, 5.3, 40, 8, 5.8, .34, 31, 1, 11.8],
  ['Dump truck', 95, 500, 300, 8.3, 2.55, 22000, 2, 5.8, 36, 9, 6, .69, 35, 1],
  ['Vintage tractor', 25, 140, 50, 3.3, 1.85, 1920, 1.65, 6, 42, 3.2, 7, .95, 22, 1],
  ['Utility tractor', 40, 220, 120, 4.37, 2.29, 4600, 2.1, 7, 44, 4, 8, .98, 33, 3],
  ['Heavy tractor', 50, 350, 350, 5.54, 2.91, 11700, 2, 6, 38, 5.5, 7, 1, 48, 1.5],
  ['High-speed tractor', 70, 280, 250, 5.26, 2.58, 8200, 3, 8, 40, 5, 9, .92, 39, 1],
  ['Combine harvester', 30, 500, 750, 9, 4.8, 16800, 1.3, 5, 35, 7, 6, .99, 80, .26],
  ['City bus', 100, 250, 250, 12, 2.55, 14000, 2, 6.5, 40, 11, 6.5, .32, 29, 0],
  ['Accordion bus', 90, 350, 350, 10.6, 2.55, 20000, 1.6, 6, 40, 12, 6, .27, 38, 0, 7.7],
  ['Club Brugge bus', 110, 350, 400, 13, 2.55, 16000, 2.3, 6.5, 38, 12, 6.5, .29, 31, 0]
].map(([name, max, hp, fuel, L, B, mass, acc, brake, lock, radius, grip, dirt, use, weight, T = 0], i) => ({
  name,
  max,
  hp,
  fuel,
  L,
  B,
  mass,
  acc,
  brake,
  lock,
  radius,
  grip,
  dirt,
  use,
  weight,
  T,
  i,
  category: i < 9 ? 0 : i < 14 ? 1 : i < 19 ? 2 : 3,
  bus: i >= 19,
  accordion: i === 20,
  club: i === 21,
  paint: (i === 21 ? '#0069b6' : i >= 19 ? '#e5e8e8 #dbe5e8 #e6b83e #387ba0 #559183 #d4d7db' : i >= 14 ? '#53963c #cf402c #2679b8 #edb52c #7dad41 #df742c #356753 #dbdcd1 #7f272b #293649 #32a895 #946935' :
    '#e6e9e9 #b5bdc6 #505965 #272c35 #375779 #a62330 #dc4234 #ef972d #edcb41 #27877b #468fca #795794').split(' ')
}))
for(const [name,max,L,B,mass,acc,brake,radius,dirt] of [['City bicycle',25,1.85,.64,95,1.7,4.5,1.7,.55],['BMX',28,1.55,.68,80,2.4,5,1.15,.85],['Mountain bike',32,1.9,.72,90,2,5.5,1.45,.98],['Racing bicycle',45,1.78,.46,80,1.9,4.8,2.1,.35]]) fleet.push({name,max,L,B,mass,acc,brake,radius,dirt,lock:48,grip:13,hp:0,fuel:0,use:0,weight:0,T:0,i:fleet.length,category:4,bike:true,paint:['#377fa8','#c34b37','#e0ad42','#39454b','#79a85b','#e2e4df']})
for(const [name,max,L,B,mass,acc,brake,radius,dirt,hp,fuel,T,T2,bus,monster] of [['Monster truck',140,7,4,7500,7,10,6,1,950,180,0,0,false,true],['Double-articulated megabus',85,9,2.55,28000,1.4,6,14,.25,400,400,8.3,8.3,true,false],['Stretch limousine',120,11,2.2,4000,3.2,8,12,.35,300,100,0,0,false,false]]) fleet.push({name,max,L,B,mass,acc,brake,radius,dirt,hp,fuel,T,T2,bus,monster,accordion:bus,lock:38,grip:9,use:20,weight:0,i:fleet.length,category:5,paint:['#252a30','#e9e9e5','#c73932','#3979a5','#e7b43d','#52924a']})
fleet.find(m=>m.monster).paint.push('#101114');
for(const [name,total,n,max,mass] of [['Gigabus',40,5,80,44000],['Ultrabus',60,7,75,65000],['Absurdibus',100,11,65,108000]]){const L=(total+.3*(n-1))/n;fleet.push({...fleet.find(m=>m.T2),name,L,T:L,T2:L,extra93:n-3,max,mass,acc:1.15, radius:16,weight:0,i:fleet.length})}
for(const [name,max,L,B,mass,acc,brake,radius,dirt,carriage] of [['Horse & rider',48,3.8,1.5,620,2.4,5,2.2,1,false],['Two-horse carriage',25,4.0,2.5,1650,1.25,3.5,6,.72,true]]) fleet.push({name,max,L,B,mass,acc,brake,radius,dirt,carriage,horse:true,lock:42,grip:10,hp:0,fuel:0,use:0,weight:0,T:carriage?3.8:0,i:fleet.length,category:6,paint:['#874325','#b8663b','#633624','#d9be92','#39312e','#dedbd1']});
// The bus pivot is at the adjoining ends; truck trailers retain their fifth wheel.
function hitchOffset24(m) { return m.carriage ? 2 : m.accordion ? m.L / 2 - .15 : 1.6 }
function tailInset24(m) { return m.carriage ? 0 : m.accordion ? .15 : 1.1 }
function rearReach24(m) { return m.T ? hitchOffset24(m) + m.T - tailInset24(m) + (m.T2 ? (m.T2-.3)*(1+(m.extra93||0)) : 0) : m.L / 2 }
function length24(m) { return m.L / 2 + rearReach24(m) }
const clip24 = (v, l, h) => Math.max(l, Math.min(h, v)),
  wrap24 = v => Math.atan2(Math.sin(v), Math.cos(v))

function make24(m, color, X, Y, A) {
  const o = {
    m,
    color: clip24(Math.floor(color) || 0, 0, m.paint.length - 1),
    x: X,
    y: Y,
    a: A,
    L: m.L,
    B: m.B,
    hp: m.hp,
    fuel: m.fuel,
    odo: 0,
    turn: 0,
    signal: 0,
    braking: false,
    speed: 0,
    z: 0
  }
  if (m.T) {
    o.tail = {
      L: m.T,
      B: m.B,
      a: A,
      load: m.carriage ? m.mass*.55 : m.accordion ? m.mass * .42 : m.mass - 7800
    };
    if(m.T2)o.tail2={L:m.T2,B:m.B,a:A,load:m.mass*.3};
    if(m.extra93)o.extra93=Array.from({length:m.extra93},()=>({L:m.T2,B:m.B,a:A,load:m.mass/(m.extra93+3)}));
    hitch(o, true)
  }
  return o
}
let player = make24(fleet[1], 6, x, y, a)

function hitch(o, reset = false) {
  const t = o.tail;
  if (!t) return
  const pivot = hitchOffset24(o.m), inset = tailInset24(o.m),
    X = o.x - pivot * Math.cos(o.a),
    Y = o.y - pivot * Math.sin(o.a),
    arm = t.L * (o.m.accordion ? .78 : .71),
    limit = o.m.accordion ? .94 : 1.39
  if (reset) {
    t.a = o.a;
    t.spin = 0
  } else {
    const dx = X - t.px,
      dy = Y - t.py
    const yaw = (-dx * Math.sin(t.a) + dy * Math.cos(t.a)) / arm
    t.spin = (t.spin || 0) * .24 + yaw * .76
    t.a = o.a + clip24(wrap24(t.a + t.spin - o.a), -limit, limit)
  }
  t.px = X;
  t.py = Y
  t.x = X - (t.L / 2 - inset) * Math.cos(t.a);
  t.y = Y - (t.L / 2 - inset) * Math.sin(t.a)
  let prev=t;for(const u of [o.tail2,...(o.extra93||[])].filter(Boolean)){const px=prev.x-(prev.L/2-.15)*Math.cos(prev.a),py=prev.y-(prev.L/2-.15)*Math.sin(prev.a);if(reset||u.px===undefined){u.a=prev.a;u.spin=0}else{const yaw=(-(px-u.px)*Math.sin(u.a)+(py-u.py)*Math.cos(u.a))/(u.L*.78);u.spin=(u.spin||0)*.24+yaw*.76;u.a=prev.a+clip24(wrap24(u.a+u.spin-prev.a),-.94,.94)}u.px=px;u.py=py;u.x=px-(u.L/2-.15)*Math.cos(u.a);u.y=py-(u.L/2-.15)*Math.sin(u.a);prev=u}

}
const sprites24 = new Map()

function art24(o, tail) {
  const m = o.m,
    i = m.i,
    col = m.paint[o.color],
    key = [i, col, tail].join()
  if (sprites24.has(key)) return sprites24.get(key)
  const {
    L,
    B
  } = tail ? o.tail : o, S = 40, C = document.createElement('canvas')
  C.width = Math.ceil((L + .8) * S);
  C.height = Math.ceil((B + .8) * S)
  const q = C.getContext('2d');
  q.translate(C.width / 2, C.height / 2);
  q.scale(S, S)
  const dark = '#24313a',
    rub = '#14191e',
    glass = '#214052',
    silver = '#a7b3b9',
    white = '#e1e6e5'

  function box(u, v, w, h, c, r = .03, rim = false) {
    q.beginPath();
    q.roundRect(u - w / 2, v - h / 2, w, h, r);
    q.fillStyle = c;
    q.fill()
    if (rim) {
      q.strokeStyle = '#101923bc';
      q.lineWidth = .04;
      q.stroke()
    }
  }

  function shade(u, w, b, c, r = .06) {
    box(u, 0, w, b, c, r, true)
    const z = q.createLinearGradient(0, -b / 2, 0, b / 2);
    ['#0005', '#fff5', '#fff0', '#0001', '#0006'].forEach((v, j) => z.addColorStop([0, .13, .31, .8, 1][j], v))
    box(u, 0, w, b, z, r)
  }

  function tyre(u, v, d, b) {
    box(u, v, d, b, rub, .08)
    for (let j = -4; j <= 4; j++) box(u + j * d * .1, v, .044, b * .94, '#394047')
  }

  function cab(u, w, b, r = .12) {
    shade(u, w, b, glass, r)
    box(u + w * .32, 0, .065, b * .78, '#93c4d2')
    shade(u - w * .06, w * .56, b * .86, col, r)
    for (let s of [-1, 1]) box(u + w * .18, s * b * .56, .14, .27, dark)
  }
  const F = L / 2,
    R = -F
  for (const s of [-1, 1]) {
    const big = m.category === 2
    if (!m.bus && !m.monster) tyre(R + L * (big ? .24 : .19), s * B * (big ? .37 : .43), big ? L * .39 : Math.min(1, L * .2), big ? B * .25 : .33)
    if (!m.bus && m.category!==5 && (tail || i >= 10 && !big))
      for (let k = 0; k < 2; k++) tyre(R + .75 + k * 1.1, s * (B / 2 - .16), 1, .41)
  }
  if(m.monster){
    const flame=o.color===m.paint.length-1;
    function shape(points,fill,stroke='#171b20',width=.045){q.beginPath();q.moveTo(...points[0]);for(const p of points.slice(1))q.lineTo(...p);q.closePath();q.fillStyle=fill;q.fill();if(stroke){q.strokeStyle=stroke;q.lineWidth=width;q.stroke()}}
    // Exposed ladder chassis, axles and suspension.
    box(0,0,5.7,1.25,'#22272c',.16,true);
    for(const u of [-2.15,2.15]){box(u,0,.26,3.35,'#626970',.06,true);box(u,0,.65,.65,'#30363b',.15,true);for(const side of [-1,1]){box(u+.35,side*.88,.15,.78,'#b1b8bb',.03,true);box(u-.35,side*.88,.15,.78,'#a72e25',.03,true);}}
    for(const side of [-1,1])for(const u of [-2.15,2.15]){
      box(u,side*1.38,2.32,1.23,'#101215',.29,true);
      box(u,side*1.38,2.12,1.08,'#272b2e',.24);
      for(let j=-4;j<=4;j++){const t=u+j*.22;shape([[t-.09,side*1.38-.51],[t+.04,side*1.38-.51],[t+.18,side*1.38],[t+.04,side*1.38+.51],[t-.09,side*1.38+.51],[t+.05,side*1.38]],'#44494b',null);}
      box(u,side*1.38,2.12,.10,'#191c1e',.04);
    }
    // Sculpted pickup shell: broad fenders, narrow waist, squared bed.
    const body=[[3.24,-.76],[3.02,-1.02],[2.48,-1.12],[1.68,-1.12],[1.35,-.94],[-.65,-.94],[-1.1,-1.13],[-2.65,-1.13],[-3.14,-.94],[-3.22,-.72],[-3.22,.72],[-3.14,.94],[-2.65,1.13],[-1.1,1.13],[-.65,.94],[1.35,.94],[1.68,1.12],[2.48,1.12],[3.02,1.02],[3.24,.76]];
    shape(body,col);q.save();q.clip();const gloss=q.createLinearGradient(0,-1.13,0,1.13);gloss.addColorStop(0,'#0007');gloss.addColorStop(.24,'#ffffff32');gloss.addColorStop(.5,'#ffffff08');gloss.addColorStop(1,'#0008');q.fillStyle=gloss;q.fillRect(-3.3,-1.2,6.6,2.4);
    if(flame){for(const side of [-1,1]){q.save();q.scale(1,side);const fire=q.createLinearGradient(3.2,0,-1.3,0);fire.addColorStop(0,'#fff06a');fire.addColorStop(.32,'#ffb32a');fire.addColorStop(.72,'#f04b19');fire.addColorStop(1,'#a81b14');q.beginPath();q.moveTo(3.25,.04);q.lineTo(3.25,1.15);q.lineTo(-1.5,1.15);q.bezierCurveTo(-.6,.89,-.4,.74,.45,.83);q.bezierCurveTo(.1,.48,-.4,.61,-.95,.49);q.bezierCurveTo(.1,.29,.85,.66,1.22,.38);q.bezierCurveTo(.88,.16,.37,.22,.02,.08);q.bezierCurveTo(1.3,-.03,1.7,.42,2.15,.22);q.closePath();q.fillStyle=fire;q.fill();q.restore();}}
    q.restore();
    // Hood scoop, windshield, cab roof and open ribbed pickup bed.
    box(2.15,0,.91,.53,'#24292e',.12,true);box(2.48,0,.12,.43,'#101519',.03);
    shape([[1.18,-.83],[1.18,.83],[.58,.74],[.58,-.74]],'#244451');box(1.07,0,.07,1.47,'#8db4c4',.02);
    shape([[.61,-.74],[-.63,-.74],[-.84,-.58],[-.84,.58],[-.63,.74],[.61,.74]],col);box(-.12,0,1.12,1.28,'#ffffff16',.12);
    for(const side of [-1,1]){box(.05,side*.82,1.13,.14,'#20313a',.04);box(.78,side*1.04,.22,.19,'#22272c',.04,true);}
    box(-.91,0,.15,1.48,'#213743',.04,true);box(-2.02,0,1.91,1.55,'#1c2226',.08,true);
    for(let j=-3;j<=3;j++)box(-2.02,j*.19,1.72,.045,'#454b50',.02);
    box(-1.16,0,.13,1.64,'#777e83',.03);box(-2.96,0,.16,1.66,col,.03,true);
    box(3.18,0,.17,1.45,'#343b40',.04,true);for(let j=-3;j<=3;j++)box(3.22,j*.15,.06,.075,'#9aa2a6');
    box(3.36,0,.18,1.8,'#252b30',.05,true);box(-3.32,0,.18,1.85,'#252b30',.05,true);
  }else if(m.category===5&&!m.bus){shade(0,L-.08,B-.08,col,.28);cab(0,L*.72,B*.92,.18);for(const side of [-1,1]){box(0,side*B*.43,L*.64,.22,'#172a36',.06);for(let j=-3;j<=3;j++)box(j*.85,side*B*.43,.065,.24,'#a5a9ac');}box(F-.12,0,.16,B*.8,'#b4b8bb');box(R+.12,0,.16,B*.8,'#b4b8bb')}
  else if (m.bus) {
    // Separate passenger body and coach roof, with believable axle positions.
    for (const s of [-1, 1]) {
      if (!m.accordion || tail) tyre(R + 2.35, s * (B / 2 - .12), 1.02, .38)
      if (m.accordion && !tail) tyre(R + 1.8, s * (B / 2 - .12), 1.02, .38)
      if (m.club) tyre(R + 3.65, s * (B / 2 - .12), 1.02, .38)
    }
    const endRadius = m.club ? .32 : .18
    shade(0, L - .04, B - .06, col, endRadius)
    if (m.club) box(0, 0, L - .3, B * .48, '#101720', .17)
    // Tinted window bands, broken up by pillars and passenger doors.
    for (const s of [-1, 1]) {
      const start = R + (tail ? .9 : .65), end = F - (tail ? .9 : 1.15)
      box((start + end)/2, s * (B/2 - .16), end-start, .25, '#142935', .04)
      for (let u = start + .9; u < end - .12; u += m.club ? 1.45 : 1.12)
        box(u, s * (B/2 - .16), .07, .27, '#8999a0')
      box((start+end)/2, s * (B/2 - .27), end-start, .035, '#b9dbe677')
      if (!m.club && s === 1) {
        for (const u of tail ? [R+2.2] : [F-1.6, R+2.0]) {
          box(u, s*(B/2-.16), 1.08, .30, '#101e26', .04)
          box(u, s*(B/2-.16), .055, .30, '#c1cdd0')
          box(u, s*(B/2-.32), 1.08, .045, '#dad9bd')
        }
      }
    }
    if (!tail) {
      // Swept windscreen, driver's glass, destination display and mirrors.
      shade(F-.64, 1.08, B-.18, '#213a49', .19)
      box(F-.26,0,.085,B*.82,'#a8c9d4',.025)
      box(F-.06,0,.11,B*.87,'#26313a',.035)
      if (!m.club) {
        box(F-.19,0,.11,1.22,'#1c2528',.025)
        for(let v=-.45;v<=.45;v+=.12) box(F-.19,v,.055,.075,'#e6bb58')
      }
      for(const s of [-1,1]) {
        box(F-.86,s*(B/2+.12),.10,.33,'#26313a')
        box(F-.75,s*(B/2+.27),.32,.16,'#20272d',.045)
      }
    }
    if (!m.accordion || tail) {
      box(R+.08,0,.12,B*.88,'#303a3e',.035)
      box(R+.46,0,.43,B*.76,'#273b46',.06)
      box(R+.9,0,.24,B*.64,'#64727b',.05)
      for(let v=-.65;v<=.65;v+=.18) box(R+.9,v,.17,.025,'#283139')
    }
    if (m.club) {
      const logo = document.getElementById('clubLogo24')
      if (logo?.complete && logo.naturalWidth) {
        q.save();q.translate(.3,0);q.rotate(Math.PI/2)
        q.drawImage(logo,-.88,-1.08,1.76,2.16);q.restore()
      }
      box(R+2.0,0,.9,1.2,'#184b70',.09,true)
      box(F-2.1,0,.8,1.2,'#184b70',.09,true)
    } else {
      const u = tail ? -.2 : .1
      box(u,0,Math.min(2.6,L*.28),1.42,'#d7dcde',.12,true)
      box(u-.55,0,.92,1.19,'#48555b',.07)
      for(let v=-.48;v<=.48;v+=.12) box(u-.55,v,.72,.035,'#91a0a4')
      box(u+.75,0,.8,1.19,'#b4bec2',.07,true)
      for(const v of [-.35,.35]) box(u+.75,v,.49,.49,'#69767d',.25,true)
      box(F-(tail?1.15:2.5),0,.72,.80,'#c7cfd1',.08,true)
    }
  } else if (i < 8) {
    // longitudinal stations and half widths, rear to front
    const [rear, front, tip, u, w] = [
      [.59, .66, .29, -.04, .67],
      [.8, .76, .53, -.06, .64],
      [.73, .79, .51, -.03, .59],
      [.83, .79, .56, -.1, .71],
      [.85, .86, .63, -.06, .65],
      [.55, .59, .22, -.1, .48],
      [.89, .57, .34, .01, .46],
      [.92, .8, .69, .07, .45]
    ][i]
    const pts = [
      [0, rear],
      [.06, .96],
      [.22, 1],
      [.42, i >= 5 ? .88 : .98],
      [.78, 1],
      [.94, front],
      [1, tip]
    ]
    q.beginPath()
    for (let s of [-1, 1])
      for (let [f, b] of s < 0 ? pts : pts.slice().reverse()) q.lineTo(R + f * L, s * b * B / 2)
    q.closePath();
    q.fillStyle = col;
    q.fill();
    q.lineWidth = .055;
    q.strokeStyle = dark;
    q.stroke()
    box(F - .07, 0, .09, B * tip, dark);
    box(R + .06, 0, .09, B * rear, dark)
    for (let s of [-1, 1]) {
      box(L * .32, s * B * .26, L * .19, .045, '#fff6')
      box(0, s * B * .43, L * .69, .075, '#0005')
      if (i === 6) {
        box(-.99, s * .73, .57, .23, rub);
        box(R + .21, 0, .12, B * .92, dark)
      }
      if (i === 4) box(s * L * .32, 0, .12, B * .9, dark)
    }
    cab(u * L, w * L, B * (i === 6 ? .67 : .82), i === 0 || i === 5 ? .36 : .19)
    if (i === 3 || i === 4)
      for (let s of [-1, 1]) box(-.45, s * .59, 1.95, .07, silver)
    if (i === 7) {
      box(-1.78, 0, 1.66, 1.67, dark);
      for (let n = -3; n <= 3; n++) box(-1.78, n * .21, 1.52, .07, '#4e5861')
    }
  } else if (i < 14) {
    shade(0, L - .06, B * .73, dark)
    if (tail) {
      if (i === 12) {
        const z = q.createLinearGradient(0, -1.2, 0, 1.2);
        [dark, silver, '#ffffff', '#c2cbd1', '#647380', dark].forEach((c, j) => z.addColorStop(j / 5, c))
        shade(0, L, 2.38, z, 1.15)
        for (let k = -4; k <= 4; k++) {
          box(k, 0, .06, 2.29, dark);
          if (k % 2 === 0) box(k, 0, .54, .54, silver, .3, true)
        }
        box(0, -.55, L * .88, .11, col)
      } else shade(0, L, B - .06, white)
    } else {
      shade(F - 1.23, 2.46, B - .09, col, .19);
      cab(F - 1.18, 2.14, B * .98)
      if (i === 8) {
        shade(-1.1, L - 2.27, B - .07, col, .19);
        for (let k = -2; k <= 2; k++) box(-1.16, k * .3, 2.76, .05, '#fff5')
      } else if (!m.T) {
        shade(-1.27, L - 2.58, B - .05, i === 13 ? col : white)
        if (i === 13) {
          box(-1.27, 0, L - 3, 2.03, '#635749');
          for (let k = 0; k < 7; k++) box(R + .5 + k * .77, 0, .1, 2.4, silver)
        }
      } else box(-1.6, 0, 1, 1, silver, .49)
    }
    if (tail || i === 9 || i === 10) {
      box(R + .09, 0, .13, B, silver);
      if (i !== 12)
        for (let s of [-1, 1]) box(tail ? 0 : -1.3, s * (B / 2 - .15), tail ? L - .4 : L - 3, .07, silver)
    }
  } else if (i === 18) {
    shade(-.76, 7.18, 3.04, col);
    cab(2.18, 1.9, 2.92)
    box(-.6, 0, 3, 2.59, dark);
    box(-.6, 0, 2.38, 1.98, '#a5915d')
    box(-2.51, 1.66, 4.4, .28, silver);
    box(3.76, 0, 1.43, B, dark)
    for (let k = -11; k <= 11; k++) box(3.92, k * .2, 1.16, .075, col)
    box(3.55, 0, .27, B, col)
  } else {
    shade(0, L, B * (i === 16 ? .57 : .48), col, i === 17 ? .49 : .13)
    for (let s of [-1, 1]) box(-L * .252, s * B * .253, L * .36, B * .11, col)
    if (i === 14) {
      box(-.8, 0, .64, .65, '#774931');
      box(-.22, 0, .32, .32, dark, .16);
      for (let n = 0; n < 6; n++) box(.42 + n * .15, 0, .07, .78, dark)
    } else cab(-L * .17, L * (i === 17 ? .46 : .39), B * .65)
    box(F - .17, 0, .22, B * .44, rub);
    box(.29, -B * .24, .19, .2, dark)
  }
  if (sprites24.size >= 64) {const key=sprites24.keys().next().value;const old=sprites24.get(key);old.width=1;old.height=1;sprites24.delete(key);}
  sprites24.set(key, C);
  return C
}

function draw24(q, o, t = false) {
  const {
    L,
    B
  } = t ? o.tail : o, m = o.m, C = art24(o, t)
  q.fillStyle = '#06142555';
  q.fillRect(-L / 2 + .24, -B / 2 + .24, L, B)
  for (let s of [-1, 1]) {
    if (!t && !m.monster) {
      q.save();
      q.translate(m.bus ? L / 2 - 2.25 : L * .31, s * (m.bus ? B/2-.12 : m.i === 18 ? 1.38 : B * .425));
      q.rotate(o.turn * m.lock * .01745)
      const d = m.category === 2 ? 1.18 : m.i >= 9 ? .95 : .76
      q.fillStyle = '#14191e';
      q.fillRect(-d / 2, -d * .22, d, d * .44)
      if (m.category === 2) {
        q.fillStyle = '#41474a';
        for (let j = -3; j <= 3; j++) q.fillRect(j * d * .13, -d * .2, .04, d * .4)
      }
      q.restore()
    }
  }
  q.drawImage(C, -C.width / 80, -C.height / 80, C.width / 40, C.height / 40)
  for (let s of [-1, 1]) {
    if (!t) {
      q.fillStyle = '#fff3bb';
      q.fillRect(L / 2 - .31, s * B * (m.monster?.19:.31) - .155, .23, .31)
    }
    if (t || !o.tail) {
      q.fillStyle = o.braking ? '#ff3321' : '#911e24';
      q.fillRect(-L / 2, s * B * (m.monster?.21:.32) - .18, o.braking ? .27 : .16, .36)
    }
    if ((s === o.signal || o.alarm74 > tick13) && tick13 % 760 < 390) {
      q.fillStyle = '#ffae22';
      for (let j of [-1, 1]) q.fillRect(j * (L / 2 - .16) - .13, s * B * .41 - .13, .26, .26)
    }
  }
}


// Draw both bodies and the flexible bellows using the same pivot as physics.
function drawRig24(q,o) {
  if(o.m.horse){horseDraw94(q,o);return}
  if(o.m.bike){bikeDraw82(q,o);return}
  draw24(q,o)
  if (!o.tail) return
  const m=o.m, pivot=hitchOffset24(m), bend=wrap24(o.tail.a-o.a)
  const dx=o.tail.x-o.x,dy=o.tail.y-o.y,c=Math.cos(o.a),s=Math.sin(o.a)
  q.save();q.translate(dx*c+dy*s,dy*c-dx*s);q.rotate(bend)
  draw24(q,o,true);q.restore()
  if (!m.accordion) return
  q.save();q.translate(-pivot,0)
  const half=m.B*.49, reach=.62
  // Each rib interpolates between the front and rear end plates.
  function rib(t,s) {
    const f=1-t, x=reach*f, y=s*half,
      u=-reach*t, a=bend*t
    return [x+u*Math.cos(bend)-y*Math.sin(a),u*Math.sin(bend)+y*Math.cos(a)]
  }
  q.beginPath()
  for(let i=0;i<=12;i++) q.lineTo(...rib(i/12,-1))
  for(let i=12;i>=0;i--) q.lineTo(...rib(i/12,1))
  q.closePath();q.fillStyle='#41484d';q.fill();q.strokeStyle='#242b2f';q.lineWidth=.055;q.stroke()
  for(let i=0;i<=12;i++){
    q.beginPath();q.moveTo(...rib(i/12,-1));q.lineTo(...rib(i/12,1))
    q.strokeStyle=i%2?'#687177':'#292e31';q.lineWidth=.055;q.stroke()
  }
  q.restore()
  let prev=o.tail;for(const u of [o.tail2,...(o.extra93||[])].filter(Boolean)){const dx=u.x-o.x,dy=u.y-o.y;q.save();q.translate(dx*c+dy*s,dy*c-dx*s);q.rotate(wrap24(u.a-o.a));draw24(q,{...o,tail:u},true);q.restore();const px=prev.x-o.x,py=prev.y-o.y;q.save();q.translate(px*c+py*s,py*c-px*s);q.rotate(wrap24(prev.a-o.a));q.translate(-prev.L/2+.15,0);q.rotate(wrap24(u.a-prev.a)/2);q.fillStyle='#41484d';q.fillRect(-.65,-m.B*.48,1.3,m.B*.96);for(let j=-5;j<=5;j++){q.fillStyle=j%2?'#687177':'#292e31';q.fillRect(j*.11,-m.B*.48,.055,m.B*.96)}q.restore();prev=u}

}

const parkedCells73=/*@data parked*/null, parkedCache73=new Map();
const moved74=new Set(), alarms74=new Set();
function parkedNear74(X,Y,r){const out=[];for(let i=Math.floor((X-r)/64);i<=Math.floor((X+r)/64);i++)for(let j=Math.floor((Y-r)/64);j<=Math.floor((Y+r)/64);j++){const k=i+','+j,data=parkedCells73[k];if(!data)continue;let cars=parkedCache73.get(k);if(!cars){cars=data.map(([X,Y,A,i,c])=>Object.assign(make24(fleet[i],c,X,Y,A),{parked74:true,ux:0,uy:0}));parkedCache73.set(k,cars)}for(const o of cars)if(!moved74.has(o)&&Math.abs(o.x-X)<=r&&Math.abs(o.y-Y)<=r)out.push(o)}for(const o of moved74)if(Math.abs(o.x-X)<=r&&Math.abs(o.y-Y)<=r)out.push(o);farmyards.parkedNear(X,Y,r,out);return player.m.spider?out.filter(o=>!spider.hidden.has(o)):out}
function parkedImpact74(o,b,h){bounce25(o,b,h)}
function parkedStep74(dt,now){for(const o of moved74){if(Math.abs(o.x-x)>150||Math.abs(o.y-y)>150)continue;if(Math.hypot(o.ux,o.uy)<.035&&Math.abs(o.spin25||0)<.02)continue;const old={x:o.x,y:o.y,a:o.a};o.x+=o.ux*dt;o.y+=o.uy*dt;o.a+=(o.spin25||0)*dt;if(obstacle24(o)){Object.assign(o,old);o.ux*=-.2;o.uy*=-.2;o.spin25=0}for(const b of parkedNear74(o.x,o.y,15)){if(b===o)continue;const h=contact24(o,b);if(h)parkedImpact74(o,b,h)}const h=contact24(o,player);if(h)parkedImpact74(o,player,h);const f=Math.exp(-dt*3.2);o.ux*=f;o.uy*=f;o.spin25=(o.spin25||0)*f;o.speed=Math.hypot(o.ux,o.uy)}}
function parkedHorn74(o,px,py){if(!audio||muted)return;const ctx=audio.ctx;if(ctx.state!=='running')return;const t=ctx.currentTime,amp=ctx.createGain(),dist=Math.hypot(o.x-px,o.y-py),level=.32/(1+dist*.025);amp.connect(audio.master);amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(level,t+.015);amp.gain.setValueAtTime(level,t+.29);amp.gain.linearRampToValueAtTime(0,t+.34);for(const hz of [390,490]){const osc=ctx.createOscillator();osc.type='square';osc.frequency.value=hz;osc.connect(amp);osc.start(t);osc.stop(t+.35);osc.onended=()=>{osc.disconnect();amp.disconnect()}}}
function parkedDraw73(w,h,z,px,py,screenW,screenH){const r=Math.hypot(w,h)/(2*z)+8;for(const o of alarms74){const dx=o.x-cam.x,dy=o.y-cam.y,ang=-Math.PI/2-cam.a;const sx=(dx*Math.cos(ang)-dy*Math.sin(ang))*z,sy=(dx*Math.sin(ang)+dy*Math.cos(ang))*z;if(tick13>=o.alarm74||Math.abs(sx)>screenW/2+o.m.L*z/2||Math.abs(sy)>screenH/2+o.m.L*z/2){o.alarm74=0;alarms74.delete(o)}else if(tick13>=(o.horn74||0)){parkedHorn74(o,px,py);o.horn74=tick13+850}}for(const o of parkedNear74(x,y,r)){g.save();g.translate(o.x,o.y);g.rotate(o.a);drawRig24(g,o);g.restore()}}

function bikeDraw82(q,o,bare=false){
 const m=o.m,i=m.i-22,L=m.L,B=m.B,col=m.paint[o.color],phase=o.pedal82||0;
 function oval(x,y,rx,ry,c){q.beginPath();q.ellipse(x,y,rx,ry,0,0,Math.PI*2);q.fillStyle=c;q.fill()}
 function seg(x,y,X,Y,w,c){q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.lineWidth=w;q.strokeStyle=c;q.lineCap='round';q.stroke()}
 q.save();oval(.08,.1,L*.51,B*.55,'#17221c38');
 const wheel=i===1?.25:.33, tire=i===2?.075:i===3?.027:.048, front=L/2-wheel,rear=-front;
 for(const x of [rear,front]){q.save();q.translate(x,0);if(x>0)q.rotate((o.turn||0)*.35);seg(-wheel,0,wheel,0,tire*2,'#202629');seg(-wheel*.88,0,wheel*.88,0,tire*.65,'#727b7d');q.restore()}
 seg(rear,0,front,0,.065,col);seg(-.25,0,.36,0,.09,col);oval(-.26,0,.14,.075,'#25272a');
 seg(.35,-B*.48,.35,B*.48,.043,'#333b40');if(i===0){seg(rear-.12,-.11,rear+.19,-.11,.035,'#aaa');seg(rear-.12,.11,rear+.19,.11,.035,'#aaa');for(let j=0;j<4;j++)seg(rear-.12+j*.09,-.11,rear-.12+j*.09,.11,.025,'#aaa')}
 if(!bare){const lean=(o.turn||0)*.045,shirt=col;for(const k of [-1,1]){const p=Math.sin(phase+k*Math.PI*.5)*.15;seg(-.22,lean+k*.09,-.06+p,k*.18,.105,'#303a47');seg(-.06+p,k*.18,-.12-p,k*.13,.08,'#414a53');oval(-.12-p,k*.13,.095,.045,'#202529');seg(.06,lean+k*.15,.35,k*B*.45,.09,shirt);oval(.35,k*B*.45,.055,.05,'#d7ad87')}
 oval(i===3?.08:-.06,lean,.25,.19,shirt);oval(i===3?.26:.15,lean,.145,.13,i===0?'#675746':'#e0e4e6');if(i!==0)seg(.08,lean,.22,lean,.025,'#505d65')}
 q.restore()
}
function bikeFall82(o,other,rel){if(!(o.m.bike||o.m.horse&&!o.m.carriage)||o.fall82||rel<2.6||sink||air20)return;const side=Math.sign(Math.sin(other.a-o.a))||1;o.fall82={t:0,rx:o.x-Math.sin(o.a)*side*.85,ry:o.y+Math.cos(o.a)*side*.85,heading:o.a,phase:0,look:parkLook69()};o.fall82.look.shirt=o.m.paint[o.color];o.fall82.look.umbrella=false;}
function bikeRecover82(dt){const o=player,f=o.fall82;if(!f)return;f.t+=dt;const speed=Math.hypot(vx,vy);if(f.t<.8){vx*=Math.exp(-dt*5);vy*=Math.exp(-dt*5);const nx=x+vx*dt,ny=y+vy*dt;if(!obstacle24({...o,x:nx,y:ny})){x=nx;y=ny}a+=(o.spin25||0)*dt;o.spin25*=Math.exp(-dt*5);return}vx=vy=0;o.spin25=0;const dx=x-f.rx,dy=y-f.ry,D=Math.hypot(dx,dy);if(D>.24){f.heading=Math.atan2(dy,dx);const step=Math.min(D,dt*1.65);f.rx+=dx/D*step;f.ry+=dy/D*step;f.phase+=dt*9}else if(f.t>1.65){delete o.fall82;clearInputs()}}
function bikeBell82(){if(!audio||muted||!player.m.bike)return;const {ctx,master}=audio;for(const hz of [1850,2670]){const n=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime;n.frequency.value=hz;v.gain.setValueAtTime(.055,t);v.gain.exponentialRampToValueAtTime(.0001,t+.65);n.connect(v);v.connect(master);n.start();n.stop(t+.7)}}
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='h'&&!e.repeat&&!garage.open&&!menu.open)bikeBell82()});

function horseDraw94(q,o,bare=false){
 const m=o.m,coat=m.paint[o.color],phase=o.pedal82||0,pace=Math.min(1,Math.abs(o.speed||0)/3);
 function oval(x,y,rx,ry,c){q.beginPath();q.ellipse(x,y,rx,ry,0,0,7);q.fillStyle=c;q.fill()}
 function seg(x,y,X,Y,w,c){q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.stroke()}
 function horse(X,Y,p,rider){q.save();q.translate(X,Y);oval(.15,.16,1.7,.67,'#18231945');const dark='#392923';for(const side of [-1,1])for(const end of [-1,1]){const d=Math.sin(p+side*1.57+end*1.57)*.32*pace;seg(end*.72,side*.35,end*.72+d,side*.58,.17,coat);oval(end*.72+d,side*.58,.18,.11,dark)}seg(-.94,0,-1.7,Math.sin(p*.5)*.18,.19,dark);oval(-.08,0,1.16,.54,dark);oval(-.08,-.025,1.12,.50,coat);oval(.73,0,.64,.34,coat);seg(.45,0,1.25,0,.15,dark);oval(1.34,0,.4,.27,coat);oval(1.64,0,.19,.22,dark);for(const side of [-1,1])oval(1.17,side*.26,.16,.075,dark);seg(1.42,-.22,1.42,.22,.06,'#252321');q.fillStyle='#594332';q.fillRect(-.46,-.43,.67,.86);if(rider){for(const side of [-1,1]){seg(-.15,side*.18,-.34,side*.49,.14,'#303843');seg(.08,side*.17,.43,side*.22,.10,'#486478');seg(.43,side*.22,1.42,side*.20,.025,'#352820')}oval(-.13,0,.29,.23,'#486478');oval(.13,0,.15,.14,'#d7ad87');oval(.15,0,.14,.13,'#252b30')}q.restore()}
 if(!m.carriage){horse(0,0,phase,!bare);return}
 const t=o.tail, bend=t?wrap24(t.a-o.a):0, cx=t?(t.x-o.x)*Math.cos(o.a)+(t.y-o.y)*Math.sin(o.a):-3.9,cy=t?-(t.x-o.x)*Math.sin(o.a)+(t.y-o.y)*Math.cos(o.a):0;
 q.save();q.translate(cx,cy);q.rotate(bend);q.translate(1.75,0);oval(-1.75,.13,2.0,1.18,'#18231945');for(const side of [-1,1])for(const X of [-2.95,-.95]){q.fillStyle='#272624';q.fillRect(X-.43,side*1.02-.11,.86,.22);seg(X-.32,side*1.02,X+.32,side*1.02,.06,'#a38a64')}q.fillStyle='#49372b';q.fillRect(-3.65,-.88,3.0,1.76);q.fillStyle='#88613b';q.fillRect(-3.48,-.73,2.66,1.46);for(const X of [-3.1,-1.8,-.95]){q.fillStyle='#352b25';q.fillRect(X-.16,-.74,.32,1.48)}oval(-.95,0,.23,.22,'#486478');oval(-.71,0,.14,.14,'#302b28');q.restore();
 for(const side of [-1,1]){const hx=cx+Math.cos(bend)*1.5-Math.sin(bend)*side*.78,hy=cy+Math.sin(bend)*1.5+Math.cos(bend)*side*.78;seg(hx,hy,.1,side*.63,.075,'#5b402a');seg(hx,hy,1.35,side*.63,.025,'#332821');horse(0,side*.63,phase+side*.4,false)}

}
function horseCall94(){if(!audio||muted||!player.m.horse)return;const {ctx,master}=audio,t=ctx.currentTime;const n=ctx.createOscillator(),v=ctx.createGain();n.type='triangle';n.frequency.setValueAtTime(390,t);n.frequency.exponentialRampToValueAtTime(690,t+.16);n.frequency.exponentialRampToValueAtTime(240,t+.65);v.gain.setValueAtTime(.035,t);v.gain.exponentialRampToValueAtTime(.0001,t+.72);n.connect(v);v.connect(master);n.start();n.stop(t+.75)}
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='h'&&!e.repeat&&!garage.open&&!menu.open)horseCall94()});
