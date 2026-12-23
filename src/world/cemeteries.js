// Cemetery plots are cached ground art; raised monuments are spatially indexed,
// movable world objects, keyed by stable OSM feature/row/column IDs.
const graveBins100 = new Map();
const graveKey100=(u,v)=>Math.floor(u/16)+':'+Math.floor(v/16);
let cemeteryGravel100;
const cemeteryStones100=[
 ['#c5c4ba','#e3e1d6','#868980'], ['#797c80','#aeb1b0','#505457'],
 ['#a7a29a','#d2cdc0','#716e68'], ['#b5aaa0','#d9cbbd','#827970'],
 ['#484d52','#7b8287','#31383d']
];
function resetGraves100(){graveBins100.clear()}
function nearbyGraves100(u,v,r,binsV=graveBins100){
 const found=[];
 for(let i=Math.floor((u-r)/16);i<=Math.floor((u+r)/16);i++)
  for(let j=Math.floor((v-r)/16);j<=Math.floor((v+r)/16);j++)
   for(const q of binsV.get(i+':'+j)||[])
    if(Math.abs(q.x-u)<=r&&Math.abs(q.y-v)<=r)found.push(q);
 return found;
}
function cemeteryHash100(s){
 let h=2166136261;
 for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 return h>>>0;
}
function cemeteryLayout100(f,clear,binsV=graveBins100){
 const plots=[],paths=[];
 if(!f.closed||f.L<1.3||f.B<1.5)return {plots,paths};
 const seed=cemeteryHash100(f.uid);
 const choose=(row,col,salt=0)=>rnd(cemeteryHash100(seed+':'+row+':'+col+':'+salt));
 // Consistent row alignment, double walking aisle and occasional cross aisles.
 // Limit very large bounding-box scans without filling just one end of the plot.
 const stretch=Math.max(1,Math.sqrt((4*f.L*f.B)/90000));
 const dx=1.95*stretch,dy=3.45*stretch;
 const ncol=Math.floor((2*f.L-2.8)/dx)+1,nrow=Math.floor((2*f.B-3.1)/dy)+1;
 const central=f.L>=8, transverse=f.B>=8;
 if(central)paths.push([-.85,-f.B,1.7,2*f.B]);
 if(transverse)paths.push([-f.L,-.95,2*f.L,1.9]);
 for(let row=0;row<nrow;row++){
  const j=(row-(nrow-1)/2)*dy;
  if(transverse&&Math.abs(j)<2.05)continue;
  // Wider cross aisles every four rows; the gaps are not merely random holes.
  if(nrow>8&&row%5===4){
   paths.push([-f.L,j-.65,2*f.L,1.3]);continue;
  }
  for(let col=0;col<ncol;col++){
   const i=(col-(ncol-1)/2)*dx;
   if(central&&Math.abs(i)<1.65)continue;
   // A few whole empty groups, plus individual empty plots, leave lawn space.
   if(ncol>5&&nrow>3&&choose(Math.floor(row/2),Math.floor(col/4),31)<.19)continue;
   if(choose(row,col,2)<(ncol*nrow<8?.10:.23))continue;
   const type=choose(row,col,4),kind=type<.75?'stone':type<.90?'cross':type<.97?'family':'angel';
   const wide=kind==='family'?1.42:kind==='angel'?1.28:1.13+choose(row,col,8)*.16;
   const len=2.05+choose(row,col,9)*.26;
   const [u,v]=f.at(i,j), footprint=[];
   for(const U of [-wide/2-.17,0,wide/2+.17])for(const V of [-len/2-.18,0,len/2+.18])footprint.push(f.at(i+U,j+V));
   if(!footprint.every(([X,Y])=>f.contains(X,Y)&&clear(X,Y)))continue;
   if(nearbyGraves100(u,v,3,binsV).some(q=>Math.hypot(q.cx-u,q.cy-v)<1.65))continue;
   const [X,Y]=f.at(i,j-len/2+.23);
   const id='grave:'+f.uid+':'+row+':'+col;
   const q={id,x:X,y:Y,cx:u,cy:v,i,j,a:f.a,kind,wide,len,
    stone:Math.floor(choose(row,col,6)*cemeteryStones100.length),
    style:Math.floor(choose(row,col,12)*3),
    flower:choose(row,col,11),seed:cemeteryHash100(id),
    H:kind==='angel'?1.65:kind==='cross'?1.3:kind==='family'?1.18:.82+choose(row,col,10)*.34};
   put24(binsV,graveKey100(X,Y),q);plots.push(q);
  }
 }
 return {plots,paths};
}
function gravelCemetery100(g){
 if(!cemeteryGravel100){
  const c=document.createElement('canvas');c.width=c.height=128;
  const p=c.getContext('2d');p.fillStyle='#b8ad96';p.fillRect(0,0,128,128);
  for(let i=0;i<1900;i++){
   p.fillStyle=['#a39a87','#d8cbb1','#938976','#c7bca6'][i%4];
   p.fillRect(rnd(i+120)*128,rnd(i+739)*128,1+rnd(i+61)*2,1+rnd(i+91)*1.5);
  }
  cemeteryGravel100=g.createPattern(c,'repeat');cemeteryGravel100.setTransform(new DOMMatrix().scale(.08));
 }
 return cemeteryGravel100;
}
function cemeteryGround100(g,f,layout){
 g.fillStyle=paint(8,0);g.fill('evenodd');g.clip('evenodd');
 g.fillStyle='#778b5540';g.fillRect(f.l,f.u,f.r-f.l,f.b-f.u);
 g.translate(f.X,f.Y);g.rotate(f.a);
 for(const [u,v,w,h] of layout.paths){
  g.fillStyle='#8c856d';g.fillRect(u-.08,v-.08,w+.16,h+.16);
  g.fillStyle=gravelCemetery100(g);g.fillRect(u,v,w,h);
 }
 for(const q of layout.plots){
  const {i,j,wide:W,len:L}=q;
  // Limit ground paint to the current 100 m raster tile, including overscan.
  if(Math.abs(q.cx-x)>56||Math.abs(q.cy-y)>56)continue;
  const [col,light,dark]=cemeteryStones100[q.stone];
  g.save();g.translate(i,j);
  g.fillStyle='#22332066';g.fillRect(-W/2+.09,-L/2+.11,W,L);
  g.fillStyle=dark;g.fillRect(-W/2,-L/2,W,L);
  g.fillStyle=light;g.fillRect(-W/2,-L/2,W-.07,L-.08);
  g.fillStyle=q.style===0?col:q.style===1?'#71624b':gravelCemetery100(g);
  g.fillRect(-W/2+.095,-L/2+.13,W-.19,L-.26);
  if(q.style===0){
   g.fillStyle=dark;g.fillRect(-W*.31,-.34,W*.62,.045);g.fillRect(-W*.23,-.19,W*.46,.035);
  }
  if(q.flower<.52){
   g.fillStyle='#465c36';g.fillRect(-W*.33,L*.19,W*.66,L*.27);
   for(let k=0;k<6;k++){
    const u=(rnd(q.seed+k*3)-.5)*W*.52,v=L*.25+rnd(q.seed+k*9)*L*.16;
    g.fillStyle=['#e3c2a1','#f0ece1','#ba5c55','#e0bf55'][Math.floor(q.flower*7+k)%4];
    g.beginPath();g.arc(u,v,.065,0,Math.PI*2);g.fill();
   }
  }
  g.fillStyle=dark;g.fillRect(-W*.44,-L/2+.04,W*.88,.39);
  g.fillStyle=col;g.fillRect(-W*.44,-L/2+.04,W*.88,.33);
  g.fillStyle=light;g.fillRect(-W*.44,-L/2+.04,W*.88,.065);
  g.restore();
 }
}
// 3D-style extrusion: the upright face and its thickness are projected into
// the top-down world; on impact the entire monument pivots and falls away.
function graveArt100(q,now){
 const hit=!bench&&debris.get(q.id),t=hit?Math.max(0,(now-hit.now)/1000):0;
 const p=hit?Math.min(1,t/.55):0,fall=Math.sin(p*Math.PI/2);
 const turn=hit?Math.atan2(Math.sin(hit.angle+Math.PI/2-q.a),Math.cos(hit.angle+Math.PI/2-q.a)):0;
 const a=q.a+turn*fall, H=q.H, W=q.wide, [col,light,dark]=cemeteryStones100[q.stone];
 const shadeX=(q.x-x)*.008,shadeY=(q.y-y)*.008;
 const c=Math.cos(a),s=Math.sin(a);
 const leanX=depth?(shadeX*c+shadeY*s)*(1-fall):0;
 const leanY=depth?(-shadeX*s+shadeY*c)*(1-fall):0;
 const lift=.56+.44*fall;
 g.save();g.translate(q.x,q.y);g.rotate(a);
 if(hit)g.translate(0,-Math.min(.6,hit.speed*.035)*fall);
 const pt=(u,h,side=0)=>[u+h*leanX+.075*side,-h*lift+h*leanY+.15*side];
 const face=(points,color,side=0)=>{
  g.fillStyle=color;g.beginPath();points.forEach(([u,h],i)=>{const [U,V]=pt(u,h,side);if(i)g.lineTo(U,V);else g.moveTo(U,V)});g.closePath();g.fill();
 };
 const solid=(points,color=col,edge=light)=>{
  face(points,dark,1);face(points,color);
  const [u,h]=points[0], [U,V]=pt(u,h);
  g.beginPath();g.moveTo(U,V);
  for(let k=1;k<points.length;k++)g.lineTo(...pt(...points[k]));
  g.strokeStyle=edge;g.lineWidth=.035;g.stroke();
 };
 // Contact shadow hugs the base on impact; upright shadows extend beyond the stone.
 g.fillStyle='#15241e60';g.beginPath();g.ellipse(.16,.10-H*(.28+.18*fall),W*.53,H*(.35+.14*fall),0,0,Math.PI*2);g.fill();
 if(q.kind==='cross'){
  const b=W*.12,w=W*.40,h=H*.69,z=H*.09;
  solid([[-b,0],[-b,h-z],[-w,h-z],[-w,h+z],[-b,h+z],[-b,H],[b,H],[b,h+z],[w,h+z],[w,h-z],[b,h-z],[b,0]]);
 }else if(q.kind==='angel'){
  // Distinct pale wings, bowed head, hands raised to the face and draped robe.
  const wing=W*.48,body=W*.22;
  solid([[-body,H*.32],[-wing,H*.58],[-wing,H*.86],[-W*.34,H*.91],[-W*.16,H*.72],[0,H*.48]],'#abaea6','#e6e3d8');
  solid([[body,H*.32],[wing,H*.58],[wing,H*.86],[W*.34,H*.91],[W*.16,H*.72],[0,H*.48]],'#c5c7be','#eeece2');
  solid([[-body,0],[-body*.8,H*.42],[-W*.14,H*.68],[-W*.03,H*.76],[W*.14,H*.65],[W*.16,H*.37],[body,0]],'#d0d1c7','#f2f0e5');
  for(const d of [-1,1]){
   const [u,v]=pt(d*W*.11,H*.1),[U,V]=pt(d*W*.075,H*.38);
   g.strokeStyle='#a5a79f';g.lineWidth=.045;g.beginPath();g.moveTo(u,v);g.lineTo(U,V);g.stroke();
  }
  const [hx,hy]=pt(-W*.06,H*.85);
  g.fillStyle='#b8b9b1';g.beginPath();g.ellipse(hx+.05,hy+.07,W*.15,H*.073,0,0,Math.PI*2);g.fill();
  g.fillStyle='#e2e0d6';g.beginPath();g.ellipse(hx,hy,W*.14,H*.065,0,0,Math.PI*2);g.fill();
  solid([[-W*.12,H*.52],[-W*.24,H*.64],[-W*.15,H*.80],[-W*.07,H*.78],[-W*.13,H*.65],[-W*.02,H*.58]],'#bbbdb3','#e6e5d9');
 }else{
  const w=W*(q.kind==='family'?.48:.40), shoulder=H*(q.style===0?.78:.87);
  const outline=q.style===0?[[-w,0],[-w,shoulder],[-w*.70,H*.95],[0,H],[w*.70,H*.95],[w,shoulder],[w,0]]
   :q.style===1?[[-w,0],[-w,H*.87],[-w*.82,H],[w*.82,H],[w,H*.87],[w,0]]
   :[[-w,0],[-w,H*.9],[-w*.62,H],[w*.62,H],[w,H*.9],[w,0]];
  solid(outline);
  for(let j=0;j<3;j++){
   const h=H*(.36+j*.14),l=w*(j===2?.62:.73);
   g.strokeStyle=q.stone===4?'#aab0b1':dark;g.lineWidth=.038;g.beginPath();g.moveTo(...pt(-l,h));g.lineTo(...pt(l,h));g.stroke();
  }
  if(q.kind==='family'){solid([[-W*.48,0],[-W*.48,H*.16],[W*.48,H*.16],[W*.48,0]],dark,light)}
 }
 if(hit&&p<1){
  g.globalAlpha=(1-p)*.85;
  for(let i=0;i<5;i++){
   const t=p*(.5+rnd(q.seed+i)*1.3),u=(rnd(q.seed+i*3)-.5)*t;
   g.fillStyle=light;g.fillRect(u,-t,.065,.09);
  }
 }
 g.restore();
}
function gravesDraw100(w,h,z,now){
 const rx=w/(2*z)+4,ry=h/(2*z)+4;
 for(const q of nearbyGraves100(x,y,Math.max(rx,ry)))
  if(Math.abs(q.x-x)<rx&&Math.abs(q.y-y)<ry)graveArt100(q,now);
}
function gravesImpact100(now){
 if(!impactPart)return;
 const speed=Math.hypot(vx,vy);
 if(speed<.35)return;
 for(const q of nearbyGraves100(x,y,Math.max(impactPart.L,impactPart.B)/2+2)){
  if(debris.has(q.id))continue;
  // Test the actual headstone footprint against each of the vehicle's parts.
  if(!overlap24({x,y,a,L:impactPart.L,B:impactPart.B},{x:q.x,y:q.y,a:q.a,L:q.wide*.85,B:q.kind==='angel'?.45:.31}))continue;
  const angle=Math.atan2(vy,vx);
  const weight=q.kind==='family'||q.kind==='angel'?.83:q.kind==='cross'?.93:.89;
  const retain=weight**Math.min(1.3,1250/Math.max(150,player.m.mass));
  rememberDamage(debris,q.id,{u:q.x,v:q.y,kind:'grave',now,speed,angle},q.x,q.y);
  vx*=retain;vy*=retain;shake25=Math.max(shake25,Math.min(3,speed*(1-retain)));
  crash('stone',speed);
 }
}
