let splashBuffer

function splash14(speed) {
  if (!audio || muted) return
  const {
    ctx,
    master
  } = audio, rate = ctx.sampleRate
  if (!splashBuffer) {
    splashBuffer = ctx.createBuffer(1, Math.floor(rate * 2.5), rate)
    const data = splashBuffer.getChannelData(0)
    let low = 0,
      mid = 0
    for (let i = 0; i < data.length; i++) {
      const t = i / rate,
        n = Math.random() * 2 - 1
      low += .032 * (n - low);
      mid += .30 * (n - mid)
      data[i] = Math.min(1, t * 120) * (low * 3.4 * Math.exp(-t * 5.5) + (mid - low) * .79 * Math.exp(-t * 2.6) + (n - mid) *
        .18 * Math.exp(-t * 3.3))
    }
    for (let j = 0; j < 320; j++) {
      const start = Math.floor(rate * (.035 + Math.random() ** 2 * 1.98)),
        hz = 165 + Math.random() ** 3 * 2100
      const life = .022 + Math.random() * .09
      for (let i = 0; i < rate * life; i++) {
        const t = i / rate,
          p = t / life
        data[start + i] += .053 * Math.sin(6.283 * hz * t * (1 + .14 * p)) * Math.sin(Math.PI * p) * (1 - p) ** 3
      }
    }
  }
  const src = ctx.createBufferSource(),
    amp = ctx.createGain()
  src.buffer = splashBuffer;
  amp.gain.value = .78 + Math.min(1, speed / 35) * .48
  src.connect(amp);
  amp.connect(master);
  src.start()
}
