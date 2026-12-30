let audio, muted = false
const soundBtn = $('sound')

function volume() {
  soundBtn.textContent = muted ? 'Geluid aan' : 'Geluid uit'
  if (audio) audio.master.gain.setTargetAtTime(muted || inspector40.active || document.hidden || $('garage').open ? 0 : .46, audio.ctx.currentTime,
    .025)
}

function enableAudio() {
  try {
    if (!audio) {
      const ctx = new(window.AudioContext || window.webkitAudioContext)()
      const master = ctx.createGain(),
        limiter = ctx.createDynamicsCompressor()
      master.gain.value = 0;
      master.connect(limiter);
      const wetU=ctx.createGain(),echoU=ctx.createDelay(.3),wallU=ctx.createBiquadFilter(),feedbackU=ctx.createGain()
      wetU.gain.value=0;echoU.delayTime.value=.089;feedbackU.gain.value=.32
      wallU.type='lowpass';wallU.frequency.value=2700
      master.connect(echoU);echoU.connect(wallU);wallU.connect(feedbackU);feedbackU.connect(echoU)
      wallU.connect(wetU);wetU.connect(limiter)
      limiter.connect(ctx.destination)
      const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

      function voice(type, filter, q, bus = master) {
        const source = type ? ctx.createOscillator() : ctx.createBufferSource()
        if (type) source.type = type
        else {
          source.buffer = noise;
          source.loop = true
        }
        const tone = ctx.createBiquadFilter(),
          amp = ctx.createGain()
        tone.type = filter;
        tone.Q.value = q;
        amp.gain.value = 0
        source.connect(tone);
        tone.connect(amp);
        amp.connect(bus);
        source.start()
        return (hz, cut, gain) => {
          const t = ctx.currentTime
          if (type) source.frequency.setTargetAtTime(hz, t, .055)
          tone.frequency.setTargetAtTime(cut, t, .04)
          amp.gain.setTargetAtTime(sink ? 0 : gain, t, .045)
        }
      }
      // Two revolutions per combustion cycle. Cache multi-cycle exhaust pressure loops.
      const bank26 = new Map()
      let active26 = null

      function start26(id) {
        const [cyl, idle, red, , deep] = motors25[id], base = red * .52, rate = 24000
        if (!bank26.has(id)) {
          const cycles = 23,
            N = Math.round(rate * 120 * cycles / base),
            buf = ctx.createBuffer(1, N, rate),
            data = buf.getChannelData(0)
          for (let p = 0; p < cycles * cyl; p++) {
            const fire = p % cyl,
              bank = fire % 2,
              amp = (.8 + .35 * Math.random()) * (bank ? .61 : 1) * (fire === 0 ? 1.26 : 1)
            const delay = (id === 3 ? [0, .37, 0, -.32, 0, .37, 0, -.32][fire] : 0) + .03 * Math.sin(fire * 5) + .028 * Math
              .random()
            const at = Math.floor((p + delay) * N / (cyl * cycles))
            let hiss = 0
            for (let j = 0; j < rate * .047; j++) {
              const t = j / rate,
                w = t * 6.283185
              hiss = hiss * .66 + .34 * (2 * Math.random() - 1)
              const boom = Math.sin(w * (192 - 84 * deep + 37 * Math.exp(-t * 230))) * Math.exp(-t * 114)
              const rasp = Math.sin(w * (390 + bank * 61 - 115 * deep)) * Math.exp(-t * 235)
              const snap = (Math.sin(w * (id >= 7 ? 1130 : 740)) + hiss * 2.7) * Math.exp(-t * 420)
              data[(at + j) % N] += amp * (boom + .36 * rasp + .24 * snap)
            }
          }
          let mean = 0,
            power = 0
          for (const x of data) mean += x / N
          for (let j = 0; j < N; j++) {
            data[j] = Math.tanh((data[j] - mean) * 1.5);
            power += data[j] ** 2 / N
          }
          bank26.set(id, {
            buf,
            rms: Math.sqrt(power)
          })
        }
        const {
          buf,
          rms
        } = bank26.get(id), src = ctx.createBufferSource(), gain = ctx.createGain(), tone = ctx.createBiquadFilter(), body =
          ctx.createBiquadFilter()
        src.buffer = buf;
        src.loop = true;
        gain.gain.value = 0
        tone.Q.value = .55;
        body.type = 'peaking';
        body.frequency.value = 185 - 73 * deep;
        body.Q.value = 1.1;
        body.gain.value = 5
        src.connect(tone);
        tone.connect(body);
        body.connect(gain);
        gain.connect(master)
        src.start()
        if (active26) {
          active26.gain.gain.setTargetAtTime(0, ctx.currentTime, .018);
          active26.src.stop(ctx.currentTime + .12)
        }
        active26 = {
          id,
          src,
          tone,
          gain,
          base,
          rms
        }
      }

      function motor26(id, rpm, load, k) {
        if (active26?.id !== id) start26(id)
        const {
          src,
          tone,
          gain,
          base,
          rms
        } = active26, t = ctx.currentTime, n = rpm / motors25[id][2]
        const rough=carBody.critical(player)
        const miss=rough?Math.max(0,Math.sin(t*37+1.5*Math.sin(t*13)))*(.55+.45*Math.sin(t*8)):0
        if(rough&&!sink&&t>(player.knockAt||0)){
          // Short irregular metallic ticks layered over the sputtering motor.
          player.knockAt=t+(.12+Math.random()*.15)/(1+n)
          const knock=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain()
          knock.buffer=noise;filter.type='bandpass';filter.frequency.value=670+430*n;filter.Q.value=3
          level.gain.setValueAtTime(.14+load*.1,t)
          level.gain.exponentialRampToValueAtTime(.0001,t+.065)
          knock.connect(filter);filter.connect(level);level.connect(master)
          knock.start(t);knock.stop(t+.07)
          knock.onended=()=>{knock.disconnect();filter.disconnect();level.disconnect()}
        }
        src.playbackRate.setTargetAtTime(rpm / base*(1-.18*miss), t, rough?.012:.033)
        tone.frequency.setTargetAtTime(410 + 500 * n + load * (530 + 940 * n), t, .045)
        gain.gain.setTargetAtTime(sink ? 0 : (.092 + .048 * n + .105 * load) * (player.change ? .54 : 1)*(1-.88*miss) / rms, t, rough?.008:.04)
      }
      const rubber = voice(null, 'bandpass', 6),
        squeal = voice('sine', 'lowpass', 1),
        road = voice(null, 'bandpass', .8)
      const wind = voice(null, 'bandpass', .55),
        turbo = voice('sine', 'lowpass', 1),
        rainHiss = voice(null, 'bandpass', .42),
        rainLow = voice(null, 'lowpass', .5)
      const nearby = Array.from({
        length: 5
      }, () => {
        const pan = ctx.createStereoPanner();
        pan.connect(master)
        return {
          pan,
          low: voice('triangle', 'lowpass', .74, pan),
          motor: voice('sawtooth', 'lowpass', .62, pan),
          hiss: voice(null, 'bandpass', .55, pan)
        }
      })
      let nextMix = 0,
        previousBrake = false

      function trafficSound(t) {
        if (t < nextMix) return
        nextMix = t + .052
        const candidates = []
        for (const o of cars24) {
          if(deck19?.tunnelT?!tubeActorU(o):o.z< -1.65)continue
          const d = Math.hypot(o.x - x, o.y - y)
          if(o.m.horse){if(d<65&&o.speed>.3&&t>(o.hoofNext95||0)){const gait=o.speed<2.4?[.25,.25,.25,.25]:o.speed<5.5?[.20,.34]:[.095,.12,.27];const i=(o.hoofIndex95||0)%gait.length;o.hoofIndex95=i+1;o.hoofNext95=t+gait[i];const vol=(1-d/65)**2/(1+d*.045);const clop=(when,scale)=>{const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain(),osc=ctx.createOscillator(),g=ctx.createGain();n.buffer=noise;f.type='bandpass';f.frequency.value=1450;v.gain.setValueAtTime(Math.max(.0002,.22*scale),when);v.gain.exponentialRampToValueAtTime(.0001,when+.048);n.connect(f);f.connect(v);v.connect(master);n.start(when);n.stop(when+.055);osc.frequency.setValueAtTime(220,when);osc.frequency.exponentialRampToValueAtTime(75,when+.035);g.gain.setValueAtTime(Math.max(.0002,.13*scale),when);g.gain.exponentialRampToValueAtTime(.0001,when+.045);osc.connect(g);g.connect(master);osc.start(when);osc.stop(when+.05)};clop(t,vol);if(o.m.carriage)clop(t+.045,vol*.72)}continue}
          if (d > 92) continue
          o.distance25 = d;
          candidates.push(o)
        }
        candidates.sort((a, b) => a.distance25 - b.distance25)
        const chosen = candidates.slice(0, 5)
        for (const slot of nearby)
          if (!chosen.includes(slot.o)) slot.o = null
        for (const slot of nearby) {
          const o = slot.o || chosen.find(o => !nearby.some(s => s.o === o));
          slot.o = o
          if (!o) {
            slot.low(40, 100, 0);
            slot.motor(40, 100, 0);
            slot.hiss(0, 240, 0);
            continue
          }
          const d = o.distance25,
            dx = o.x - x,
            dy = o.y - y
          const [u, v] = velocity25(o), radial = ((u - vx) * dx + (v - vy) * dy) / Math.max(1, d)
          const id = family25[o.m.i],
            [cyl, idle, red, , deep] = motors25[id]
          const doppler = clip24(343 / (343 + radial), .78, 1.29)
          const pitch = (o.rpm || idle) * cyl / 120 * doppler * (cyl >= 8 ? .5 : 1)
          const vol = (1 - d / 92) ** 2 / (1 + d * .062) * (id >= 7 ? 1.48 : 1) * (o.change ? .56 : 1) * (player.m.spider ? .22 : 1)
          slot.pan.pan.setTargetAtTime(clip24(dx / Math.max(10, d), -.96, .96), t, .055)
          slot.low(pitch * .5, 240, .15 * vol * deep)
          slot.motor(pitch, 140 + pitch * .92, .096 * vol)
          slot.hiss(0, 520 + o.speed * 31, vol * Math.min(.065, o.speed * .002))
        }
      }
      // Decode the two recorded cues once, only when the mech is selected.
      const mechClips={},lastCue={},playing=new Set()
      let decoding=false
      function prepareMech(){
        if(decoding)return
        decoding=true
        for(const [name,data] of Object.entries({lift:'@@asset:mech-lift.wav@@',impact:'@@asset:mech-impact.wav@@'})){
          const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
          ctx.decodeAudioData(bytes.buffer).then(buffer=>mechClips[name]=buffer)
            .catch(()=>console.warn('Cannot decode Spidermech '+name))
        }
      }
      function mechCue(name,side,heavy=false){
        const buffer=mechClips[name],now=ctx.currentTime
        if(!buffer||muted||ctx.state!=='running'||now<lastCue[name])return
        // A whole bank of pistons can land within a few milliseconds.
        lastCue[name]=now+(heavy ? .48 : .14)
        const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
        source.buffer=buffer
        source.playbackRate.value=heavy ? .58 : name==='lift' ? 1.04 : .8+side*.045
        gain.gain.value=heavy ? 1.15 : name==='lift' ? .26 : .64
        pan.pan.value=heavy?0:side*.42
        source.connect(gain);gain.connect(pan);pan.connect(master)
        playing.add(source)
        source.onended=()=>playing.delete(source)
        source.start(now,name==='lift' ? .46 : 0)
      }
      audio = {
        mechCue,
        stopMech(){for(const source of playing)source.stop();playing.clear()},
        ctx,
        master,
        noise,
        update(speed, on, gas, braking, drifting, slip) {
          const insideU=shadeU()
          wetU.gain.setTargetAtTime(muted?0:.32*insideU,ctx.currentTime,.065)
          const t = ctx.currentTime,
            k = Math.min(1, speed / 48),
            load = gas && !drifting && !player.change ? 1 : 0
          if(onFoot||pilot||player.m.spider||railTraffic.driver||fuel.empty()){
            if(player.m.spider)prepareMech()
            if(active26)active26.gain.gain.setTargetAtTime(0,t,.015)
            turbo(600,2000,0);squeal(800,2000,0);rubber(0,1000,0);road(0,550,0);wind(0,650,0)
            rainHiss(0,2300,weatherRain25*.1);rainLow(0,560,weatherRain25*.075)
            previousBrake=false
            trafficSound(t)
            return
          }
          if(player.m.horse){
            if(active26)active26.gain.gain.setTargetAtTime(0,t,.015);
            turbo(600,2000,0);squeal(800,2000,0);rubber(0,1000,0);road(0,550,0);wind(0,650,.008*Math.min(1,speed/12));rainHiss(0,2300,weatherRain25*.1);rainLow(0,560,weatherRain25*.075);trafficSound(t);
            if(speed>.25&&!player.fall82&&!sink&&!air20&&t>(player.hoofNext95||0)){
              const gait=speed<2.4?[.25,.25,.25,.25]:speed<5.5?[.20,.34]:[.095,.12,.27];const i=(player.hoofIndex95||0)%gait.length;player.hoofIndex95=i+1;player.hoofNext95=t+gait[i]*Math.max(.7,1-speed*.018);
              const clop=(when,scale)=>{const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain(),o=ctx.createOscillator(),g=ctx.createGain();n.buffer=noise;f.type='bandpass';f.frequency.value=(on?1450:620)*( .9+Math.random()*.2);f.Q.value=.8;v.gain.setValueAtTime(.32*scale,when);v.gain.exponentialRampToValueAtTime(.0001,when+.048);n.connect(f);f.connect(v);v.connect(master);n.start(when,Math.random()*2);n.stop(when+.055);o.type='sine';o.frequency.setValueAtTime(on?220:135,when);o.frequency.exponentialRampToValueAtTime(75,when+.035);g.gain.setValueAtTime(.19*scale,when);g.gain.exponentialRampToValueAtTime(.0001,when+.045);o.connect(g);g.connect(master);o.start(when);o.stop(when+.05)};
              clop(t,on?1:.65);if(player.m.carriage)clop(t+.045,on?.72:.48);
            }return;
          }
          if(player.m.bike||player.m.horse){if(active26)active26.gain.gain.setTargetAtTime(0,t,.035);turbo(600,2000,0);squeal(800,2000,0);rubber(0,1000,0);wind(0,650,.025*Math.min(1,speed/12));road(0,on?1250:550,Math.min(1,speed/8)*.055);rainHiss(0,2300,weatherRain25*.1);rainLow(0,560,weatherRain25*.075);trafficSound(t);if(speed>1&&!player.fall82&&t>(player.click82||0)){player.click82=t+(player.m.horse?Math.max(.09,.43-speed*.023):(gas?.22:.075));const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain();n.buffer=noise;f.type='bandpass';f.frequency.value=player.m.horse?(on?850:440):gas?1700:3100;v.gain.setValueAtTime(player.m.horse?.075:gas?.018:.012,t);v.gain.exponentialRampToValueAtTime(.0001,t+.035);n.connect(f);f.connect(v);v.connect(master);n.start();n.stop(t+.04)}return}
          const id = family25[player.m.i],
            [cyl, idle, red, , deep] = motors25[id]
          const rpm = (player.rpm || idle) * (1 + .005 * Math.sin(t * 21) + .006 * Math.sin(t * 8.6) + .004 * Math.sin(
            5.1 * t))
          motor26(id, rpm, load, k)
          const n = rpm / red
          turbo(630 + 1350 * n, 2900, ([4, 5, 6, 7, 10].includes(id) ? .015 : 0) * load * n * n * (1 - .65 * k))
          wind(0, 395 + 590 * k, .041 * (1-insideU) * k ** 1.8 * (.92 + .08 * Math.sin(4 * t)))
          road(0, on ? 970 + 400 * k : 330, Math.min(1, speed / 12) * (on ? .012 + .028 * k : .27 + .07 * Math.sin(t *
            41)))
          const wet40 = weatherRain25*(1-insideU),
            fog40 = weatherFog25
          rainHiss(0, 2300 + 650 * k + fog40 * 250, wet40 * (.105 + .028 * k))
          rainLow(0, 560, wet40 * .075)
          if (id === 7 && previousBrake && !braking && speed < 9) tickSound25('air')
          previousBrake = braking;
          trafficSound(t)

          const skid = Math.min(1, speed / 8) * (drifting ? .82 : braking ? .42 : 0) * (on ? 1 : .18)
          const pitch = 810 + 340 * k + Math.min(170, slip * 15) + 38 * Math.sin(t * 36) + 20 * Math.sin(t * 57)
          rubber(0, pitch * 1.35, skid * 1.65)
          squeal(pitch, 2400, skid * .094)
        }
      }
      volume()
    }
    if (audio.ctx.state !== 'running') audio.ctx.resume().catch(() => {})
  } catch {
    soundBtn.hidden = true
  }
}
soundBtn.onclick = () => {
  muted = !muted;
  enableAudio();
  volume();
  soundBtn.blur()
}
addEventListener('visibilitychange', volume)

