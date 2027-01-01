// Append after the taxi so existing vehicle and map indices stay stable.
const postVanModel={...fleet[8],i:fleet.length,name:'post camionnette',postVan:true,
  paint:['#e92237'],weight:0}
family25[postVanModel.i]=family25[8]
fleet.push(postVanModel)

// Local +X is the nose. Bake paint, glazing, pressed steel and paper once.
const postArt=(()=>{
  let body
  const boxes=[]
  function sprite(w,h,scale,paint){
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    const q=c.getContext('2d')
    q.translate(w/2,h/2);q.scale(scale,scale)
    q.lineCap=q.lineJoin='round'
    function rect(x,y,w,h,r,color){
      q.fillStyle=color;q.beginPath();q.roundRect(x,y,w,h,r);q.fill()
    }
    function path(d,color,weight){
      const p=new Path2D(d)
      if(weight){q.lineWidth=weight;q.strokeStyle=color;q.stroke(p)}
      else{q.fillStyle=color;q.fill(p)}
    }
    function shade(y,h,...colors){
      const grad=q.createLinearGradient(0,y,0,y+h)
      colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
      return grad
    }
    paint(q,rect,path,shade)
    return c
  }
  function livery(q,r,path,shade){
    const red=shade(-1,2,'#680f20','#ee2335','#ff4448','#dc1128','#7f0a20')
    const glass=shade(-.92,1.84,'#10202d','#526c7c','#2e4555','#122633','#071524')
    r(-2.95,-.98,5.88,1.96,.28,'#222732')
    path('M-2.85 -.81 Q-2.84 -1 -2.57 -1 L1.65 -1 Q2.46 -.98 2.74 -.78 Q2.99 0 2.74 .78 Q2.46 .98 1.65 1 L-2.57 1 Q-2.84 1 -2.85 .81Z',red)
    r(-2.82,-.044,.18,.088,.015,'#24262b')
    r(-2.92,-.26,.045,.36,.018,'#fff4d5')
    for(const s of [-1,1]){
      q.save();q.scale(1,s)
      r(-2.8,.07,.07,.71,.025,'#ac1022')
      r(-2.91,.73,.11,.21,.03,'#ff4245')
      r(-2.91,.78,.06,.06,.01,'#fff5ce')
      for(const x of [-2.45,-1.05])r(x,.948,.18,.048,.02,'#590c1b')
      r(-2.6,.89,2.95,.055,.025,'#9b1021')
      r(-2.44,.899,2.71,.015,.007,'#ff8080')
      path('M.48 .98 L.48 .79 1.29 .75 1.94 .92 1.86 .98Z','#0a1521')
      path('M.56 .95 L.56 .81 1.27 .79 1.73 .94Z',glass)
      r(.23,.959,.2,.04,.019,'#301b22')
      path('M1.63 .96 L1.56 1.22','#171e28',.085)
      r(1.43,1.08,.19,.24,.065,'#121b24')
      r(1.47,1.1,.12,.19,.045,'#da2532')
      r(1.441,1.1,.032,.17,.015,'#8397a0')
      path('M2.14 .76 L2.58 .63','#951729',.022)
      path('M2.35 .91 Q2.81 .93 2.79 .43 L2.61 .51Z','#282933')
      path('M2.43 .88 Q2.76 .89 2.75 .51 L2.63 .56Z','#f4f4e3')
      r(2.55,.788,.12,.048,.02,'#fda139')
      q.restore()
    }
    path('M1.19 -.8 L1.98 -.88 Q2.22 0 1.98 .88 L1.19 .8Z','#07121b')
    path('M1.25 -.75 L1.92 -.82 Q2.15 0 1.92 .82 L1.25 .75Z',glass)
    path('M1.35 -.74 L1.64 -.77 1.94 .18 1.69 .2Z','#daefff24')
    for(const s of [-1,1]){
      q.save();q.scale(1,s)
      path('M1.99 .62 L1.94 .18 L1.91 .04','#10202b',.025)
      path('M1.29 .77 L1.94 .85','#ff8385',.026)
      q.restore()
    }
    r(2.76,-.46,.125,.92,.05,'#141b25')
    for(let i=0;i<3;i++)r(2.78+i*.035,-.4,.011,.8,.005,'#879298')
    r(2.79,-.062,.087,.124,.04,'#d7e5ed')
    r(-2.75,-.87,4.09,1.74,.19,'#930d21')
    r(-2.73,-.85,4.03,1.68,.17,shade(-.85,1.68,'#ff8990','#f72b39','#ed1e34','#de0e28','#a90622'))
    for(let i=-3;i<=3;i++){
      r(-2.56,i*.2,2.99,.052,.025,'#9d0b1c50')
      r(-2.55,i*.2,2.97,.022,.01,'#ffb8a645')
    }
    r(.48,-.77,.018,1.54,.009,'#a20c23')
    r(-2.79,-.22,.065,.44,.03,'#ff736a')
    q.save();q.translate(-1.07,0);logo(q);q.restore()
  }
  function logo(q){
    const path=(d,color)=>{q.fillStyle=color;q.fill(new Path2D(d))}
    q.save();q.fillStyle='#fff'
    q.beginPath();q.arc(-1.01,0,.112,0,Math.PI*2);q.fill()
    for(const rad of [.22,.34]){
      q.beginPath();q.arc(-1.01,0,rad,-Math.PI*.78,Math.PI*.78);q.lineWidth=.065;q.strokeStyle='#fff';q.stroke()
    }
    path('M-1.17 -.05 L-1.56 -.2 L-1.49 0 L-1.56 .2 L-1.17 .05Z','#fff')
    q.font='bold .78px Arial';q.textBaseline='middle';q.fillText('bpost',-.55,-.015,2.04)
    q.restore()
  }
  function paintwork(){
    return body??=sprite(640,284,100,livery)
  }
  function van(q,o){
    q.save();q.fillStyle='#03132560'
    q.beginPath();q.roundRect(-2.79,-.84,5.96,2.1,.3);q.fill()
    for(const s of [-1,1])for(const x of [-1.94,1.86]){
      q.save();q.translate(x,s*.94)
      if(x>0)q.rotate((o.turn||0)*.56)
      q.fillStyle='#0c1520';q.beginPath();q.roundRect(-.44,-.15,.88,.3,.085);q.fill()
      q.fillStyle='#434851';q.fillRect(-.37,s*.115,.74,.018);q.restore()
    }
    q.drawImage(paintwork(),-3.2,-1.42,6.4,2.84)
    for(const s of [-1,1]){
      if(o.braking){q.fillStyle='#ff7467';q.fillRect(-2.94,s*.84-.11,.14,.22)}
      if((o.signal===s||o.postStop?.driver||o.alarm74>tick13)&&tick13%840<420){
        q.fillStyle='#ffb331';q.fillRect(2.54,s*.82-.06,.16,.12);q.fillRect(-2.94,s*.9-.05,.14,.1)
      }
    }
    q.restore()
  }
  function carton(id){
    return boxes[id]??=sprite(160,132,160,(q,r,path,shade)=>{
      const tone=['#cb8e51','#e4b575','#bd8448','#d19c62','#e6b570'][id]
      path('M-.42 -.31 L.37 -.32 .46 -.22 .46 .35 -.33 .35 -.42 .24Z','#86532e')
      path('M.37 -.32 L.46 -.22 .46 .35 .37 .24Z','#684023')
      r(-.42,-.32,.8,.57,.018,shade(-.32,.57,'#ffda9d',tone,'#b67a43'))
      for(let i=0;i<240;i++)r(-.41+Math.random()*.76,-.31+Math.random()*.54,.021,.005,0,i%2?'#ffeac12b':'#62360d21')
      r(-.42,-.042,.8,.01,0,'#664324');r(-.42,-.099,.8,.114,0,'#ffd4849c')
      r(-.42,-.096,.8,.014,0,'#fff3c486')
      for(const x of [-.38,.33])r(x,-.3,.008,.53,0,'#864e3169')
      q.rotate(-.07);r(-.14,-.27,.39,.24,.01,'#fff8e9')
      q.font='bold .042px Arial';q.fillStyle='#403833';q.fillText('L. Vos  ·  '+(id+1),-.11,-.21)
      q.fillText('Lindelaan 8',-.11,-.16)
      for(let i=0;i<20;i++)r(-.11+i*.016,-.134,i%3?.006:.012,.071,0,'#23242b')
      q.fillStyle='#54351e';q.font='bold .1px Arial';q.fillText('↑↑',-.32,.16)
    })
  }
  function parcel(g,p,scale=1){
    const w=scale*[.86,.68,.77,.6,.54][p.id]
    g.save();g.rotate(p.a||0)
    g.fillStyle='#17120e55';g.beginPath();g.ellipse(.07,.08,w*.53,w*.38,0,0,7);g.fill()
    g.drawImage(carton(p.id),-w/2,-w*.4125,w,w*.825);g.restore()
  }
  function scene(g,j,z,w,h,heading){
    g.save()
    for(const p of j.parcels){
      if(p.state==='ejected'){
        const t=Math.min(1,(j.age-p.at)/.8),lift=Math.sin(t*Math.PI)
        g.save();g.translate(p.from.x+(p.x-p.from.x)*t,p.from.y+(p.y-p.from.y)*t)
        g.fillStyle='#00102655';g.beginPath();g.arc(0,0,.36,0,7);g.fill()
        g.translate(-lift*Math.sin(heading),-lift*Math.cos(heading))
        parcel(g,{id:p.id,a:p.a+t*2*Math.PI},1+lift*.65);g.restore()
        marker(p,true)
      }
      if(p.state==='destroyed'&&j.age-p.crushed<40){
        g.save();g.translate(p.x,p.y);g.rotate(p.a)
        g.transform(1.25,0,.55,.42,0,0);parcel(g,{id:p.id})
        const spread=Math.min(1,(j.age-p.crushed)*3)
        for(let i=0;i<14;i++){
          g.rotate(2.4);g.fillStyle=i%4?'#b97b41':'#ffedd2'
          g.fillRect(.18+spread*(i%6)*.12,0,.14,.068)
        }
        g.restore()
      }
    }
    if(onFoot){
      g.save();g.translate(x,y);g.rotate(onFoot.h);g.translate(.39,0)
      const held=j.parcels.filter(p=>p.state==='carried')
      if(held.length){
        for(const s of [-1,1]){
          g.fillStyle='#273448';g.fillRect(-.46,.31*s-.09,.52,.18)
          g.fillStyle='#e3ae83';g.beginPath();g.arc(.08,.31*s,.096,0,7);g.fill()
        }
        for(const [i,p] of held.entries()){
          g.save()
          if(held.length>1)g.translate(i*.074-.12,[0,-.17,.19,-.12,.08][i])
          parcel(g,{id:p.id,a:i%2?-.12:.06},held.length>1?1.14:1)
          g.restore()
        }
      }
      g.restore()
    }
    if(j.stage!=='lost')marker(j.target,false)
    function marker(p,lost){
      const dx=p.x-cam.x,dy=p.y-cam.y,c=Math.cos(heading),s=Math.sin(heading)
      const u=(dx*c-dy*s)*z,v=(dx*s+dy*c)*z
      const scale=Math.max(1,Math.abs(u)/(w*.42),Math.abs(v)/(h*.37))
      g.save();g.translate(cam.x+dx/scale,cam.y+dy/scale)
      g.strokeStyle=lost?'#ffda34':'#76ffe1';g.fillStyle=lost?'#ffca2250':'#42ffcb26'
      g.globalAlpha=.78+.22*Math.cos(j.age*(lost?12:5))
      g.lineWidth=2.5/z
      g.beginPath()
      if(scale>1){
        g.rotate(Math.atan2(dy,dx));g.scale(1/z,1/z);g.lineWidth=2
        g.moveTo(14,0);g.lineTo(-9,-10);g.lineTo(-4,0);g.lineTo(-9,10);g.closePath();g.fillStyle=g.strokeStyle
      }else if(!lost&&['park','office','home'].includes(j.stage)){
        g.rotate(p.a);g.roundRect(-3.35,-1.32,6.7,2.64,.42)
      }else g.arc(0,0,Math.max(14/z,lost?1.05:.94),0,7)
      g.fill();g.stroke();g.restore()
    }
    g.restore()
  }
  return {paintwork,van,scene,logo,parcel}
})()
