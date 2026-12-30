// Day/night clock, weather state, lighting and weather visuals.
// Clock: 1 game minute = 5 real seconds. One full day = 2 real hours. Start at 08:00.

const WEATHER40 = {
  clear: { label: 'Clear', rain: 0, fog: 0, cloud: .08, wind: .15 },
  overcast: { label: 'Overcast', rain: 0, fog: .03, cloud: .72, wind: .24 },
  lightRain: { label: 'Light rain', rain: .38, fog: .05, cloud: .82, wind: .32 },
  heavyRain: { label: 'Heavy rain', rain: 1, fog: .12, cloud: .96, wind: .52 },
  fog: { label: 'Fog', rain: 0, fog: 1, cloud: .42, wind: .06 }
}
const WEATHER_KEYS40 = ['clear', 'overcast', 'lightRain', 'heavyRain', 'fog']
const WEATHER_WEIGHTS40 = { clear: .34, overcast: .25, lightRain: .18, heavyRain: .08, fog: .15 }
// [minute, R, G, B] ambient colours, multiplied over the world.
const TIME_KEYS40 = [
  [0, 100, 117, 174],
  [285, 100, 117, 174],
  [330, 170, 143, 180],
  [360, 255, 190, 155],
  [420, 255, 235, 210],
  [540, 255, 255, 255],
  [960, 255, 252, 242],
  [1020, 255, 224, 182],
  [1140, 255, 198, 148],
  [1200, 238, 165, 146],
  [1260, 152, 152, 194],
  [1320, 100, 117, 174],
  [1440, 100, 117, 174]
]

// Shared with other modules.
const sunShadow28 = { x: .65, y: .85 }
let weatherGrip25 = 1,
  weatherBrake25 = 1,
  weatherTrafficSpeed25 = 1,
  weatherTrafficGap25 = 1,
  weatherWet25 = 0,
  weatherRain25 = 0,
  weatherFog25 = 0,
  weatherOnRoad40 = true

function clamp40(v, l, h) {
  return Math.max(l, Math.min(h, v))
}

function mix40(a, b, t) {
  return a + (b - a) * t
}

function timeLook40(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440
  let i = 0
  while (i < TIME_KEYS40.length - 2 && m > TIME_KEYS40[i + 1][0]) i++
  const A = TIME_KEYS40[i],
    B = TIME_KEYS40[i + 1],
    t = clamp40((m - A[0]) / (B[0] - A[0] || 1), 0, 1)
  const rgb = [mix40(A[1], B[1], t), mix40(A[2], B[2], t), mix40(A[3], B[3], t)],
    lum = (.2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2]) / 255,
    dark = clamp40(1 - lum, 0, 1),
    nightness = clamp40((dark - .08) / .47, 0, 1),
    windows = clamp40((dark - .12) / .36, 0, 1),
    lamp = clamp40((dark - .11) / .30, 0, 1),
    lights = clamp40((dark - .16) / .14, 0, 1),
    lowSun = clamp40((dark - .03) / .12, 0, 1) * clamp40((.42 - dark) / .12, 0, 1)
  return {
    rgb,
    dark,
    nightness,
    windows,
    lamp,
    lights,
    daylight: clamp40(1 - dark / .34, 0, 1),
    shadowX: .65 + lowSun * .95,
    shadowY: .85 + lowSun * .08
  }
}

function blendLook40(a, b, t) {
  return {
    rgb: [mix40(a.rgb[0], b.rgb[0], t), mix40(a.rgb[1], b.rgb[1], t), mix40(a.rgb[2], b.rgb[2], t)],
    dark: mix40(a.dark, b.dark, t),
    nightness: mix40(a.nightness, b.nightness, t),
    windows: mix40(a.windows, b.windows, t),
    lamp: mix40(a.lamp, b.lamp, t),
    lights: mix40(a.lights, b.lights, t),
    daylight: mix40(a.daylight, b.daylight, t),
    shadowX: mix40(a.shadowX, b.shadowX, t),
    shadowY: mix40(a.shadowY, b.shadowY, t)
  }
}

