// Each section is baked once per paint and damage pattern. The moving
// bellows are drawn separately at the actual hitch angle.
function busPanels({q,m,L,B,front,rear,paint,rect,poly,line,fade,dents}){
  const unit=2/L,club=m.club,express=m.category===5
  const dark='#101c27',rim='#57636b',light='#e8f1f3'
  const across=(...colors)=>fade([0,-1],[0,1],colors)
  const enamel=across(paint(.42),paint(.8),paint(1,32),paint(1,14),paint(.82),paint(.4))
  const glass=across('#06121c','#375d74','#16374c','#091b2b','#07131a')
  const roof=club?across('#101723','#192a3c','#101725'):express?enamel:
    across('#697980','#c0cbcc','#f6f7ee','#dce2df','#88969e')
  const nose=front?1-.94*unit:.99,back=rear?-1+.48*unit:-.99
  const accent=club?'#1194ee':express?'#f7b538':paint(.74)
  const bevel=club?.095:.054
  poly([[-1,-.82],[-1+bevel,-.99],[1-bevel,-.99],[.998,-.81],[.998,.81],[1-bevel,.99],[-1+bevel,.99],[-1,.82]],enamel,dark,.034)
  // Continuous belt of tinted windows with pillars, door seals and marker lamps.
  for(const s of [-1,1]){
    const v=n=>n*s
    rect(back,v(.72),nose,v(.966),dark)
    const bays=Math.max(4,Math.round((nose-back)/(unit*(club?1.52:1.16))))
    const pitch=(nose-back)/bays
    for(let j=0;j<bays;j++){
      const u=back+j*pitch,b=u+pitch-.065*unit
      const door=s===1&&(j===bays-1&&front||!club&&j===Math.floor(bays*.33))
      rect(u,v(.765),b,v(.934),door?'#132534':j%3?'#274357':'#1c3446')
      line([[u,v(.9)],[b,v(.9)]],'#86b4cc69',.021)
      poly([[u,v(.77)],[u+pitch*.45,v(.77)],[u+pitch*.22,v(.93)],[u,v(.93)]],'#bfebff25')
      if(door){
        rect(u+pitch*.43,v(.76),u+pitch*.49,v(.98),dark)
        rect(u,v(.943),b,v(.982),'#f4af39')
      }
      if(!(j%2))rect(u,v(.96),u+.13*unit,v(.994),'#ffbd50')
    }
    rect(back,v(.69),nose,v(.749),accent)
    line([[back,v(.724)],[nose,v(.724)]],'#ffffff80',.018)
  }
  rect(back,-.69,nose,.69,roof)
  for(const s of [-1,1]){
    for(const v of [.55,.61])line([[back+.03,v*s],[nose-.03,v*s]],'#101a293b',.019)
    if(express)line([[back+.03,s*.45],[.25,s*.45],[.42,s*.22],[nose-.03,s*.22]],accent,.067)
  }
  function hatch(u){
    const w=unit*.37
    rect(u-w,-.31,u+w,.31,rim)
    rect(u-w+.052*unit,-.27,u+w-.052*unit,.27,club?glass:'#bac7c9')
    line([[u-w,-.32],[u+w,-.32],[u+w,.32]],'#ffffffb3',.032)
    line([[u-w,.32],[u+w,.32]],'#00000075',.047)
  }
  if(club){
    hatch(-.62);hatch(.61)
    const logo=document.getElementById('clubLogo24')
    if(logo?.naturalWidth){
      q.save();q.rotate(Math.PI/2);q.drawImage(logo,-.78,-.96,1.56,1.92);q.restore()
    }
  }else{
    // Raised heat exchanger with two fan guards and slatted intake.
    const u=front?-.11:0
    rect(u-1.22*unit,-.51,u+1.23*unit,.57,'#121f2b77')
    rect(u-1.18*unit,-.56,u+1.26*unit,.5,across('#6a747a','#f7f9f8','#c0c9cc','#59666e'))
    rect(u-1.06*unit,-.44,u-.14*unit,.39,rim)
    for(let j=0;j<10;j++)rect(u-(1.03-j*.09)*unit,-.43,u-(.997-j*.09)*unit,.38,'#aab8bf')
    for(const y of [-.36,.31]){
      q.save();q.translate(u*L/2+.54,y)
      for(const [r,c] of [[.323,'#f1f5ee'],[.3,dark],[.24,rim],[.22,'#202e37'],[.075,'#9aaab0']]){
        q.fillStyle=c;q.beginPath();q.arc(0,0,r,0,Math.PI*2);q.fill()
      }
      q.fillStyle='#98a5ac'
      for(let j=0;j<8;j++){q.rotate(Math.PI/4);q.fillRect(.07,0,.2,.022)}
      q.restore()
    }
    if(nose>.68)hatch(.53)
    if(L>9)hatch(-.62)
  }
  if(front){
    poly([[nose,-.86],[1-.33*unit,-.89],[1-.1*unit,-.62],[1-.1*unit,.62],[1-.33*unit,.89],[nose,.86]],glass,dark,.045)
    line([[nose+.09*unit,-.78],[1-.38*unit,-.78],[1-.23*unit,-.47],[1-.23*unit,.41]],'#9bcce299',.052)
    rect(nose-.11*unit,-.85,nose+.04*unit,.85,dark)
    for(let j=-4;j<=4;j++)rect(nose-.064*unit,j*.099,nose+.008*unit,j*.099+.066,'#ffb84e')
    for(const s of [-1,1]){
      line([[.974,s*.079],[nose+.2*unit,s*.59]],dark,.04)
      rect(.97,s*.58,.995,s*.81,'#fff7c3')
      if(dents?.[s<0?8:11]>=3)continue
      line([[nose,s*.9],[nose+.34*unit,s*1.127]],dark,.059)
      rect(nose+.15*unit,s*1.07,nose+.55*unit,s*1.151,dark)
      rect(nose+.17*unit,s*1.08,nose+.24*unit,s*1.144,light)
    }
  }
  if(rear){
    rect(-.99,-.75,back,.75,glass)
    for(let j=0;j<5;j++)rect(back+j*.086*unit,-.47,back+(j*.086+.045)*unit,.47,rim)
    for(const s of [-1,1]){
      rect(-.996,s*.6,-.967,s*.84,'#bd242b')
      rect(-.996,s*.79,-.967,s*.85,'#ffab31')
    }
  }
}
