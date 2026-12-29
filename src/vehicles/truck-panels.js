// Cached at the same scale as passenger cars. Every surface uses the shared
// panel deformation, including the fittings on the independently hinged body.
function truckPanels({i,L,B,trailer,paint,rect,poly,line,fade,dents}){
  const dark='#172029',steel='#485560',bright='#dee6e8'
  const across=(...colors)=>fade([0,-1],[0,1],colors)
  const alloy=across('#353f47','#93a3ab','#edf1ed','#aab4b8','#59616b','#2d363e')
  const enamel=across(paint(.42),paint(.8),paint(1,38),paint(.98),paint(.69),paint(.36))
  const unit=2/L,semi=i===11||i===12,dump=i===13
  const back=1-unit*(i===9?2.12:2.55)
  function disk(x,y,r,color){
    const points=[]
    for(let n=0;n<24;n++){
      const a=n*Math.PI/12
      points.push([x+r*unit*Math.cos(a),y+2*r/B*Math.sin(a)])
    }
    poly(points,color)
  }
  rect(-.98,-.53,.96,.53,dark)
  for(const s of [-1,1]){
    rect(-.96,s*.34,.91,s*.42,steel)
    const axles=trailer?[1,2.24,3.48]:semi?[1.32]:i===9?[1.4]:[1.25,2.59]
    for(const d of axles){
      const u=d*unit-1
      rect(u-.52*unit,s*.57,u+.52*unit,s*1.013,'#10151b')
      for(let j=-3;j<=3;j++)rect(u+j*.126*unit,s*.84,u+(j*.126+.039)*unit,s, '#33393d')
      rect(u-.56*unit,s*.54,u+.56*unit,s*.92,steel)
    }
  }
  if(semi&&!trailer){
    // Fifth wheel, ribbed catwalk and aluminium fuel tanks.
    rect(-.42,-.74,back,.74,alloy)
    for(let j=0;j<12;j++)rect(-.41+j*.032,-.51,-.4+j*.032,.51,steel)
    disk(-.55,0,.61,dark);disk(-.55,0,.44,steel)
    for(const u of [-.35,-.11])rect(u,-.76,u+.027,.76,dark)
  }else{
    const end=trailer?.99:back-.12*unit
    rect(-1,-.97,end,.97,dark)
    if(i===12){
      // Polished cylindrical tank, end caps, inspection covers and safety rails.
      const tank=across('#253644','#82909a','#eaf5fa','#fff','#acbac3','#778794','#3c4956','#24313b')
      poly([[-.99,-.48],[-.96,-.8],[-.9,-.96],[.9,-.96],[.96,-.8],[.99,-.48],[.99,.48],[.96,.8],[.9,.96],[-.9,.96],[-.96,.8],[-.99,.48]],tank,dark,.04)
      for(const s of [-1,1])rect(-.94,s*.66,.94,s*.8,s<0?'#ec5a28':'#98331a')
      for(const u of [-.88,-.53,-.17,.19,.55,.88]){
        rect(u-.015,-.95,u+.015,.95,alloy)
        rect(u+.015,-.94,u+.023,.94,'#18243166')
      }
      rect(-.81,-.32,.81,.32,'#33414a')
      for(let j=0;j<41;j++)rect(-.8+j*.039,-.3,-.786+j*.039,.3,'#819098')
      for(const u of [-.7,-.35,0,.35,.7]){
        disk(u,0,.36,dark);disk(u,0,.31,bright);disk(u,0,.25,'#89969f')
        rect(u-.045,-.04,u+.045,.04,steel)
      }
      for(const s of [-1,1])rect(-.83,s*.33,.83,s*.37,bright)
    }else if(dump){
      rect(-.99,-.98,end,.98,enamel)
      rect(-.93,-.83,end-.06,.83,'#372f29')
      rect(-.88,-.7,end-.12,.7,'#705a43')
      // Deterministic gravel so the load doesn't change when a dent is baked.
      let seed=341
      function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
      for(let j=0;j<780;j++){
        const u=-.87+(end+.74)*random(),v=1.38*random()-.69
        const r=.035+.1*random(),w=r*unit,h=r*2/B
        const peak=[u+w*(random()-.5),v-h*.25]
        poly([[u-w,v],[u-w*.5,v-h],[u+w*.8,v-h*.6],[u+w,v+h*.6],[u,v+h]],'#473c32')
        poly([[u-w,v],[u-w*.5,v-h],[u+w*.8,v-h*.6],peak,[u,v+h]],
          ['#907958','#ac9779','#796952','#665340','#b49a74'][j%5])
        poly([peak,[u+w*.8,v-h*.6],[u+w,v+h*.6]],'#796552')
      }
      for(const s of [-1,1]){
        rect(-.97,s*.86,end,s*.91,paint(1,46))
        for(let j=0;j<7;j++)rect(-.94+j*.18,s*.83,-.91+j*.18,s*.98,paint(.54))
      }
      rect(end-.095,-.99,end,.99,enamel)
    }else{
      const roof=across('#465361','#b3c0c6','#f6f7ee','#dce2e1','#c4cdd2','#8a969f','#4b5864')
      rect(-.99,-.97,end,.97,roof)
      for(let u=-.95;u<end-.04;u+=unit*.48){
        rect(u,-.86,u+.025*unit,.86,'#24303838')
        rect(u+.025*unit,-.86,u+.045*unit,.86,'#ffffffaa')
      }
      for(const s of [-1,1]){
        rect(-.98,s*.78,end,s*.94,paint(s<0?.98:.68))
        rect(-.98,s*.91,end,s*.94,bright)
        for(let u=-.93;u<end-.04;u+=unit*1.34)rect(u,s*.94,u+.09*unit,s*.99,'#ffb045')
      }
      for(const u of [-.97,end-.03])rect(u,-.96,u+.025,.96,alloy)
      if(i===9){
        rect(end-.28,-.48,end-.04,.48,steel)
        rect(end-.26,-.44,end-.06,.44,roof)
        for(let j=0;j<6;j++)rect(end-.23+j*.025,-.32,end-.22+j*.025,.32,steel)
      }
    }
    for(const s of [-1,1]){
      rect(-1,s*.52,-1+.13*unit,s*.86,'#af1c22')
      rect(-1,s*.79,-1+.1*unit,s*.88,'#ff9927')
    }
    rect(-1,-.19,-1+.09*unit,.19,'#fff2b3')
  }
  if(trailer)return
  const at=d=>1-d*unit
  // Cab corners, sloped glass, dark seals, visor and raised roof fairing.
  poly([[back,-.86],[back+.04,-.99],[at(.3),-.99],[.99,-.83],[1,-.56],[1,.56],[.99,.83],[at(.3),.99],[back+.04,.99],[back,.86]],enamel,dark,.035)
  rect(at(.14),-.91,.997,.91,alloy)
  rect(at(.18),-.47,1,.47,dark)
  for(let j=0;j<3;j++)rect(at(.16-j*.054),-.44,at(.147-j*.054),.44,steel)
  const glass=across('#10212e','#3b6075','#20384b','#132737','#071621')
  poly([[at(.86),-.91],[at(.33),-.86],[at(.23),-.57],[at(.23),.57],[at(.33),.86],[at(.86),.91]],glass,dark,.048)
  line([[at(.69),-.8],[at(.44),-.78],[at(.36),-.52],[at(.36),.55]],'#a5d5e18a',.038)
  for(const s of [-1,1]){
    rect(at(.17),s*.55,at(.025),s*.83,'#fff9ce')
    rect(at(.17),s*.83,at(.045),s*.9,'#ffb02c')
    rect(at(1.47),s*.82,at(.74),s*.97,glass)
    line([[at(.28),s*.12],[at(.51),s*.69]],dark,.029)
    if(!(dents?.[s<0?8:11]>=3)){
      line([[at(.52),s*.9],[at(.73),s*1.13]],dark,.072)
      rect(at(.87),s*1.06,at(.56),s*1.16,dark)
      rect(at(.86),s*1.08,at(.81),s*1.14,bright)
    }
  }
  rect(back+.04*unit,-.81,at(.77),.81,enamel)
  for(const s of [-1,1])for(const v of [.55,.69])
    rect(back+.16*unit,s*v,at(.96),s*(v+.034),paint(.74))
  rect(at(.83),-.88,at(.74),.88,dark)
  for(const v of [-.72,-.36,0,.36,.72])rect(at(.83),v-.041,at(.76),v+.041,'#ffce69')
  rect(at(1.71),-.35,at(1.1),.35,paint(.52))
  rect(at(1.67),-.32,at(1.14),.32,enamel)
  line([[at(1.64),-.3],[at(1.16),-.3],[at(1.16),.3]],'#ffffff70',.023)
}
