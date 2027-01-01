// Cars and trucks. Fleet hp remains horsepower. Condition and local panel crush
// travel with the individual car, including a parked or abandoned one.
const carBody=(()=>{
  const profiles=[
    // rear glass start, roof ends, windscreen end, height, end widths, roof width
    [-.86,-.57,.14,.53,1.48,.69,.52,.71], // compact
    [-.89,-.63,.13,.51,1.44,.78,.62,.74], // hatch
    [-.69,-.34,.12,.49,1.39,.76,.67,.72], // saloon
    [-.92,-.74,.11,.48,1.49,.83,.68,.77], // estate
    [-.90,-.68,.17,.50,1.76,.88,.79,.80], // SUV
    [-.76,-.38,.03,.40,1.19,.67,.48,.65], // coupe
    [-.38,-.16,.19,.63,1.10,.81,.38,.60], // mid-engine
    [-.24,-.16,.25,.52,1.74,.91,.85,.77], // pickup
    [-.98,-.92,.49,.77,2.13,.91,.79,.86]  // panel van
  ]
  const truck=o=>o?.m?.category===1&&o.m.i>=9&&o.m.i<=13
  const farm=o=>o?.m?.category===2&&!!farmAxles[o.m.i-14]
  const eligible=o=>!!(o?.m?.postVan||o?.m?.taxi||o?.m?.cabrio||o?.m?.monster||o?.m?.limousine||o?.m?.bus)||farm(o)||truck(o)||o?.m?.category===0&&!!profiles[o.m.i]
  let enabled=true
  try{enabled=localStorage.getItem('ss-car-damage')!=='off'}catch{}
  const fuseLength=()=>30+Math.floor(Math.random()*91)
  function repair(o){
    if(!eligible(o)||o.destroyed)return
    o.condition=100
    delete o.fuse;delete o.dents;delete o.tailDents;delete o.busDents;delete o.hitTime;delete o.hitPanel;delete o.knockAt
  }
  function setEnabled(value){
    enabled=value
    try{localStorage.setItem('ss-car-damage',value?'on':'off')}catch{}
    if(!enabled){
      for(const o of [player,pilot?.road?.player,railCab.parked?.player,onFoot?.road?.player,
        ...streetLife.leftCars(),...race52.vehicles(),...moved74])repair(o)
      for(const list of parkedCache73.values())for(const o of list)repair(o)
    }
  }
  function blast(origin){
    const tanker=origin.m.i===12&&origin.tail
    const radius=tanker?26:origin.pumpBlast?17:11
    const targets=new Set([player,...race52.vehicles(),...streetLife.leftCars(),
      ...parkedNear74(origin.x,origin.y,tanker?52:origin.tail2?length24(origin.m)+30:origin.tail?40:30)])
    for(const o of targets){
      if(!eligible(o)||o.destroyed||o===origin||Math.abs(o.z-origin.z)>1.55||
         o===player&&(onFoot||pilot||railTraffic.driver))continue
      // Apply one blast per rig, including vehicles alongside its trailer.
      let source=tanker||closest(origin,o.x,o.y)
      let part=closest(o,source.x,source.y)
      if(!tanker&&origin.tail&&o.tail){
        source=closest(origin,part.x,part.y)
        part=closest(o,source.x,source.y)
      }
      const dx=source.x-part.x,dy=source.y-part.y,d=Math.hypot(dx,dy)
      if(d>radius+8)continue
      // Distance to the nearest point of the target's oriented body.
      const c=Math.cos(part.a),s=Math.sin(part.a)
      const u=clamp(dx*c+dy*s,-part.L/2,part.L/2),v=clamp(dy*c-dx*s,-part.B/2,part.B/2)
      const X=part.x+c*u-s*v,Y=part.y+s*u+c*v
      const range=Math.hypot(source.x-X,source.y-Y)
      if(range>=radius)continue
      const loss=100*Math.min(1,(radius-range)/(tanker?18:origin.pumpBlast?12:8))**1.65
      damage(o,10,dx/(d||1),dy/(d||1),X,Y,1,loss,part)
      if(o.condition===0){
        o.fuse=Math.min(o.fuse,.85+Math.random()*1.25)
        if(o.parked74)moved74.add(o)
      }
    }
  }
  function step(dt){
    if(!enabled)return
    function count(o){
      if(o?.condition!==0||o.destroyed||!eligible(o))return
      o.fuse=(o.fuse??fuseLength())-dt
      if(o.fuse<=0){
        o.destroyed=true
        blast(o);fuel.blast(o)
        carBlast.start(o)
        if(o.tail){
          const sections=parts24(o)
          if(o.tail2)carBlast.start({...sections[Math.floor(sections.length/2)],m:o.m,color:o.color})
          carBlast.start({...sections.at(-1),m:o.m,color:o.color},o.m.i===12)
        }
        streetLife.destroyCar(o)
      }
    }
    if(!onFoot&&!pilot&&!railTraffic.driver)count(player)
    // Deleting an exploded vehicle must not skip the next one.
    const traffic=race52.vehicles()
    for(let i=traffic.length-1;i>=0;i--)count(traffic[i])
    for(const o of moved74)count(o)
    if(streetLife.occupied)for(const o of streetLife.leftCars())count(o)
  }
  const critical=o=>enabled&&eligible(o)&&o.condition<20
  const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
  const cache=new Map()
  function closest(o,X,Y){
    if(!o.tail||!Number.isFinite(X)||!Number.isFinite(Y))return o
    function distance(p){
      const c=Math.cos(p.a),s=Math.sin(p.a),u=X-p.x,v=Y-p.y
      return Math.max(0,Math.abs(u*c+v*s)-p.L/2)**2+Math.max(0,Math.abs(v*c-u*s)-p.B/2)**2
    }
    let best=o
    for(const p of parts24(o))if(distance(p)<distance(best))best=p
    return best
  }
  function damage(o,speed,nx,ny,X,Y,weight=1,blastLoss=0,part=null){
    if(o.postVan&&speed>=9)delivery.impact(o,speed)
    if(!enabled&&!taxi.active||!eligible(o)||o.destroyed||!Number.isFinite(speed))return
    if(speed<=(o.condition===0 ? .5 : 3.5)||o===player&&(onFoot||pilot||railTraffic.driver))return
    const p=part||closest(o,X,Y),section=p===o?0:Math.max(0,parts24(o).indexOf(p))
    const c=Math.cos(p.a),s=Math.sin(p.a),forward=c*nx+s*ny,right=c*ny-s*nx
    const end=Math.abs(forward)>Math.abs(right)
    const panel=end?(forward>0?0:3):(right<0?6:9)
    const t=Number.isFinite(X)&&Number.isFinite(Y)?
      (end?((Y-p.y)*c-(X-p.x)*s)/p.B:((X-p.x)*c+(Y-p.y)*s)/p.L)*2:0
    const lane=t<-.33?0:t>.33?2:1,slot=panel+lane
    // Normal speed only. Short solver contacts count as one impact.
    const loss=blastLoss||Math.min(94,Math.pow(Math.max(0,speed-3.5),1.55)*.19*weight)
    if(loss<.45&&o.condition!==0)return
    const hit=panel+section*12
    taxi.impact(o,loss)
    if(!enabled)return
    if(!blastLoss&&o.hitPanel===hit&&tick13-o.hitTime<240&&o.hitTime<=tick13)return
    o.hitTime=tick13;o.hitPanel=hit
    if(o.condition===0)o.fuse=Math.max(0,(o.fuse??fuseLength())-(blastLoss?0:10))
    else{
      // Double collision durability while preserving blast chain reactions.
      const conditionLoss=Math.ceil(loss)*(blastLoss?1:0.5)
      o.condition=Math.max(0,(o.condition??100)-conditionLoss)
      if(!o.condition)o.fuse=fuseLength()
    }
    if(loss<.45)return
    const dents=section>1?((o.busDents??=[])[section-2]??=Array(12).fill(0)):
      (o[section?'tailDents':'dents']??=Array(12).fill(0))
    dents[slot]=Math.min(4,dents[slot]+Math.ceil(loss/15))
    if(loss>26)for(const d of [-1,1])if(lane+d>=0&&lane+d<=2){
      dents[slot+d]=Math.min(4,dents[slot+d]+(loss>55?2:1))
    }
  }
  function restore(o,state){
    if(!enabled||!eligible(o)||!state||!Number.isFinite(state.condition))return
    o.condition=Math.round(clamp(state.condition,0,100)*2)/2
    if(!o.condition)o.fuse=Number.isFinite(state.fuse)?clamp(state.fuse,0,120):fuseLength()
    if(o.tail2&&Array.isArray(state.busDents))
      o.busDents=state.busDents.slice(0,parts24(o).length-2).map(row=>
        Array.isArray(row)&&row.length===12?row.map(n=>Number.isInteger(n)?clamp(n,0,4):0):null)
    if(o.tail&&Array.isArray(state.tailDents)&&state.tailDents.length===12)
      o.tailDents=state.tailDents.map(n=>Number.isInteger(n)?clamp(n,0,4):0)
    if(Array.isArray(state.dents)&&state.dents.length===12)
      o.dents=state.dents.map(n=>Number.isInteger(n)?clamp(n,0,4):0)
  }
  // Body coordinates are normalised by half length and half width.
  // Displace the mesh, trim and lamps together, leaving the collision hull stable.
  function warp(dents,u,v){
    if(!dents)return [u,v]
    const end=u>0?0:3,side=v<0?6:9
    function dent(k,t){
      const f=clamp(t*1.52,-1,1)
      return (dents[k+1]*(1-Math.abs(f))+dents[k+(f<0?0:2)]*Math.abs(f))*.25
    }
    const a=clamp((Math.abs(u)-.48)/.52,0,1),b=clamp((Math.abs(v)-.52)/.48,0,1)
    return [u-Math.sign(u)*a*a*.165*dent(end,v),v-Math.sign(v)*b*b*.26*dent(side,u)]
  }
  function bake(o,trailer,part,dents,lastSection){
    const {m}=o,L=part.L,B=m.monster?2.24:part.B
    const i=m.taxi?2:m.cabrio?5:m.i,col=m.paint[o.color]||m.paint[0]
    const canvas=document.createElement('canvas'),S=80
    canvas.width=Math.ceil((L+.5)*S);canvas.height=Math.ceil((B+.55)*S)
    const q=canvas.getContext('2d')
    q.translate(canvas.width/2,canvas.height/2);q.scale(S,S)
    const dark='#131b22',trim='#27333d',silver='#bdcbd1',glass='#152633'
    const rgb=parseInt(col.slice(1),16)
    function paint(k,highlight=0){
      const channel=n=>Math.min(255,Math.round((n&255)*k+highlight))
      return 'rgb('+channel(rgb>>16)+','+channel(rgb>>8)+','+channel(rgb)+')'
    }
    function pt(u,v){
      const [x,y]=warp(dents,u,v)
      return [x*L/2,y*B/2]
    }
    function path(points){
      q.beginPath()
      for(const [u,v] of points)q.lineTo(...pt(u,v))
    }
    function poly(points,color,edge,w=.012){
      path(points);q.closePath();q.fillStyle=color;q.fill()
      if(edge){q.strokeStyle=edge;q.lineWidth=w;q.stroke()}
    }
    function line(points,color,w=.014){
      path(points);q.strokeStyle=color;q.lineWidth=w;q.stroke()
    }
    function rect(u,v,x,y,color){poly([[u,v],[x,v],[x,y],[u,y]],color)}
    function fade(start,end,colors){
      const gradient=q.createLinearGradient(...pt(...start),...pt(...end))
      colors.forEach((c,j)=>gradient.addColorStop(j/(colors.length-1),c))
      return gradient
    }
    if(o.postVan){
      paintBodySprite(q,6.4,2,dents,warp,postArt.paintwork(),.21)
      if(dents)scars(dents,line,poly,.64,-1)
      return canvas
    }
    if(m.taxi&&taxiBody.complete&&taxiBody.naturalWidth){
      paintBodySprite(q,L,B,dents,warp,taxiBody)
      if(dents)scars(dents,line,poly,.42,-.65)
      return canvas
    }
    if(m.bus){
      busPanels({q,m,L,B,front:!trailer,rear:lastSection,paint,rect,poly,line,fade,dents})
      if(dents)scars(dents,line,poly,trailer?1.22:.94,-.92)
      return canvas
    }
    if(farm(o)){
      farmPanels({i,L,B,paint,rect,poly,line,fade})
      if(dents)scars(dents,line,poly,1.3,-1)
      return canvas
    }
    if(truck(o)){
      truckPanels({i,L,B,trailer,paint,rect,poly,line,fade,dents})
      if(dents)scars(dents,line,poly,trailer?1.18:.93,-1)
      return canvas
    }
    const [rear,back,front,screen,H,tail,nose,roof]=m.cabrio?
      [-.6,-.46,.22,.46,1.26,.78,.7,.675]:m.limousine?
      [-.82,-.68,.54,.71,1.53,.81,.73,.695]:m.monster?
      [-.32,-.245,.19,.39,2.1,.81,.76,.69]:profiles[i]
    // Longitudinal stations form the fenders, belt line, glasshouse and crown.
    // Z is measured in metres and used for surface normals in overhead view.
    const sports=i===5||i===6,box=i===4||i>=7&&!m.limousine
    const width=u=>{
      const end=u>0?nose:tail,t=Math.abs(u)
      const curve=clamp((t-(box?.875:.74))/(box?.125:.26),0,1)
      return (1-(1-end)*curve*curve)*(sports?.91+.09*Math.sin(t*4.6)**2:1)
    }
    const stations=[-1,-.974,-.93,-.87,-.79,-.67,-.55,-.39,-.22,0,.24,.43,.58,.7,.79,.88,.94,.978,1]
    function section(u){
      const w=width(u),arch=Math.exp(-((Math.abs(u)-.63)**2)/.024)
      const z=H*(box?.60:.53)-.16*(u**6)+arch*.042
      const ring=[[0,z+.065],[.52,z+.038],[.73,z+.025],[.87,z+arch*.055],[.96,z-.066],[1,z-.23]]
      return ring.map(([v,h])=>[u,v*w,h])
    }
    function panel(a,b,c,d){
      const ax=(b[0]-a[0])*L/2,ay=(b[1]-a[1])*B/2,az=b[2]-a[2]
      const bx=(d[0]-a[0])*L/2,by=(d[1]-a[1])*B/2,bz=d[2]-a[2]
      let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
      const len=Math.hypot(nx,ny,nz)||1,sign=Math.sign(nz)
      const sun=Math.max(0,(nx*.32-ny*.53+nz*.78)*sign/len)
      const color=paint(.48+.65*sun,4+Math.pow(sun,12)*53)
      poly([a,b,c,d],color,color,.009)
    }
    for(const s of [-1,1]){
      let last
      for(const u of stations){
        const row=section(u).map(([x,y,z])=>[x,y*s,z])
        if(last)for(let k=1;k<row.length;k++)panel(last[k-1],row[k-1],row[k],last[k])
        last=row
      }
    }

    // Clip glass and trim to the deformed perimeter. Mirrors are drawn
    // afterwards so a crumpled wing can still carry its mirror.
    q.save()
    path([...stations.map(u=>[u,-width(u)]),...stations.slice().reverse().map(u=>[u,width(u)])])
    q.closePath();q.clip()
    const top=fade([0,-roof],[0,roof],[paint(.72),paint(1.09,26),paint(1.04,7),paint(.93),paint(.64)])
    const window=fade([back,-.85],[front,.86],['#08131f','#29475a','#4d7180','#1b3444','#0e1e2d'])
    const windshield=fade([front,0],[screen,0],['#101c27','#385464','#203844','#0e1821'])
    const cabin=[[rear,-.77],[back,-roof-.09],[front,-roof-.08],[screen,-.72],[screen,.72],[front,roof+.08],[back,roof+.09],[rear,.77]]
    poly(cabin,glass,dark,.026)
    if(i!==8){
      poly([[rear,-.69],[back,-roof+.04],[back,roof-.04],[rear,.69]],window)
      if(i!==7)for(let k=1;k<6;k++){
        const u=rear+(back-rear)*k/6
        line([[u,-.61],[u,.61]],'#bbdfed3b',.009)
      }
    }
    const glassEnd=screen-.024
    poly([[front,-roof+.035],[screen-.064,-.72],[glassEnd,-.51],[glassEnd,.51],[screen-.064,.72],[front,roof-.035]],windshield)
    line([[front+.015,-roof+.09],[screen-.074,-.64],[screen-.043,-.42],[screen-.049,.25]],'#bbdfed82',.017)
    for(const s of [-1,1]){
      const pillar=i===8?.28:back+(front-back)*.57
      const aft=i===8?.235:rear
      poly([[aft,s*.76],[back>aft?back:aft,s*(roof+.09)],[front,s*(roof+.082)],[screen-.044,s*.75],[front+.06,s*(roof-.028)],[Math.max(aft,back),s*(roof-.018)]],window)
      line([[aft,s*.76],[front,s*(roof+.098)],[screen-.025,s*.742]],sports?dark:silver,.016)
      line([[front,s*roof],[screen,s*.73]],paint(.92,12),.048)
      if(!sports)line([[pillar,s*(roof-.05)],[pillar-.034,s*(roof+.115)]],dark,.072)
      if(i===3||i===4)line([[back+.15,s*(roof-.02)],[back+.11,s*(roof+.106)]],dark,.045)
      // Door seams, flush handles, rocker trim and painted mirrors.
      const doors=sports||i===0||i===8?[i===8?.19:back]:[back,pillar]
      for(const u of doors){
        line([[u,s*roof],[u-.008,s*width(u)*.99]],'#080f196b',.012)
        line([[u+.028,s*.928],[u+.104,s*.928]],'#10151b9c',.037)
        line([[u+.032,s*.917],[u+.098,s*.917]],silver,.015)
      }
      line([[-.44,s*width(-.44)*.98],[0,s*width(0)*.98],[.43,s*width(.43)*.98]],dark,.026)
      line([[screen+.015,s*.70],[.77,s*.56],[.926,s*nose*.75]],'#10172073',.014)
      line([[screen+.025,s*.67],[.765,s*.54],[.908,s*nose*.72]],'#ffffff47',.018)
    }
    if(m.cabrio)cabrioInterior({q,L,B,poly,rect,line,fade,paint})
    else{
    const roofStart=i===8?-.93:back
    poly([[roofStart,-roof+.07],[roofStart+.045,-roof],[front-.055,-roof],[front,-roof+.082],
      [front,roof-.082],[front-.055,roof],[roofStart+.045,roof],[roofStart,roof-.07]],top,paint(.53),.025)
    line([[roofStart+.043,-roof+.054],[front-.046,-roof+.054]],'#ffffff80',.022)
    }
    if(i===0||i===4||i===6){
      const a=back+.08,b=front-.04
      poly([[a,-.54],[b,-.56],[b,.56],[a,.54]],window,dark,.035)
      line([[a+.023,-.48],[b-.015,-.48]],'#93c9da78',.024)
      if(i===4)line([[(a+b)/2,-.55],[(a+b)/2,.55]],trim,.06)
    }
    if(i===3||i===4)for(const s of [-1,1]){
      line([[back+.05,s*.694],[front-.046,s*.694]],dark,.075)
      line([[back+.065,s*.683],[front-.071,s*.683]],silver,.034)
    }
    if(i===8)for(let k=-3;k<=3;k++){
      line([[-.845,k*.18],[.29,k*.18]],paint(.75),.038)
      line([[-.845,k*.18-.024],[.29,k*.18-.024]],paint(1,32),.025)
    }
    if(m.limousine){
      // Long privacy glass, chrome belt line and two recessed moonroofs.
      for(const s of [-1,1]){
        rect(-.69,.706*s,.57,.843*s,window)
        line([[-.7,.854*s],[.57,.854*s]],silver,.024)
        for(const x of [-.54,-.27,0,.27,.46]){
          rect(x,.7*s,x+.012,.852*s,dark)
          line([[x,.735*s],[x+.009,.735*s]],silver,.018)
        }
        line([[-.87,.91*s],[.8,.91*s]],silver,.026)
      }
      for(const [u,v] of [[-.49,-.13],[.22,.45]]){
        rect(u,-.53,v,.53,dark);rect(u+.008,-.485,v-.008,.485,window)
        line([[u+.012,-.46],[v-.02,-.46]],'#ffffff55',.02)
      }
      rect(.934,-.36,.992,.36,dark)
      for(let j=-5;j<=5;j++)rect(.938,j*.06,.988,j*.06+.021,silver)
    }
    if(i===7||m.monster){
      rect(-.938,-.855,rear-.025,.855,dark)
      rect(-.901,-.77,rear-.055,.77,trim)
      for(let j=-5;j<=5;j++)line([[-.885,j*.132],[rear-.076,j*.132]],'#48515a',.038)
      for(const s of [-1,1])rect(-.736,s*.52,-.55,s*.8,dark)
    }
    if(m.monster){
      if(o.color===m.paint.length-1){
        const fire=fade([.96,0],[-.3,0],['#fff277','#ff8222','#e9360d','#b61912'])
        for(const s of [-1,1]){
          poly([[.94,.28*s],[.915,.81*s],[.52,.95*s],[-.4,.93*s],[.24,.82*s],[-.04,.77*s],[.62,.76*s],[.38,.49*s],[.67,.59*s],[.48,.21*s],[.78,.42*s]],fire)
          poly([[.18,s*.06],[-.21,s*.49],[-.07,s*.13],[-.19,s*.04],[.06,0]],fire)
        }
      }
      rect(.49,-.3,.77,.3,trim);rect(.52,-.26,.74,.26,top)
      rect(.69,-.235,.76,.235,dark)
      for(let j=-2;j<=2;j++)rect(.694,j*.085,.751,j*.085+.018,silver)
      for(const s of [-1,1]){
        line([[-.84,.64*s],[-.37,.64*s],[-.54,0]],silver,.078)
        line([[-.85,.64*s],[-.37,.64*s]],'#ffffff',.019)
      }
      rect(-.25,-.75,-.19,.75,dark)
      for(let j=-3;j<=3;j++)rect(-.246,j*.197-.063,-.196,j*.197+.063,'#fff5ce')
    }
    if(sports){
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const u=(i===6?-.78:.51)+j*.045
          line([[u,s*.23],[u+.025,s*.48]],dark,.048)
        }
        if(i===6)poly([[-.52,s*.805],[-.045,s*.91],[-.26,s*.69]],dark)
      }
      if(i===6){
        rect(-.95,-.91,-.879,.91,dark)
        line([[-.908,-.89],[-.908,.89]],'#8495a0',.024)
      }
    }
    for(const s of [-1,1]){
      // Sculpted light housings stay attached as the surrounding panel folds.
      const u=sports?.733:.807
      if(i===0){
        const [cx,cy]=pt(.856,s*.625)
        for(const [r,color] of [[.147,dark],[.119,silver],[.096,'#fcf5dd']]){
          q.fillStyle=color;q.beginPath();q.arc(cx,cy,r,0,Math.PI*2);q.fill()
        }
      }else if(box){
        poly([[.854,s*.86],[.944,s*.78],[.95,s*.36],[.87,s*.38]],dark,silver)
        line([[.87,s*.81],[.917,s*.748],[.921,s*.392]],'#f7fbef',.046)
      }else{
        poly([[u,s*.826],[.93,s*width(.93)*.94],[.976,s*nose*.62],[.921,s*.39]],dark,silver,.013)
        line([[u+.034,s*.804],[.909,s*.63],[.945,s*.417]],'#f7fbef',sports?.048:.069)
      }
      line([[-.952,s*tail*.92],[-.966,s*.47]],'#560e1a',.115)
      line([[-.936,s*tail*.93],[-.952,s*.425]],'#fa3a31',.052)
    }
    line([[.974,-nose*.54],[.982,0],[.974,nose*.54]],dark,.071)
    line([[-.979,-.29],[-.979,.29]],silver,.045)
    if(i===1||i===3||i===4)line([[rear,-.74],[rear,.74]],paint(.85,13),.082)
    if(dents)scars(dents,line,poly,screen,rear)
    q.restore()
    for(const s of [-1,1]){
      const mirror=screen-.115
      if(dents?.[s<0?8:11]>=3)continue
      line([[mirror,s*.82],[mirror-.06,s*1.08]],dark,.05)
      poly([[mirror-.11,s*.958],[mirror-.089,s*1.115],[mirror-.038,s*1.12],[mirror-.018,s*.96]],paint(.93,9),dark)
      line([[mirror-.048,s*1.095],[mirror-.036,s*.99]],'#ffffff9c',.016)
    }
    return canvas
  }
  function scars(dents,line,poly,screen,rear){
    for(let k=0;k<12;k++){
      const level=dents[k]
      if(!level)continue
      const end=k<6,sign=k<3||k>=9?1:-1,t=(k%3-1)*.65
      const at=(d,r)=>end?[sign*(1-d),t+r]:[t+r,sign*(1-d)]
      const depth=(end?.066:.091)*level,span=(end?.17:.09)+level*.023
      poly([at(.035,-span),at(depth*.77,-span*.13),at(.06,span),at(.014,.02)],'#151a22a3')
      for(let j=0;j<level+2;j++){
        const a=depth*(.19+j*.138),b=span*(.6+.3*Math.cos(j*7))
        line([at(a,-b),at(a*.6,.012),at(a+.018,b*.8)],j%2?'#151921a6':'#cbd0ccbb',.014+j*.002)
      }
      if(level>=2){
        const fold=depth*.88
        poly([at(.035,-span),at(fold,-.037),at(.16,.023),at(.03,.012)],'#12172096')
        poly([at(.16,.023),at(fold,.092),at(.045,span),at(.04,.087)],'#f1efdf66')
        line([at(.05,-span),at(fold,-.037),at(.16,.023),at(fold*.69,.103)],'#262731bc',.023)
        line([at(.102,-span*.41),at(depth*.62,.018),at(.13,span*.7)],'#e4dfc8b3',.024)
      }
      if(level>=3&&end){
        if(sign<0&&rear<-.95)continue
        const x=sign>0?screen-.065:rear+.052
        const y=t*.64
        for(let j=0;j<6;j++){
          const a=j*1.047
          line([[x,y],[x+.038*Math.cos(a),y+.07*Math.sin(a)],[x+.059*Math.cos(a+.24),y+.173*Math.sin(a)]],'#e1f3fcab',.012)
        }
      }
    }
  }

  function draw(q,o,trailer=false,part=trailer?o.tail:o){
    const rear=part===(o.extra93?.at(-1)||o.tail2||o.tail||o)
    const dents=!trailer?o.dents:part===o.tail?o.tailDents:o.busDents?.[parts24(o).indexOf(part)-2]
    if(o.wreck)return carBlast.wreck(q,part,o.m.bus)
    if(o.postVan&&!dents&&!critical(o))return postArt.van(q,o)
    const key=[o.m.i,o.color,trailer,rear,dents?.join('')].join('/')
    let sprite=cache.get(key)
    if(!sprite){
      sprite=bake(o,trailer,part,dents,rear)
      if(cache.size>=128)cache.delete(cache.keys().next().value)
      cache.set(key,sprite)
    }
    const {L,B}=part
    q.save()
    q.lineJoin=q.lineCap='round'
    q.fillStyle='#06142555'
    if(o.m.monster){
      q.beginPath();q.roundRect(-3.3,-1,7,2.34,.4);q.fill()
    }else if(farm(o)){
      q.save();q.translate(.16,.18)
      q.beginPath();q.roundRect(-L*.48,-B*.31,L*.96,B*.62,.25);q.fill()
      for(const [u,v,d,w] of farmAxles[o.m.i-14])for(const s of [-1,1])
        q.fillRect(u*L/2-d/2,s*v*B/2-w/2,d,w)
      q.restore()
    }else{
      q.beginPath();q.roundRect(-L/2+.18,-B/2+.19,L,B,.31);q.fill()
    }
    if(o.m.monster)monsterWheels(q,o,warp)
    else if(farm(o))farmWheels(q,o,warp)
    else if(o.m.bus){
      for(const s of [-1,1])for(const u of o.m.club?[-.62,-.43,.64]:trailer?[-.38]:[-.56,.62]){
        q.save();q.translate(u*L/2,s*(B/2-.115));if(u>0)q.rotate((o.turn||0)*o.m.lock*Math.PI/180)
        q.fillStyle="#151a20";q.fillRect(-.51,-.19,1.02,.38);q.restore()
      }
    }
    else if(!trailer)for(const s of [-1,1]){
      const wheel=warp(dents,.62,s*.90)
      q.save();q.translate(.31*L,wheel[1]*B*.48);q.rotate((o.turn||0)*o.m.lock*Math.PI/180)
      q.fillStyle='#13171b';q.fillRect(-.345,-.133,.69,.266);q.restore()
    }
    q.drawImage(sprite,-sprite.width/160,-sprite.height/160,sprite.width/80,sprite.height/80)
    if(o.m.cabrio)cabrioDriver(q,o)
    if(o.m.i===14&&(o===player||cars24.includes(o))){
      q.save();q.translate(-.65,0);figure15(q,streetLife.riderLook(o),0,'horse',0);q.restore()
    }
    if(o.m.i===18)combineReel(q,o)
    for(const s of [-1,1]){
      if(o.braking&&rear){
        const [u,v]=warp(dents,-.949,s*.63)
        q.fillStyle='#ff7553';q.fillRect(u*L/2-.05,v*(o.m.monster?1.12:B/2)-.14,.1,.28)
      }
      if((o.signal===s||o.alarm74>tick13)&&tick13%760<390){
        q.fillStyle='#ffad17'
        for(const x of [-.937,.895]){
          const [u,v]=warp(dents,x,s*.72)
          q.fillRect(u*L/2-.075,v*(o.m.monster?1.12:B/2)-.082,.15,.164)
        }
      }
    }
    if((o.m.bus?rear:!trailer)&&critical(o)){
      const engine=o.m.bus?-.39:o.m.i===6||o.m.i===18?-.315:.345
      const flow=clamp((o===player?vx*Math.cos(o.a)+vy*Math.sin(o.a):o.speed||0)*.124,-1.7,3.8)
      const dying=o.condition===0,count=dying?24:10
      for(let j=0;j<count;j++){
        const t=(tick13*(dying?.00056:.00076)+j/count)%1,r=dying?.33+1.16*t:.22+.68*t
        const drift=dying?3.7:1.85
        const u=L*engine-flow*t+.18*Math.sin(t*5+j)+t*Math.sin(o.a)*drift,v=(dying?.46:.22)*Math.cos(j+t*4)+t*(.48+drift*Math.cos(o.a))
        const puff=q.createRadialGradient(u,v,0,u,v,r)
        puff.addColorStop(0,'#111419dc');puff.addColorStop(.55,'#1b1b1d92');puff.addColorStop(1,'#22232700')
        q.globalAlpha=(1-t)*.94;q.fillStyle=puff;q.fillRect(u-r,v-r,2*r,2*r)
      }
      if(dying){
        q.globalAlpha=1
        carBlast.flame(q,L*engine,0,tick13*.001)
      }
    }
    q.restore()
  }
  return {blast,eligible,critical,damage,restore,draw,repair,step,setEnabled,get enabled(){return enabled},clear:()=>cache.clear()}
})()
