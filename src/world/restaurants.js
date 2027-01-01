// A restaurant uses one exposed ground-floor wall of the active footprint.
// Terrace pieces are deliberately kept out of the solid vehicle grids.
const restaurants=(()=>{
  const styles=[
    {cloth:'#902c3b',stripe:'#f2dfb6',trim:'#53232c',wood:'#915637',shade:'#eddbb6'},
    {cloth:'#343e41',stripe:'#465155',trim:'#20292c',wood:'#b49471',shade:'#667878'},
    {cloth:'#28584c',stripe:'#e8dfbf',trim:'#193d36',wood:'#814a2b',shade:'#b04b35'}
  ]
  let sites=()=>[],fronts=new Map()
  const broken=new Map()
  function load(rows){
    sites=index(rows)
    fronts.clear()
  }
  function locate(site){
    const [X,Y,name,uid,id]=site.q
    let p=active40.get(uid)
    if(!p){
      let best=site.postal?9:3
      for(const b of nearBuildings(130)){
        const d=inside(b,X,Y)?0:gap40(b,X,Y)
        if(d<best){best=d;p=b}
      }
    }
    if(!p)return
    if(site.layout?.p===p)return site.layout
    if(site.skipped===p)return
    const roads=nearRoads(140).filter(r=>!r.lowerT&&!r.bridgeR&&!r.hiddenQ)
    let face,mid,best=Infinity
    for(const f of facades28(p)){
      const len=f.hi-f.lo
      if(f.base||len<2.8)continue
      const m=(f.lo+f.hi)/2,u=f.u+m*f.c,v=f.v+m*f.s
      if(!free28(u+f.nx*.8,v+f.ny*.8,.56))continue
      let score=30
      for(const r of roads){
        if(u<r.l17-32||u>r.r17+32||v<r.t17-32||v>r.b17+32)continue
        const d=gap40(r.p,u,v)
        if(d<32&&gap40(r.p,u+f.nx,v+f.ny)<d-.45)score=Math.min(score,d-r.w/2)
      }
      score+=Math.hypot(u-X,v-Y)*.34-Math.min(11,len)*.58
      if(score<best){face=f;mid=m;best=score}
    }
    if(!face){site.skipped=p;return}
    const {c,s,nx,ny}=face
    const at=(d,b)=>[face.u+(mid+d)*c+b*nx,face.v+(mid+d)*s+b*ny]
    const half=Math.min(6,(face.hi-face.lo)/2-.12),angle=Math.atan2(s,c)
    if(site.postal)return site.layout={p,face,mid,half,at,angle,dedicated:site.dedicated,id}
    const style=styles[Math.floor(rnd(id)*styles.length)]
    const items=[],tables=[]
    function clear(d,b,r){
      const [u,v]=at(d,b)
      return roadClear28(u,v,r+.24)&&free28(u,v,1.7*r)&&!stream99.parkingAt(u,v)&&
        !nearPaving40(130).some(f=>f.w&&gap40(f.p,u,v)<r+f.w/2+.1)&&
        !parkedNear74(u,v,5).some(o=>pedPointInCar40(u,v,o,r))
    }
    function add(kind,d,b,r,turn=0){
      const [u,v]=at(d,b)
      const item={kind,u,v,r,a:angle+turn,key:id+'/'+kind+'/'+d+'/'+b}
      items.push(item)
      return item
    }
    for(const side of [-1,1]){
      const end=side*(half-.38)
      for(let d=2.1;d+1.04<=half;d+=2.68){
        const m=d*side
        const b=[2.5,1.68].find(b=>[-.76,0,.76].every(k=>clear(m+k,b,.5))&&clear(m,b-.68,.4)&&clear(m,b+.68,.4))
        if(!b)continue
        const table=add('table',m,b,.48)
        table.service=at(m-side*1.12,b-.52)
        table.seats=[add('chair',m-.77,b,.29),add('chair',m+.77,b,.29,Math.PI)]
        table.seats.forEach(o=>o.look={...parkLook69(),umbrella:false,backpack:false})
        if(tables.length%2===0&&b>2&&clear(m,b,1.05))table.parasol=add('parasol',m,b,.19)
        tables.push(table)
      }
      const [u,v]=at(end,1.66)
      if(Math.abs(end)>1.6&&clear(end,1.66,.35)&&items.every(o=>Math.hypot(o.u-u,o.v-v)>o.r+.4))add('planter',end,1.66,.34)
    }
    if(half>2.3&&clear(1.04,1.52,.3)){
      const [u,v]=at(1.04,1.52)
      if(items.every(o=>Math.hypot(o.u-u,o.v-v)>o.r+.32))add('menu',1.04,1.52,.29)
    }
    const waiter={...parkLook69(),shirt:'#eee6d4',pants:'#252b2a',hat:false,umbrella:false,backpack:false,dress:false}
    return site.layout={p,face,mid,half,at,angle,style,name,id,items,tables,waiter}
  }
  function nearby(radius,fn){
    for(const site of sites(radius+50)){
      const [u,v]=site.q
      if(Math.abs(u-x)>radius+50||Math.abs(v-y)>radius+50)continue
      const r=locate(site)
      if(r)fn(r)
    }
  }
  function impact(now){
    if(bench||vx*vx+vy*vy<.16)return
    nearby(16,r=>{
      for(const o of r.items){
        if(broken.has(o.key)||!pedPointInCar40(o.u,o.v,impactPart,o.r))continue
        broken.set(o.key,{now,a:Math.atan2(vy,vx),d:Math.min(4,.48+Math.hypot(vx,vy)*.17)})
        if(broken.size>512)broken.delete(broken.keys().next().value)
        if(now-(r.alarm??-Infinity)>12000)r.alarm=now
      }
    })
  }
  function fragments(o,hit,now,style){
    const t=Math.min(1,(now-hit.now)/630),dist=hit.d*t*(2-t)
    g.save();g.translate(o.u,o.v);g.rotate(hit.a)
    for(let i=0;i<7;i++){
      const n=rnd(o.u+i)
      g.save();g.translate(dist*(.35+n),dist*(rnd(o.v+i)-.5)*.8-Math.sin(t*Math.PI)*.34)
      g.rotate(t*(i+1)*1.8)
      g.fillStyle=i%3===0?'#423632':o.kind==='parasol'?style.shade:o.kind==='planter'?'#598239':style.wood
      g.fillRect(-.14,-.045,.16+n*.22,.08+n*.04);g.restore()
    }
    g.restore()
  }
  function box(color,u,v,w,h){
    g.fillStyle=color;g.fillRect(u,v,w,h)
  }
  function furniture(o,style,open){
    g.save();g.translate(o.u,o.v);g.rotate(o.a)
    const {wood,trim,shade}=style
    disc(.14,.16,o.r,'#151c2459')
    if(o.kind==='table'){
      disc(0,0,.49,'#43372e');disc(0,0,.455,wood)
      for(let i=-2;i<=2;i++){
        const d=Math.sqrt(.2-i*i*.021)
        line(-d,i*.145,d,i*.145,'#3f291a77',.016)
      }
      if(open)for(const s of [-1,1]){
        disc(s*.28,0,.124,'#eee7cf');disc(s*.28,0,.084,'#c7bfad')
        disc(s*.16,s*.24,.053,'#dae9e4');disc(s*.16,s*.24,.032,'#852f36')
        line(s*.32,.16,s*.21,.16,'#eef5ef',.022)
      }
    }else if(o.kind==='chair'){
      box(trim,-.22,-.23,.43,.46)
      for(let i=-1;i<=1;i++)box(wood,i*.117-.046,-.2,.095,.4)
      box('#392c23',-.27,-.245,.085,.49);box(wood,-.265,-.24,.05,.48)
    }else if(o.kind==='planter'){
      box('#593b2d',-.36,-.265,.72,.53);box('#b7734e',-.34,-.25,.68,.44)
      for(let i=0;i<3;i++){
        const u=(i-1)*.21
        disc(u,0,.193,'#264e32');disc(u-.04,-.045,.148,'#638744')
        for(let j=0;j<4;j++)disc(u+.11*Math.cos(j*2),.12*Math.sin(j*2),.044,j%2?'#fce5b5':style.cloth)
      }
    }else if(o.kind==='menu'){
      box(wood,-.27,-.22,.54,.44);box('#243632',-.227,-.18,.454,.36)
      for(let i=0;i<4;i++)box('#eee5ca',-.16,-.13+i*.076,i===0?.31:.21,.021)
    }else if(open){
      disc(.35,.34,1.12,'#191d235c')
      for(let i=0;i<10;i++){
        g.rotate(Math.PI/5)
        g.beginPath();g.moveTo(0,0);g.lineTo(1.13,0);g.lineTo(.914,.664);g.closePath()
        g.fillStyle=shade;g.fill()
        g.fillStyle=i%2?'#ffffff24':'#24140922';g.fill()
        line(0,0,1.13,0,'#fff6d945',.018)
      }
      disc(0,0,.078,trim)
    }else{
      disc(0,0,.155,shade);disc(0,0,.063,trim)
    }
    g.restore()
  }
  function approaching(o){
    const dx=o.u-player.x,dy=o.v-player.y,speed=Math.hypot(vx,vy)
    const forward=(dx*vx+dy*vy)/speed
    return forward>0&&forward<player.L/2+speed*1.35&&Math.abs(dx*vy-dy*vx)<speed*(player.B/2+.8)
  }
  function draw(w,h,z,now){
    fronts.clear()
    if(bench)return
    nearby(Math.hypot(w,h)/(2*z),r=>{
      if(fronts.has(r.p))return
      fronts.set(r.p,r)
      const {style,at}=r
      const time=weather40.minutes/60
      const open=time>=10&&time<23&&weatherRain25<.14
      const guests=open&&(time>=11.5&&time<14.5||time>=18&&time<22)
      const [doorX,doorY]=at(0,.35)
      if(!onFoot&&!pilot&&!air20&&!deck19&&Math.hypot(vx,vy)>1.3&&
         now-(r.alarm??-Infinity)>12000&&r.items.some(approaching))r.alarm=now
      const escape=(now-(r.alarm??-Infinity))/1100
      for(const o of r.items){
        const hit=broken.get(o.key)
        if(hit)fragments(o,hit,now,style)
        else if(o.kind!=='parasol')furniture(o,style,open)
      }
      // Anyone already leaving keeps running even if their seat breaks.
      const lost=o=>(broken.get(o.key)?.now??Infinity)<(escape<1?r.alarm:now+1)
      for(const table of r.tables){
        if(!open||lost(table))continue
        for(const chair of table.seats){
          if(lost(chair)||!guests&&rnd(chair.u)>.29||escape>=1&&escape<12)continue
          const t=escape<1?escape:0
          pedDraw40({u:chair.u+(doorX-chair.u)*t,v:chair.v+(doorY-chair.v)*t,
            h:t?Math.atan2(doorY-chair.v,doorX-chair.u):chair.a,look:chair.look,state:t?'run':'sit',phase:now*.013})
        }
      }
      if(guests&&r.tables.length&&(escape<1||escape>12)){
        const t=(escape<1?r.alarm:now)/1000+Math.abs(r.id%31)
        const table=r.tables[Math.floor(t/16)%r.tables.length],phase=t%16
        if(phase<8&&!lost(table)){
          const [U,V]=table.service
          const d=Math.min(1,phase/3,(8-phase)/3)*(escape<1?1-escape:1)
          const u=doorX+(U-doorX)*d,v=doorY+(V-doorY)*d
          const back=phase>5||escape<1
          const h=back?Math.atan2(doorY-v,doorX-u):Math.atan2(table.v-v,table.u-u)
          pedDraw40({u,v,h,look:r.waiter,state:escape<1?'run':d<1?'walk':'idle',phase:now*.008})
        }
      }
      for(const table of r.tables)if(table.parasol&&!broken.has(table.parasol.key))furniture(table.parasol,style,open&&time<19)
      if(!depth)awning(r,Infinity)
    })
  }
  function windows(face,detail){
    const r=fronts.get(face.footprint)
    if(!r||face!==r.face)return
    const {mid,half,style}=r
    const lit=weather40.look.windows>.12&&weather40.minutes<1380&&weather40.minutes>540
    detail(mid-half,mid+half,0,2.77,style.trim)
    for(let i=-1;i<=1;i++){
      const l=i<0?-half+.12:i===0?-.63:.8,b=i>0?half-.12:i===0?.63:-.8
      if(b<=l)continue
      detail(mid+l,mid+b,i?.36:.1,2.36,lit?'#e4a957':'#54717b')
      detail(mid+l,mid+b,1.9,2.31,lit?'#ffe2a1':'#93b7bd')
      for(let j=l+1.3;j<b;j+=1.3)detail(mid+j-.04,mid+j+.04,.3,2.4,style.trim)
    }
    detail(mid+.46,mid+.53,.84,1.24,'#dfba78')
  }
  function awning(r,lens){
    const {half,style,face,name}=r,[u,v]=r.at(0,0),k=1+2.7/lens
    const {c,s,nx,ny}=face
    g.save()
    g.transform(c*k,s*k,nx*k,ny*k,u+(u-x)*2.7/lens,v+(v-y)*2.7/lens)
    box(style.trim,-half,0,2*half,1.31)
    const count=Math.ceil(2*half/.36),width=2*half/count
    for(let i=0;i<count;i++){
      const m=-half+i*width,color=i%2?style.stripe:style.cloth
      box(color,m,.05,width+.005,1.05)
      box(color,m,1.15,width-.008,.19)
    }
    box('#26190944',-half,.05,2*half,.14)
    box('#fff4d73b',-half,.97,2*half,.095)
    g.translate(0,.63)
    if(c*ny-s*nx<0)g.scale(-1,1)
    const span=Math.min(2*half-.26,Math.max(2.4,name.length*.32+.74))
    box(style.trim,-span/2,-.33,span,.66)
    g.strokeStyle='#d3b77b';g.lineWidth=.024;g.strokeRect(-span/2+.055,-.27,span-.11,.54)
    g.font='bold 40px Georgia';g.fillStyle='#ffedc5';g.textAlign='center';g.textBaseline='middle'
    g.scale(.01,.01);g.fillText(name,0,2,(span-.32)*100)
    g.restore()
  }
  return {load,draw,impact,locate,front:p=>fronts.get(p),windows,awning}
})()