const weather40 = {
  minutes: 480,
  mode: 'auto',
  target: 'clear',
  from: { rain: 0, fog: 0, cloud: .08, wind: .15 },
  to: { rain: 0, fog: 0, cloud: .08, wind: .15 },
  rain: 0,
  fog: 0,
  cloud: .08,
  wind: .15,
  blend: 1,
  blendDur: 1,
  hold: 480 + Math.random() * 240,
  wet: 0,
  lights: 0,
  look: timeLook40(480),
  shownMinute: -1
}
weather40.lights = weather40.look.lights

function timeText40(minutes) {
  const t = ((Math.floor(minutes) % 1440) + 1440) % 1440,
    h = Math.floor(t / 60),
    m = t % 60
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0')
}

function phaseName40(minutes) {
  const h = (((minutes % 1440) + 1440) % 1440) / 60
  if (h < 5) return 'Night'
  if (7 > h) return 'Dawn'
  if (12 > h) return 'Morning'
  if (17 > h) return 'Afternoon'
  if (20 > h) return 'Golden hour'
  if (22 > h) return 'Dusk'
  return 'Night'
}

// Traffic volume follows the clock: quiet nights, morning and evening peaks.
const TRAFFIC_KEYS40 = [
  [0, .2], [4.5, .16], [6, .4], [7.5, 1.08], [8.5, 1.06], [9.5, .93], [12, .9],
  [14.5, .86], [16.5, 1.03], [17.5, 1.14], [18.5, 1.06], [19.5, .88], [21, .65],
  [22, .48], [23.5, .27], [24, .2]
]

function trafficFactor40(minutes) {
  const m = (((minutes % 1440) + 1440) % 1440) / 60
  let i = 0
  while (i < TRAFFIC_KEYS40.length - 2 && m >= TRAFFIC_KEYS40[i + 1][0]) i++
  const A = TRAFFIC_KEYS40[i],
    B = TRAFFIC_KEYS40[i + 1],
    t = (m - A[0]) / (B[0] - A[0] || 1)
  return A[1] + (B[1] - A[1]) * t
}

function updateWeatherButtons40() {
  for (const b of document.querySelectorAll('#weatherBtns40 button')) {
    const v = b.dataset.w,
      on = v === 'auto' ? weather40.mode === 'auto' : weather40.mode === 'manual' && weather40.target === v
    b.classList.toggle('on', on)
    b.setAttribute('aria-pressed', String(on))
  }
}

function syncSkyUI40() {
  const W = weather40,
    minute = Math.floor(W.minutes) % 1440,
    text = timeText40(minute)
  if ($('clock40')) $('clock40').textContent = text
  if ($('phase40')) $('phase40').textContent = phaseName40(minute)
  if ($('skyHud40')) $('skyHud40').textContent = text+' '+({clear:minute<360||minute>=1260?'🌙':'☀️',overcast:'☁️',lightRain:'🌦️',heavyRain:'🌧️',fog:'🌫️'})[W.target]
  if (time40 && !timeDrag40 && document.activeElement !== time40) {
    const snapped = Math.min(1425, Math.round(minute / 15) * 15)
    if (+time40.value !== snapped) time40.value = snapped
  }
}

function jumpTime40(minutes) {
  const m = ((Math.round(minutes / 15) * 15) % 1440 + 1440) % 1440
  weather40.minutes = m
  weather40.shownMinute = -1
  syncSkyUI40()
}

function weatherPickNext40() {
  const cur = weather40.target,
    opts = []
  let total = 0
  for (const k of WEATHER_KEYS40) {
    if (k === cur) continue
    opts.push([k, WEATHER_WEIGHTS40[k]])
    total += WEATHER_WEIGHTS40[k]
  }
  let roll = Math.random() * total
  for (const [k, w] of opts) {
    roll -= w
    if (roll <= 0) return k
  }
  return 'clear'
}

