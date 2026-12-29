// Wheel stations in half-length and half-width coordinates, tyre sizes in metres.
// The combine steers on its small rear wheels.
const farmAxles=[
  [[-.54,.77,1.43,.39],[.65,.71,.83,.21]],
  [[-.51,.77,1.74,.51],[.59,.77,1.25,.4]],
  [[-.5,.75,2.14,.72],[.57,.76,1.63,.65]],
  [[-.58,.76,1.59,.55],[.55,.76,1.59,.55]],
  [[-.71,.54,1.33,.52],[.28,.6,1.98,.83]]
]
function farmWheels(q,o,warp){
  const {L,B,m}=o
  for(const [u,v] of farmAxles[m.i-14]){
    q.fillStyle='#192025';q.fillRect(u*L/2-.115,-v*B/2,.23,v*B)
    q.fillStyle='#495056';q.fillRect(u*L/2-.062,-v*B/2,.07,v*B)
  }
  for(const [u,v,d,w] of farmAxles[m.i-14])for(const s of [-1,1]){
    const [a,b]=warp(o.dents,u,v*s)
    q.save();q.translate(a*L/2,b*B/2)
    if(m.i===18?u<0:u>0)q.rotate((o.turn||0)*m.lock*Math.PI/180*(m.i===18?-1:1))
    q.scale(d,w)
    q.fillStyle='#101417';q.beginPath();q.roundRect(-.5,-.5,1,1,.095);q.fill()
    q.lineWidth=.043
    for(let j=-4;j<=4;j++){
      const x=j*.101
      q.strokeStyle=j===-4||j===4?'#25292b':'#414447'
      q.beginPath();q.moveTo(x-.035,-.46);q.lineTo(x+.038,0);q.lineTo(x-.035,.46);q.stroke()
    }
    q.restore()
  }
}
function farmPanels({i,L,B,paint,rect,poly,line,fade}){
  const old=i===14,heavy=i===16,fast=i===17,combine=i===18
  const dark='#141d22',steel='#48535a',silver='#c3ced1',amber='#ff9d17'
  function stripe(v,w,...colors){return fade([0,v],[0,w],colors)}
  function enamel(v,w){return stripe(v,w,paint(.36),paint(.93,20),paint(1,43),paint(.94),paint(.51))}
  function disk(x,y,r,color){
    const points=[]
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10
      points.push([x+r*Math.cos(a)*2/L,y+r*Math.sin(a)*2/B])
    }
    poly(points,color)
  }
  function cab(back,front,w){
    const glass=stripe(-w,w,'#0c202a','#5893a8','#244357','#122535','#091821')
    poly([[back,-w*.82],[back+.04,-w],[front-.06,-w],[front,-w*.79],[front,w*.79],[front-.06,w],[back+.04,w],[back,w*.82]],glass,dark,.061)
    line([[front-.09,-w*.84],[front-.035,-w*.64],[front-.03,w*.37]],'#bae8ff99',.032)
    line([[front-.02,.34],[front-.085,-.14]],dark,.027)
    const a=back+.09,b=front-(combine?.125:.16)
    const roof=old||i===15?stripe(-w,w,'#969d96','#fff9e6','#e4dece','#868379'):enamel(-w,w)
    poly([[a,-w*.73],[a+.04,-w*.89],[b,-w*.86],[b+.02,0],[b,w*.86],[a+.04,w*.89],[a,w*.73]],roof,dark,.035)
    for(const s of [-1,1]){
      line([[a+.04,s*w*.68],[b-.03,s*w*.68]],'#19263255',.035)
      line([[front-.06,s*w*.85],[front-.12,s*(w+.15)]],dark,.055)
      rect(front-.16,s*(w+.115),front-.09,s*(w+.195),dark)
      for(const x of [a,b])rect(x-.015,s*w*.48,x+.023,s*w*.71,'#fffada')
    }
    rect(a+.048,-.19,b-.043,.19,'#23334280')
    rect(a+.06,-.16,b-.056,.16,'#9dacaa')
    disk(a+.04,-w*.69,.113,dark);disk(a+.04,-w*.69,.082,amber);disk(a+.03,-w*.71,.04,'#fff5a8')
  }
  if(combine){
    rect(-.96,-.57,.64,.57,dark)
    rect(-.94,-.54,-.48,.54,enamel(-.54,.54))
    for(let j=0;j<11;j++)rect(-.89+j*.032,-.41,-.874+j*.032,.41,dark)
    // Recessed grain hopper, flared walls and folding unloading auger.
    rect(-.49,-.71,.19,.71,steel)
    rect(-.46,-.68,.17,.68,enamel(-.68,.68))
    poly([[-.39,-.44],[.08,-.44],[.08,.44],[-.39,.44]],'#302b23',dark,.07)
    rect(-.36,-.37,.05,.37,'#99743d')
    for(let n=0;n<150;n++){
      const u=-.35+.38*((n*.618)%1),v=.342*Math.sin(n*17)
      disk(u,v,.054,n%2?'#e6bb65':'#c59142')
    }
    line([[-.16,-.44],[-.16,.44]],steel,.095)
    rect(-.95,-.74,.05,-.62,enamel(-.74,-.62))
    rect(-.98,-.78,-.89,-.58,dark)
    disk(.04,-.67,.17,silver)
    cab(.18,.6,.62)
    rect(.64,-1,.93,1,dark)
    rect(.65,-.99,.73,.99,enamel(-1,1))
    for(let j=0;j<34;j++){
      const v=-.95+j*.056
      poly([[.9,v],[.99,v+.018],[.9,v+.042]],silver)
    }
    for(const s of [-1,1]){
      poly([[.61,s*.89],[.61,s],[1,s],[.97,s*.945]],paint(1,17),dark,.032)
      rect(-.96,s*.39,-.92,s*.51,'#df3023')
    }
    return
  }
  const hood=old?.3:heavy?.415:.36
  rect(-.92,-.27,.91,.27,dark)
  rect(-1,-.12,-.79,.12,steel)
  disk(-.95,0,.048,dark)
  for(const s of [-1,1]){
    line([[-.97,s*.31],[-.64,s*.23]],steel,.073)
    rect(-.61,s*.31,.31,s*.575,steel)
    for(let j=0;j<4;j++)rect(.04+j*.055,s*.42,.067+j*.055,s*.635,silver)
    const width=old?.82:.94
    const fender=enamel(s*.52,s*width)
    poly([[-.86,s*.52],[-.86,s*width],[-.36,s*width],[-.22,s*.82],[-.22,s*.52]],fender,dark,.025)
    rect(-.848,s*.62,-.798,s*.788,'#cc251a')
    rect(-.848,s*.788,-.798,s*.844,amber)
  }
  // Faceted bonnet, air slots, radiator, headlights and counterweight.
  rect(.74,-.47,.99,.47,steel)
  for(let n=-4;n<=4;n++)rect(.83,n*.085,.99,n*.085+.039,dark)
  const tip=old?.95:.856
  poly([[0,-hood],[tip-.14,-hood],[tip,-hood*.78],[tip,hood*.78],[tip-.14,hood],[0,hood]],enamel(-hood,hood),dark,.038)
  rect(tip-.075,-hood*.71,tip,hood*.71,dark)
  for(const s of [-1,1]){
    line([[.2,s*hood*.71],[tip-.16,s*hood*.68],[tip-.09,s*hood*.49]],'#ffffff70',.023)
    rect(tip-.08,s*hood*.48,tip-.008,s*hood*.75,'#fff7b2')
    for(let n=0;n<6;n++)line([[.32+n*.045,s*.083],[.29+n*.045,s*hood*.56]],paint(.4),.034)
  }
  if(old){
    rect(-.67,-.29,-.29,.29,'#31261d')
    rect(-.61,-.25,-.36,.25,'#835537')
    rect(-.66,-.28,-.56,.28,'#533728')
    disk(-.17,0,.203,dark);disk(-.17,0,.162,steel)
    for(const s of [-1,1])line([[-.17,0],[-.22,s*.17]],dark,.033)
    disk(-.17,0,.052,silver)
  }else cab(fast?-.47:-.67,fast?.33:.19,heavy?.49:.54)
  const exhaust=old?.48:.23,v=old?-.3:-.405
  disk(exhaust,v,.134,steel);disk(exhaust,v,.099,silver);disk(exhaust,v,.076,dark)
}
function combineReel(q,o){
  const phase=(o.odo||0)*1000*2.7
  q.save();q.translate(o.L*.406,0)
  for(let i=0;i<6;i++){
    const a=phase+i*Math.PI/3
    if(Math.cos(a)<0)continue
    q.fillStyle=Math.cos(a)>.65?'#dca62a':'#916725'
    q.fillRect(.31*Math.sin(a)-.036,-2.16,.072,4.32)
  }
  q.fillStyle='#24282a'
  for(let j=-3;j<=3;j++)q.fillRect(-.34,j*.69-.035,.68,.07)
  q.restore()
}
