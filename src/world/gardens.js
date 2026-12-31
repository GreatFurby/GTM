// Fixed surfaces go into the land tiles. Each movable item belongs to just
// one 100 m cell even where the garden spans several cached tiles.
const gardens16=(()=>{
  const moved=new Map(),spray=[]
  function plan(h){
    if(h.garden)return h.garden
    const {U,V,cs,sn,fx,fy,shape,seed,rear,w}=h
    const n=-rear-8,items=[],edge=(seed<.5?1:-1)*(Math.min(w,5)-.55)
    function add(kind,m,b,r,t){
      const u=U+cs*m+fx*b,v=V+sn*m+fy*b
      if(kind==='shrub')items.push({kind,u,v,r,t})
      else items.push({kind,u,v,key:U+','+V+':'+kind,cs,sn,fx,fy})
    }
    const fits=(a,b)=>[-a,a].every(m=>[n-b,n+b].every(v=>inside(shape,m,v)))
    let feature
    if(seed>.9&&fits(2.45,4))feature='pool'
    else if(seed>.77&&fits(2.2,2.2))feature='trampoline'
    else if(seed>.56&&fits(2,2.2))feature='beds'
    if(feature&&feature!=='beds')add(feature,0,n)
    for(let i=0;i<6;i++){
      const t=rnd(U+V*3+i*37),m=edge+(t-.5)*.23,b=-rear-.94-i*.74,r=.4+.16*rnd(t*71)
      if(![-r,r].every(d=>inside(shape,m+d,b)&&inside(shape,m,b+d)))continue
      if(feature==='pool'&&Math.abs(m)<2.2+r&&b<n+3.8+r)continue
      add('shrub',m,b,r,t)
    }
    return h.garden={items,feature,n,edge}
  }
  function collect(h,i,j,out){
    for(const p of plan(h).items)if(Math.floor(p.u/100)===i&&Math.floor(p.v/100)===j)out.push(p)
  }
  function ground(q,h){
    const {feature,n,edge,items}=plan(h),{seed,rear}=h
    const rect=(color,x,y,w,b)=>{q.fillStyle=color;q.fillRect(x,y,w,b)}
    const width=3.1+seed*2.7,top=-rear-3,cols=Math.round(width/.68),tile=width/cols
    rect('#76695b',-width/2-.1,top-.1,width+.2,5.1)
    rect('#b5aa98',-width/2-.07,top-.07,width+.14,5.07)
    rect('#867d71',-width/2,top,width,5)
    const shades=seed>.62?['#ba8060','#c68e6d','#bd886a']:['#c6bca9','#cfc6b6','#c9c0af']
    for(let i=0;i<cols;i++)for(let j=0;j<8;j++){
      const m=-width/2+i*tile,b=top+j*.625
      rect(shades[Math.floor(rnd(h.U+i*17+j)*3)],m+.014,b+.014,tile-.028,.597)
      rect('#fff8e336',m+.014,b+.014,tile-.028,.035)
    }
    for(const p of items)if(p.kind==='shrub'){
      const b=(p.u-h.U)*h.fx+(p.v-h.V)*h.fy
      rect('#614831',edge-.38,b-.38,.76,.76)
      rect('#39271877',edge-.32,b-.38,.64,.76)
    }
    q.save();q.translate(0,n)
    if(feature==='beds'){
      for(let i=0;i<4;i++){
        const m=i*.92-1.78
        rect('#34231969',m+.09,-1.89,.84,4)
        rect('#a7784e',m,-2,.84,4)
        rect('#573a29',m+.064,-1.93,.712,3.86)
        rect('#d9ab76',m,-2,.045,4)
        for(let j=0;j<7;j++){
          const b=j*.54-1.63,k=m+.42+.07*Math.sin(i+j*3)
          rect('#2f2418aa',k-.2,b-.15,.47,.42)
          for(let l=0;l<6;l++){
            const a=l*2.4+j
            q.fillStyle=(i+j)%3?['#3d5928','#557335','#829a45'][l>>1]:['#344d36','#507342','#769753'][l>>1]
            q.beginPath();q.ellipse(k+.112*Math.cos(a),b+.112*Math.sin(a),.16,.086,a,0,7);q.fill()
          }
        }
      }
    }else if(feature==='pool'){
      rect('#827e6f',-2.23,-3.83,4.46,7.66)
      rect('#e2d7bc',-2.2,-3.8,4.4,7.6)
      for(let i=1;i<12;i++)rect('#a39988',-2.2,-3.8+i*7.6/12,4.4,.022)
      for(let i=1;i<7;i++)rect('#a39988',-2.2+i*4.4/7,-3.8,.022,7.6)
      rect('#1a6977',-1.9,-3.5,3.8,7)
      const water=q.createLinearGradient(-1.8,-3.4,1.8,3.4)
      water.addColorStop(0,'#1d8199');water.addColorStop(.58,'#36b4c3');water.addColorStop(1,'#83d8ce')
      rect(water,-1.8,-3.39,3.65,6.83)
      for(let i=0;i<3;i++)rect('#c4ffff55',-1.8,2.4+i*.35,3.65,.31)
      q.strokeStyle='#e2ffff55';q.lineWidth=.024
      for(let i=0;i<55;i++){
        const m=rnd(i*17)*3-1.55,b=rnd(i+43)*6.45-3.23
        q.beginPath();q.moveTo(m,b);q.quadraticCurveTo(m+.16,b-.09,m+.34,b+.01);q.stroke()
      }
      for(let i=0;i<4;i++)rect('#d4e5e3',-.38,-3.31+i*.18,.76,.045)
      for(const s of [-1,1]){
        rect('#24445888',s*.38,-3.68,.105,1.03)
        rect('#e7efec',s*.38-.04,-3.72,.076,1)
      }
    }
    q.restore()
  }

  let mat
  function trampoline(u,v,a){
    if(!mat){
      mat=document.createElement('canvas');mat.width=mat.height=320
      const q=mat.getContext('2d')
      q.translate(160,160);q.scale(80,80)
      function ring(r,color,width){
        q.beginPath();q.arc(0,0,r,0,7);q.strokeStyle=color;q.lineWidth=width;q.stroke()
      }
      const mesh=q.createRadialGradient(-.36,-.5,.1,0,0,1.55)
      mesh.addColorStop(0,'#39444c');mesh.addColorStop(1,'#19242b')
      q.beginPath();q.arc(0,0,1.84,0,7);q.fillStyle=mesh;q.fill()
      ring(1.81,'#142d39',.16);ring(1.702,'#317c96',.294)
      ring(1.818,'#77b3bb',.031);ring(1.52,'#101d23',.075)
      q.setLineDash([.045,.032]);ring(1.45,'#9baca8',.018);q.setLineDash([])
      for(let i=0;i<24;i++){
        q.fillStyle='#15394b99';q.fillRect(1.56,0,.285,.025)
        if(i%4===0){
          q.fillStyle='#182a34';q.fillRect(1.69,-.074,.22,.148)
          q.fillStyle='#b8c5c6';q.fillRect(1.75,-.04,.095,.08)
        }
        q.rotate(Math.PI/12)
      }
      q.fillStyle='#cfa657';q.fillRect(-.14,-.024,.28,.048);q.fillRect(-.024,-.14,.048,.28)
    }
    const dx=.72*sunShadow28.x,dy=.72*sunShadow28.y
    disc(u+dx,v+dy,1.86,'#13232a52')
    const k=depth?.72/Math.max(65,innerWidth/(2*zoom)*1.25):0
    const X=u+(u-x)*k,Y=v+(v-y)*k
    for(let i=0;i<6;i++){
      const m=1.77*Math.cos(a+i*Math.PI/3),n=1.77*Math.sin(a+i*Math.PI/3)
      line(u+m,v+n,X+m,Y+n,'#526065',.116)
      line(u+m,v+n,X+m,Y+n,'#b3bfc0',.056)
    }
    g.save();g.translate(X,Y);g.rotate(a);g.drawImage(mat,-2,-2,4,4);g.restore()
  }
  const petals=['#fff1c8','#f59c79','#dc6176','#c7b5ee']
  function shrub(p,z){
    const {u,v,r,t}=p
    const H=r*1.35,k=depth?H/Math.max(65,innerWidth/(2*z)*1.25):0
    const X=u+(u-x)*k,Y=v+(v-y)*k
    canopy29.draw(u+H*sunShadow28.x,v+H*sunShadow28.y,r,canopy29.bush(t),true)
    shrubCrown69(X,Y,r,t,t*6)
    if(z<7)return
    for(let i=0;i<7;i++){
      const a=i*2.4+t*5,d=r*(.16+.085*i)
      const m=X+Math.cos(a)*d,n=Y+Math.sin(a)*d
      const color=petals[Math.floor(p.t*4)]
      disc(m,n,.045,color)
      if(z>24){disc(m-.04,n+.03,.031,color);disc(m+.04,n+.02,.029,color);disc(m,n,.016,'#fadb80')}
    }
  }
  function push(p,speed){
    const dx=p.u-impactPart.x,dy=p.v-impactPart.y,c=Math.cos(impactPart.a),s=Math.sin(impactPart.a)
    if(Math.hypot(Math.max(0,Math.abs(dx*c+dy*s)-impactPart.L/2),Math.max(0,Math.abs(dy*c-dx*s)-impactPart.B/2))>1.86)return
    if(dx*vx+dy*vy<=0)return
    if(!moved.has(p.key)){
      p={...p,a:0}
      moved.set(p.key,p)
      if(moved.size>128)moved.delete(moved.keys().next().value)
    }
    const scale=Math.min(13,speed*1.16+.65)/speed
    p.dx=vx*scale;p.dy=vy*scale;p.spin=(dx*vy-dy*vx)*scale*.09
  }
  function step(dt){
    for(const p of moved.values()){
      if(!p.dx&&!p.dy)continue
      const u=p.u+p.dx*dt,v=p.v+p.dy*dt
      if(wall24({x:u,y:v,a:0,L:3.72,B:3.72},blocks24.get((u>>6)*512+(v>>6))||[])){
        p.dx=p.dy=0;continue
      }
      p.u=u;p.v=v;p.a+=p.spin*dt
      const drag=Math.exp(-2.25*dt)
      p.dx*=drag;p.dy*=drag;p.spin*=drag
      if(Math.hypot(p.dx,p.dy)<.07)p.dx=p.dy=0
    }
  }
  function impact(now){
    const speed=Math.hypot(vx,vy)
    if(speed<.15)return
    const radius=impactPart.L/2+6
    for(const p of moved.values())push(p,speed)
    local17(radius,radius,tile=>{
      for(const p of tile.garden){
        const dx=impactPart.x-p.u,dy=impactPart.y-p.v
        if(Math.abs(dx)>radius||Math.abs(dy)>radius)continue
        if(p.kind==='shrub')collide(p,p.u,p.v,'shrub',p.r,now)
        else if(p.kind==='trampoline'){
          if(!moved.has(p.key))push(p,speed)
        }else if(speed>1&&now-(p.lastSplash??-Infinity)>120){
          // Start the wake at the leading wheels, including in reverse.
          const c=Math.cos(impactPart.a),s=Math.sin(impactPart.a)
          const lead=Math.sign(vx*c+vy*s)*impactPart.L*.32
          for(const side of [-1,1]){
            const lateral=side*impactPart.B*.46
            const u=dx+c*lead-s*lateral,v=dy+s*lead+c*lateral
            const m=u*p.cs+v*p.sn,n=u*p.fx+v*p.fy
            if(Math.abs(m)>1.8||Math.abs(n)>3.4)continue
            p.lastSplash=now
            spray.push({u:p.u,v:p.v,m,n,angle:Math.atan2(p.sn,p.cs),now})
          }
        }
      }
    })
  }
  function draw(w,h,z,now){
    const rx=w/(2*z)+5,ry=h/(2*z)+5
    local17(rx,ry,tile=>{
      for(const p of tile.garden){
        if(Math.abs(p.u-x)>rx||Math.abs(p.v-y)>ry)continue
        if(p.kind==='shrub'&&(bench||!debris.has(p)))shrub(p,z)
        if(p.kind==='trampoline'&&!moved.has(p.key))trampoline(p.u,p.v,0)
      }
    })
    for(const p of moved.values())if(Math.abs(p.u-x)<=rx&&Math.abs(p.v-y)<=ry)trampoline(p.u,p.v,p.a)
    for(let i=spray.length-1;i>=0;i--){
      const p=spray[i],t=(now-p.now)/740
      if(t>=1){spray.splice(i,1);continue}
      g.save();g.translate(p.u,p.v);g.rotate(p.angle)
      g.beginPath();g.rect(-1.8,-3.4,3.6,6.8);g.clip()
      g.globalAlpha*=1-t;g.strokeStyle='#e1ffffbc';g.lineWidth=.055
      g.beginPath();g.arc(p.m,-p.n,.45+t*1.62,0,7);g.stroke()
      for(let j=0;j<13;j++){
        const d=(.5+t*1.7)*(.68+rnd(j)*.52)
        disc(p.m+d*Math.cos(j*2.4),-p.n+d*Math.sin(j*2.4),.065,'#f4ffffcc')
      }
      g.restore()
    }
  }
  return {ground,collect,impact,step,draw}
})()