function weatherStartBlend40(name, dur) {
  const t = WEATHER40[name]
  if (!t) return
  weather40.from = { rain: weather40.rain, fog: weather40.fog, cloud: weather40.cloud, wind: weather40.wind }
  weather40.to = { rain: t.rain, fog: t.fog, cloud: t.cloud, wind: t.wind }
  weather40.target = name
  weather40.blend = 0
  weather40.blendDur = Math.max(.05, dur)
  syncSkyUI40()
}

function selectWeather40(v) {
  if (v === 'auto') {
    weather40.mode = 'auto'
    weather40.hold = 480 + Math.random() * 240
  } else {
    weather40.mode = 'manual'
    weather40.hold = Infinity
    weatherStartBlend40(v, 22)
  }
  updateWeatherButtons40()
  syncSkyUI40()
}

function weatherStep40(dt) {
  if (typeof bench !== 'undefined' && bench) return
  const W = weather40
  W.minutes = (W.minutes + dt * .2) % 1440
  W.look = blendLook40(W.look, timeLook40(W.minutes), 1 - Math.exp(-dt * 1.6))
  if (W.mode === 'auto') {
    W.hold -= dt
    if (W.hold <= 0) {
      weatherStartBlend40(weatherPickNext40(), 50 + Math.random() * 30)
      W.hold = 480 + Math.random() * 240
    }
  }
  if (W.blend < 1) {
    W.blend = Math.min(1, W.blend + dt / W.blendDur)
    const t = W.blend * W.blend * (3 - 2 * W.blend)
    W.rain = mix40(W.from.rain, W.to.rain, t)
    W.fog = mix40(W.from.fog, W.to.fog, t)
    W.cloud = mix40(W.from.cloud, W.to.cloud, t)
    W.wind = mix40(W.from.wind, W.to.wind, t)
  }
  const wetTarget = clamp40(W.rain * 1.8, 0, 1)
  if (W.wet < wetTarget) W.wet = Math.min(wetTarget, W.wet + dt * (.3 + .7 * W.rain) / 70)
  else W.wet = Math.max(wetTarget, W.wet - dt / 280)
  weatherWet25 = W.wet
  weatherRain25 = W.rain
  weatherFog25 = W.fog
  weatherGrip25 = 1 - W.wet * .14
  weatherBrake25 = 1 - W.wet * .20
  weatherTrafficSpeed25 = clamp40(1 - W.wet * .15 - W.rain * .05, .78, 1)
  weatherTrafficGap25 = 1 + W.wet * .35 + W.rain * .10
  sunShadow28.x = W.look.shadowX
  sunShadow28.y = W.look.shadowY
  const fogLights = clamp40((W.fog - .18) / .35, 0, 1),
    rainLights = clamp40((W.rain - .45) / .35, 0, 1)
  W.lights = Math.max(W.look.lights, fogLights, rainLights)
  const minute = Math.floor(W.minutes)
  if (minute !== W.shownMinute) {
    W.shownMinute = minute
    syncSkyUI40()
  }
}

