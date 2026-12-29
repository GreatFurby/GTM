// Deterministic yard furnishings; only nearby cells are generated or simulated.
const industryFields65 = fields.filter(f=>f.color==='#8a877d');
const industryCells65 = new Map(), industryMoved65 = new Map(), industryMoving65 = new Set();
function yard65(u,v){return industryFields65.some(f=>u>=f.l&&u<=f.r&&v>=f.t&&v<=f.b&&inside(f.p,u,v));}
function yardFree65(u,v,r){return yard65(u,v)&&roadClear28(u,v,r+1)&&free28(u,v,r)&&!obstacle24({x:u,y:v,L:r*2,B:r*2,a:0},true);}
const yards66=new Map()
var solids66=new Map()
function point66(r,u,v){return [r.x+u*r.c-v*r.s,r.y+u*r.s+v*r.c]}
function add66([kind,x,y,a,n],id){
 const r={kind,x,y,a,n,c:Math.cos(a),s:Math.sin(a),id}
 put24(yards66,Math.floor(x/48)*512+Math.floor(y/48),r)
 if(kind==='truck'||kind==='dock'){
   const [u,v]=point66(r,kind==='dock'?-2:0,0)
   const obj=kind==='truck'?make24(fleet[n%2?9:10],[0,4,0,6,9][n],u,v,a):{x:u,y:v,L:6.06,B:2.44,a}
   r.solid=obj
   for(let i=(u-19)>>6;i<=(u+19)>>6;i++)for(let j=(v-19)>>6;j<=(v+19)>>6;j++)put24(solids66,512*i+j,obj)
 }
}
function solidHit66(o){
 if(!solids66||o.z>2)return
 const yardHit=fuel.hit(o)||farmyards.hit(o)
 if(yardHit)return yardHit
 for(const q of solids66.get((o.x>>6)*512+(o.y>>6))||[]){
   if(q.claimed)continue
   const h=overlap24(o,q)
   if(h)return [-h.i,-h.j]
 }
}
;/*@data industry*/null.forEach(add66)
function reserved66(u,v){
 const i=Math.floor(u/48),j=Math.floor(v/48)
 for(let m=i-1;m<=i+1;m++)for(let k=j-1;k<=j+1;k++)for(const r of yards66.get(m*512+k)||[]){
   const dx=u-r.x,dy=v-r.y
   if(Math.abs(dx*r.c+dy*r.s)<(r.kind==='park'?r.n*1.35+2:r.kind==='stack'?4:8)&&Math.abs(dy*r.c-dx*r.s)<(r.kind==='park'?8:5))return true
 }
 return false
}
function yardCell65(i,j){
 const key=i+','+j;if(industryCells65.has(key))return industryCells65.get(key)
 const U=i*48,V=j*48,n=i*7919+j*131
 const cell={lines:[],props:[],sites:yards66.get(i*512+j)||[]}
 industryCells65.set(key,cell)
 for(const r of cell.sites){
   if(r.kind==='park'){
     const end=r.n*1.35
     cell.lines.push([point66(r,-end,-5.7),point66(r,end,-5.7)])
     for(let k=0;k<=r.n;k++)cell.lines.push([point66(r,k*2.7-end,-5.7),point66(r,k*2.7-end,-.5)])
   }else if(r.kind!=='truck'){
     const dock=r.kind==='dock'
     for(let k=0;k<(dock?4:2+r.n%2);k++){
       const [u,v]=point66(r,(dock?2.45:-.85)+1.68*(k%2),-.78+Math.floor(k/2)*1.62)
       cell.props.push({id:'freight'+r.id+'_'+k,u,v,a:r.a+.08*(rnd(r.id+k)-.5),kind:k===3?'pallet':'crate'})
     }
   }
 }
 if(!industryFields65.some(f=>f.l<U+48&&f.r>U&&f.t<V+48&&f.b>V))return cell
 for(let k=0;k<5;k++){
  const u=U+12+rnd(n+k*17+10)*31,v=V+12+rnd(n+k*19+20)*31
  const kind=['crate','barrel','pallet'][Math.floor(rnd(n+k+40)*3)]
  if(kind==='crate'||kind==='pallet'&&rnd(n+k+210)>.36||reserved66(u,v)||!yardFree65(u,v,1.6)||cell.props.some(p=>Math.hypot(p.u-u,p.v-v)<3))continue
  cell.props.push({id:key+':'+k,u,v,kind,a:rnd(n+k+50)*6.28})
 }
 return cell
}
function paintFreight66(r,base){
 if(r.solid?.claimed||r.kind==='stack'||r.kind==='park'||base&&r.kind!=='dock')return
 g.save();g.translate(r.x,r.y);g.rotate(r.a)
 if(base){
   g.strokeStyle='#ffcb48e0';g.lineWidth=.15;g.strokeRect(-5.65,-2.62,11.3,5.24)
   for(let i=-5.4;i<5.1;i+=.57)line(i,2.52,i+.41,2.11,'#ffcb48cf',.14)
   for(let i=-2;i<2;i+=.55)line(.98,i,1.5,i+.4,'#ffcf55cc',.13)
 }else if(r.kind==='truck'){
   draw24(g,r.solid)
   for(const s of [-1,1]){g.fillStyle='#192327';g.fillRect(r.solid.L/2-.31,s*.72-.12,.22,.24)}
 }else{
   g.translate(-2,0)
   g.fillStyle='#1b212851';g.fillRect(-2.66,-.81,6.12,2.54)
   g.fillStyle='#243035';g.fillRect(-3.03,-1.22,6.06,2.44)
   g.fillStyle=['#a74830','#39617b','#307572','#a05239','#507493'][r.n];g.fillRect(-2.96,-1.15,5.92,2.3)
   for(let i=-2.68;i<2.8;i+=.31){
     line(i,-.98,i,.98,'#18213065',.115);line(i+.085,-.98,i+.085,.98,'#ffffff3d',.062)
   }
   for(const s of [-1,1]){
     line(-2.92,s*1.1,2.92,s*1.1,s<0?'#ffffff72':'#141c2959',.09)
     line(2.85,s*.08,2.85,s*.97,'#c6c7b9',.085)
     for(const t of [-1,1])disc(t*2.88,s*1.07,.08,'#282e33')
   }
 }
 g.restore()
}
function yardNearby65(rx,ry,fn){for(let i=Math.floor((x-rx)/48);i<=Math.floor((x+rx)/48);i++)for(let j=Math.floor((y-ry)/48);j<=Math.floor((y+ry)/48);j++)fn(yardCell65(i,j));}
function yardImpact65(now){
 if(bench)return;const speed=Math.hypot(vx,vy);if(speed<.35)return;
 yardNearby65(22,22,cell=>{for(const p of cell.props){
  const old=industryMoved65.get(p.id),u=old?.u??p.u,v=old?.v??p.v;
  if(old?.broken||old&&now-old.hit<180)continue;
  if(!overlap24(impactPart,{x:u,y:v,a:p.a,L:1.35,B:1.35}))continue;
  const angle=Math.atan2(vy,vx),d=Math.min(12,speed*.32),broken=p.kind==='pallet'&&speed>2;
  industryMoved65.set(p.id,{u,v,angle,d,hit:now,broken});
  industryMoving65.add(p.id);
  vx*=.98;vy*=.98;crash(p.kind==='barrel'?'metal':'wood',speed);
 }});
}
function yardStep65(now){for(const id of industryMoving65){const m=industryMoved65.get(id);if(m.d<=0){industryMoving65.delete(id);continue;}const dt=Math.min(.05,Math.max(0,(now-(m.last??m.hit))/1000));m.last=now;const d=m.d*(1-Math.exp(-dt*3));m.d-=d;const u=m.u+Math.cos(m.angle)*d,v=m.v+Math.sin(m.angle)*d;if(free28(u,v,.7)){m.u=u;m.v=v;m.roll=(m.roll||0)+d;}else m.d=0;if(m.d<.015)m.d=0;}}
function yardPaint65(w,h,z,now,markings){
 const rx=w/(2*z)+18,ry=h/(2*z)+18;
 yardNearby65(rx,ry,cell=>{
 for(const r of cell.sites)paintFreight66(r,markings);
 if(markings){for(const [a,b] of cell.lines)line(...a,...b,'#e3dfc5bb',.12);return;}
 for(const p of cell.props){const m=industryMoved65.get(p.id),u=m?.u??p.u,v=m?.v??p.v;if(Math.abs(u-x)>rx||Math.abs(v-y)>ry)continue;
 g.save();g.translate(u,v);g.rotate(p.a+(m?.roll||0)*(p.kind==='barrel'?2.4:.22));
 if(p.kind==='barrel'){disc(.23,.27,.54,'#22252b55');if(m){g.fillStyle='#455a65';g.fillRect(-.65,-.42,1.3,.84);for(const q of [-.42,.42]){g.fillStyle='#a6adb0';g.fillRect(q-.06,-.42,.12,.84);}}else{disc(0,0,.49,'#35434a');disc(0,0,.40,'#778a91');disc(.18,-.15,.07,'#333b40');}}
 else if(p.kind==='pallet'&&m?.broken){for(let k=0;k<7;k++){g.save();g.translate((rnd(k+p.u)-.5)*2.8,(rnd(k+p.v)-.5)*2.8);g.rotate(rnd(k+p.a)*6);g.fillStyle='#a77a48';g.fillRect(-.55,-.09,1.1,.18);g.restore();}}
 else {g.fillStyle='#22222255';g.fillRect(-.45,-.4,1.35,1.3);g.fillStyle=p.kind==='crate'?'#906338':'#765332';g.fillRect(-.65,-.55,1.3,1.1);for(let k=0;k<5;k++){g.fillStyle=k%2?'#b98b52':'#c69a62';g.fillRect(-.61+k*.25,-.51,p.kind==='crate'?.23:.17,1.02);}if(p.kind==='crate'){line(-.55,-.45,.55,.45,'#76502c',.16);line(-.55,.45,.55,-.45,'#76502c',.16);}else for(const q of [-.43,.43])line(-.65,q,.65,q,'#67492f',.12);}
 g.restore();}
 });
}
function factory65(p,U,V,L,W,type){return type!==4&&L>=5&&W>=3&&(yard65(U,V)||p.some(q=>yard65(...q)));}
function factoryRoof65(p,point,L,W,seed,now){
 const col=['#737f84','#8b8d85','#62717a'][Math.floor(seed*3)];
 poly([point(-L,-W),point(L,-W),point(L,W),point(-L,W)],col);
 for(let m=-L;m<L;m+=1.35)line(...point(m,-W),...point(m,W),'#303b4038',.13);
 for(let m=-L+3;m<L-2;m+=7){const a=point(m,-W*.48),b=point(m,W*.48);line(...a,...b,'#394b54',1.25);line(...a,...b,'#9cb9bf',.82);}
 for(let m=-L+3;m<L-2;m+=9){const [u,v]=point(m,W*.65);g.fillStyle='#3d474c';g.fillRect(u-.65,v-.55,1.6,1.3);g.fillStyle='#aeb8b8';g.fillRect(u-.65,v-.65,1.35,1.05);for(let k=0;k<4;k++)line(u-.48,v-.48+k*.23,u+.48,v-.48+k*.23,'#566267',.09);}
 if(seed>.27&&L>8){const [u,v]=point(L*.48,-W*.38);disc(u+.4,v+.4,.85,'#28303977');disc(u,v,.65,'#8e7770');disc(u,v,.39,'#34393b');for(let k=0;k<5;k++){const t=(((now||0)/1000*.48+k/5)%1);disc(u+t*4,v-t*2.5,.35+t*1.35,`rgba(205,212,214,${.48*(1-t)})`);}}
}
