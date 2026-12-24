function gearbox25(o, speed, dt, gas, reverse = false) {
  if(o.m.bike||o.m.horse||o.m.spider){o.gear=o.change=o.rpm=0;return}
  const id = family25[o.m.i],
    [cyl, idle, red, gears] = motors25[id]
  const ratio = Math.min(1, speed * 3.6 / o.m.max)
  let gear = o.gear || 0
  o.change = Math.max(0, (o.change || 0) - dt)
  if (reverse) gear = 0
  else if (!o.change) {
    if (gear < gears.length - 1 && ratio > gears[gear] * (gas ? .965 : .88)) gear++
    else if (gear > 0 && ratio < gears[gear - 1] * (gas ? .76 : .66)) gear--
  }
  if (gear !== (o.gear || 0) && !reverse) {
    o.change = id === 7 ? .31 : id === 5 ? .11 : .19
    if (o === player) tickSound25(gear > o.gear ? 'up' : 'down')
  }
  o.gear = gear
  const f = reverse ? speed / Math.min(13, o.m.max / 9) : ratio / gears[gear]
  const target = idle + (red - idle) * clip24(f * .93 + (gas && !o.change ? .064 : 0), 0, 1)
  o.rpm = (o.rpm || idle) + (target - (o.rpm || idle)) * (1 - Math.exp(-dt * 17))
}

function tickSound25(type) {
  if (!audio || muted) return
  const {
    ctx,
    master,
    noise
  } = audio, at = ctx.currentTime, air = type === 'air'
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    amp = ctx.createGain()
  src.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.value = air ? 3900 : type === 'up' ? 430 : 275
  amp.gain.setValueAtTime(air ? .19 : .16, at);
  amp.gain.exponentialRampToValueAtTime(.0001, at + (air ? .55 : .095))
  src.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  src.start();
  src.stop(at + .6)
}
let nextCall25 = 0
const calls25 = []

function call25(o, D) {
  if (!audio || muted || D > 65 || tick13 < nextCall25 || tick13 < (o.quiet25 || 0)) return
  nextCall25 = tick13 + 850;
  o.quiet25 = tick13 + (o.kind===3?3800:5600)
  const {
    ctx,
    master
  } = audio, k = o.kind
  if (!calls25[k]) {
    // Harmonic animal voices with changing vowel resonances and breath.
    const length = [1.54, 1.04, 1.66, 1.24][k],
      rate = 24000,
      b = ctx.createBuffer(1, Math.floor(rate * length), rate),
      data = b.getChannelData(0)
    let phase = 0,
      low = 0
    for (let i = 0; i < data.length; i++) {
      if(k===3){
        const t=i/rate, pulse=t<.30?t:t<.42?-1:t<.72?t-.42:t<.85?-1:t-.85
        if(pulse<0||pulse>.30){data[i]=0;continue}
        const env=Math.min(1,pulse*45,(.30-pulse)*12)
        const pitch=245-95*pulse/.30+20*Math.sin(pulse*56)
        phase+=pitch*6.283185/rate
        let sample=0
        for(let j=1;j<=13;j++){const hz=j*pitch;sample+=Math.sin(j*phase)*(.24/j+.35*Math.exp(-(((hz-920)/270)**2))+.18*Math.exp(-(((hz-1750)/420)**2)))}
        low=low*.72+.28*(Math.random()*2-1)
        data[i]=Math.tanh(sample*1.7+low*.26)*Math.max(0,env)*.91
        continue
      }
      const p = i / data.length,
        t = i / rate,
        vib = Math.sin(38 * t + 5 * p * p)
      const pitch = k === 0 ? 102 + 41 * Math.sin(p * 3.55) + 3 * vib : k === 1 ? 334 - 85 * p + 18 * vib : 345 + 458 * Math
        .sin(Math.min(1, p * 2.35) * 1.57) - 556 * p * p + (16 + 68 * p) * vib
      phase += pitch * 6.283185 / rate
      const f1 = k === 0 ? 310 + 150 * Math.sin(3.14 * p) : k === 1 ? 760 : 940 + 290 * vib,
        f2 = [970, 1710, 2180][k]
      let sample = 0
      for (let j = 1; j <= 14; j++) {
        const h = j * pitch
        sample += Math.sin(phase * j) * (.31 / j + .34 * Math.exp(-(((h - f1) / 175) ** 2)) + .16 * Math.exp(-(((h - f2) /
          290) ** 2)))
      }
      low = low * .78 + .22 * (Math.random() * 2 - 1)
      const env = Math.min(1, p * 13, (1 - p) * 5) * (k === 0 ? .85 : k === 1 ? .79 + .21 * vib : .74 + .26 * vib)
      data[i] = Math.tanh(sample + low * (k === 2 ? .22 : .06)) * env
    }
    calls25[k] = b
  }
  const src = ctx.createBufferSource(),
    gain = ctx.createGain(),
    pan = ctx.createStereoPanner()
  src.buffer = calls25[k];
  src.playbackRate.value = .9 + Math.random() * .2
  gain.gain.value = (k===3?1.26:1.55) / (1 + D * .035);
  pan.pan.value = clip24(((o.v-y)*Math.cos(a)-(o.u-x)*Math.sin(a))/Math.max(10,D), -.85, .85)
  src.connect(gain);
  gain.connect(pan);
  pan.connect(master);
  src.start()
}