// Cached light sprites. Additive blending keeps them cheap on the 2D canvas.
function makeRadial40(size, stops) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const q = cv.getContext('2d'),
    r = size / 2,
    gr = q.createRadialGradient(r, r, 0, r, r, r)
  for (const [p, col] of stops) gr.addColorStop(p, col)
  q.fillStyle = gr
  q.fillRect(0, 0, size, size)
  return cv
}
const warmGlow40 = makeRadial40(128, [
    [0, 'rgba(255,218,156,.58)'],
    [.28, 'rgba(255,196,112,.30)'],
    [.62, 'rgba(255,170,80,.09)'],
    [1, 'rgba(255,150,50,0)']
  ]),
  redGlow40 = makeRadial40(64, [
    [0, 'rgba(255,90,55,.8)'],
    [.35, 'rgba(255,48,28,.35)'],
    [1, 'rgba(255,20,10,0)']
  ]),
  spraySprite40 = makeRadial40(64, [
    [0, 'rgba(220,232,236,.7)'],
    [.45, 'rgba(205,219,226,.32)'],
    [1, 'rgba(190,210,220,0)']
  ]),
  cloudShadow40 = makeRadial40(128, [
    [0, 'rgba(10,20,32,.6)'],
    [.45, 'rgba(10,20,32,.36)'],
    [1, 'rgba(10,20,32,0)']
  ]),
  beamSprite40 = (() => {
    const cv = document.createElement('canvas')
    cv.width = 256
    cv.height = 160
    const q = cv.getContext('2d')
    q.filter = 'blur(8px)'
    const gr = q.createLinearGradient(14, 0, 250, 0)
    gr.addColorStop(0, 'rgba(255,238,196,.52)')
    gr.addColorStop(.28, 'rgba(255,224,160,.26)')
    gr.addColorStop(.7, 'rgba(255,214,140,.08)')
    gr.addColorStop(1, 'rgba(255,210,130,0)')
    q.fillStyle = gr
    q.beginPath()
    q.moveTo(10, 68)
    q.lineTo(248, 8)
    q.lineTo(248, 152)
    q.lineTo(10, 92)
    q.closePath()
    q.fill()
    return cv
  })()

function weatherWorld40(w, h, z, shake20, now, fn) {
  const heading = -Math.PI / 2 - cam.a
  g.save()
  g.translate(w / 2 + shake20 * Math.sin(now * .145), h / 2 + shake20 * Math.cos(now * .12))
  g.rotate(heading)
  g.scale(z, z)
  g.translate(-cam.x, -cam.y)
  g.beginPath()
  g.rect(0, 0, W, W)
  g.clip()
  fn()
  g.restore()
}

function drawCloudShadows40(w, h, z, shake20, now) {
  const W = weather40,
    day = W.look.daylight
  if (W.cloud < .18 || day < .05) return
  const amount = W.cloud * day * (1 - W.rain * .15)
  if (amount < .02) return
  weatherWorld40(w, h, z, shake20, now, () => {
    const span = 260,
      drift = now * .001 * (1.8 + W.wind * 7),
      ci = Math.floor((cam.x - drift) / span),
      cj = Math.floor(cam.y / span)
    g.save()
    g.globalCompositeOperation = 'source-over'
    for (let i = ci - 1; i <= ci + 1; i++)
      for (let j = cj - 1; j <= cj + 1; j++) {
        const s = i * 73.13 + j * 19.71,
          u = i * span + rnd(s) * span + drift,
          v = j * span + rnd(s + 1) * span,
          rad = 55 + rnd(s + 2) * 55,
          ry = rad * (.55 + rnd(s + 3) * .25)
        g.globalAlpha = clamp40(amount * (.30 + rnd(s + 4) * .20), 0, .48)
        g.drawImage(cloudShadow40, u - rad, v - ry, rad * 2, ry * 2)
      }
    g.restore()
  })
}

function drawWetRoads40(w, h, z, shake20, now) {
  const wet = weather40.wet
  if (wet < .025) return
  weatherWorld40(w, h, z, shake20, now, () => {
    const rx = w / (2 * z) + 18 + cam.off,
      ry = h / (2 * z) + 18 + cam.off,
      rs = nearRoads(Math.max(rx, ry) + 20)
    g.save()
    g.lineCap = g.lineJoin = 'round'
    g.strokeStyle = '#102437'
    for (const r of rs) {
      if (r.fixed || r.l17 > cam.x + rx + 20 || r.r17 < cam.x - rx - 20 || r.t17 > cam.y + ry + 20 || r.b17 < cam.y - ry - 20) continue
      path(r.p)
      g.globalAlpha = wet * .30
      g.lineWidth = Math.max(1, r.w - 1.5)
      g.stroke()
    }
    g.restore()
  })
}

