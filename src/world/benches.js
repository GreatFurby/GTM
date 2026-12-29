// Static OSM positions, session-local damage and pedestrian reservations.
const streetSeats=(()=>{
  const data=/*@data benches*/null,cells=new Map()
  const key=(i,j)=>i*65536+j
  for(const [x,y,heading,back] of data){
    const k=key(Math.floor(x/100),Math.floor(y/100))
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push({x,y,heading,back,L:1.9,B:.65,z:0})
  }
  let nearby=[],cx=Infinity,cy=Infinity,range=0
  function orient(b,roads){
    if(b.heading==null){
      let best=30
      b.heading=0
      for(const r of roads){
        if(r.l17>b.x+30||r.r17<b.x-30||r.t17>b.y+30||r.b17<b.y-30)continue
        for(let i=1;i<r.p.length;i++){
          const [u,v]=r.p[i-1],dx=r.p[i][0]-u,dy=r.p[i][1]-v
          const t=Math.max(0,Math.min(1,((b.x-u)*dx+(b.y-v)*dy)/(dx*dx+dy*dy||1)))
          const d=Math.hypot(u+t*dx-b.x,v+t*dy-b.y)
          if(d<best){
            best=d;b.heading=Math.atan2(dy,dx)+((b.x-u)*dy-(b.y-v)*dx>0?1:-1)*Math.PI/2
          }
        }
      }
    }
    b.a=b.heading-Math.PI/2
  }
  function step(w,h,z,now){
    const r=Math.hypot(w,h)/(2*z)+10
    if(Math.hypot(cx-x,cy-y)>32||r>range-32){
      cx=x;cy=y;range=r+48;nearby=[]
      let roads
      for(let i=Math.floor((x-range)/100);i<=Math.floor((x+range)/100);i++)
        for(let j=Math.floor((y-range)/100);j<=Math.floor((y+range)/100);j++)
          for(const b of cells.get(key(i,j))||[])if(stream99.has(b.x,b.y)){
            if(b.a==null)orient(b,roads??=nearRoads(range+140))
            nearby.push(b)
          }
    }
    const cars=onFoot||pilot||railTraffic.driver||air20||sink||player.m.spider?cars24:[player,...cars24]
    for(const b of nearby){
      if(b.broken)continue
      for(const c of cars){
        if(Math.abs(c.z)>1.3||Math.abs(c.speed)<1.5||Math.abs(b.x-c.x)>c.L+10||Math.abs(b.y-c.y)>c.L+10||!contact24(c,b))continue
        b.broken=now
        effects25(b.x,b.y,Math.abs(c.speed),'wood')
        if(c===player){vx*=.86;vy*=.86}
        else c.speed*=.86
        break
      }
    }
  }
  function paint(w,h,z,now){
    for(const b of nearby){
      if(Math.abs(b.x-x)>w/(2*z)+2||Math.abs(b.y-y)>h/(2*z)+2)continue
      g.save();g.translate(b.x,b.y);g.rotate(b.a)
      if(b.broken){
        const t=Math.min(1,(now-b.broken)/450)
        for(let i=0;i<9;i++){
          g.save();g.translate(Math.sin(i*54)*(.6+t),Math.cos(i*13)*t)
          g.rotate(i*2.7*t);g.fillStyle=i%3?'#ac7643':'#384039';g.fillRect(-.29,-.06,.58,.12);g.restore()
        }
      }else{
        g.fillStyle='#111b2380';g.fillRect(-.8,-.17,1.98,.83)
        g.fillStyle='#31291e';g.fillRect(-.95,-.32,1.9,.64)
        for(let i=0;i<4;i++){
          g.fillStyle=i%2?'#b47842':'#d99b58';g.fillRect(-.93,-.3+i*.155,1.86,.122)
        }
        if(b.back){g.fillStyle='#8c542d';g.fillRect(-.97,-.43,1.94,.18);g.fillStyle='#f2be7e';g.fillRect(-.97,-.43,1.94,.06)}
        for(const s of [-1,1]){
          g.fillStyle='#27373b';g.fillRect(s*.78-.05,-.36,.1,.7)
          g.fillStyle='#a3afad';g.fillRect(s*.78-.04,-.34,.04,.62)
        }
      }
      g.restore()
    }
  }
  return {step,paint,get nearby(){return nearby}}
})()
