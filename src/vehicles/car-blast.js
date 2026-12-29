// Short-lived visual effects only. No shrapnel collisions or damage to people.
const carBlast=(()=>{
  const blasts=[],tau=Math.PI*2
  function boom(level,offset=0){
    if(!audio||muted)return
    const {ctx,master,noise}=audio,t=ctx.currentTime+offset
    function voice(source,delay,peak,length,cutoff){
      const gain=ctx.createGain(),filter=ctx.createBiquadFilter(),at=t+delay
      filter.type='lowpass'
      filter.frequency.setValueAtTime(cutoff,at)
      filter.frequency.exponentialRampToValueAtTime(90,at+length)
      gain.gain.setValueAtTime(.0001,at)
      gain.gain.exponentialRampToValueAtTime(level*peak,at+.008)
      gain.gain.exponentialRampToValueAtTime(.0001,at+length)
      source.connect(filter);filter.connect(gain);gain.connect(master)
      source.start(at);source.stop(at+length)
      source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()}
    }
    const sub=ctx.createOscillator()
    sub.frequency.setValueAtTime(142,t);sub.frequency.exponentialRampToValueAtTime(32,t+.6)
    voice(sub,0,.68,1.3,800)
    for(const [delay,peak,life,hz] of [[0,1.8,.34,8400],[.055,2.4,2.2,1700],[.26,.81,1.4,3700],[.52,.62,1.9,950]]){
      const source=ctx.createBufferSource()
      source.buffer=noise;source.playbackRate.value=.63+Math.random()*.54
      voice(source,delay,peak,life,hz)
    }
  }
  function start(o,tanker=false){
    const dist=Math.hypot(o.x-x,o.y-y)
    if(dist>160)return
    const level=1/(1+dist*.068)
    shake25=Math.max(shake25,level*(tanker?24:o.pumpBlast?20:14))
    boom(level)
    if(tanker||o.pumpBlast)boom(level*.5,.16)
    const bits=Array.from({length:98},(_,i)=>{
      const a=i*2.39996,r=2+Math.random()*7
      return {dx:r*Math.cos(a),dy:r*Math.sin(a),spin:Math.random()*14-7,
        size:.55+Math.random()*.65,life:.45+Math.random()*.94}
    })
    blasts.push({tanker,pump:o.pumpBlast,x:o.x,y:o.y,a:o.a,L:o.L,B:o.B,color:o.m.paint[o.color],bits,t:0})
    if(blasts.length>8)blasts.shift()
  }
  function step(dt){
    for(let i=blasts.length-1;i>=0;i--)if((blasts[i].t+=dt)>13)blasts.splice(i,1)
  }
  function glow(q,u,v,r,stops,alpha){
    const grad=q.createRadialGradient(u,v,0,u,v,r)
    for(let i=0;i<stops.length;i++)grad.addColorStop(i/(stops.length-1),stops[i])
    q.globalAlpha=Math.min(1,Math.max(0,alpha))
    q.fillStyle=grad;q.fillRect(u-r,v-r,r*2,r*2)
  }
  const fire=['#ffffd5','#ffdc55','#ff7316','#ee3704bf','#ae230000']
  const hot=['#ffffff','#fff17a','#ff9318af','#ff490000']
  const smoke=['#18191cf5','#272627ee','#393638b3','#423d3d00']
  function flame(q,u,v,t){
    q.save()
    glow(q,u,v,.76,fire,.36+.17*Math.sin(24*t))
    for(let j=0;j<7;j++){
      const age=(t*2.6+j/7)%1
      glow(q,u+.27*Math.sin(j*11+t*4)-age*.28,v+.21*Math.cos(j*7)-age*.31,
        .24*(1-age)+.09,j%2?fire:hot,1-age)
    }
    q.restore()
  }
  function ground(){
    for(const b of blasts){
      g.save();g.translate(b.x,b.y);g.rotate(b.a)
      const fade=Math.min(1,(13-b.t)*.5)
      glow(g,0,0,b.tanker?17:b.L*.87,['#0d0d0df2','#161210a3','#251e1300'],fade)
      g.restore()
    }
  }
  function addWreck(o){
    const shell=make24(o.m,o.color,o.x,o.y,o.a)
    Object.assign(shell,{wreck:true,destroyed:true,parked74:true,ux:0,uy:0,z:o.z||0,bay:o.parkingKey})
    if(shell.tail){
      const angles=o.angles||parts24(o).slice(1).map(p=>p.a)
      parts24(shell).slice(1).forEach((p,j)=>{if(Number.isFinite(angles[j]))p.a=angles[j]})
      hitch(shell)
    }
    moved74.add(shell)
    if(shell.bay)claimedBays.add(shell.bay)
  }
  function pruneWrecks(keep){
    for(const o of moved74){
      if(!o.wreck||keep.includes(Math.floor(o.x/500)+'_'+Math.floor(o.y/500)))continue
      moved74.delete(o)
      if(o.bay)claimedBays.delete(o.bay)
    }
  }
  function snapshot(){
    const rows=[]
    for(const o of moved74)if(o.wreck)rows.push([o.m.i,o.color,o.x,o.y,o.a,o.z,o.bay,o.tail?parts24(o).slice(1).map(p=>p.a):null])
    return rows
  }
  function restore(rows){
    if(!Array.isArray(rows))return
    for(const row of rows){
      if(!Array.isArray(row))continue
      const [i,color,x,y,a,z,parkingKey,bend]=row,m=fleet[i]
      if(carBody.eligible({m})&&[color,x,y,a,z].every(Number.isFinite))
        addWreck({m,color,x,y,a,z,parkingKey,angles:Array.isArray(bend)?bend:[bend]})
    }
  }
  function wreck(q,o,bus=false){
    if(o.m?.monster){
      monsterWheels(q,o,(_,u,v)=>[u,v])
      q.save();q.scale(1,.54)
      wreck(q,{L:o.L,B:o.B})
      q.restore();return
    }
    if(o.m?.category===2){
      farmWheels(q,o,(_,u,v)=>[u,v])
      q.save();q.scale(o.L/2,o.B/2)
      q.fillStyle='#141617';q.fillRect(-.91,-.44,1.8,.88)
      q.fillStyle='#51433a';q.fillRect(-.65,-.57,.79,1.14)
      q.fillStyle='#101112';q.fillRect(-.58,-.48,.65,.96)
      for(let j=0;j<7;j++){
        q.fillStyle=j%2?'#423935':'#252728'
        q.fillRect(.17+j*.094,-.33+j*.012,.076,.65)
      }
      if(o.m.i===18){
        q.fillStyle='#262626';q.fillRect(.65,-.98,.28,1.96)
        q.fillStyle='#685249';q.fillRect(.74,-.98,.05,1.96)
      }
      q.restore();return
    }
    q.save()
    q.scale(o.L/2,o.B/2)
    q.fillStyle='#07070666';q.beginPath();q.roundRect(-.93,-.78,2,1.97,.28);q.fill()
    q.fillStyle='#141516'
    for(const end of [-1,1])for(const side of [-1,1])
      q.fillRect(end*.65-.16,side*.93-.12,.32,.24)
    const metal=q.createLinearGradient(0,-1,0,1)
    ;['#736861','#383536','#151619','#483b32','#272428'].forEach((c,i)=>metal.addColorStop(i/4,c))
    q.fillStyle=metal;q.lineWidth=.043;q.strokeStyle='#211e1d'
    q.beginPath()
    for(const [x,y] of [[-.94,-.7],[-.7,-.94],[.27,-.88],[.72,-.99],[.93,-.68],[.84,-.23],[.97,.5],[.8,.89],[.17,.82],[-.54,.97],[-.99,.64],[-.9,.05]])q.lineTo(x,y)
    q.closePath();q.fill();q.stroke()
    if(bus){
      q.fillStyle='#0a0e10';q.fillRect(-.91,-.88,1.82,1.76)
      for(let j=0;j<9;j++){
        const u=-.91+j*.205
        q.fillStyle=j%3?'#3e3937':'#50453d';q.fillRect(u,-.91,.023,1.82)
        if(j!==3&&j!==6){q.fillStyle=metal;q.fillRect(u,-.63,.19,1.26)}
      }
      q.fillStyle='#18191b';q.fillRect(-.39,-.43,.57,.86)
      q.strokeStyle='#756454';q.strokeRect(-.39,-.43,.57,.86)
      q.restore();return
    }
    if(o.L>5.5&&!o.m?.limousine){
      const end=o.m?.T ? .02 : o.m?.category===1 ? 1-4.9/o.L : .92
      q.fillStyle='#141416';q.fillRect(-.89,-.77,end+.89,1.54)
      for(let j=0;j<10;j++){
        const u=-.88+(end+.86)*j/10
        q.strokeStyle=j%3?'#594b40':'#36383a'
        q.beginPath();q.moveTo(u,-.83);q.lineTo(u+.045,.18);q.lineTo(u-.01,.83);q.stroke()
      }
      if(o.m){
        q.fillStyle='#090c0e';q.fillRect(.71,-.79,.15,1.58)
        q.fillStyle=metal;q.fillRect(end,-.72,.69-end,1.44)
      }
      q.restore();return
    }
    q.fillStyle='#0c0d0e';q.fillRect(-.59,-.76,1.07,1.52)
    q.strokeStyle='#857164';q.strokeRect(-.59,-.76,1.07,1.52)
    q.fillStyle=metal;q.fillRect(-.37,-.63,.47,1.26)
    q.strokeStyle='#171719'
    for(let i=0;i<7;i++){
      q.beginPath();q.moveTo(.54,-.65+i*.21);q.lineTo(.69,-.55+i*.21);q.lineTo(.83,-.69+i*.21);q.stroke()
    }
    q.fillStyle='#66584c';q.fillRect(-.1,-.9,.052,1.8)
    q.fillStyle='#1b1919';q.fillRect(-.85,-.54,.18,1.1)
    q.restore()
  }
  function draw(){
    for(const b of blasts){
      const {t,bits}=b
      if(t>7)continue
      g.save();g.translate(b.x,b.y)
      // Keep shrapnel at vehicle scale while the fuel cloud expands.
      g.save()
      if(b.tanker||b.pump){
        const scale=(b.tanker?26:17)/11
        g.scale(scale,scale)
        if(t<2.8)for(let j=0;j<12;j++){
          const age=t-.13-(j%4)*.068
          if(age<=0)continue
          const a=j*tau/12,r=(4+j%3)*(1-Math.exp(-age*3))
          glow(g,r*Math.cos(a),r*Math.sin(a),1.2+1.6*Math.sin(age*1.1),j%3?fire:hot,1-age/2.35)
        }
      }
      if(t<.68){
        const r=.5+11*(1-Math.exp(-4*t))
        glow(g,0,0,r,['#fff9c9','#ffaf3d88','#ff8b1500'],1-t/.68)
        g.globalAlpha=(1-t/.68)**2
        g.lineWidth=.06+.24*(1-t/.68);g.strokeStyle='#fff5cd'
        g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
      }
      // Rolling dark plume behind the initial flame front.
      for(let i=0;i<23;i++){
        const age=t-i*.053
        if(age<0)break
        const p=bits[i],r=.36+Math.sqrt(age)*p.size*1.35
        glow(g,p.dx*.29+age*.65,p.dy*.29+age*.4,r,smoke,Math.min(1,age*3)*(1-age/5.5))
      }
      if(t<1.6){
        g.globalCompositeOperation='source-over'
        for(let i=0;i<19;i++){
          const p=bits[i],age=t-(i%6)*.039
          if(age<0)continue
          const k=.48*(1-Math.exp(-5*age))
          glow(g,k*p.dx,k*p.dy,Math.max(.08,p.size*(.4+3.1*Math.sin(Math.min(1,age/1.35)*Math.PI)**.56)),
            i%4?fire:hot,Math.min(1,1.25-age/1.18))
        }
        g.globalCompositeOperation='lighter'
        glow(g,0,0,4.2,hot,1-t/.61)
        g.globalCompositeOperation='source-over'
      }
      g.restore()
      if(t<1.5)for(let i=0;i<bits.length;i++){
        const p=bits[i],age=t/p.life
        if(age>=1)continue
        const k=age*(2-age),u=k*p.dx,v=k*p.dy,h=4*age*(1-age)
        g.globalAlpha=Math.min(1,(1-age)*3)
        if(i<14){
          g.save();g.translate(u,v);g.rotate(p.spin*t)
          g.scale((.64+.66*h)*p.size,(.65+.42*h)*(.36+.64*Math.abs(Math.cos(t*p.spin))))
          if(i<3&&!b.pump){
            g.fillStyle='#111318';g.beginPath();g.arc(0,0,.28,0,tau);g.fill()
            g.fillStyle='#9b9d98';g.beginPath();g.arc(0,0,.165,0,tau);g.fill()
            g.fillStyle='#303137'
            for(let k=0;k<5;k++){g.rotate(tau/5);g.fillRect(.04,-.026,.092,.052)}
          }else{
            g.beginPath();g.moveTo(-.34,-.16);g.lineTo(.18,-.21)
            g.lineTo(.36,.03);g.lineTo(.08,.14);g.lineTo(-.22,.11);g.closePath()
            g.fillStyle=i%2?b.color:'#2b2c31';g.fill()
            g.strokeStyle='#171d25';g.lineWidth=.024;g.stroke()
            g.beginPath();g.moveTo(-.3,-.13);g.lineTo(.17,-.18);g.lineTo(.07,-.09)
            g.fillStyle='#eee4c6bf';g.fill()
          }
          g.restore()
        }else{
          g.strokeStyle=i%3?'#ffc348':'#fffad1';g.lineWidth=.028*p.size
          g.beginPath();g.moveTo(u,v);g.lineTo(u-p.dx*.093*(1-age),v-p.dy*.093*(1-age));g.stroke()
        }
      }
      if(t>.85&&t<5)flame(g,Math.cos(b.a)*.92,Math.sin(b.a)*.92,t)
      g.restore()
    }
  }
  return {addWreck,pruneWrecks,snapshot,restore,wreck,start,step,ground,draw,flame}
})()