function drawRipples40(w, h, z, shake20, now) {
  const rain = weather40.rain
  if (rain < .06) return
  weatherWorld40(w, h, z, shake20, now, () => {
    const rx = w / (2 * z) + 5 + cam.off,
      ry = h / (2 * z) + 5 + cam.off,
      cell = 8,
      t = now * .001,
      i0 = Math.floor((cam.x - rx) / cell),
      i1 = Math.floor((cam.x + rx) / cell),
      j0 = Math.floor((cam.y - ry) / cell),
      j1 = Math.floor((cam.y + ry) / cell)
    g.save()
    g.strokeStyle = '#dfeef8'
    g.lineWidth = .085
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++) {
        const s = i * 57.3 + j * 31.7,
          hsh = rnd(s)
        if (hsh < .72) continue
        const u = i * cell + rnd(s + 1) * cell,
          v = j * cell + rnd(s + 2) * cell
        if (u < cam.x - rx || u > cam.x + rx || v < cam.y - ry || v > cam.y + ry) continue
        const p = (t * 1.85 + hsh * 9) % 1,
          rad = .07 + p * .34
        g.globalAlpha = (1 - p) * rain * .38
        g.beginPath()
        g.ellipse(u, v, rad, rad * .7, 0, 0, 6.2832)
        g.stroke()
      }
    g.restore()
  })
}

function drawWindowLights40(w, h, z) {
  const level = weather40.look.windows
  if (!depth || level < .02 || player.m.spider) return
  const cx = cam.x,
    cy = cam.y,
    rx = w / (2 * z) + 12 + cam.off,
    ry = h / (2 * z) + 12 + cam.off,
    list = nearBuildings(Math.max(rx, ry) + 26),
    lens = Math.max(65, innerWidth / (2 * z) * 1.25)
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (const p of list) {
    const info = p.info || info28(p)
    if (info.U < cx - rx - 8 || info.U > cx + rx + 8 || info.V < cy - ry - 8 || info.V > cy + ry + 8) continue
    const pInfo = info,
      H = pInfo.H,
      faces = facades28(p),
      id = (p.uid || Math.floor(pInfo.U * 13 + pInfo.V * 7)) | 0
    for (let fi = 0; fi < faces.length; fi++) {
      const f = faces[fi]
      if (!f.panes.length || (cx - f.u) * f.nx + (cy - f.v) * f.ny <= .02) continue
      const ax = (f.u - cx) / lens,
        ay = (f.v - cy) / lens,
        church = f.church
      for (let k = 0; k < f.rows; k++) {
        const floor = f.level * k,
          a = floor + (church ? .24 : .24) * f.level,
          b = floor + (church ? .88 : .67) * f.level
        if (a < f.base - .01 || b > H + .01) continue
        for (let pi = 0; pi < f.panes.length; pi++) {
          const m = f.panes[pi]
          if (m - .60 < f.lo || m + .60 > f.hi) continue
          const r = rnd(id * .071 + fi * 13.17 + k * 7.31 + pi * 3.77 + 1.3)
          if (r > .64) continue
          const th = .10 + (r / .64) * .5,
            lit = clamp40((level - th) / .16, 0, 1)
          if (lit < .02) continue
          const shade = rnd(id * .033 + fi * 5.1 + k * 2.7 + pi * 9.1),
            warm = shade < .55 ? [255, 206, 122] : shade < .82 ? [255, 230, 178] : [255, 181, 96],
            alpha = lit * (.52 + shade * .30),
            l = m - .56,
            rr = m + .56,
            ka = 1 + a / lens,
            kb = 1 + b / lens
          g.fillStyle = 'rgba(' + warm[0] + ',' + warm[1] + ',' + warm[2] + ',' + alpha.toFixed(2) + ')'
          g.beginPath()
          g.moveTo(f.u + ax * a + f.c * l * ka, f.v + ay * a + f.s * l * ka)
          g.lineTo(f.u + ax * a + f.c * rr * ka, f.v + ay * a + f.s * rr * ka)
          g.lineTo(f.u + ax * b + f.c * rr * kb, f.v + ay * b + f.s * rr * kb)
          g.lineTo(f.u + ax * b + f.c * l * kb, f.v + ay * b + f.s * l * kb)
          g.closePath()
          g.fill()
        }
      }
    }
  }
  g.restore()
}

