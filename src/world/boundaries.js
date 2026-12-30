// Reuse textured sections instead of storing a full-resolution transparent
// canvas for every 100 m cell. All dimensions below are in world metres.
const boundaryArt17=(()=>{
  const foliage=new Image(),pieces=new WeakMap(),leaves=[]
  foliage.onload=()=>{
    // Sample the central crown of each strip and feather the joins.
    const h=foliage.naturalHeight/4
    for(let i=0;i<4;i++){
      const crown=sprite(384,160,q=>{
        q.drawImage(foliage,100+i*86,i*h,520,h,0,0,384,160)
        const fade=q.createLinearGradient(0,0,384,0)
        for(const [t,col] of [[0,'transparent'],[.11,'black'],[.89,'black'],[1,'transparent']])
          fade.addColorStop(t,col)
        q.globalCompositeOperation='destination-in'
        q.fillStyle=fade;q.fillRect(0,0,384,160)
      })
      leaves.push(levels(crown))
    }
    for(const tile of boundaries.values())tile.dirty=true
  }
  foliage.src='data:image/webp;base64,@@asset:hedges.webp@@'

  function sprite(w,h,paint){
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    paint(c.getContext('2d'))
    return c
  }
  function timber(seed){
    let state=seed
    const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
    return sprite(400,48,q=>{
      const tone=q.createLinearGradient(0,0,0,48)
      for(const [t,col] of [[0,'#422a1c'],[.07,'#e1ba86'],[.16,'#c7955f'],[.52,'#ae7545'],[.56,'#754426'],[.87,'#59331f'],[1,'#352219']])tone.addColorStop(t,col)
      q.fillStyle=tone;q.fillRect(0,0,400,48)
      // Long fibres sweep around a darker knot.
      const k=70+random()*260
      for(let j=0;j<68;j++){
        const y=random()*43+2,start=random()*520-200
        q.strokeStyle=j%3?'#3d1b0c40':'#ffedbd55'
        q.lineWidth=.4+random()*1.3;q.beginPath()
        for(let x=start;x<start+220;x+=4){
          const bend=Math.exp(-(((x-k)/28)**2))*Math.sign(y-16)*5
          q.lineTo(x,y+bend+Math.sin(x*.056+j)*.85)
        }
        q.stroke()
      }
      for(let i=3;i>0;i--){
        q.beginPath();q.ellipse(k,16,i*4,i*1.35,0,0,Math.PI*2)
        q.fillStyle=i===2?'#cc945f':'#5c311c';q.fill()
      }
      for(const x of [25,375]){
        q.fillStyle='#37251e';q.fillRect(x-6,1,13,46)
        q.fillStyle='#505355';q.fillRect(x-4,2,9,38)
        q.fillStyle='#a5aca6';q.fillRect(x-4,3,9,3)
        q.fillStyle='#202326';q.beginPath();q.arc(x,15,4,0,7);q.fill()
        q.fillStyle='#d2d3bb';q.beginPath();q.arc(x-1,14,2.4,0,7);q.fill()
      }
    })
  }
  function levels(full){
    const out=[full]
    for(let i=1;i<=4;i++){
      const prev=out[i-1],w=Math.ceil(prev.width/2),h=Math.ceil(prev.height/2)
      out.push(sprite(w,h,q=>{q.imageSmoothingQuality='high';q.drawImage(prev,0,0,w,h)}))
    }
    return out
  }
  const beams=[11,739,1201,2057].map(timber).map(levels)
  const posts=levels(sprite(72,76,q=>{
    q.lineJoin='round'
    q.fillStyle='#342319';q.fillRect(1,2,70,73)
    q.fillStyle='#694027';q.fillRect(4,4,64,68)
    q.fillStyle='#996039';q.fillRect(4,4,9,66)
    q.fillStyle='#37261d';q.fillRect(1,1,68,61)
    q.fillStyle='#f0ce99';q.fillRect(4,4,62,55)
    q.fillStyle='#92572c';q.fillRect(7,8,59,51)
    q.fillStyle='#cf9e68';q.fillRect(9,9,51,43)
    q.strokeStyle='#76482185';q.lineWidth=1.5
    for(let i=1;i<=5;i++){
      q.beginPath();q.ellipse(32,32,5*i,3.8*i,-.3,0,Math.PI*2);q.stroke()
    }
    q.strokeStyle='#58351d';q.beginPath();q.moveTo(10,12);q.lineTo(22,20);q.lineTo(20,23);q.lineTo(30,27);q.stroke()
  }))
  function section(q){
    let p=pieces.get(q)
    if(!p){
      // Orient the lit edge towards the same sun even on reversed paths.
      const flip=q.dx*.95-q.dy*.8<0
      const dx=flip?-q.dx:q.dx,dy=flip?-q.dy:q.dy
      const L=Math.hypot(dx,dy)||.001
      p={x:flip?q.u+q.dx:q.u,y:flip?q.v+q.dy:q.v,c:dx/L,s:dy/L,L,
         variant:Math.floor(rnd(q.u*7+q.v*13)*4)}
      pieces.set(q,p)
    }
    return p
  }
  function draw(sections,z=3){
    const level=z>=55?0:z>=28?1:z>=14?2:z>=7?3:4
    const post=posts[level]
    g.save()
    g.lineCap='round';g.strokeStyle='#101e2455'
    for(const hedge of [true,false]){
      g.beginPath();g.lineWidth=hedge?1.08:.23
      const a=hedge?.47:.75,b=hedge?.58:.89
      for(const q of sections)if(!!q.hedge===hedge){
        const {u,v,dx,dy}=q
        g.moveTo(u+a,v+b);g.lineTo(u+dx+a,v+dy+b)
        if(!hedge){g.moveTo(u,v);g.lineTo(u+a,v+b)}
      }
      g.stroke()
    }
    g.beginPath();g.strokeStyle='#234627';g.lineWidth=.96
    for(const q of sections)if(q.hedge){
      g.moveTo(q.u+.08,q.v+.1);g.lineTo(q.u+q.dx+.08,q.v+q.dy+.1)
    }
    g.stroke()
    for(const q of sections){
      const {x,y,c,s,L,variant}=section(q)
      g.save();g.transform(c,s,-s,c,x,y)
      if(q.hedge){
        if(leaves.length)g.drawImage(leaves[variant][level],-.38,-.83,L+.76,1.58)
      }else{
        g.drawImage(beams[variant][level],0,-.17,L,.38)
      }
      g.restore()
    }
    for(const q of sections)if(!q.hedge){
      g.drawImage(post,q.u-.24,q.v-.27,.48,.51)
      g.drawImage(post,q.u+q.dx-.24,q.v+q.dy-.27,.48,.51)
    }
    g.restore()
  }
  return {draw}
})()
