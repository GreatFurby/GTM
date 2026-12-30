// A junction owns a shared two-axis cycle; approaches reference that junction.
const crossingItems40 = [...(base40.mappedCrossings || []), ...(base40.inferredCrossings || [])].map(q => ({p:[[q[0],q[1]]],q}));
// One geometric stop line per approach. Keep the line, post and traffic target
// together so future red-light detection can use the same world coordinates.
const signalApproaches40 = (base40.mappedApproaches || []).map(q => {
  const [X,Y,a,width,jid,axis]=q, j=base40.mappedJunctions[jid];
  const ux=Math.cos(a), uy=Math.sin(a), distance=(X-j[0])*ux+(Y-j[1])*uy;
  let cross=null, best=8;
  for(const item of crossingItems40) {
    const c=item.q, dx=c[0]-X, dy=c[1]-Y;
    if(c[5] || Math.abs(Math.cos(c[2]-a))<.85 || Math.abs(dx*uy-dy*ux)>Math.max(3,width*.45))continue;
    const d=Math.abs(dx*ux+dy*uy);
    if(d<best){best=d;cross=c;}
  }
  // Put the stop line before the crossing, on the approach side.
  const crossDistance=cross ? (cross[0]-j[0])*ux+(cross[1]-j[1])*uy : distance-1;
  const stopDistance=Math.max(distance,crossDistance+2.5);
  const stopX=j[0]+ux*stopDistance, stopY=j[1]+uy*stopDistance;
  // The post sits by the corner, separate from the line further up the road.
  const crossingArms=(base40.mappedApproaches || []).filter(r=>r[4]===jid && r[5]!==axis);
  const crossWidth=crossingArms.length ? Math.max(...crossingArms.map(r=>r[3])) : width;
  const cornerDistance=Math.min(distance,Math.max(2.5,crossWidth/2+1));
  const postX=j[0]+ux*cornerDistance+uy*(width/2+1.25);
  const postY=j[1]+uy*cornerDistance-ux*(width/2+1.25);
  return {p:[[X,Y]],q,stopX,stopY,postX,postY};
});
let nearSignalApproaches40 = index(signalApproaches40), nearCrossings40 = index(crossingItems40);
const signalBins40 = new Map();
for (const item of signalApproaches40) {
  const key=Math.floor(item.stopX/100)+','+Math.floor(item.stopY/100);
  if(!signalBins40.has(key)) signalBins40.set(key,[]);
  signalBins40.get(key).push(item);
}
function signalState40(junction,axis,now) {
  const phase=((now/1000+(junction[3]%19))%52+52)%52;
  // 22s green, 3s amber, 1s all red, then swap axes.
  const t=(phase-axis*26+52)%52;
  return t<22 ? 2 : t<25 ? 1 : 0;
}
function drawCrossings40(w,h,z) {
  const radius=Math.max(w,h)/(2*z)+20;
  for(const {q:[X,Y,a,width,id,unmarked]} of nearCrossings40(radius)) {
    if(Math.abs(X-x)>w/(2*z)+20 || Math.abs(Y-y)>h/(2*z)+20) continue;
    if(unmarked) continue; // An explicitly unmarked crossing must not become a zebra.
    g.save();g.translate(X,Y);g.rotate(a);g.fillStyle='#f6f3e9';
    const span=Math.max(2,width-.5);
    for(let n=-span/2;n<span/2;n+=1.05) g.fillRect(-1.5,n,3,Math.min(.62,span/2-n));
    g.restore();
  }
}
function drawStopLines40(w,h,z) {
 const radius=Math.max(w,h)/(2*z)+30;
 for(const item of nearSignalApproaches40(radius)) {
  const [X,Y,a,width]=item.q, ux=Math.cos(a),uy=Math.sin(a);
  if(Math.abs(item.stopX-x)>w/(2*z)+30 || Math.abs(item.stopY-y)>h/(2*z)+30)continue;
  // Incoming lane is on the right in Belgium: half the carriageway only.
  const nX=uy,nY=-ux, half=Math.max(1,width/2-.2);
  line(item.stopX+nX*.12,item.stopY+nY*.12,item.stopX+nX*half,item.stopY+nY*half,'#f5f2e9',.35);
 }
}
function drawSignals40(w,h,z,now) {
 const radius=Math.max(w,h)/(2*z)+30;
 const lens=Math.max(65,innerWidth/(2*z)*1.25);
 for(const {q:[X,Y,a,width,jid,axis],postX,postY} of nearSignalApproaches40(radius)) {
  if(Math.abs(X-x)>w/(2*z)+30 || Math.abs(Y-y)>h/(2*z)+30)continue;
  const state=signalState40(base40.mappedJunctions[jid],axis,now);
  // The road centre and stop point are simulation coordinates. The post stands
  // beyond the road edge, on the right-hand pavement for an approaching car.
  const bx=postX, by=postY;
  const height=4.2, px=bx+(bx-x)*height/lens, py=by+(by-y)*height/lens;
  // Match the streetlamp perspective while keeping the signal face legible.
  line(bx,by,bx+height*sunShadow28.x,by+height*sunShadow28.y,'#13213766',.22);
  disc(bx,by,.22,'#363d40');
  line(bx,by,px,py,'#353d42',.24);
  line(bx-.035,by,px-.035,py,'#c7cecb',.07);
  g.save();g.translate(px,py);g.rotate(a+Math.PI/2);
  // Anchor the housing to the approach, so it turns with the world, not the camera.
  // Show the active lamps from all viewing angles for clear top-down gameplay.
  g.fillStyle='#252a2d';g.fillRect(-.34,-1.62,.68,1.66);
  g.fillStyle='#444b4c';g.fillRect(-.29,-1.56,.58,1.52);
  for(let i=0;i<3;i++) {
   g.fillStyle=i===state?['#ff3831','#ffc537','#38eb62'][i]:['#552522','#5a471e','#22442a'][i];
   g.beginPath();g.arc(0,-1.32+i*.48,.18,0,Math.PI*2);g.fill();
  }
  g.restore();
 }
}
// Geometry stays fixed until the streamed signal bins are replaced.
// Weak keys allow discarded road segments to leave the cache.
let approachesByEdge40=new WeakMap()
function approaches40(e){
 const cached=approachesByEdge40.get(e)
 if(cached)return cached
 const matches=[]
 const steps=Math.max(1,Math.ceil(e.L/70)), seen=new Set();
 for(let i=0;i<=steps;i++) {
  const d=e.L*i/steps, bx=Math.floor((e.X+e.c*d)/100), by=Math.floor((e.Y+e.s*d)/100);
  for(let xx=bx-1;xx<=bx+1;xx++)for(let yy=by-1;yy<=by+1;yy++)for(const item of signalBins40.get(xx+','+yy)||[]) {
   if(seen.has(item))continue;seen.add(item);
   const [,,a,w,jid,axis]=item.q, X=item.stopX, Y=item.stopY;
   if(e.c*Math.cos(a)+e.s*Math.sin(a)>-.75)continue;
   const along=(X-e.X)*e.c+(Y-e.Y)*e.s, lateral=Math.abs((X-e.X)*e.s-(Y-e.Y)*e.c);
   if(along < 0 || along>e.L || lateral>Math.max(4,w*.6))continue;
   matches.push({along,jid,axis})
  }
 }
 approachesByEdge40.set(e,matches)
 return matches
}

// Limit the desired speed for a red approach ahead on the planned route.
function signalSpeed40(o,now) {
 let dist=-o.d, result=railTraffic.speedLimit(o);
 for(const e of o.route) {
  if(dist>100)break;
  if(!e.r?.lowerT)for(const {along,jid,axis} of approaches40(e)){
   const ahead=dist+along-o.L/2-.5
   if(ahead < -1 || ahead>100)continue
   const state=signalState40(base40.mappedJunctions[jid],axis,now)
   if(state===2)continue
   // Do not demand a sudden stop for an amber light when already too close.
   if(state===1 && ahead<o.speed*o.speed/(2*o.m.brake)+2)continue
   result=Math.min(result,Math.sqrt(Math.max(0,ahead)*2*o.m.brake*.65))
  }
  dist+=e.L
 }
 return result
}
