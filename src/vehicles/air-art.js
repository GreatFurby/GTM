const airArt=(()=>{
  // Length, wingspan, paint, accent, engine count, propeller.
  const models={
    liner:[38,35,'#155d87','#ecae35',2,false],
    freight:[53,51,'#51315e','#ec7135',4,false],
    executive:[16,16,'#283843','#af895a',2,false],
    twin:[18,19,'#156c6c','#e7ba44',2,true],
    trainer:[8,11,'#aa3227','#e65432',1,true],
    micro:[6,9,'#276487','#ffbe30',1,true],
    patrol:[24,29,'#536253','#e68938',2,true],
    rescue:[15,14,'#dc5926','#ffe24c',0,false]
  }
  const sprites=new Map()
  function build(kind){
    const [L,B,body,accent,count,prop]=models[kind],heli=kind==='rescue'
    const cv=document.createElement('canvas'),s=Math.min(24,640/Math.max(L,B))
    cv.width=Math.ceil((L+3)*s);cv.height=Math.ceil((B+3)*s)
    const q=cv.getContext('2d')
    q.translate(cv.width/2,cv.height/2);q.scale(L*s,B*s)
    function box(x,y,w,h,col){q.fillStyle=col;q.fillRect(x,y,w,h)}
    function fade(y,b,...stops){
      const gr=q.createLinearGradient(0,y,0,b)
      stops.forEach((v,i)=>gr.addColorStop(i/(stops.length-1),v));return gr
    }
    function shape(points,col,edge='#17232f99',width=.003){
      q.beginPath();for(const p of points)q.lineTo(...p);q.closePath()
      q.fillStyle=col;q.fill();q.strokeStyle=edge;q.lineWidth=width;q.stroke()
    }
    function oval(x,y,w,h,col){
      q.fillStyle=col;q.beginPath();q.ellipse(x,y,w,h,0,0,7);q.fill()
    }
    const metal=fade(-.12,.12,'#637482','#e8f1f3','#ffffff','#c3ccd0','#677683')
    const skin=kind==='patrol'?fade(-.12,.12,'#29362e','#68765f','#87917b','#4a5746','#253128'):metal
    const radius=heli ? .099:prop ? .071:.057
    for(const side of [-1,1]){
      q.save();q.scale(1,side)
      const wing=fade(0,.5,'#67737d','#cdd6da','#e1e7e6','#9eaeb7')
      if(!heli){
        const back=prop?-.05:-.225
        shape([[.16,.025],[back+.125,.49],[back,.5],[-.18,.065],[-.19,.03]],kind==='patrol'?skin:wing)
        shape([[back+.123,.49],[back+.125,.443],[back-.007,.45],[back,.5]],body)
        shape([[back,.48],[back+.072,.49],[back,.514]],accent)
        shape([[.05,.08],[back+.1,.44],[back+.04,.44],[-.03,.08]],'#82949f50','#40516088',.002)
        for(let i=1;i<=5;i++){
          const y=.06+.069*i,x=-.18+(back+.18)*(y-.065)/.435
          box(x-.012,y,.047,.005,'#60717a');box(x-.009,y,.042,.002,'#f3f6f7')
        }
        if(count>1)for(let k=0;k<count/2;k++){
          const y=.165+k*.147,X=kind==='executive'?-.21:prop ? .12:.087-k*.105
          const c=kind==='executive' ? .098:y
          box(X-.07,c-.036,.09,.04,'#555f66')
          box(X-.046,c-.031,.133,.062,fade(c-.031,c+.031,body,'#88979e',body,'#222e37'))
          box(X+.075,c-.031,.012,.062,'#d7dcda')
          box(X+.087,c-.029,.009,.058,'#1d292f')
          box(X-.065,c-.02,.02,.04,'#384449')
          box(X,c-.03,.01,.06,accent)
        }
      }
      shape([[-.30,.012],[-.432,heli ? .11:.165],[-.49,heli ? .11:.164],[-.45,.012]],body)
      q.restore()
    }
    q.beginPath()
    q.moveTo(-.5,0)
    q.bezierCurveTo(-.34,-radius*.38,-.27,-radius,-.15,-radius)
    q.lineTo(.32,-radius);q.bezierCurveTo(.47,-radius,.5,-radius*.37,.5,0)
    q.bezierCurveTo(.5,radius*.37,.47,radius,.32,radius)
    q.lineTo(-.15,radius);q.bezierCurveTo(-.27,radius,-.34,radius*.38,-.5,0)
    q.fillStyle=skin;q.fill();q.lineWidth=.004;q.strokeStyle='#1f2c38';q.stroke()
    q.save();q.clip()
    for(const side of [-1,1]){
      q.save();q.scale(1,side)
      box(-.48,radius*.56,.89,.036,body)
      box(-.34,radius*.46,.74,.006,accent)
      if(kind==='liner'||kind==='executive'||kind==='twin'){
        const step=kind==='liner' ? .016:.044
        for(let j=-.23;j<.335;j+=step)oval(j,radius*.72,step*.29,.007,'#122c42')
      }
      for(const j of [-.22,.274])box(j,radius*.39,.013,radius*.59,'#a8b7bc')
      if(kind==='freight')for(let j=-.14;j<.28;j+=.046)box(j,.022,.002,.035,'#748897')
      const nose=heli ? .22:prop ? .17:.38
      shape([[nose,.003],[nose+.054,.003],[nose+.025,radius*.77],[nose-.028,radius*.9]],'#122a3a')
      box(nose+.013,.008,.012,radius*.48,'#6196a5')
      if(heli||prop){
        box(-.09,.042,.24,.046,'#243b4e');box(.013,.041,.018,.052,body)
      }
      q.restore()
    }
    box(-.5,-.05,.17,.1,body);box(-.394,-.05,.022,.1,accent)
    q.restore()
    shape([[-.5,0],[-.46,-.014],[-.241,-.006],[-.28,.012]],body)
    box(-.46,-.004,.12,.005,accent)
    if(!heli&&!prop){
      q.font='bold 0.034px Arial';q.textAlign='center';q.fillStyle=body
      q.fillText(kind==='freight'?'NORTH CARGO':kind==='liner'?'COAST AIR':'FLANDERS',.077,.012)
    }
    if(heli){
      for(const side of [-1,1])box(-.15,.095*side-.015,.22,.03,body)
      oval(.07,0,.126,.055,body);oval(.102,0,.062,.047,'#27353e')
    }
    const shadow=document.createElement('canvas');shadow.width=cv.width;shadow.height=cv.height
    const b=shadow.getContext('2d');b.drawImage(cv,0,0);b.globalCompositeOperation='source-in';b.fillStyle='#111b2b';b.fillRect(0,0,cv.width,cv.height)
    return {cv,shadow,w:cv.width/s,h:cv.height/s}
  }
  function light(u,v,r,color,power=1){
    const old=g.globalAlpha
    g.globalAlpha=old*power*.19;disc(u,v,r*3.1,color)
    g.globalAlpha=old*power*.38;disc(u,v,r*1.65,color)
    g.globalAlpha=old*power;disc(u,v,r*.72,color);g.globalAlpha=old
  }
  function draw(o,time,shadow=false){
    const {kind,x:u,y:v,a,alt=0}=o,[L,B,body,accent,count,prop]=models[kind]
    let s=sprites.get(kind)
    if(!s){s=build(kind);sprites.set(kind,s)}
    const heli=kind==='rescue',height=Math.min(alt,180)
    g.save()
    g.translate(u+(shadow ? .8+height*.48:0),v+(shadow?1.35+height*.38:0));g.rotate(a)
    if(shadow)g.globalAlpha*=.46*Math.max(0,1-alt/440)
    else {
      g.globalAlpha*=Math.min(1,Math.max(0,(165-alt)/65))
      const scale=1+Math.min(alt,120)*.002;g.scale(scale,scale)
      if(!heli&&alt<22){
        for(const y of [-1,1]){g.fillStyle='#1e2426';g.fillRect(-L*.093,y*B*.075-.2,L*.046,.4)}
      }
    }
    g.drawImage(shadow?s.shadow:s.cv,-s.w/2,-s.h/2,s.w,s.h)
    if(heli){
      g.translate(L*.105,0);g.rotate(time*25)
      disc(0,0,B*.49,shadow?'#111b2b70':'#aabcce35')
      for(let j=0;j<5;j++){
        g.rotate(2*Math.PI/5);g.fillStyle=shadow?'#131a21':'#27353d9c';g.fillRect(.3,-.13,6.6,.26)
        if(!shadow){g.fillStyle='#ffcf45bd';g.fillRect(6.43,-.13,.37,.26)}
      }
      disc(0,0,.47,'#34434a');disc(0,0,.25,'#c7c8b7')
    }else if(!shadow&&prop){
      for(const side of count===1?[0]:[-1,1]){
        const px=L*(side ? .217:.5),span=B*.085,py=side*B*.165
        const reach=o.parked?span:span*Math.sin(time*47)
        line(px,py-reach,px,py+reach,'#283941',.13)
        if(!o.parked)line(px,py-span,px,py+span,'#e1edee80',.18)
        disc(px,py,.15,accent)
      }
    }
    if(!shadow&&!o.parked){
      if(!heli){
        const X=L*(prop ? .014:-.16)
        light(X,-B*.49,.25,'#ff4535');light(X,B*.49,.25,'#35ffa3')
        if(time%1.35<.12)light(-L*.465,0,.46,'white')
      }
      if(time%1.6<.19)light(0,0,.38,'#ff2419')
      if(weather40.look.nightness>.18&&alt<90)light(L*.43,0,.58,'#fff6ca')
    }
    g.restore()
  }
  function preview(canvas,kind){
    if(!sprites.has(kind))sprites.set(kind,build(kind))
    const {cv}=sprites.get(kind),q=canvas.getContext('2d')
    const k=Math.min(canvas.width/cv.width,canvas.height/cv.height)*.94
    q.resetTransform();q.clearRect(0,0,canvas.width,canvas.height)
    q.drawImage(cv,(canvas.width-cv.width*k)/2,(canvas.height-cv.height*k)/2,cv.width*k,cv.height*k)
  }
  return {draw,light,models,preview}
})()