// Short nonsense syllables. Two moving vowel resonances share one pitched source.
let passengerVoice
function passengerSound(pitch,panic,length){
  if(!audio||muted||audio.ctx.state!=='running')return
  const {ctx,master}=audio,t=ctx.currentTime
  passengerVoice?.stop()
  const voice=ctx.createOscillator(),gain=ctx.createGain()
  passengerVoice=voice
  voice.type='sawtooth'
  const vowels=[[660,1210],[420,1850],[320,930],[530,1550],[750,1350]]
  const filters=[0,1].map(()=>{
    const f=ctx.createBiquadFilter()
    f.type='bandpass';f.Q.value=4
    voice.connect(f);f.connect(gain)
    return f
  })
  gain.connect(master)
  const count=panic===2?1:Math.min(7,3+Math.floor(length/10))
  let at=t
  for(let i=0;i<count;i++){
    const duration=panic===2?.52:(.09+Math.random()*.065)*(panic?.78:1)
    const hz=pitch*(.9+Math.random()*.24)*(panic===2?2.25:panic?1.42:1)
    const vowel=panic===2?vowels[4]:vowels[Math.floor(Math.random()*vowels.length)]
    filters.forEach((f,j)=>f.frequency.setTargetAtTime(vowel[j]*(panic?1.15:1),at,.012))
    voice.frequency.setValueAtTime(hz*.9,at)
    voice.frequency.linearRampToValueAtTime(hz*1.14,at+duration*.32)
    voice.frequency.linearRampToValueAtTime(hz*(i===count-1?.69:1),at+duration)
    gain.gain.setValueAtTime(0,at)
    gain.gain.linearRampToValueAtTime(panic?.36:.29,at+.016)
    gain.gain.linearRampToValueAtTime(.18,at+duration*.73)
    gain.gain.linearRampToValueAtTime(0,at+duration)
    at+=duration+.014
  }
  voice.onended=()=>{gain.disconnect();if(passengerVoice===voice)passengerVoice=null}
  voice.start(t);voice.stop(at)
}

function unlockSound() {
  if (!audio || audio.ctx.state === 'suspended') enableAudio()
}
addEventListener('pointerdown', unlockSound)
