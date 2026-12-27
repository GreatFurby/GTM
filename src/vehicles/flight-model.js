// Local axes: nose, starboard, up. Dimensions are fractions of body length
// and span. Cache geometry per aircraft; project only the player's model.
const flightModel=(()=>{
  const cache=new Map(),tau=Math.PI*2
  function build(kind){
    const [L,B,paint,trim,count,prop]=airArt.models[kind],heli=kind==='rescue'
    const faces=[],metal='#d6e0e7',glass='#16384d',dark='#293847'
    function face(color,points,bias=0){
      const [p,q,r]=points
      const u=q.map((v,i)=>v-p[i]),v=r.map((v,i)=>v-p[i])
      const X=u[1]*v[2]-u[2]*v[1],Y=u[2]*v[0]-u[0]*v[2],Z=u[0]*v[1]-u[1]*v[0]
      const k=1/(Math.hypot(X,Y,Z)||1)
      faces.push({rgb:parseInt(color.slice(1),16),points,n:[X*k,Y*k,Z*k],bias})
    }
    function slab(color,p,h){
      const top=p.map(([x,y,z])=>[x,y,z+h])
      face(color,top)
      p.forEach((v,i)=>{const j=(i+1)%p.length;face('#83939e',[v,p[j],top[j],top[i]],-.003)})
    }
    // Cross sections along the spine: station, half width, half height, centre.
    function hull(sections,cy,material,steps=12){
      const rings=sections.map(([x,w,h,z])=>Array.from({length:steps},(_,i)=>{
        const t=i*tau/steps
        return [x,cy+w*Math.sin(t),z+h*Math.cos(t)]
      }))
      for(let j=1;j<rings.length;j++)for(let i=0;i<steps;i++){
        const l=(i+1)%steps
        const color=material(j,Math.min(i,steps-i-1))
        face(color,[rings[j-1][i],rings[j][i],rings[j][l],rings[j-1][l]])
      }
      face(dark,rings.at(-1))
    }
    const width=heli ? .102:prop ? .071:.057
    const spine=heli?
      [[-.51,.012,.014,.078],[-.32,.024,.024,.055],[-.14,.043,.039,.032],[-.07,.086,.073,.01],[.015,.1,.085,0],[.12,.102,.091,0],[.21,.097,.083,-.005],[.26,.084,.069,-.012],[.306,.055,.047,-.021],[.325,.014,.013,-.024]]:
      [[-.5,.009,.012,.028],[-.39,width*.44,.027,.02],[-.27,width*.8,.044,.008],[-.16,width,.056,0],[.04,width,.056,0],[.20,width,.056,0],[.32,width,.054,0],[.365,width*.97,.051,0],[.408,width*.85,.044,-.004],[.455,width*.61,.032,-.01],[.486,width*.33,.019,-.012],[.5,.004,.004,-.013]]
    hull(spine,0,(j,i)=>{
      if(heli){
        if(j>=7&&j<=8&&i<3||j===5&&i===2)return glass
        if(j===2||j===9||i===3)return trim
        return i<2&&j>=4?'#ebeff0':paint
      }
      if((j===8||prop&&j===6)&&i<2)return glass
      if(j<3||i===2)return paint
      if(i===1&&j<8)return '#e5ebee'
      return i>3?'#8b9aa5':'#f1f5f5'
    })
    for(const s of [-1,1]){
      const tail=heli ? .115:.175
      slab(paint,[[-.48,0,.03],[-.51,s*tail,.045],[-.46,s*tail,.045],[-.31,0,.03]],.009)
      if(heli){
        const y=s*.092
        slab(dark,[[-.115,y,-.09],[.23,y,-.09],[.255,y+s*.012,-.082],[-.115,y+s*.012,-.09]],.009)
        for(const x of [-.045,.17])face(metal,[[x,y,-.09],[x+.014,y,-.09],[x+.014,y*.6,0],[x,y*.6,0]])
        hull([[-.13,.024,.022,.066],[-.04,.032,.03,.084],[.11,.03,.029,.086],[.15,.016,.02,.08]],s*.042,j=>j===1?dark:paint,8)
        continue
      }
      const back=prop?-.05:-.225
      function section(t,w,z=0){
        const aft=-.175+(back+.175)*t,front=.165+(back-.04)*t
        return [aft+(front-aft)*w,s*t*.5,-.016+t*.05+z]
      }
      const cuts=[.07,.26,.45,.65,.86,.96,1]
      for(let j=1;j<cuts.length;j++){
        const l=cuts[j-1],r=cuts[j]
        slab(j===6?paint:metal,[section(l,0),section(r,0),section(r,1),section(l,1)],.014)
        if(j<6)face('#a1b3bf',[section(l,.05,.016),section(r-.01,.05,.016),section(r-.01,.25,.016),section(l,.25,.016)],.004)
      }
      const tip=section(1,0,.014),front=section(1,1,.014)
      face(paint,[tip,front,[front[0]-.044,s*.51,.091],[tip[0]-.018,s*.51,.092]])
      face(trim,[[tip[0],s*.51,.09],[tip[0]+.055,s*.51,.09],[tip[0],s*.51,.108]],.01)
      for(let i=0;i<Math.floor(count/2);i++){
        const y=s*(.166+i*.145),X=prop ? .12:.087-i*.104
        hull([[-.083,.022,.025,0],[-.048,.033,.031,0],[.021,.034,.033,0],[.03,.034,.033,0],[.08,.034,.033,0],[.089,.032,.032,0]].map(([x,w,h])=>[x+X,w,h,-.007]),y,j=>j===3?trim:j===5?metal:paint,8)
      }
      if(!prop)for(let i=0;i<25;i++){
        const x=-.145+i*.019
        face(glass,[[x,s*width*.935,.018],[x+.008,s*width*.935,.018],[x+.008,s*width*.816,.03],[x,s*width*.816,.03]],.014)
      }
      if(!prop)face(trim,[[-.22,s*.033,.047],[.345,s*.033,.047],[.345,s*.038,.043],[-.22,s*.038,.043]],.011)
    }
    const tip=heli ? .18:.19
    for(const s of [-1,1]){
      face(paint,[[-.49,s*.009,.036],[-.255,s*.009,.043],[-.444,s*.004,tip],[-.508,s*.004,tip]])
      face(trim,[[-.504,s*.006,tip-.034],[-.402,s*.006,tip-.034],[-.42,s*.006,tip-.02],[-.505,s*.006,tip-.02]],.008)
    }
    return faces
  }
  function draw(o,time,shadow=false){
    const [L,B,paint,trim,count,prop]=airArt.models[o.kind]
    if(!cache.has(o.kind))cache.set(o.kind,build(o.kind))
    const roll=o.bank,pitch=o.heli?o.pitch:0,cr=Math.cos(roll),sr=Math.sin(roll),cp=Math.cos(pitch),sp=Math.sin(pitch)
    const view=shadow?0:.36,cv=Math.cos(view),sv=Math.sin(view),ratio=B/L
    function project(x,y,z){
      const v=y*ratio*cr+z*sr,h=z*cr-y*ratio*sr
      const u=x*cp-h*sp,w=h*cp+x*sp
      const d=w*cv-u*sv,k=shadow?1:1/(1-d*.48)
      return [(u*cv+w*sv)*k,v*k,d]
    }
    function polygon(points,color){
      g.beginPath();g.moveTo(points[0][0],points[0][1])
      for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1])
      g.closePath();g.fillStyle=color;g.fill()
      if(!shadow){g.strokeStyle=color;g.lineWidth=.002;g.stroke()}
    }
    g.save()
    g.translate(o.x+(shadow ? .8+o.alt*.48:0),o.y+(shadow?1.35+o.alt*.38:0));g.rotate(o.a)
    const scale=L*(shadow?1:1+Math.min(o.alt,120)*.003)
    g.scale(scale,scale)
    if(shadow){
      // A single silhouette prevents overlap between faces darkening the shadow.
      g.globalAlpha*=.38-o.alt*.001
      g.fillStyle='#0c1929';g.beginPath()
      for(const f of cache.get(o.kind)){
        const points=f.points.map(v=>project(...v))
        let area=0
        for(let i=0;i<points.length;i++){
          const [x,y]=points[i],[X,Y]=points[(i+1)%points.length];area+=x*Y-y*X
        }
        if(area<0)points.reverse()
        points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()
      }
      g.fill()
    }else{
      const faces=cache.get(o.kind).map(f=>{
        const pts=f.points.map(v=>project(...v))
        return {f,pts,z:f.bias+pts.reduce((a,b)=>a+b[2],0)/pts.length}
      })
      faces.sort((a,b)=>a.z-b.z)
      for(const {f,pts} of faces){
        const [nx,ny,nz]=f.n,vertical=nz*cr-ny*sr
        const k=.48+.62*Math.abs(.28*nx-.4*(ny*cr+nz*sr)+.86*vertical)
        const channel=n=>Math.min(255,Math.round(((f.rgb>>n)&255)*k))
        polygon(pts,'rgb('+channel(16)+','+channel(8)+','+channel(0)+')')
      }
    }
    const blade=(x,y,z,r,angle,width,tail=false)=>{
      function pt(d,b){
        const u=Math.cos(angle)*d-Math.sin(angle)*b,v=Math.sin(angle)*d+Math.cos(angle)*b
        return tail?project(x+u,y,z+v):project(x+u,y+v/ratio,z)
      }
      polygon([pt(0,-width),pt(r,-width),pt(r,width),pt(0,width)],shadow?'#112030':'#1c3445dc')
      if(!shadow)polygon([pt(r*.9,-width),pt(r,-width),pt(r,width),pt(r*.9,width)],'#ffcc59')
    }
    if(o.heli){
      const [x,y]=project(.096,0,.138)
      for(let i=0;i<5;i++)blade(.096,0,.138,.45,i*tau/5+time*24,.009)
      if(!shadow){disc(x,y,.029,'#25313d');disc(x,y,.016,'#b7c8ca')}
      for(let i=0;i<4;i++)blade(-.476,.017,.127,.067,i*tau/4+time*42,.005,true)
    }else if(!shadow){
      if(!prop){
        const [u,v]=project(.063,0,.057),[X,Y]=project(.163,0,.057),[S,T]=project(.063,.1,.057)
        g.save()
        g.transform((X-u)*10,(Y-v)*10,(S-u)*10,(T-v)*10,u,v)
        g.scale(.001,.001);g.fillStyle=paint;g.font='bold 30px Arial'
        g.textAlign='center';g.textBaseline='middle'
        g.fillText(o.kind==='freight'?'NORTH CARGO':o.kind==='liner'?'COAST AIR':'FLANDERS',0,0)
        g.restore()
      }
      if(prop)for(const y of count===1?[0]:[-.166,.166]){
        const x=y ? .21:.50
        for(let j=0;j<3;j++){
          const t=time*44+j*tau/3,[u,v]=project(x,y,0),[U,V]=project(x,y+.094*Math.cos(t),.09*Math.sin(t))
          line(u,v,U,V,'#1b2b3ad9',.011)
        }
      }
      for(const s of [-1,1]){
        const [u,v]=project(prop ? .008:-.164,s*.5,.056)
        airArt.light(u,v,.009,s<0?'#ff3e36':'#47ffab')
      }
    }
    if(!shadow&&time%1.35<.14){const [x,y]=project(-.48,0,.19);airArt.light(x,y,.011,'#ff4538')}
    g.restore()
  }
  return {draw}
})()
