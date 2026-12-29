// Monster suspension and steering are independent of the cached painted body.
function monsterWheels(q,o,warp){
  for(const end of [-1,1]){
    q.fillStyle='#414954';q.fillRect(2.16*end-.15,-1.7,.3,3.4)
    for(const s of [-1,1]){
      const [u,v]=warp(o.dents,.61*end,.88*s)
      q.save();q.translate(u*3.5,v*1.63)
      if(end>0)q.rotate((o.turn||0)*o.m.lock*Math.PI/180)
      const rubber=q.createLinearGradient(-1.15,0,1.15,0)
      ;['#080c11','#272c31','#404449','#1c1f24','#08090b'].forEach((c,j)=>rubber.addColorStop(j/4,c))
      q.fillStyle='#0a0c0e';q.beginPath();q.roundRect(-1.17,-.59,2.34,1.18,.24);q.fill()
      q.fillStyle=rubber;q.beginPath();q.roundRect(-1.11,-.535,2.22,1.07,.2);q.fill()
      for(let j=-4;j<=4;j++)for(const r of [-1,1]){
        const x=j*.215
        q.beginPath();q.moveTo(x-.12,r*.51);q.lineTo(x+.1,r*.05)
        q.lineWidth=.134;q.strokeStyle='#101317';q.stroke()
        q.lineWidth=.025;q.strokeStyle='#505459';q.stroke()
      }
      q.restore()
    }
  }
}

function bikeDraw82(q,o,bare=false){
  const {m}=o,i=m.i-22,B=m.B,paint=m.paint[o.color],phase=o.pedal82||0
  const road=i===3,bmx=i===1,trail=i===2,city=i===0
  const tyre=road?.044:trail?.108:bmx?.084:.065,r=bmx?.244:.329,f=m.L/2-r
  const steel='#acbac2',black='#161d22',saddle=bmx?-.19:-.255
  function tube(x,y,u,v,w,c){
    q.beginPath();q.moveTo(x,y);q.lineTo(u,v);q.lineWidth=w;q.strokeStyle=c;q.stroke()
  }
  q.save();q.lineCap='round';q.lineJoin='round'
  tube(-m.L*.43+.06,.09,m.L*.43+.06,.09,.16,'#11192138')
  for(const s of [-1,1]){
    q.save();q.translate(s*f,0)
    if(s>0)q.rotate((o.turn||0)*.46)
    tube(-r+.026,0,r-.026,0,tyre,black)
    tube(-r+.06,-tyre*.19,r-.06,-tyre*.19,.012,'#65686c')
    if(trail||bmx)for(let j=-6;j<=6;j++)tube(j*.036,-tyre*.4,j*.036+.014,tyre*.4,.014,'#41474c')
    if(city)tube(-r*.57,0,r*.57,0,.053,steel)
    if(bmx)tube(0,-.153,0,.153,.039,black)
    q.restore()
    tube(-f,s*.044,-.035,s*.057,.035,paint)
    tube(f,s*.055,.28,s*.036,trail?.059:.033,paint)
    if(trail)tube(f-.1,s*.052,f-.04,s*.055,.045,'#ffb72b')
    const pedal=.135*Math.cos(phase)*s
    tube(0,s*.054,pedal,s*.102,.032,steel)
    tube(pedal,s*.103,pedal,s*.176,.046,black)
  }
  tube(-f,.073,0,.065,.016,'#414548')
  tube(saddle,0,.32,0,road?.065:.086,paint)
  tube(saddle,-.017,.3,-.017,.014,'#ffffffaa')
  if(city){
    for(const s of [-1,1])tube(-.75,s*.1,-.38,s*.1,.024,steel)
    for(let n=0;n<5;n++)tube(-.75+n*.09,-.1,-.75+n*.09,.1,.019,steel)
    tube(-.77,-.044,-.77,.044,.045,'#c82328')
  }
  q.fillStyle=city?'#593b28':black
  q.beginPath();q.moveTo(saddle+.14,0)
  q.bezierCurveTo(saddle+.11,-.033,saddle-.13,-.166,saddle-.13,0)
  q.bezierCurveTo(saddle-.13,.166,saddle+.11,.033,saddle+.14,0);q.fill()
  tube(saddle-.07,-.04,saddle+.04,-.015,.01,'#ffffff59')
  q.translate(.32,0);q.rotate((o.turn||0)*.46)
  for(const s of [-1,1]){
    const v=s*B*.46,x=city?-.105:road?.109:bmx?-.054:0
    tube(0,0,x,v*.68,.035,steel)
    tube(x,v*.68,x,v,.05,black)
    tube(x,v*.72,x+.046,v*.54,.019,black)
    if(road)tube(x,v,x-.169,v,.041,black)
    if(bmx)tube(-.035,0,-.035,v*.65,.024,paint)
  }
  if(city)tube(.056,-.03,.056,.03,.044,'#fff6b8')
  q.restore()
  if(!bare)rider15(q,o)
}