function drawLampLights40(w, h, z, shake20, now) {
  const level = weather40.look.lamp
  if (level < .02) return
  weatherWorld40(w, h, z, shake20, now, () => {
    const rx = w / (2 * z) + 18 + cam.off,
      ry = h / (2 * z) + 18 + cam.off,
      list = nearProps(Math.max(rx, ry) + 34),
      lens = depth ? Math.max(65, innerWidth / (2 * z) * 1.25) : 1
    g.save()
    g.globalCompositeOperation = 'lighter'
    for (const prop of list) {
      const [[u, v], r, t] = prop
      if (r || (!bench && debris.has(prop))) continue
      if (u < cam.x - rx - 26 || u > cam.x + rx + 26 || v < cam.y - ry - 26 || v > cam.y + ry + 26) continue
      let hx = u + 1.9 * Math.cos(t),
        hy = v + 1.9 * Math.sin(t)
      if (depth) {
        const k = 6.4 / lens
        hx = u + (u - cam.x) * k + 1.9 * Math.cos(t)
        hy = v + (v - cam.y) * k + 1.9 * Math.sin(t)
      }
      g.globalAlpha = level * .5
      g.drawImage(warmGlow40, hx - 9.5, hy - 9.5, 19, 19)
      g.globalAlpha = level * .82
      g.fillStyle = '#ffe7ad'
      g.beginPath()
      g.arc(hx, hy, .36, 0, 7)
      g.fill()
    }
    g.restore()
  })
}

function drawCarLights40(o, main, fade) {
  const L = o.L,
    B = o.B,
    ca = Math.cos(o.a),
    sa = Math.sin(o.a),
    base = weather40.lights * fade,
    beamLen = clamp40(16 + o.m.max / 19, 18, 29),
    beamW = clamp40(B * 4.4, 8, 12.5),
    alpha = base * (main ? .58 : .42)
  for (const side of [-1, 1]) {
    const ox = o.x + ca * (L / 2 - .15) - sa * (B * .265 * side),
      oy = o.y + sa * (L / 2 - .15) + ca * (B * .265 * side)
    g.save()
    g.translate(ox, oy)
    g.rotate(o.a + side * .025)
    g.globalAlpha = alpha
    g.drawImage(beamSprite40, 0, -beamW / 2, beamLen, beamW)
    g.restore()
  }
  const back = o.tail || o,
    ba = o.tail ? o.tail.a : o.a,
    cb = Math.cos(ba),
    sb = Math.sin(ba),
    rcx = back.x - cb * (back.L / 2 + .02),
    rcy = back.y - sb * (back.L / 2 + .02)
  g.globalAlpha = (o.braking ? .62 : .28) * base * (main ? 1 : .8)
  for (const side of [-1, 1]) {
    const tx = rcx - sb * (back.B * .31 * side),
      ty = rcy + cb * (back.B * .31 * side)
    g.drawImage(redGlow40, tx - 1.5, ty - 1.5, 3, 3)
  }
}

function drawVehicleLights40(w, h, z, shake20, now) {
  if (weather40.lights < .02 || sink) return
  weatherWorld40(w, h, z, shake20, now, () => {
    const rx = w / (2 * z) + 28 + cam.off,
      ry = h / (2 * z) + 28 + cam.off
    g.save()
    g.globalCompositeOperation = 'lighter'
    if(!onFoot)drawCarLights40(player, true, 1)
    for (const o of cars24) {
      if (Math.abs(o.x - cam.x) > rx || Math.abs(o.y - cam.y) > ry) continue
      const d = Math.hypot(o.x - cam.x, o.y - cam.y)
      if (d > 175) continue
      drawCarLights40(o, false, clamp40((175 - d) / 55, .35, 1))
    }
    g.restore()
  })
}

