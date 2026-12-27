// Distant scenery comes from already indexed regional packs, never the detailed
// street raster. Each cache entry covers one 500 m square at a fixed resolution.
const skyTerrain=(()=>{
  const cache=new Map(),palettes=['#b5af63','#a1ad58','#89a254','#c3aa64','#90a94d','#748e44','#b2b575']
  let pixels=0
  // Two scales of subtle grain keep broad fields readable between zoom levels.
  const grain=document.createElement('canvas')
  grain.width=grain.height=128
  const brush=grain.getContext('2d'),noise=brush.createImageData(128,128)
  let seed=173
  for(let i=0;i<noise.data.length;i+=4){
    seed=Math.imul(seed,1664525)+1013904223|0
    noise.data[i]=noise.data[i+1]=noise.data[i+2]=seed<0?255:0
    noise.data[i+3]=(seed>>>24)&31
  }
  brush.putImageData(noise,0,0)
  function bake(i,j,pack,tile,size){
    const c=document.createElement('canvas'),q=c.getContext('2d')
    const X=i*500,Y=j*500,s=size/500,fine=size>300
    c.width=c.height=size
    q.setTransform(s,0,0,s,-s*X,-s*Y)
    q.fillStyle='#809750';q.fillRect(X,Y,500,500)
    const here=f=>(f.r17??f.r)>=X-12&&(f.l17??f.l)<=X+512&&(f.b17??f.b)>=Y-12&&(f.t17??f.t)<=Y+512
    function path(p){
      q.beginPath()
      for(const [x,y] of p)q.lineTo(x,y)
    }
    function stroke(color,w){
      q.strokeStyle=color;q.lineWidth=w;q.stroke()
    }
    const rank=f=>f.color==='#537f91'?2:f.color==='#928c76'?0:1
    const area=f=>(f.r-f.l)*(f.b-f.t)
    for(const f of pack.land.filter(here).sort((a,b)=>rank(a)-rank(b)||area(b)-area(a))){
      const field=f.color==='#80954e'
      path(f.p)
      q.fillStyle=field?palettes[Math.abs(f.id)%palettes.length]:f.color
      q.fill('evenodd')
      if(field){
        stroke('#627942',fine?1.6:2.4)
        if(fine){
          q.save();q.clip('evenodd');q.beginPath()
          const k=(f.id%7-3)*.25
          for(let d=Math.floor((Y-Math.max(X*k,(X+500)*k))/7)*7;d<Y+500-Math.min(X*k,(X+500)*k);d+=7){
            q.moveTo(X,d+X*k);q.lineTo(X+500,d+(X+500)*k)
          }
          stroke('#4e492723',1.8);q.restore()
        }
      }
    }
    q.lineJoin=q.lineCap='round'
    for(const f of pack.channels)if(here(f)){path(f.p);stroke('#4d7989',Math.max(2,f.w))}
    for(const f of pack.tracksR)if(here(f)){path(f.p);stroke('#594e43',3)}
    for(const f of pack.ways)if(here(f)&&(!f.t.tunnel||f.t.tunnel==='no')){
      path(f.p)
      if(fine||f.level>=3)stroke('#c3bc98',f.w+3)
      stroke('#595d5b',f.w)
      if(fine&&f.level>=3)stroke('#dfce9e',.75)
    }
    for(const f of airports.fields){
      if(Math.hypot(X+250-f.x,Y+250-f.y)>3000)continue
      for(const apron of f.aprons){path(apron);q.fillStyle='#aa9e87';q.fill()}
      for(const t of f.taxi){path(t.p);stroke(f.small?'#829754':'#777771',t.w)}
      for(const r of f.runways){
        path([r.start,r.end]);q.lineCap='butt'
        stroke(r.grass?'#9aaa69':'#434649',r.width)
        if(fine&&!r.grass){
          q.save();q.translate(...r.start);q.rotate(r.a);q.fillStyle='#ede7d0'
          for(const side of [-1,1]){
            q.fillRect(0,side*(r.width/2-1),r.L,.7)
            for(const end of [0,1]){
              for(let i=0;i<6;i++)q.fillRect(end?r.L-34:6,side*(2.6+i*3)-.86,28,1.72)
              q.fillRect(end?r.L-332:290,side*11-2.7,42,5.4)
            }
          }
          q.restore()
        }
        q.setLineDash([18,16]);stroke('#f3eacc',fine?1.8:3);q.setLineDash([])
      }
    }
    for(const [id,p,type] of tile.b){
      if(!fine&&type===1)continue
      if(fine){q.save();q.translate(3,4);path(p);q.fillStyle='#1b2b325c';q.fill();q.restore()}
      path(p)
      q.fillStyle=type===2?'#b4b3ad':['#995f45','#745b51','#b67555','#645a55'][Math.abs(id)%4]
      q.fill()
      if(fine)stroke('#463f39',.65)
    }
    q.globalAlpha=.55;q.drawImage(grain,X,Y,500,500)
    if(fine){
      q.globalAlpha=.36
      for(let u=0;u<4;u++)for(let v=0;v<4;v++)q.drawImage(grain,X+u*125,Y+v*125,125,125)
    }
    return c
  }
  function draw(p,w,h,z){
    const a=p.alt,blend=clip24((a-85)/48,0,1)
    // Keep the entire rotated view within the loaded regional window.
    const diagonal=Math.hypot(w,h),scale=Math.max(diagonal/5300,1/(1/z+Math.max(0,a-125)*1.6/diagonal))
    const radius=diagonal/(2*scale)+45
    const size=a<650?640:192,items=[]
    for(let i=Math.floor((cam.x-radius)/500);i<=Math.floor((cam.x+radius)/500);i++)
      for(let j=Math.floor((cam.y-radius)/500);j<=Math.floor((cam.y+radius)/500);j++){
        const key=i+'_'+j,tile=stream99.tile(key)
        if(!tile)continue
        const dx=i*500+250-cam.x,dy=j*500+250-cam.y
        items.push({key,tile,i,j,d:dx*dx+dy*dy})
      }
    items.sort((a,b)=>a.d-b.d)
    const start=performance.now()
    g.save()
    g.translate(cam.x,cam.y);g.scale(scale/z,scale/z)
    g.globalAlpha=blend
    for(const {key,tile,i,j} of items){
      const id=key+'/'+size
      let image=cache.get(id)
      if(!image&&performance.now()-start<3){
        const pack=stream99.region.get(4*Math.floor(i/4)+'_'+4*Math.floor(j/4))
        image=bake(i,j,pack,tile,size)
        pixels+=size*size
      }
      if(image){
        cache.delete(id);cache.set(id,image)
      }else image=cache.get(key+'/'+(size===640?192:640))
      if(blend&&image)g.drawImage(image,i*500-cam.x,j*500-cam.y,500+.65/scale,500+.65/scale)
    }
    while(pixels>10500000){
      const key=cache.keys().next().value
      pixels-=cache.get(key).width**2;cache.delete(key)
    }
    if(blend){
      g.globalAlpha=blend*Math.min(.29,.045+a*.00008)
      g.fillStyle='#c3dcf1';g.fillRect(-radius,-radius,2*radius,2*radius)
    }
    g.restore()
  }
  return {draw}
})()
