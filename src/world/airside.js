const airside=(()=>{
  const {fields,key,lights,label}=airports
  const {light,models}=airArt
  const workers=[]
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function at(u,v,a){g.save();g.translate(u,v);g.rotate(a)}
  function circle(x,y,r,c,w){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  function metal(x,y,w,h,colors){
    const fill=g.createLinearGradient(x,y,x,y+h)
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v))
    box(x,y,w,h,fill)
  }
  function tower(u,v,t){
    at(u,v,0)
    const sun=sunShadow28
    line(0,0,17*sun.x,17*sun.y,'#11182866',5)
    disc(17*sun.x,17*sun.y,5.6,'#11182866')
    const dx=(u-x)*.11,dy=(v-y)*.11
    disc(0,0,3.8,'#535956');line(0,0,dx,dy,'#747d7d',5.8)
    line(-.7,-.6,dx-.7,dy-.6,'#d7d6c6',3.3)
    g.translate(dx,dy)
    const ring=(r,c)=>poly(Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r]),c)
    ring(6.7,'#192938');ring(6.5,'#adb5b1');ring(6.1,'#394951')
    for(let i=0;i<8;i++){
      g.rotate(Math.PI/4)
      metal(-2.04,-5.43,4.08,1.35,['#1a394f','#87c6db','#446b78'])
      box(-1.97,-5.43,.14,1.34,'#c7e4ea')
      if(i%2===0)light(0,-5.94,.18,'#ff5538')
    }
    ring(4.65,'#e1e2d9');ring(4.33,'#818b91')
    for(let i=-2;i<=2;i++)box(i*1.35,-2.5,.06,5,'#556169')
    disc(0,0,2,'#45565f');disc(0,0,1.57,'#c6cfd1')
    g.rotate(t*1.65);box(-2.85,-.37,5.7,.74,'#94291e')
    for(let j=-2;j<3;j+=2)box(j-.4,-.37,.8,.74,'white')
    disc(0,0,.53,'#34414c')
    if(t%1.3<.5)light(0,0,.42,'#ff381b')
    g.restore()
  }
  function roof(p,point,L,W){
    const b=fields.find(f=>Math.abs(p.info.U-f.x)<2300&&Math.abs(p.info.V-f.y)<2200)
    if(!b)return false
    const site=b.buildings.find(o=>o.p.length>2&&inside(o.p,p.info.U,p.info.V))
    if(!site)return false
    const terminal=site.type==='terminal'
    const {cs,sn,H}=p.info
    at(...point(0,0),Math.atan2(sn,cs))
    const extent=Math.max(L,W)*2.8
    for(let j=-extent;j<extent;j+=6){
      metal(-extent,j,extent*2,6,terminal?['#394c59','#cbd7d9','#627583']:['#556270','#aebabb','#dbe2dd','#697677'])
      for(let k=0;k<6;k+=.64)box(-extent,j+k,extent*2,.09,'#29394349')
    }
    for(let i=-L;i<L;i+=8){
      box(i,-W*.4,5.8,1.5,'#324753');box(i+.1,-W*.4+.1,5.5,.93,'#91ced6')
      box(i,W*.55,5.8,.29,'#474e53')
    }
    box(-L,-1.7,L*2,3.4,'#1b374b')
    label(terminal?b.name.toUpperCase():b.code,0,0,Math.min(2.4,L*.21),'#f8f4dc')
    g.restore();return true
  }
  function cart(u,v,t){
    at(u,v,0)
    for(let i=0;i<3;i++){
      const X=-i*3.1
      box(X-1.6,-.49,3.15,1.43,'#161d2559')
      box(X-1.5,-.05,3.2,.1,'#3a4143')
      for(const s of [-1,1])box(X-.9,s*.65-.11,1.7,.22,'#202628')
      metal(X-1.18,-.64,2.4,1.28,['#67777b','#dce5e4','#899699'])
      if(!i){
        box(X-.43,-.56,.84,1.12,'#233c4b');box(X-.49,-.56,.61,1.12,'#f9b423')
        if(t%.65<.32)light(X-.21,0,.17,'#ffb025')
      }else for(let j=0;j<3;j++){
        box(X-1+j*.68,-.52,.62,1.02,['#a35740','#846b44','#324c63'][j])
        box(X-.75+j*.68,-.52,.07,1.02,'#ffc471')
      }
    }
    g.restore()
  }
  function ramp(o,t){
    const [L,B]=models[o.kind]
    at(o.x,o.y,o.a)
    for(const s of [-1,1])for(const j of [-1,1]){
      const U=j*L*.48,V=s*B*.43
      box(U-.29,V-.29,.58,.58,'#6d4031');disc(U,V,.24,'#fe6a20');disc(U,V,.12,'#fff3da')
    }
    if(L>12)cart(L*.28+Math.sin(t*.21)*L*.16,B*.33,t)
    if(L>25){
      metal(-L*.32,-B*.31,6.6,2.6,['#535e64','#fff9ec','#9aa6a1'])
      box(-L*.32+2,-B*.31,.44,2.6,'#c4482a')
      for(let j=0;j<4;j++)box(-L*.31+j*1.4,-B*.31-1.4,1.28,1.2,'#bf985d')
    }
    g.restore()
    for(let i=0;i<(L>20?4:2);i++){
      const phase=t*.42+i*2.7,b=L*.32+Math.sin(phase)*2.8,d=(i%2?-1:1)*(B*.21+i*.7)
      const u=o.x+Math.cos(o.a)*b-Math.sin(o.a)*d,v=o.y+Math.sin(o.a)*b+Math.cos(o.a)*d
      if(Math.hypot(u-x,v-y)<4)continue
      const look=workers[i]??={...parkLook69(),shirt:i%2?'#ff8b1e':'#d7fa35',pants:'#264759',hat:1,hatCol:'#f5edda',dress:false,backpack:false,umbrella:false}
      pedDraw40({u,v,look,h:o.a+(Math.cos(phase)<0?Math.PI:0),state:'walk',phase:t*6+i})
      at(u,v,o.a);box(-.13,-.24,.088,.48,'#fbfff0');g.restore()
    }
  }
  function ground(w,h,z){
    const t=aviation.time,r=Math.hypot(w,h)/(2*z)+10
    const night=weather40.look.nightness
    for(let i=Math.floor((x-r)/100);i<=Math.floor((x+r)/100);i++)
      for(let j=Math.floor((y-r)/100);j<=Math.floor((y+r)/100);j++)
        for(const q of lights.get(i*65536+j)||[]){
          disc(q.x,q.y,.22,'#48463d')
          light(q.x,q.y,night>.18 ? .48 : .23,q.color,.52+.48*night)
        }
    for(const f of fields){
      for(const [u,v] of f.socks)if(Math.hypot(u-x,v-y)<r){
        line(u,v,u+2,v+3,'#15192155',.3)
        at(u,v,Math.sin(t*.17)+weather40.wind*.8)
        disc(0,0,.47,'#58616a')
        for(let i=0;i<6;i++)box(i*.67,Math.sin(t*6-i)*.08-.45+i*.042,.7,.9-.084*i,i%2?'#fff3d4':'#e55232')
        g.restore()
      }
    }
    for(const o of aviation.traffic)if(!o.claimed&&(o.parked||o.phase==='service')&&Math.hypot(o.x-x,o.y-y)<r+49)ramp(o,t)
  }
  function towers(){
    for(const f of fields)if(f.tower&&Math.hypot(x-f.tower[0],y-f.tower[1])<190)tower(...f.tower,aviation.time)
  }
  return {ground,roof,towers}
})()
