// Deterministic beach life, generated only for visible beach cells.
const beachUmbrellas40=new Map(), beachGulls40=new Map(), beachPeople40=new Map(), flyingGullsDraw40=[];
let beachDt40=0, beachMovers40=[], beachNow40=0;
const beachPalette40=['#ef6251','#3d9fc7','#f4c453','#f5eee0','#e678a8','#64b779'];
function beachDay40(){
 const h=weather40.minutes/60;
 return Math.max(0,Math.min(1,(h-6.5)/1.2,(20.5-h)/1.5)) * (1-Math.min(.7,weather40.rain*.7));
}
function onBeach40(fs,u,v){
 return fs.some(f=>f.beach30 && bounds13(f,u,v) && inside(f.p,u,v));
}
function beachCells40(fs,rx,ry,fn){
 const candidates=fs.filter(f=>f.beach30 && f.l<x+rx+20 && f.r>x-rx-20 && f.t<y+ry+20 && f.b>y-ry-20);
 if(!candidates.length)return;
 for(let i=Math.floor((x-rx-12)/17);i<=Math.floor((x+rx+12)/17);i++)
  for(let j=Math.floor((y-ry-12)/17);j<=Math.floor((y+ry+12)/17);j++){
   const seed=i*9127+j*773, u=i*17+2+rnd(seed)*13, v=j*17+2+rnd(seed+1)*13;
   if(onBeach40(candidates,u,v) && roadClear28(u,v,2)) fn(u,v,seed,i+','+j);
  }
}
function beachStep40(dt,now,fs){
 if(bench || sink)return;
 beachDt40=dt; beachNow40=now;
 beachMovers40=[];
 if(!onFoot && !air20 && !sink) beachMovers40.push({c:player,cvx:vx,cvy:vy});
 for(const c of cars24) {
  if(Math.abs(c.x-x)>180 || Math.abs(c.y-y)>180)continue;
  const [cvx,cvy]=velocity25(c); beachMovers40.push({c,cvx,cvy});
 }
 for(const [key,p] of beachPeople40)if(now-p.seen>12000)beachPeople40.delete(key);
 const speed=Math.hypot(vx,vy);
 beachCells40(fs,12,12,(u,v,seed,key)=>{
  if(rnd(seed+5)>.39)return;
  let q=beachUmbrellas40.get(key);
  const U=q?q.u:u, V=q?q.v:v;
  if(!onFoot && speed>.8 && Math.hypot(x-U,y-V)<player.L*.55+1.1){
   if(!q){q={u,v,dx:0,dy:0};beachUmbrellas40.set(key,q)}
   q.dx+=vx*.25;q.dy+=vy*.25;
  }
 });
 for(const [key,q] of beachUmbrellas40){
  q.u+=q.dx*dt;q.v+=q.dy*dt;q.dx*=Math.exp(-dt*2);q.dy*=Math.exp(-dt*2);
  if(Math.hypot(q.u-x,q.v-y)>800)beachUmbrellas40.delete(key);
 }
 beachCells40(fs,25,25,(u,v,seed,key)=>{
  if(rnd(seed+9)>.32 || Math.hypot(x-u,y-v)>12 || speed<1)return;
  const old=beachGulls40.get(key);
  if(!old || now>old.until)beachGulls40.set(key,{start:now,until:now+6500,dx:(u-x)/(Math.hypot(u-x,v-y)||1),dy:(v-y)/(Math.hypot(u-x,v-y)||1)});
 });
 for(const [key,q] of beachGulls40)if(now>q.until)beachGulls40.delete(key);
}
// These people have real positions while fleeing and returning; they no longer
// follow a purely visual offset tied to the car's instantaneous position.
function beachPerson40(u,v,h,seed,state='idle',phase=0,key=String(seed)){
 let p=beachPeople40.get(key);
 if(!p){p={u,v,h,state:'normal',prefSide:rnd(seed+17)<.5?-1:1,phase,seen:beachNow40};beachPeople40.set(key,p)}
 p.seen=beachNow40;
 let threat=null, earliest=Infinity;
 for(const m of beachMovers40){
  const time=pedThreat40(p,m.c,m.cvx,m.cvy);
  if(time>0 && time<earliest){threat=m;earliest=time;}
 }
 if(threat && (p.state!=='flee' || beachNow40>(p.rechoose||0))){
  pedChooseDodge40(p,threat.c,threat.cvx,threat.cvy);
  p.state='flee';p.fleeUntil=beachNow40+1500;p.rechoose=beachNow40+500;
 }
 if(p.state==='flee'){
  const step=Math.min(.14,beachDt40*5),nu=p.u+p.dodgeUx*step,nv=p.v+p.dodgeUy*step;
  if(pedFree40(nu,nv,.28)){p.u=nu;p.v=nv;}
  else if(threat){pedChooseDodge40(p,threat.c,threat.cvx,threat.cvy);}
  p.h=Math.atan2(p.dodgeUy,p.dodgeUx);p.phase+=beachDt40*15;
  if(!threat && beachNow40>=p.fleeUntil)p.state='return';
 }else if(p.state==='return'){
  const dx=u-p.u,dy=v-p.v,d=Math.hypot(dx,dy),step=Math.min(d,beachDt40*1.6);
  if(d<.15){p.u=u;p.v=v;p.state='normal';}
  else if(pedFree40(p.u+dx/d*step,p.v+dy/d*step,.28)){
   p.u+=dx/d*step;p.v+=dy/d*step;p.h=Math.atan2(dy,dx);p.phase+=beachDt40*7;
  }else if(!p.blockedSince)p.blockedSince=beachNow40;
  else if(beachNow40-p.blockedSince>5000){beachPeople40.delete(key);return false;}
 }else {p.u=u;p.v=v;p.h=h;p.phase=phase;p.blockedSince=0;}
 for(const m of beachMovers40){
  if(pedSeparate40(p,m.c)){
   p.state='flee';p.fleeUntil=beachNow40+1500;p.rechoose=beachNow40+500;
  }
 }
 const look={shirt:beachPalette40[Math.floor(rnd(seed+11)*beachPalette40.length)],pants:'#34536a',skin:['#f1c7a3','#d9a57d','#b57e59'][Math.floor(rnd(seed+3)*3)],hair:'#493629',hat:0,hatCol:'#ffffff',backpack:false,bagCol:'#333',dress:false,umbrella:false,umbCol:'#333',scale:.95};
 pedDraw40({u:p.u,v:p.v,h:p.h,phase:p.phase,state:p.state==='flee'?'dodge':p.state==='return'?'walk':state,look});
 return p.state==='normal';
}
function beachUmbrellaDraw40(u,v,seed){
 const r=1.25, c=beachPalette40[Math.floor(rnd(seed+13)*beachPalette40.length)];
 line(u,v,u+1.8*sunShadow28.x,v+1.8*sunShadow28.y,'#28344644',.2);
 disc(u,v,r,'#f8f3da');
 for(let n=0;n<8;n+=2){g.beginPath();g.moveTo(u,v);g.arc(u,v,r,n*Math.PI/4,(n+1)*Math.PI/4);g.closePath();g.fillStyle=c;g.fill()}
 disc(u,v,.09,'#504c44');
}
function beachGullDraw40(u,v,phase,flying){
 const wing=flying?.35+.25*Math.sin(phase*8):.18;
 line(u-.75,v+wing,u,v-.04,'#edf0e7',.18);line(u,v-.04,u+.75,v+wing,'#edf0e7',.18);
 disc(u,v,.16,'#f8f8ed');
}
function beachDraw40(fs,w,h,z,now){
 flyingGullsDraw40.length=0;
 const rx=w/(2*z)+10,ry=h/(2*z)+10,day=beachDay40(),t=now*.001;
 beachCells40(fs,rx,ry,(u,v,seed,key)=>{
  const type=Math.floor(rnd(seed+2)*7), umbrella=rnd(seed+5)<.39;
  const q=beachUmbrellas40.get(key), U=q?q.u:u,V=q?q.v:v;
  if(umbrella && (day>.08 || rnd(seed+23)<.27))beachUmbrellaDraw40(U,V,seed);
  if(day>.05){
   g.save();g.globalAlpha=day;
   if(type===0 || type===1){
    g.save();g.translate(u+2,v+2);g.rotate(rnd(seed)*6.28);g.fillStyle=beachPalette40[Math.floor(rnd(seed+4)*6)];g.fillRect(-1.3,-.6,2.6,1.2);g.fillStyle='#ffedcd';g.fillRect(-1.2,-.55,.25,1.1);g.restore();
    beachPerson40(u+2,v+2,.5,seed,'idle',0,key+':0');
   }else if(type===2 || type===3){
    const p1=beachPerson40(u-2,v,0,seed,'walk',t*3,key+':0'),p2=beachPerson40(u+2,v,Math.PI,seed+7,'walk',t*3+1,key+':1');
    if(p1 && p2)disc(u+Math.sin(t*2)*2,v-.45-Math.abs(Math.cos(t*2))*.7,.22,'#fff0c1');
   }else if(type===4){
    const present=beachPerson40(u,v,0,seed,'idle',0,key+':0');
    const kx=u+3+Math.sin(t)*.5,ky=v-3+Math.cos(t*.8)*.5;
    if(present){line(u,v,kx,ky,'#f7f1dc',.04);poly([[kx,ky-1],[kx+.65,ky],[kx,ky+1],[kx-.65,ky]],'#eb6358');}
   }else if(type===5){
    // Small beach volleyball court, net, players and bouncing ball.
    g.strokeStyle='#eee2bd';g.lineWidth=.12;g.strokeRect(u-4,v-2.5,8,5);line(u,v-2.5,u,v+2.5,'#e7e6df',.17);
    const p1=beachPerson40(u-2,v,0,seed,'walk',t*3,key+':0'),p2=beachPerson40(u+2,v,Math.PI,seed+2,'walk',t*3+1,key+':1');
    if(p1 && p2)disc(u+Math.sin(t*1.7)*2,v-1-Math.abs(Math.cos(t*1.7)),.23,'#f7e67a');
   }else beachPerson40(u,v,t*.2,seed,'walk',t*3,key+':0');
   g.restore();
  }
  if(rnd(seed+9)<.32){
   const flying=beachGulls40.get(key),elapsed=flying?Math.max(0,(now-flying.start)/1000):0;
   const gu=u+4+(flying?flying.dx*elapsed*4:Math.sin(t*.3+seed)*.8),gv=v+4+(flying?flying.dy*elapsed*4:Math.cos(t*.3+seed)*.8);
   if(flying) flyingGullsDraw40.push([gu,gv,t]);
   else beachGullDraw40(gu,gv,t,false);
  }
 });
 // Walkers on mapped pedestrian promenades close to the coast.
 if(day>.08){
  g.save();g.globalAlpha=day;
  for(const p of nearPaving40(Math.max(rx,ry)+20)){
   if(!p.w || !['pedestrian','footway'].includes(p.kind) || p.p.length<2)continue;
   for(let i=1;i<p.p.length;i++){
    const A=p.p[i-1],B=p.p[i],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);
    if(L<5)continue;
    const count=Math.min(8,Math.floor(L/19)+1);
    for(let n=0;n<count;n++){
     const f=((t*(.9+n%2*.25)+n*19+(p.id%37))%(2*L))/(2*L),pos=f<.5?f*2:2-f*2;
     const U=A[0]+dx*pos,V=A[1]+dy*pos;
     if(Math.abs(U-x)>rx || Math.abs(V-y)>ry || coastDistance30(U,V)>160)continue;
     beachPerson40(U,V,Math.atan2(dy,dx)+(f>.5?Math.PI:0),p.id+n,'walk',t*4+n,'prom:'+p.id+':'+i+':'+n);
    }
   }
  }
  g.restore();
 }
 // An occasional sailboat, positioned only inside mapped sea water.
 for(const f of fs){
  if(f.color!=='#537f91' || (!f.seaWest&&!f.p.some(p=>p[1]===-20000)))continue;
  for(let i=Math.floor((x-rx)/180);i<=Math.floor((x+rx)/180);i++)for(let j=Math.floor((y-ry)/180);j<=Math.floor((y+ry)/180);j++){
   const seed=i*397+j*53;if(rnd(seed)>.22)continue;
   const U=i*180+30+(t*1.2+seed%120+120)%120,V=j*180+75;
   if(!bounds13(f,U,V)||!inside(f.p,U,V)||coastDistance30(U,V)>230)continue;
   poly([[U-2.5,V],[U+2.5,V],[U+1.6,V+1],[U-1.6,V+1]],'#654a39');
   line(U,V,U,V-2.7,'#473c32',.12);poly([[U,V-2.6],[U,V],[U+1.8,V-.2]],'#f6f1db');
  }
 }
}

// Draw airborne gulls after vehicles, in world coordinates.
function flyingGullsPaint40(){
 for(const [u,v,t] of flyingGullsDraw40)beachGullDraw40(u,v,t,true);
}
