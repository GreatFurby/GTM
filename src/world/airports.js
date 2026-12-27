// Airport surfaces are rasterised once per terrain tile. Dynamic lights use the same metre coordinates.
const airports=(()=>{
  const fields=/*@data airports*/null
  const cells=new Map(),textures=new Map(),lights=new Map()
  const key=(u,v)=>Math.floor(u/100)*65536+Math.floor(v/100)
  function add(map,q,l,t,r,b){
    for(let i=Math.floor(l/100);i<=Math.floor(r/100);i++)
      for(let j=Math.floor(t/100);j<=Math.floor(b/100);j++)put24(map,i*65536+j,q)
  }
  function bulb(x,y,color){put24(lights,key(x,y),{x,y,color})}
  function register(f,kind,p,w=0,ref=''){
    const a=p.map(q=>q[0]),b=p.map(q=>q[1]),m=w/2+3
    const q={f,kind,p,w,ref}
    add(cells,q,Math.min(...a)-m,Math.min(...b)-m,Math.max(...a)+m,Math.max(...b)+m)
    return q
  }
  for(const f of fields){
    f.small=['EBZU','EBMO'].includes(f.code)
    register(f,'grass',f.p)
    f.aprons=f.stands
    for(const p of f.aprons)register(f,'stand',p)
    for(const [u,v] of f.pads)register(f,'pad',[[u,v]],23)
    for(const t of f.taxi){
      register(f,'taxi',t.p,t.w,t.ref)
      if(!f.small)for(let i=1;i<t.p.length;i++){
        const [u,v]=t.p[i-1],dx=t.p[i][0]-u,dy=t.p[i][1]-v,L=Math.hypot(dx,dy)
        for(let d=0;d<L;d+=38)for(const s of [-1,1])
          bulb(u+(dx*d-s*dy*t.w*.51)/L,v+(dy*d+s*dx*t.w*.51)/L,'#409fff')
      }
    }
    for(const r of f.runways){
      const [u,v]=r.start,dx=r.end[0]-u,dy=r.end[1]-v
      r.L=Math.hypot(dx,dy);r.a=Math.atan2(dy,dx)
      r.at=(d,h=0)=>[u+(dx*d-dy*h)/r.L,v+(dy*d+dx*h)/r.L]
      register(f,'strip',[r.start,r.end],r.width).r=r
      if(!r.grass){
        for(let i=0;i<r.L;i+=45)for(const s of [-1,1])bulb(...r.at(i,s*(r.width/2+.5)),'#fff2cd')
        for(let i=-20;i<=20;i+=4){bulb(...r.at(1,i),'#58ff9b');bulb(...r.at(r.L-1,i),'#ff5341')}
        for(let d=30;d<=240;d+=30)for(const s of [-1,0,1])bulb(...r.at(-d,s*2),'#ffda88')
      }
    }
  }
  function onSurface(u,v,includeGrass=false){
    const list=cells.get(key(u,v))
    if(!list)return false
    for(const {kind,p,w,r,f} of list){
      if(kind==='grass')continue
      if(kind==='stand'){if(inside(p,u,v))return true;continue}
      if(kind==='pad'){if(Math.hypot(p[0][0]-u,p[0][1]-v)<11)return true;continue}
      if(!includeGrass&&(r?.grass||f.small))continue
      for(let i=1;i<p.length;i++){
        const [X,Y]=p[i-1],a=p[i][0]-X,b=p[i][1]-Y
        const d=((u-X)*a+(v-Y)*b)/(a*a+b*b||1)
        if(d>=0&&d<=1&&(u-X-a*d)**2+(v-Y-b*d)**2<(w*.5+(includeGrass?2:0))**2)return true
      }
    }
    return false
  }
  function texture(kind){
    if(textures.has(kind))return textures.get(kind)
    const tile=document.createElement('canvas');tile.width=tile.height=192
    const q=tile.getContext('2d'),im=q.createImageData(192,192)
    const rgb={strip:[66,69,72],taxi:[86,88,87],stand:[152,148,136],grass:[122,142,72],turf:[142,156,84]}[kind]
    const wave=Float32Array.from({length:192},(_,i)=>Math.sin(i*Math.PI/96))
    let state=4567
    for(let i=0;i<192*192;i++){
      const u=i%192,v=Math.floor(i/192)
      state=(Math.imul(state,1664525)+1013904223)>>>0
      const n=(state/4294967296-.5)*46+4*wave[(u+v)%192]+3*wave[(v*2+192+Math.floor(10*wave[u]))%192]+(kind==='turf'?6*wave[v]:0)
      for(let k=0;k<3;k++)im.data[4*i+k]=rgb[k]+n
      im.data[4*i+3]=255
    }
    q.putImageData(im,0,0)
    if(kind==='stand'){
      q.strokeStyle='#40392e62';q.lineWidth=.85;q.strokeRect(0,0,192,192)
      q.strokeStyle='#fff7d54a';q.strokeRect(1,1,190,190)
      for(let j=0;j<7;j++){
        q.fillStyle='#35302c12';q.beginPath();q.ellipse(rnd(j+1)*192,rnd(j+5)*192,7+j,4+j*.6,j,0,7);q.fill()
      }
    }
    const pattern=g.createPattern(tile,'repeat')
    pattern.setTransform(new DOMMatrix().scale(kind==='stand' ? .061 : .105))
    textures.set(kind,pattern);return pattern
  }
  function stroke(col,w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
  function label(name,u,v,size,color){
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
    g.font='900 '+size+'px Arial';g.fillText(name,u,v)
  }
  function runway(r){
    const [u,v]=r.start,h=r.width/2,L=r.L
    const mid=((x-u)*Math.cos(r.a)+(y-v)*Math.sin(r.a))
    g.translate(u,v);g.rotate(r.a)
    g.fillStyle=r.grass?'#887953':'#393936';g.fillRect(0,-h-.65,L,r.width+1.3)
    g.fillStyle=texture(r.grass?'turf':'strip');g.fillRect(0,-h,L,r.width)
    for(const s of [-1,1]){
      g.fillStyle='#eeeede';if(!r.grass)g.fillRect(0,s*(h-1)-.22,L,.44)
      for(let i=Math.max(0,Math.floor((mid-110)/30));i*30<Math.min(L,mid+110);i++){
        const d=i*30
        g.fillStyle='#e6e5d7';g.fillRect(d,s*(h-.45)-.32,.68,.64)
        if(r.grass)continue
        if(d>=90&&d<L-90&&s===1)g.fillRect(d,-.38,15,.76)
        for(let j=0;j<7;j++){
          g.fillStyle='rgba(16,14,12,'+(.03+.18*Math.max(0,1-Math.abs(Math.min(d,L-d)-380)/490))+')'
          g.fillRect(d,s*(2.1+j*.44+rnd(i*5+j)*.5),12+rnd(i+j)*18,.14+rnd(j)*.35)
        }
      }
    }
    for(let side=0;side<2;side++){
      const d=side?L-mid:mid
      if(d< -95||d>650)continue
      g.save();if(side){g.translate(L,0);g.rotate(Math.PI)}
      g.fillStyle='#f3f1df'
      if(!r.grass){
        for(const s of [-1,1])for(let i=0;i<6;i++)g.fillRect(6,s*(2.6+i*3)-.86,28,1.72)
        for(const s of [-1,1]){
          g.fillRect(290,s*11-2.7,42,5.4)
          for(const j of [150,450])for(let i=0;i<3;i++)g.fillRect(j,s*(8+i*2.7)-.75,22,1.5)
        }
      }
      g.translate(r.grass?15:57,0);g.rotate(Math.PI/2);g.scale(1,1.45)
      label(r.ref.split('/')[side],0,0,r.grass?7:15,'#eceee6')
      g.restore()
    }
  }
  function ground(){
    const list=cells.get(key(x,y))
    if(!list)return
    for(const q of list){
      g.save()
      const {p,w,f,kind}=q
      // The airport boundary includes public roads, parking and other mapped lots.
      if(kind==='grass'||kind==='strip'){g.restore();continue}
      else if(kind==='pad'){
        g.translate(...p[0]);disc(0,0,10.6,texture('stand'))
        g.beginPath();g.arc(0,0,8,0,7);stroke('#ebc649',.55);label('H',0,0,10,'#fffdec')
      }else if(kind==='taxi'){
        path(p);g.lineCap='round';g.lineJoin='round'
        stroke(f.small?'#88855b':'#605e53',w+1)
        stroke(texture(f.small?'turf':'taxi'),w)
      }else poly(p,texture(kind))
      g.restore()
    }
    // Continuous guidance through joins, underneath the runway markings.
    for(const q of list)if(q.kind==='taxi'&&!q.f.small){
      g.save();path(q.p);stroke('#332909',.49);stroke('#ffd24d',.29);g.restore()
    }
    for(const q of list)if(q.kind==='strip'){g.save();runway(q.r);g.restore()}
  }
  return {fields,onSurface,ground,lights,key,label}
})()
