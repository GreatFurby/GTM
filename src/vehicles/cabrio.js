// Append after all existing models to preserve the fleet IDs in saves and map packs.
family25[fleet.length]=family25[5]
fleet.push({...fleet[5],i:fleet.length,name:'Cabrio',cabrio:true,L:4.15,B:1.82,
  mass:1240,max:245,hp:245,acc:8.7,brake:14,lock:36,radius:4.9,weight:1.25,
  paint:['#c52d36','#f5ede1','#124e44','#182433','#55a9c5','#f6ae22','#24252a','#b9bec5','#83466b']})

function cabrioInterior({q,L,B,poly,rect,line,fade,paint}){
  const chrome='#cfdbde',trim='#11171e'
  const leather=fade([-.32,0],[.12,0],['#562a1d','#b56c3b','#f4be80','#bb7747','#784326'])
  poly([[-.59,-.48],[-.47,-.76],[.19,-.78],[.23,-.64],[.23,.64],[.19,.78],[-.47,.76],[-.59,.48]],trim,chrome,.021)
  // Folded fabric roof and a pair of roll hoops.
  for(let j=0;j<3;j++){
    const u=-.565+j*.037
    line([[u+.07,-.63],[u,-.36],[u,.36],[u+.07,.63]],j===1?'#20252a':'#41454a',.063)
  }
  rect(-.405,-.674,.14,.674,'#30241e')
  for(const s of [-1,1]){
    const v=s*.375
    line([[-.335,v-.19],[-.395,v-.146],[-.4,v+.146],[-.335,v+.19]],chrome,.047)
    rect(-.31,v-.288,.093,v+.288,leather)
    for(const side of [-1,1]){
      const y=v+side*.225
      line([[-.26,y],[-.07,y],[.068,y-side*.03]],'#834325',.066)
      line([[-.26,y],[-.07,y],[.068,y-side*.03]],'#edb879',.017)
    }
    for(let j=0;j<6;j++)line([[-.13+j*.036,v-.15],[-.13+j*.036,v+.15]],'#70341d88',.015)
    poly([[-.314,v-.216],[-.211,v-.242],[-.19,v+.242],[-.314,v+.216]],leather,'#794225',.02)
    rect(-.32,v-.14,-.238,v+.14,'#71391e')
    rect(-.31,v-.134,-.25,v+.134,'#d59356')
    line([[-.34,s*.715],[.13,s*.715]],'#c18350',.068)
    line([[-.31,s*.78],[.18,s*.78]],paint(.8,20),.044)
  }
  rect(-.28,-.078,.155,.078,trim)
  rect(-.052,-.05,.049,.05,chrome)
  rect(-.033,-.028,.028,.028,trim)
  rect(.135,-.7,.224,.7,trim)
  rect(.155,-.125,.202,.125,'#4887a4')
  line([[.217,-.745],[.239,-.4],[.239,.4],[.217,.745]],chrome,.046)
  q.save();q.translate(.113*L/2,-.375*B/2)
  q.beginPath();q.arc(0,0,.151,0,Math.PI*2);q.strokeStyle=trim;q.lineWidth=.039;q.stroke()
  q.strokeStyle='#889094';q.lineWidth=.018;q.beginPath();q.moveTo(0,-.135);q.lineTo(0,.135);q.moveTo(0,0);q.lineTo(-.13,0);q.stroke()
  q.fillStyle=trim;q.beginPath();q.arc(0,0,.051,0,Math.PI*2);q.fill()
  q.restore()
}
function cabrioDriver(q,o){
  const passenger=taxi.passenger(o)
  if(passenger){
    q.save();q.translate(-.18,.34)
    figure15(q,passenger.look,0,'passenger',0)
    q.restore()
  }
  if(o.empty||o.parked74||!(o===player||o.preview||o.racer57||cars24.includes(o)))return
  q.save();q.translate(-.18,-.34)
  figure15(q,o.preview?streetLife.look:streetLife.riderLook(o),0,'drive',0)
  q.restore()
}
