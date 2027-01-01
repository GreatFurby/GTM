const storeSites40=(base40.storeSites||[]).map(q=>({q,p:[[q[0],q[1]]]}));
const fuelSites40=(base40.fuelSites||[]).map(q=>({q,p:[[q[0],q[1]]]}));
let nearStores40=index(storeSites40);
function brandStyle40(name){
 const s=name.toUpperCase();
 if(s.includes('JUMBO'))return ['#f3d529','#1a1a1a'];
 if(s.includes('ALDI'))return ['#1652a0','#ffffff'];
 if(s.includes('COLRUYT'))return ['#cd2425','#ffffff'];
 if(s.includes('HEMA'))return ['#e72328','#ffffff'];
 if(s.includes('DECATHLON'))return ['#008bc8','#ffffff'];
 if(s.includes('LIDL'))return ['#1456ac','#ffe32b'];
 if(s.includes('CARREFOUR'))return ['#1463a4','#ffffff'];
 if(s.includes('DELHAIZE'))return ['#d51c29','#ffffff'];
 if(s.includes('Q8'))return ['#17438a','#ffce21'];
 if(s.includes('ESSO'))return ['#e2edf2','#df242f'];
 if(s.includes('SHELL'))return ['#edc725','#d72e28'];
 if(s.includes('TOTAL'))return ['#e7e8e4','#d52a30'];
 if(s.includes('DATS'))return ['#17679b','#ffffff'];
 if(s.includes('POWER')||s.includes('GABRI'))return ['#e76a1b','#ffffff'];
 return ['#266679','#ffffff'];
}
function businessLabel40(u,v,a,name,width,height=1.05){
 const [bg,fg]=brandStyle40(name);
 g.save();g.translate(u,v);g.rotate(a);
 g.fillStyle=bg;g.fillRect(-width/2,-height/2,width,height);
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold '+(height*.68)+'px sans-serif';
 g.fillText(name,0,.03,width-.25);g.restore();
}
function storePaint40(w,h,z){
 const rx=w/(2*z)+30,ry=h/(2*z)+30,lens=Math.max(65,innerWidth/(2*z)*1.25);
 const byId=new Map(buildings.map(p=>[p.uid,p]));
 for(const {q:[X,Y,name,id]} of nearStores40(Math.max(rx,ry)+30)){
  if(Math.abs(X-x)>rx || Math.abs(Y-y)>ry)continue;
  const p=byId.get(id)||buildings.find(b=>inside(b,X,Y));if(p&&(restaurants.front(p)||postOffices.front(p)))continue
  if(!p&&/^bpost\b/i.test(name))continue
  if(!p){businessLabel40(X,Y,0,name,6,1);continue}
  let best=Infinity,edge=null;
  for(let i=0;i<p.length;i++){
   const A=p[i],B=p[(i+1)%p.length],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);
   if(L<2)continue;
   const t=Math.max(.15,Math.min(.85,((X-A[0])*dx+(Y-A[1])*dy)/(L*L))),u=A[0]+t*dx,v=A[1]+t*dy;
   const d=(u-X)**2+(v-Y)**2;if(d<best){best=d;edge={u,v,dx:dx/L,dy:dy/L,L};}
  }
  if(!edge)continue;
  // Project a low glass frontage and sign in the same pseudo-3D as buildings.
  const {u,v,dx,dy,L}=edge, angle=Math.atan2(dy,dx), half=Math.min(5,L*.38), H=depth?2.2:0;
  const U=u+(u-x)*H/lens,V=v+(v-y)*H/lens;
  line(u-dx*half,v-dy*half,u+dx*half,v+dy*half,'#4e737c',1.0);
  line(u-dx*half,v-dy*half,u+dx*half,v+dy*half,'#a8d7dc',.58);
  for(let n=-Math.floor(half/1.6);n<=Math.floor(half/1.6);n++){
   const P=n*1.6;line(u+dx*P-dy*.48,v+dy*P+dx*.48,u+dx*P+dy*.48,v+dy*P-dx*.48,'#d7e5df',.1);
  }
  businessLabel40(U,V,angle,name,Math.max(3,Math.min(L*.75,Math.max(4,name.length*.52))),1.05);
 }
}