function horseDraw94(q,o,bare=false){
  const m=o.m,coat=m.paint[o.color],phase=o.pedal82||0,pace=Math.min(1,Math.abs(o.speed||0)/3)
  const mane=['#2d1d19','#4e2c1f','#1d1817','#aa9174','#bfb6a9'][o.color]||'#32231e'
  const leather='#34231c',brass='#e6bb65'
  function shade(w,...colors){
    const g=q.createLinearGradient(0,-w,0,w)
    colors.forEach((c,j)=>g.addColorStop(j/(colors.length-1),c))
    return g
  }
  function oval(x,y,w,h,c){
    q.beginPath();q.ellipse(x,y,w,h,0,0,Math.PI*2);q.fillStyle=c;q.fill()
  }
  function line(x,y,u,v,w,c){
    q.beginPath();q.moveTo(x,y);q.lineTo(u,v);q.lineWidth=w;q.strokeStyle=c;q.stroke()
  }
  function box(x,y,w,h,r,c){
    q.beginPath();q.roundRect(x,y,w,h,r);q.fillStyle=c;q.fill()
  }
  function animal(y,p,rider){
    q.save();q.translate(0,y)
    const stride=Math.sin(p)*pace
    oval(.12,.13,1.63,.515,'#121b1c50')
    for(const s of [-1,1])for(const end of [-1,1]){
      const dx=s*end*stride,hip=end*.69,knee=hip+.33*dx,hoof=knee+.14*dx
      line(hip,s*.27,knee,s*.465,.185,coat)
      line(knee,s*.46,hoof,s*.505,.117,mane)
      oval(hoof+.04,s*.51,.097,.068,'#221d1a')
    }
    const swish=.2*Math.sin(p*.56)+.055*Math.cos(p)
    for(let j=-4;j<=4;j++){
      q.beginPath();q.moveTo(-.89,j*.018)
      q.bezierCurveTo(-1.3,-swish+j*.015,-1.34,swish+j*.04,-1.78+.029*Math.abs(j),swish+j*.016)
      q.strokeStyle=j===-2?'#75574a':mane;q.lineWidth=.046;q.stroke()
    }
    // Continuous outline through the croup, rib cage, shoulders and neck.
    q.beginPath();q.moveTo(-1.15,0)
    q.bezierCurveTo(-1.13,-.54,-.74,-.55,-.39,-.44)
    q.bezierCurveTo(.04,-.48,.61,-.58,.85,-.285)
    q.bezierCurveTo(1,-.22,1.18,-.21,1.43,-.14)
    q.lineTo(1.43,.14)
    q.bezierCurveTo(1.18,.21,1,.22,.85,.285)
    q.bezierCurveTo(.61,.58,.04,.48,-.39,.44)
    q.bezierCurveTo(-.74,.55,-1.13,.54,-1.15,0)
    q.fillStyle=shade(.5,mane,coat,coat,mane);q.fill()
    q.fillStyle=shade(.48,'#150c0866','#ffffff33','#ffffff06','#00000052');q.fill()
    for(const u of [-.78,.53]){
      const sheen=q.createRadialGradient(u,-.175,0,u,-.175,.28)
      sheen.addColorStop(0,'#fff2e430');sheen.addColorStop(1,'#fff2e400')
      oval(u,-.175,.28,.28,sheen)
    }
    for(let j=0;j<12;j++){
      const u=.47+j*.059
      line(u,.018,u-.094,-.114-.037*Math.sin(2*j),.067,mane)
    }
    line(.4,0,1.19,0,.074,mane)
    q.save();q.translate(1.15,0);q.rotate(.055*stride)
    oval(.174,0,.379,.207,shade(.22,mane,coat,coat,leather))
    oval(.491,0,.171,.153,shade(.16,'#30211e','#72574c','#392a23'))
    for(const s of [-1,1]){
      q.beginPath();q.moveTo(.143,s*.112);q.quadraticCurveTo(.066,s*.33,-.109,s*.249)
      q.lineTo(-.02,s*.103);q.fillStyle=mane;q.fill()
      line(.042,s*.19,-.04,s*.235,.034,'#ad7561')
      oval(.221,s*.174,.047,.03,'#190f0c')
      oval(.234,s*.17,.012,.01,'#f8eaca')
      oval(.57,s*.082,.042,.024,'#211914')
      line(-.02,s*.17,.44,s*.135,.031,leather)
      oval(.387,s*.159,.038,.037,brass)
    }
    line(.09,0,.41,0,.061,'#f0e2c8')
    line(.383,-.177,.383,.177,.045,leather)
    q.restore()
    for(const s of [-1,1])line(.16,s*.35,1.54,s*.16,.024,leather)
    if(!m.carriage){
      box(-.56,-.44,.819,.88,.12,'#233342')
      box(-.534,-.42,.77,.84,.105,'#a33d2c')
      box(-.47,-.37,.68,.74,.15,shade(.37,leather,'#935e37',leather))
      for(const s of [-1,1])line(-.23,s*.28,-.225,s*.47,.055,brass)
      if(rider)rider15(q,o,true)
    }else{
      line(.37,-.46,.37,.46,.104,leather)
      for(const s of [-1,1])oval(.37,s*.34,.049,.049,brass)
    }
    q.restore()
  }
  q.save();q.lineCap='round'
  if(!m.carriage){animal(0,phase,!bare);q.restore();return}
  const t=o.tail,bend=t?wrap24(t.a-o.a):0,c=Math.cos(o.a),s=Math.sin(o.a)
  const X=t?(t.x-o.x)*c+(t.y-o.y)*s:-3.9,Y=t?(t.y-o.y)*c-(t.x-o.x)*s:0
  for(const side of [-1,1]){
    const u=X+Math.cos(bend)*1.48-Math.sin(bend)*side*.85
    const v=Y+Math.sin(bend)*1.48+Math.cos(bend)*side*.85
    line(u,v,.34,side*.94,.082,'#573822')
    line(u,v,1.49,side*.81,.029,leather)
    animal(side*.628,phase+side*.4,false)
  }
  q.translate(X,Y);q.rotate(bend)
  box(-1.68,-.93,3.54,2.14,.32,'#11182148')
  for(const x of [-1.12,1]){
    line(x,-1.08,x,1.08,.14,leather)
    for(const side of [-1,1]){
      box(x-.49,side*1.04-.105,.98,.21,.08,'#16191b')
      line(x-.39,side*1.04,x+.39,side*1.04,.063,'#90603a')
      oval(x,side*1.04,.081,.082,brass)
    }
  }
  box(-1.72,-.932,3.34,1.864,.21,shade(.96,leather,'#995332',leather))
  for(let j=-4;j<=4;j++)line(-1.49,j*.17,1.46,j*.17,.148,j%2?'#995e36':'#855033')
  for(const x of [-1.32,-.24,.93]){
    box(x-.286,-.79,.596,1.58,.096,'#361c1d')
    for(let j=0;j<6;j++)box(x-.22,-.74+j*.25,.44,.227,.056,shade(.79,'#511f23','#a53d33','#5b181f'))
    line(x-.248,-.71,x-.248,.71,.044,brass)
  }
  for(const side of [-1,1]){
    line(-1.51,side*.868,1.46,side*.868,.046,brass)
    oval(1.47,side*.836,.104,.097,'#ffde81')
  }
  if(!bare){q.translate(.98,0);figure15(q,streetLife.riderLook(o),0,'sit')}
  q.restore()
}
