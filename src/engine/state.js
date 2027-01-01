const $ = id => document.getElementById(id),
  mobile = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches
document.body.classList.toggle('touch', mobile)


function driveZoom(mps) {
  if(onFoot)return Math.min(mobile?43:68,Math.max(32,Math.min(innerWidth,innerHeight)/10))
  if(typeof player!=='undefined'&&player?.m.spider)return Math.max(1.05,Math.min(innerWidth,innerHeight)/310)
  if(typeof player!=="undefined"&&player?.m?.horse){const t=Math.min(1,Math.abs(mps)/(player.m.max/3.6));return (player.m.carriage?(mobile?10:19):(mobile?15:27))*(1-.25*t)}
  if (typeof player !== "undefined" && player?.m?.bike) {
    const t = Math.min(1, Math.abs(mps) / Math.max(1, player.m.max / 3.6));
    const e = t * t * (3 - 2 * t);
    return mobile ? 17.2 - 4.6 * e : 31 - 9.2 * e;
  }
  if(typeof player!=="undefined" && player?.m?.category===5 && player.m.bus){const len=length24(player.m);return Math.min(mobile?8.6:15.5,Math.min(innerWidth,innerHeight)*.76/(len+12))*(1-.12*Math.min(1,Math.abs(mps)/(player.m.max/3.6)))}
  const k = Math.min(1, Math.abs(mps) / (mobile ? 48 : 120 / 3.6))
  const eased = k * k * (3 - 2 * k)
  const normal=mobile ? 8.6 - 2.3 * eased : 15.5 - 4.6 * eased
  // Keep the normal chase curve above 15 km/h. Ignore small idle movement.
  const kmh=Math.abs(mps)*3.6
  if(kmh>=15||player?.m.category!==0)return normal
  const t=Math.min(1,(15-kmh)/13)
  const close=Math.min(normal*2.5,Math.min(innerWidth,innerHeight)*.39/player.m.L)
  return normal+Math.max(0,close-normal)*t*t*(3-2*t)
}
const c = document.querySelector('canvas');
let g = c.getContext('2d');
const keys = {},
  W = 15000;
let roads = [],
  buildings = [],
  fields = [],
  x = 1000,
  y = 1000,
  a = 0,
  vx = 0,
  vy = 0,
  spawn = [1000, 1000, 0],
  last = 0,
  zoom = 1;
const rnd = i => {
  let z = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return z - Math.floor(z)
};
let air20 = null,
  landed20 = -5000,
  shards20 = [];
let deck19 = null,
  under19 = false,
  visit19 = 0;

// Chase camera. The car (x, y, a) drives the simulation; the screen is centred on and rotated to cam instead.
// Lags are spring settle times in seconds (bigger = lazier, 0 = locked on). Lags and lookAhead at 0 give the old rigid camera.
const cam = {
  x: 0, y: 0, a: 0, // where the view currently is
  sx: 0, sy: 0, sa: 0, // how fast it is moving (spring state)
  off: 0, // distance from the view centre to the car in metres, kept for culling margins
  snap: true, // jump straight to the car on the next frame (teleports, reset, first frame)
  turnLag: .27, // seconds the view takes to settle onto the car's heading (bigger = lazier, smoother)
  posLag: .4, // seconds the view takes to settle onto the car (bigger = lazier, smoother)
  lookAhead: .42, // seconds of travel the view leads the car by, so more road shows ahead at speed
  maxOffset: .4 // the car never strays further from screen centre than this share of the half screen
}

let refreshRender653 = true;
let pilot=null,onFoot=null
function reset() {
  if(typeof player!=='undefined')delete player.fall82;
  refreshRender653 = true;
  cam.snap = true;
  air20 = null;
  landed20 = -5000;
  shards20 = [];
  if(typeof bankT!=="undefined")bankT=null;deck19 = null;
  restartTerrain();
  [x, y, a] = spawn;
  vx = vy = 0;
  zoom = 1
}
roads = base40.roads;
buildings = []
fields = base40.land;
spawn = [7912.247829213544, 10721.161162705712, -2.4543851656337594];

function put24(map, key, v) {
  if (!map.has(key)) map.set(key, []);
  map.get(key).push(v)
}

function index(items) {
  const cells = new Map()
  items.forEach((item, id) => {
    const p = item.p || item
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity
    for (const [u, v] of p) {
      left = Math.min(left, u);
      right = Math.max(right, u)
      top = Math.min(top, v);
      bottom = Math.max(bottom, v)
    }
    for (let i = (left >> 8); i <= right >> 8; i++)
      for (let j = (top >> 8); j <= bottom >> 8; j++) {
        const k = i + ':' + j
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(id)
      }
  })
  let key, result
  return radius => {
    let l = (x - radius) >> 8,
      r = (x + radius) >> 8,
      t = (y - radius) >> 8,
      b = (y + radius) >> 8
    let next = [l, r, t, b].join()
    if (next !== key) {
      key = next
      let ids = new Set()
      for (let i = l; i <= r; i++)
        for (let j = t; j <= b; j++)
          for (let id of cells.get(i + ':' + j) || []) ids.add(id)
      result = Array.from(ids).sort((a, b) => a - b).map(i => items[i])
    }
    return result
  }
}
let nearRoads = index(roads),
  nearBuildings = index(buildings),
  nearFields = index(fields)
const churchIndex = base40.churchIndex
