const cropRows=(()=>{
  const resolution=24,pressed=new Map(),brushed=new Map(),edges=[],sprites=[]
  function leaves(index){
    if(sprites[index])return sprites[index]
    const q=document.createElement('canvas').getContext('2d')
    q.canvas.width=q.canvas.height=96
    q.translate(48,48)
    const flat=index>=3
    const shadow=q.createRadialGradient(2,4,0,2,4,47)
    shadow.addColorStop(0,flat?'#51462cff':'#192e1bb0')
    shadow.addColorStop(.55,flat?'#59502bed':'#1d381e80')
    shadow.addColorStop(1,'#243a1600')
    q.fillStyle=shadow;q.fillRect(-48,-48,96,96)
    const colors=flat?['#424f26','#657e34','#889c45']:['#365923','#548333','#85a642']
    for(let i=0;i<15;i++){
      q.save()
      const a=i*2.4+index*.8+rnd(i*7+index)*.46
      q.rotate(flat?Math.sin(a)*(.65+.2*(index-3)):a)
      const l=(flat?63:47)-Math.floor(i/5)*7-rnd(i+index)*5
      if(flat)q.translate(-30+rnd(i*21+index)*18,(rnd(i+index*31)-.5)*16)
      q.scale(l/40,(flat?.74:1.1)+rnd(i*3+index)*.42)
      q.beginPath();q.moveTo(0,0);q.bezierCurveTo(10,-11,28,-14,40,-2)
      q.bezierCurveTo(27,-2,22,17,0,0)
      q.fillStyle=colors[Math.floor(i/5)];q.fill()
      q.fillStyle='#132b2259';q.beginPath();q.moveTo(0,0)
      q.bezierCurveTo(16,-2,24,0,40,-2);q.bezierCurveTo(27,-2,22,17,0,0);q.fill()
      q.strokeStyle='#e2e88e61';q.lineWidth=1.4
      q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(16,-2,35,-2);q.stroke()
      q.restore()
    }
    return sprites[index]=q.canvas
  }
  // Tile and contact queries share the same 48 m repeat, including negative coordinates.
  function plant(i,j,id){
    const col=(i%32+32)%32,row=(j%55+55)%55
    const seed=rnd(col*97+row*11+id*173)
    return {
      m:(i+.5)*1.5+(seed-.5)*.19,
      n:(j+.5)*48/55+(rnd(seed*13)-.5)*.24,
      seed,size:.89+seed*.23,angle:(rnd(seed*53)-.5)*.82,
      image:leaves(Math.floor(seed*3))
    }
  }
  function crown(q,p){
    q.drawImage(p.image,-.86*p.size,-.68*p.size,1.72*p.size,1.36*p.size)
  }
  function texture(base,id){
    const surface=document.createElement('canvas'),S=48*resolution
    surface.width=surface.height=S
    const q=surface.getContext('2d')
    q.drawImage(base,0,0,S,S)
    q.scale(resolution,resolution)
    q.fillStyle=id===1?'#35592bd1':'#415c25d1'
    for(let i=0;i<32;i++)q.fillRect(i*1.5+.22,0,1.06,48)
    for(let i=-1;i<=32;i++)for(let j=-1;j<=55;j++){
      const p=plant(i,j,id)
      q.save();q.translate(p.m,p.n);q.rotate(p.angle);crown(q,p);q.restore()
    }
    return surface
  }
  function contact(f,roads,now){
    const {x:u,y:v,a,L,B}=player,c=Math.cos(a),s=Math.sin(a)
    const C=Math.cos(f.angle),S=Math.sin(f.angle),m=u*C+v*S,n=v*C-u*S
    const radius=Math.hypot(L,B)/2+1.1,speed=Math.hypot(vx,vy)
    for(let i=Math.floor((m-radius)/1.5);i<=(m+radius)/1.5;i++){
      for(let j=Math.floor((n-radius)*55/48);j<=(n+radius)*55/48;j++){
        const p=plant(i,j,f.id)
        const X=p.m*C-p.n*S,Y=p.m*S+p.n*C,dx=X-u,dy=Y-v
        const front=dx*c+dy*s,side=dy*c-dx*s
        const gap=Math.max(Math.abs(front)-L*.5,Math.abs(side)-B*.5)
        if(gap>.63)continue
        const key=Math.round(X*8)*1000000+Math.round(Y*8)
        if(pressed.has(key)||!inside(f.p,X,Y)||pavedTire13(X,Y,roads))continue
        let margin=false
        for(let l=0,k=f.p.length-1;l<f.p.length;k=l++){
          const [A,D]=f.p[k],[E,F]=f.p[l]
          if(!f.p.breaksO?.has(l)&&onStroke13(X-A,Y-D,E-A,F-D,2.1)){margin=true;break}
        }
        if(margin)continue
        p.X=X;p.Y=Y;p.angle+=f.angle;p.now=now
        if(gap<-.04&&speed>.18){
          brushed.delete(key)
          p.kick=Math.min(1,speed/12)
          p.direction=Math.atan2(vy,vx)+(p.seed-.5)*.51
          pressed.set(key,p)
          if(pressed.size>4096)pressed.delete(pressed.keys().next().value)
        }else if(gap>=-.12){
          p.bend=Math.min(1,(.63-gap)*1.6)
          p.side=Math.sign(side)||1
          p.heading=a
          p.speed=Math.min(1,speed/5)
          brushed.set(key,p)
        }
      }
    }
  }
  function ground(fields,roads,now,w,h,z,active){
    edges.length=0
    if(bench)return
    if(active&&!bankT){
      for(const f of fields){
        if((f.id===1||f.id===3)&&bounds13(f,player.x,player.y)&&inside(f.p,player.x,player.y)){
          if(!pavedTire13(player.x,player.y,roads))contact(f,roads,now)
          break
        }
      }
    }
    const rx=w/(2*z)+1,ry=h/(2*z)+1
    for(const p of pressed.values()){
      if(Math.abs(p.X-x)>rx||Math.abs(p.Y-y)>ry)continue
      g.save();g.translate(p.X,p.Y);g.rotate(p.direction)
      g.drawImage(leaves(3+Math.floor(p.seed*3)),-1,-.77,2,1.54)
      const flight=(now-p.now)/480
      if(flight<1&&p.kick>.15){
        g.globalAlpha*=1-flight
        for(const side of [-1,1]){
          const lift=Math.sin(flight*Math.PI)*p.kick
          g.fillStyle=side>0?'#9cb453':'#75973b'
          g.beginPath()
          g.ellipse(flight*p.kick,side*(.4+flight*p.kick*(1.3+p.seed)),.08+.07*lift,.042,side*flight*9+p.seed,0,7)
          g.fill()
        }
      }
      g.restore()
      const t=(now-p.now)/190
      if(t<1&&active){
        const dx=p.X-player.x,dy=p.Y-player.y,c=Math.cos(player.a),s=Math.sin(player.a)
        const gap=Math.max(Math.abs(dx*c+dy*s)-player.L/2,Math.abs(dy*c-dx*s)-player.B/2)
        if(gap>-.36)edges.push({p,angle:p.direction,t,alpha:(1-t)*Math.min(1,1+gap/.36)})
      }
    }
    for(const [key,p] of brushed){
      const age=(now-p.now)/650
      if(age>=1){brushed.delete(key);continue}
      const wave=Math.cos(age*10)*(1-age)**2
      const bend=p.bend*p.side*wave
      const rustle=Math.sin(now*.025+p.seed*7)*p.speed*.16
      edges.push({p,angle:p.angle+bend*(.44+rustle),bend,alpha:(1-age)*Math.min(1,p.bend*3)})
    }
  }
  function foreground(){
    for(const {p,angle,bend=0,t=0,alpha} of edges){
      g.save();g.translate(p.X,p.Y)
      if(bend)g.translate(-Math.sin(p.heading)*bend*.18,Math.cos(p.heading)*bend*.18)
      g.rotate(angle);g.scale(1+t*.3,1-t*.58);g.globalAlpha*=alpha
      crown(g,p);g.restore()
    }
  }
  return {resolution,texture,ground,foreground}
})()