function drawSpray40(w, h, z, shake20, now) {
  const wet = weather40.wet
  if (wet < .12 || sink) return
  weatherWorld40(w, h, z, shake20, now, () => {
    const rx = w / (2 * z) + 20 + cam.off,
      ry = h / (2 * z) + 20 + cam.off
    g.save()
    g.globalCompositeOperation = 'source-over'
    function puffs(o, ux, uy, scale) {
      const speed = Math.hypot(ux, uy)
      if (speed < 7) return
      const back = o.tail || o,
        c = Math.cos(back.a),
        s = Math.sin(back.a),
        baseA = wet * clamp40((speed - 4) / 18, 0, 1) * .62 * scale
      for (const side of [-1, 1])
        for (let k = 0; k < 2; k++) {
          const wob = Math.sin(now * .012 + k * 2.1 + side * 1.3) * .55,
            dist = back.L * .5 + .9 + k * 2.3 + wob * .4,
            px = back.x - c * dist - s * (back.B * .37 * side + wob),
            py = back.y - s * dist + c * (back.B * .37 * side + wob),
            size = 1.5 + k * 1.25 + Math.min(1.8, speed * .035)
          g.globalAlpha = baseA * (k ? .55 : 1)
          g.drawImage(spraySprite40, px - size / 2, py - size / 2, size, size)
        }
    }
    if (weatherOnRoad40 && !onFoot && !air20) puffs(player, vx, vy, 1)
    for (const o of cars24) {
      if (Math.abs(o.x - cam.x) > rx + 6 || Math.abs(o.y - cam.y) > ry + 6) continue
      const v = velocity25(o)
      puffs(o, v[0], v[1], .78)
    }
    g.restore()
  })
}

function drawFog40(w, h, z, shake20, now) {
  const f = weather40.fog
  if (f < .015) return
  const night = weather40.look.nightness,
    r = Math.round(mix40(212, 86, night)),
    gg = Math.round(mix40(218, 100, night)),
    b = Math.round(mix40(220, 124, night)),
    hd = -Math.PI / 2 - cam.a,
    cs = Math.cos(hd),
    sn = Math.sin(hd),
    ddx = x - cam.x,
    ddy = y - cam.y,
    carSX = w / 2 + shake20 * Math.sin(now * .145) + (ddx * cs - ddy * sn) * z,
    carSY = h / 2 + shake20 * Math.cos(now * .12) + (ddx * sn + ddy * cs) * z,
    r0 = Math.min(w, h) * (.20 - .08 * f),
    r1 = Math.hypot(w, h) * .48,
    grd = g.createRadialGradient(carSX, carSY, r0, carSX, carSY, r1)
  grd.addColorStop(0, 'rgba(' + r + ',' + gg + ',' + b + ',0)')
  grd.addColorStop(.55, 'rgba(' + r + ',' + gg + ',' + b + ',' + (.28 * f).toFixed(3) + ')')
  grd.addColorStop(1, 'rgba(' + r + ',' + gg + ',' + b + ',' + (.88 * f).toFixed(3) + ')')
  g.save()
  g.fillStyle = grd
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(' + r + ',' + gg + ',' + b + ',' + (.11 * f).toFixed(3) + ')'
  g.fillRect(0, 0, w, h)
  g.restore()
}

