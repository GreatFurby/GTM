// Postal traffic stays in cars24 so signals, collisions and streaming still
// own the van. Only the stop and courier belong to this short-lived task.
const postTraffic=(()=>{
  const drops=[]
  const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
  function plan(o){
    const e=o.route[0]
    if(e.k>3||e.multi||e.circle||e.junction||e.r.w<5||e.r.bridgeR||e.r.lowerT||
       o.z||o.speed>18||o.speed<2||o.pass||o.hold>0||o.reverse27>0||Math.abs(wrap24(o.a-e.a))>.25)return
    const start=Math.max(14,o.speed*o.speed/6+4),end=Math.min(start+24,e.L-o.d-6)
    if(end<start)return
    const shift=Math.max(.35,e.r.w*.5-e.side-.72)
    const houses=nearBuildings(185)
    for(let d=start;d<=end;d+=5){
      const curb={x:e.X+e.c*(o.d+d)-e.s*(e.side+shift),y:e.Y+e.s*(o.d+d)+e.c*(e.side+shift),a:e.a,L:6.4,B:2.35}
      const exit=deliveryRoute.offset(curb,1.3,1.76)
      let best=12,door
      for(const p of houses){
        if(!p.box24)continue
        const {l,r,t,b}=p.box24
        if(exit.x<l-12||exit.x>r+12||exit.y<t-12||exit.y>b+12)continue
        const info=info28(p)
        if(info.church||info.barn||info.type===2)continue
        for(const f of facades28(p)){
          if(f.base||f.hi-f.lo<2.1||f.nx*e.s-f.ny*e.c<.68)continue
          const at=p.entry16?.edge===f.i?p.entry16.at:(f.lo+f.hi)/2
          const q={x:f.u+at*f.c+f.nx*.87,y:f.v+at*f.s+f.ny*.87}
          const side=(q.y-exit.y)*e.c-(q.x-exit.x)*e.s
          const gap=distance(q,exit)
          if(side<1.1||gap>=best||Math.abs((q.x-exit.x)*e.c+(q.y-exit.y)*e.s)>4)continue
          best=gap;door=q
        }
      }
      if(!door||obstacle24(curb,true)||drops.some(p=>distance(p,door)<4))continue
      if(streetLife.nearby(curb.x,curb.y,10).some(({o:b,shape})=>b!==o&&parts24(shape).some(q=>overlap24(q,curb))))continue
      if(!deliveryRoute.walkable(exit,door))continue
      return {e,d:o.d+d,shift,door,curb}
    }
  }
  function finish(o,now){
    o.postStop=null;o.postCheck=now+35000+rand24()*45000
    o.think=0;o.signal=0
  }
  function walk(o,s,dt,now){
    const p=s.driver,q=s.returning?s.exit:s.door
    const dx=q.x-p.u,dy=q.y-p.v,d=Math.hypot(dx,dy)
    if(s.pause>0){s.pause-=dt;return}
    if(d<.15){
      if(s.returning){finish(o,now);return}
      drops.push({...q,a:p.h,id:o.id%5,until:now+40000})
      if(drops.length>18)drops.shift()
      s.returning=true;s.pause=.85;p.state='idle'
      return
    }
    const step=Math.min(d,dt*1.95)
    p.h=Math.atan2(dy,dx);p.phase+=step*5;p.state='walk'
    p.u+=dx*step/d;p.v+=dy*step/d
  }
  function speed(o,v,dt,now,D){
    if(!o.postStop&&D<110&&now>=(o.postCheck||0)&&!race52.running){
      o.postCheck=now+1400+rand24()*1500
      if(rand24()<.72)o.postStop=plan(o)
    }
    const s=o.postStop
    if(!s)return v
    if(o.route[0]!==s.e||o.z||o.reverse27>0||o.condition===0||o.jamContact40>now-500||o.fleeing){
      finish(o,now);return v
    }
    if(s.driver){
      if(distance(s.park,o)>.8){finish(o,now);return v}
      walk(o,s,dt,now)
      return 0
    }
    const d=s.d-o.d
    o.signal=1
    if(d<.55&&o.speed<.24){
      const exit=deliveryRoute.offset(o,1.3,1.76)
      if(distance(o,s.curb)>1.35||!deliveryRoute.walkable(exit,s.door)){
        finish(o,now);return v
      }
      s.exit=exit;s.park={x:o.x,y:o.y}
      s.driver={u:exit.x,v:exit.y,h:o.a+Math.PI/2,phase:0,state:'idle',
        look:{...parkLook69(),shirt:'#de1832',pants:'#263850',hat:1,hatCol:'#d91830',backpack:false,umbrella:false,dress:false}}
      return 0
    }
    if(o.wait>2){finish(o,now);return v}
    return Math.min(v,Math.sqrt(Math.max(0,d-.2)*5))
  }
  function draw(){
    for(let i=drops.length-1;i>=0;i--){
      const p=drops[i]
      if(p.until<tick13){drops.splice(i,1);continue}
      if(Math.abs(p.x-x)>150||Math.abs(p.y-y)>150)continue
      g.save();g.translate(p.x,p.y);g.globalAlpha*=Math.min(1,(p.until-tick13)/1200)
      postArt.parcel(g,p);g.restore()
    }
    for(const o of cars24){
      const s=o.postStop,p=s?.driver
      if(!p)continue
      pedDraw40(p)
      if(!s.returning){
        g.save();g.translate(p.u,p.v);g.rotate(p.h);g.translate(.39,0)
        postArt.parcel(g,{id:o.id%5});g.restore()
      }
    }
  }
  return {speed,draw}
})()
