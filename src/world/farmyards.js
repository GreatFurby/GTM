// Farmyards use mapped outlines. Layout and palette depend only on the site.
const farmyards=(()=>{
  let sites=[],parked=[],pending=[],lastX=Infinity,lastY=Infinity,oldSurface
  const obstacles=new Map()
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  let gravel
  function yardTexture(ctx){
    if(gravel)return gravel
    const tile=document.createElement('canvas')
    tile.width=tile.height=128
    const q=tile.getContext('2d'),image=q.createImageData(128,128)
    const wave=Float32Array.from({length:128},(_,i)=>Math.sin(i*Math.PI/64))
    let noise=4179
    for(let i=0;i<16384;i++){
      const u=i&127,v=i>>7
      noise=(Math.imul(noise,1664525)+1013904223)>>>0
      const n=9*wave[(u+20*wave[(2*v+32)&127])&127]+5*wave[(3*v+32+20*wave[4*u&127])&127]+34*(noise/4294967296-.5)
      const j=i*4
      image.data[j]=165+n;image.data[j+1]=151+n;image.data[j+2]=128+n;image.data[j+3]=255
    }
    q.putImageData(image,0,0)
    gravel=ctx.createPattern(tile,'repeat')
    gravel.setTransform(new DOMMatrix().scale(.135))
    return gravel
  }
  function ground(ctx,f){
    ctx.clip('evenodd')
    ctx.translate(f.X,f.Y);ctx.rotate(f.a)
    const w=Math.min(80,f.L*.77),h=Math.min(56,f.B*.72)
    ctx.fillStyle='#82704973';ctx.fillRect(-f.L,-f.B,2*f.L,2*f.B)
    ctx.beginPath();ctx.roundRect(-w,-h,2*w,2*h,Math.min(w,h)*.38)
    ctx.fillStyle=yardTexture(ctx);ctx.fill()
    ctx.strokeStyle='#70523952';ctx.lineWidth=1.5;ctx.stroke()
    for(const k of [-1,1]){
      ctx.lineWidth=.48;ctx.strokeStyle='#4b392638';ctx.beginPath()
      ctx.moveTo(-w-3,k);ctx.bezierCurveTo(-w*.1,k,w*.3,k,w*.25+k,h+2);ctx.stroke()
      ctx.strokeStyle='#3d302330';ctx.lineWidth=.58;ctx.setLineDash([.15,.22]);ctx.stroke();ctx.setLineDash([])
    }
  }
  function roof(point,L,W,seed){
    const dark=seed>.5?'#5c6e71':'#72423b',light=seed>.5?'#9ca8a7':'#ba6850'
    for(const sign of [-1,1]){
      const n=sign*W*1.6
      poly([point(-L*1.6,0),point(L*1.6,0),point(L*1.6,n),point(-L*1.6,n)],sign<0?light:dark)
      for(const offset of [0,.11]){
        g.beginPath()
        for(let i=-L*1.6+offset;i<L*1.6;i+=.48){
          g.moveTo(...point(i,0));g.lineTo(...point(i,n))
        }
        g.strokeStyle=offset?'#fff9e740':'#140e1255';g.lineWidth=offset ? .09 : .12;g.stroke()
      }
      for(let j=-L*.68;j<L*.72;j+=6){
        const pane=(m,t)=>point(j+m,n*t)
        poly([pane(0,.14),pane(1.6,.14),pane(1.6,.38),pane(0,.38)],'#c4e0dfba')
      }
    }
    line(...point(-L*1.6,0),...point(L*1.6,0),'#e2d9bf',.32)
  }
  function layout(f){
    const range=Math.hypot(f.X-x,f.Y-y)+Math.hypot(f.L,f.B)+20
    const intersects=(l,t,r,b)=>l<=f.r+12&&r>=f.l-12&&t<=f.b+12&&b>=f.u-12
    const buildings=nearBuildings(range).filter(p=>{
      const box=p.box24||p.info
      return box&&intersects(box.l,box.t,box.r,box.b)
    })
    const roads=nearRoads(range).filter(r=>intersects(r.l17,r.t17,r.r17,r.b17)),items=[],hens=[]
    for(const p of buildings){
      const o=info28(p)
      if(!o.church&&!o.block&&o.L>=7&&o.W>=3&&f.contains(o.U,o.V)&&!o.barn){
        o.barn=true;o.walls=null
      }
    }
    const blocked=(u,v,r)=>{
      if(!f.contains(u,v)||!stream99.has(u,v)||stream99.nearTrack(u,v,r+2)||items.some(q=>Math.hypot(q.x-u,q.y-v)<r+q.radius+.6))return true
      for(const p of buildings){
        const b=p.info
        if(u<b.l-r||u>b.r+r||v<b.t-r||v>b.b+r)continue
        if(inside(p,u,v))return true
        for(let i=1;i<p.length;i++){
          const [a,b]=p[i-1],du=p[i][0]-a,dv=p[i][1]-b
          const t=Math.max(0,Math.min(1,((u-a)*du+(v-b)*dv)/(du*du+dv*dv||1)))
          if(Math.hypot(u-a-t*du,v-b-t*dv)<r)return true
        }
      }
      for(const road of roads){
        const pad=road.w/2+r+.65
        if(road.l17>u+pad||road.r17<u-pad||road.b17<v-pad||road.t17>v+pad)continue
        for(let i=1;i<road.p.length;i++){
          const [a,b]=road.p[i-1],du=road.p[i][0]-a,dv=road.p[i][1]-b
          const t=Math.max(0,Math.min(1,((u-a)*du+(v-b)*dv)/(du*du+dv*dv||1)))
          if(Math.hypot(u-a-t*du,v-b-t*dv)<pad)return true
        }
      }
      return false
    }
    let seed=f.id
    const random=()=>rnd(++seed)
    function place(kind,r){
      for(let i=0;i<32;i++){
        const [u,v]=f.at((random()-.5)*1.65*f.L,(random()-.5)*1.65*f.B)
        if(blocked(u,v,r)||![[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>f.contains(u+a,v+b)))continue
        const q={kind,x:u,y:v,a:f.a,radius:r}
        if(kind==='tractor'){
          const m=fleet.find(m=>m.name===['Vintage tractor','Utility tractor','Heavy tractor'][Math.floor(rnd(f.id)*3)])
          q.vehicle=Object.assign(make24(m,0,u,v,f.a),{parked74:true,ux:0,uy:0,parkingKey:'farm:'+f.id+':'+u+','+v})
        }
        items.push(q);return q
      }
    }
    if(random()<.85)place('tractor',3.3)
    if(random()<.7)place('silo',2.45)
    if(random()<.6)place('trailer',3)
    place('hay',2.4);place('pallet',1.45)
    if(random()<.7)place('feed',1.6)
    place('gate',4.4)
    const count=3+Math.floor(random()*4)
    for(let i=0;i<45&&hens.length<count;i++){
      const [u,v]=f.at((random()-.5)*1.95*f.L,(random()-.5)*1.95*f.B)
      if(blocked(u,v,.6))continue
      hens.push({x:u,y:v,homeX:u,homeY:v,a:random()*6.28,t:random()*3,phase:i,coat:['#fff3cf','#c96b32','#713e27'][i%3]})
    }
    return {f,items,hens}
  }
  function solid(q){
    for(let i=(q.x-18)>>5;i<=(q.x+18)>>5;i++)
      for(let j=(q.y-18)>>5;j<=(q.y+18)>>5;j++)put24(obstacles,i*65536+j,q)
  }
  const distance=f=>Math.max(0,f.l-x,x-f.r,f.u-y,y-f.b)
  function prepare(){
    if(Math.hypot(lastX-x,lastY-y)>=32||oldSurface!==stream99.yardRevision()){
      pending=stream99.yards(180).filter(f=>distance(f)<=160).sort((a,b)=>distance(b)-distance(a))
      lastX=x;lastY=y;oldSurface=stream99.yardRevision()
      sites=[];parked=[];obstacles.clear()
    }
    if(!pending.length)return
    // Load the nearest yards first. Defer distant uncached layouts across frames.
    const start=performance.now()
    while(pending.length){
      const f=pending.at(-1)
      if(!f.layout&&distance(f)>50&&performance.now()-start>1.5)break
      pending.pop()
      const site=f.layout??=layout(f)
      sites.push(site)
      for(const q of site.items){
        if(q.vehicle){
          if(!moved74.has(q.vehicle))parked.push(q.vehicle)
        }else if(q.kind==='gate'){
          for(const sign of [-1,1])solid({x:q.x+3*sign*Math.cos(q.a),y:q.y+3*sign*Math.sin(q.a),L:2.5,B:.4,a:q.a})
        }else{
          const [L,B]={trailer:[4.6,2.4],hay:[4,3.4],silo:[4,4],feed:[2.4,2.4],pallet:[2,1.7]}[q.kind]
          solid({...q,L,B})
        }
      }
    }
  }
  let clip,loading=false,nextCall=0
  function call(o,now,flee){
    if(!audio||muted||now<nextCall||audio.ctx.state!=='running')return
    const d=Math.hypot(o.x-x,o.y-y)
    if(d>35)return
    const {ctx,master}=audio
    if(!loading){
      loading=true
      ctx.decodeAudioData(Uint8Array.from(atob('@@asset:hen.wav@@'),v=>v.charCodeAt(0)).buffer)
        .then(q=>clip=q).catch(()=>console.warn('Chicken audio unavailable'))
    }
    if(!clip)return
    nextCall=now+(flee?1350:2400)
    const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
    source.buffer=clip;source.playbackRate.value=.9+Math.random()*.22
    pan.pan.value=Math.max(-1,Math.min(1,((o.y-y)*Math.cos(cam.a)-(o.x-x)*Math.sin(cam.a))/16))
    gain.gain.value=(1-d/35)*(flee?.85:.46)
    source.connect(gain);gain.connect(pan);pan.connect(master)
    source.start(0,0,flee?2.3:.72)
  }
  const positions=new WeakMap()
  function step(dt,now){
    if(!sites.length)return
    const cars=[]
    function add(p){
      const prev=positions.get(p),dx=prev?p.x-prev.x:0,dy=prev?p.y-prev.y:0
      positions.set(p,{x:p.x,y:p.y})
      const dist=Math.hypot(dx,dy),moving=dist>.001&&dist<12
      const c=moving?dx/dist:Math.cos(p.a),s=moving?dy/dist:Math.sin(p.a)
      const angle=p.a-Math.atan2(s,c),along=Math.abs(Math.cos(angle)),side=Math.abs(Math.sin(angle))
      cars.push({x:p.x,y:p.y,c,s,speed:moving?dist/dt:0,travel:moving?dist:0,
        l:(p.L*along+p.B*side)/2+.95,w:(p.B*along+p.L*side)/2+.95})
    }
    if(!onFoot&&!pilot&&!railTraffic.driver&&!player.m.spider)for(const p of parts24(player))add(p)
    for(const car of cars24)for(const p of parts24(car))add(p)
    for(const p of railTraffic.nearby)add(p)
    for(const p of [...parked,...moved74])if(!claimedBays.has(p.parkingKey)&&Math.hypot(p.x-x,p.y-y)<170)add(p)
    for(const {f,hens} of sites)for(const o of hens){
      if(Math.abs(o.x-x)>125||Math.abs(o.y-y)>125)continue
      let threat,best=Infinity
      for(const p of cars){
        const dx=o.x-p.x,dy=o.y-p.y,u=dx*p.c+dy*p.s,v=dy*p.c-dx*p.s
        if(u< -p.l-p.travel-2||u>p.l+5+p.speed*.95||Math.abs(v)>p.w+3)continue
        const score=Math.max(0,u-p.l)/(1+p.speed)+Math.abs(v)*.08
        if(score<best){best=score;threat={p,v}}
      }
      o.t-=dt
      if(threat){
        const {p,v}=threat
        if(!o.scared)call(o,now,true)
        o.scared=true;o.t=.75
        o.a=Math.atan2(p.c,-p.s)+(v<0?Math.PI:0)
      }else if(o.t<=0){
        o.scared=false;o.t=1+Math.random()*2.5
        o.a=gap(o,{x:o.homeX,y:o.homeY})>5?Math.atan2(o.homeY-o.y,o.homeX-o.x):Math.random()*6.28
        if(Math.random()<.28)call(o,now,false)
      }
      const speed=o.scared?7:o.t<.65?0:.72
      o.phase+=dt*(o.scared?26:7)
      const u=o.x+Math.cos(o.a)*dt*speed,v=o.y+Math.sin(o.a)*dt*speed
      if((o.scared||f.contains(u,v))&&pedFree40(u,v,.28)){o.x=u;o.y=v}
      else o.a+=Math.PI
      // Last resort: clear the entire swept footprint, including long trailers.
      // Recheck every vehicle so a second car cannot pin a bird in the gap.
      o.hidden=false
      for(let pass=0;pass<6;pass++){
        let inside=false
        for(const p of cars){
          const dx=o.x-p.x,dy=o.y-p.y,long=dx*p.c+dy*p.s,side=dy*p.c-dx*p.s
          if(long< -p.l-p.travel||long>p.l||Math.abs(side)>p.w)continue
          const push=(side<0?-1:1)*(p.w+.5)-side
          o.x-=p.s*push;o.y+=p.c*push;inside=true;o.scared=true;o.t=.8
        }
        if(!inside)break
        if(pass===5){o.x=o.homeX;o.y=o.homeY;o.hidden=true}
      }
    }
  }
  function paint(){
    for(const {items,hens} of sites){
      for(const q of items){
        if(q.vehicle||Math.abs(q.x-x)>165||Math.abs(q.y-y)>165)continue
        g.save();g.translate(q.x,q.y);g.rotate(q.a)
        const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
        if(q.kind==='silo'||q.kind==='feed'){
          const r=q.radius-.3
          disc(1.2,1.8,r,'#221b1666')
          disc(.3,.55,r+.1,'#515752')
          disc(0,0,r+.12,'#414640')
          for(let i=0;i<16;i++){
            g.beginPath();g.moveTo(0,0);g.arc(0,0,r,i*Math.PI/8,(i+1)*Math.PI/8)
            g.fillStyle='hsl(160 6% '+(68+19*Math.sin(i*.393+3.4))+'%)';g.fill()
            g.strokeStyle='#47544e70';g.lineWidth=.055;g.stroke()
          }
          disc(0,0,.42,'#424a48');disc(-.07,-.09,.34,q.kind==='feed'?'#417754':'#d6dbd3')
          for(let j=0;j<5;j++)box(.48+j*.22,-.23,.09,.46,'#374341')
        }else if(q.kind==='hay'){
          for(const j of [-.9,.9])for(const i of [-1,1])bale(i,j)
        }else if(q.kind==='trailer'){
          box(-2,-1,5,2.4,'#352e2466');box(2,-.12,1,.24,'#683c26')
          for(const s of [-1,1])for(const j of [-1,.1])box(j-.4,s*1.1-.23,.88,.46,'#242325')
          box(-2.3,-1.1,4.6,2.2,'#3b5231');box(-2.15,-.94,4.3,1.88,'#78944c')
          box(-2,-.77,4,1.54,'#ac8043')
          for(let i=-2;i<2.1;i+=.8)for(const s of [-1,1])box(i,s*.99-.12,.12,.24,'#b1be78')
        }else if(q.kind==='gate'){
          for(const s of [-1,1]){
            for(const k of [-.15,.15])box(s<0?-4.2:1.75,k,2.45,.12,'#83603b')
            for(const k of [1.75,3,4.2])box(s*k-.14,-.16,.28,.42,'#513722')
            box(s*1.75,-1.6,.13,1.6,'#adada0')
            for(let i=0;i<5;i++)box(s*1.75-.06,-i*.34,.26,.1,'#5c655c')
          }
        }else{
          box(-1,-.77,2.2,1.8,'#513a26')
          for(let i=0;i<7;i++)box(-1,-.83+i*.24,2,.19,i%2?'#ca955e':'#dfb680')
          for(const s of [-1,1])box(s*.7,-.85,.08,1.7,'#70513b')
        }
        g.restore()
      }
      for(const o of hens){
        if(o.hidden)continue
        g.save();g.translate(o.x,o.y);g.rotate(o.a)
        g.scale(1.18,1.18)
        pedOval40(.07,.08,.42,.24,'#21150666')
        for(const s of [-1,1]){
          pedOval40(-.26,s*.07,.17,.07,'#593021',s*.35)
          pedOval40(.06+s*.09*Math.sin(o.phase),s*.13,.12,.036,'#eaa740')
        }
        pedOval40(0,0,.29,.21,o.coat)
        for(const s of [-1,1])pedOval40(-.04,s*.17,.19,.09,'#f3dbad',o.scared?s*Math.sin(o.phase):.18*s)
        pedOval40(.39,0,.105,.05,'#ffc237')
        pedOval40(.26,0,.147,.13,o.coat)
        pedOval40(.26,0,.105,.058,'#d72c19')
        for(const s of [-1,1])disc(.31,.09*s,.028,'#241609')
        g.restore()
      }
    }
  }
  function parkedNear(X,Y,r,out){
    for(const p of parked)if(!moved74.has(p)&&Math.abs(X-p.x)<r&&Math.abs(Y-p.y)<r)out.push(p)
  }
  function hit(o){
    const local=obstacles.get((o.x>>5)*65536+(o.y>>5))
    if(!local)return
    for(const q of local){
      if(Math.abs(q.x-o.x)>o.L+5||Math.abs(q.y-o.y)>o.L+5)continue
      const h=overlap24(o,q)
      if(h)return [-h.i,-h.j]
    }
  }
  return {prepare,ground,roof,step,paint,parkedNear,hit,get sites(){return sites}}
})()