function drawRain40(w, h, now) {
  const r = weather40.rain
  if (r < .015) return
  const t = now * .001,
    slant = .16 + weather40.wind * .55,
    maxDrops = mobile ? 125 : 180,
    count = Math.round(maxDrops * r)
  if (!count) return
  const farN = Math.round(count * .55),
    layers = [
      [farN, 520, 900, 12, 21, .27, 1, 3.1],
      [count - farN, 980, 1500, 23, 36, .42, 1.7, 507.7]
    ]
  g.save()
  g.lineCap = 'round'
  g.strokeStyle = '#dcecf7'
  for (const [n, smin, smax, lmin, lmax, alpha, lw, offset] of layers) {
    if (n <= 0) continue
    g.beginPath()
    const ww = w + Math.abs(slant) * (h + 160) + 160
    for (let i = 0; i < n; i++) {
      const s = i * 17.31 + offset,
        sp = smin + rnd(s + 2) * (smax - smin),
        len = lmin + rnd(s + 3) * (lmax - lmin),
        yy = ((rnd(s + 1) * (h + 160) + t * sp) % (h + 160)) - 80,
        xx = ((rnd(s) * ww + t * sp * slant) % ww) - 80
      g.moveTo(xx, yy)
      g.lineTo(xx - slant * len, yy - len)
    }
    g.globalAlpha = alpha * r
    g.lineWidth = lw
    g.stroke()
  }
  g.restore()
}

function weatherDraw40(w, h, z, shake20, now) {
  const W = weather40,
    L = W.look,
    dayDim = 1 - L.dark * .55,
    R = Math.round(clamp40(L.rgb[0] * (1 - W.cloud * .26 * dayDim - W.fog * .07 * dayDim - W.rain * .05 * dayDim), 0, 255)),
    G = Math.round(clamp40(L.rgb[1] * (1 - W.cloud * .22 * dayDim - W.fog * .07 * dayDim - W.rain * .05 * dayDim), 0, 255)),
    B = Math.round(clamp40(L.rgb[2] * (1 - W.cloud * .14 * dayDim - W.fog * .06 * dayDim - W.rain * .04 * dayDim), 0, 255))
  g.save()
  g.globalCompositeOperation = 'multiply'
  g.fillStyle = 'rgb(' + R + ',' + G + ',' + B + ')'
  g.fillRect(0, 0, w, h)
  g.restore()
  if(pilot?.alt>=135){
    drawRain40(w,h,now)
    return
  }
  drawCloudShadows40(w, h, z, shake20, now)
  drawWetRoads40(w, h, z, shake20, now)
  drawRipples40(w, h, z, shake20, now)
  drawWindowLights40(w, h, z)
  drawLampLights40(w, h, z, shake20, now)
  if(!bench&&L.nightness>.08&&fuel.sites.length&&!(pilot?.alt>100||onFoot?.dive))
    weatherWorld40(w,h,z,shake20,now,()=>{for(const s of fuel.sites)fuelArt.lights(s,fuel.time)})
  drawVehicleLights40(w, h, z, shake20, now)
  drawSpray40(w, h, z, shake20, now)
  drawFog40(w, h, z, shake20, now)
  drawRain40(w, h, now)
}

const time40 = $('time40')
let timeDrag40 = false
if (time40) {
  time40.addEventListener('input', () => {
    timeDrag40 = true
    const m = +time40.value
    $('clock40').textContent = timeText40(m)
    $('phase40').textContent = phaseName40(m)
  })
  time40.addEventListener('change', () => {
    timeDrag40 = false
    jumpTime40(+time40.value)
  })
  time40.addEventListener('blur', () => {
    timeDrag40 = false
    syncSkyUI40()
  })
  for (const ev of ['keydown', 'keyup']) time40.addEventListener(ev, e => e.stopPropagation())
}
for (const btn of document.querySelectorAll('#presets40 button'))
  btn.addEventListener('click', () => jumpTime40(+btn.dataset.time))
for (const btn of document.querySelectorAll('#weatherBtns40 button'))
  btn.addEventListener('click', () => selectWeather40(btn.dataset.w))
updateWeatherButtons40()
syncSkyUI40()
