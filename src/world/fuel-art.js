const fuelArt=(()=>{
  const palettes=[['#ed482c','#a81f19','#ffb43b'],['#1586b1','#154464','#5aefff'],['#098565','#08473d','#ffc14b'],['#ea851a','#893524','#ffed82']]
  let concrete
  function slab(){
    if(!concrete){
      const c=document.createElement('canvas');c.width=c.height=256
      const q=c.getContext('2d')
      q.fillStyle='#999894';q.fillRect(0,0,256,256)
      let seed=213
      function rand(){seed=seed*16807%2147483647;return seed/2147483647}
      for(let j=0;j<17500;j++){
        const w=j<300?20:1.9
        q.fillStyle=j%2?'#ffffff14':'#251a1417'
        q.fillRect(rand()*256,rand()*256,rand()*w,rand()*w)
      }
      q.fillStyle='#3d3f4148';q.fillRect(0,0,256,2);q.fillRect(0,0,2,256)
      concrete=g.createPattern(c,'repeat');concrete.setTransform(new DOMMatrix().scale(1/48))
    }
    return concrete
  }
  function box(x,y,w,h,r,color){
    g.fillStyle=color;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fill()
  }
  function stripe(y,h,...colors){
    const t=g.createLinearGradient(0,y-h/2,0,y+h/2)
    colors.forEach((c,j)=>t.addColorStop(j/(colors.length-1),c));return t
  }
  function glow(x,y,r,c){
    const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'#ffb33700')
    box(x,y,2*r,2*r,0,f)
  }
  function text(t,x,y,size,c){
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
    g.save();g.translate(x,y);g.scale(.01,.01);g.font='900 '+size*100+'px system-ui';g.fillText(t,0,0);g.restore()
  }
  function shop(s,clock,col,shade,trim){
    g.save();g.translate(s.shop.x,s.shop.y);g.rotate(s.a+(s.shop.k<0?Math.PI:0))
    box(.52,.61,8.5,6.2,.23,'#0e132557')
    if(s.ruin){
      box(0,0,8,6,.1,'#322f2c')
      for(let i=0;i<34;i++){
        const x=3.45*Math.sin(i*18),y=2.3*Math.cos(i*13)
        box(x,y,1,.46,.05,i%2?'#141516':'#584439')
        if(i%6===0)carBlast.flame(g,x,y,clock+i)
      }
      g.restore();return
    }
    box(0,0,8,6,.14,'#32383a')
    box(0,-1.85,7.7,2.1,0,'#e1c397')
    for(let i=-6;i<=6;i++){
      box(i*.54,-1.5,.43,.78,.02,'#594333')
      for(let j=0;j<4;j++)box(i*.54,-1.76+j*.16,.39,.095,0,[trim,col,'#f1e7a5','#4a999a'][(j+8+i)%4])
    }
    box(0,-2.36,7.85,1.08,0,stripe(-2.36,1.08,'#144352ad','#89e3ef88','#226080bc'))
    for(let j=-4;j<=4;j++)box(j*.942,-2.35,.065,1.2,0,'#16313a')
    for(const k of [-1,1])box(k*(s.open?1:.38),-2.85,.74,.24,.02,'#b1e4eb')
    box(0,-1.83,8.14,.42,.06,shade);box(0,-2,8.1,.089,.02,trim)
    box(0,.61,8.12,4.87,.13,stripe(.61,4.87,'#edf0e7','#a8aba7','#d4d1c9','#939596'))
    for(let i=-13;i<=13;i++)box(i*.29,.61,.038,4.7,0,'#13232a28')
    box(1.7,.89,2.44,1.54,.12,'#444e50');box(1.6,.76,2.4,1.52,.1,'#d7dcd9')
    for(const u of [1.05,2.15]){
      box(u,.76,1,1,.5,'#48575a')
      for(let i=-3;i<=3;i++)box(u,.76+i*.108,.76,.045,0,'#97a7a5')
    }
    box(-3.3,-2.74,.84,.59,.07,col);box(-3.3,-2.74,.57,.4,.02,'#d3eef6')
    if(weather40.look.nightness>.18)glow(0,-2.55,4,'#fff6b675')
    g.restore()
  }
  function ground(s,clock){
    const [col,shade,trim]=palettes[s.seed%4],{L,B}=s,night=weather40.look.nightness
    g.save();g.translate(s.x,s.y);g.rotate(s.a)
    box(0,0,L,B,.48,slab())
    if(s.rural)box(0,0,L,B,.48,'#86532940')
    if(s.L>=10)for(const k of [-1,1]){
      if(s.posts.has(k))continue
      const u=k*(L/2-1)
      box(u+.3,.24,.64,.62,.06,'#14202b56')
      box(u,0,.53,.57,.07,'#343c42')
      box(u,0,.41,.42,.04,'#d7dcdb')
      box(u,0,.24,.42,0,col)
      box(u-k*.47,.39,.33,.32,.06,'#364145')
      box(u-k*.47,.39,.19,.15,.02,'#152127')
    }
    for(const k of [-1,1]){
      if(B>5){
        box(0,k*(B/2-.38),L-.8,.072,.02,'#f7f3dfb3')
        for(const y of [1.93,3.54])if(y+.12<B/2)box(0,k*y,L-.2,.24,.1,'#24252516')
        for(const u of [-1,1]){
          g.save();g.translate(u*(L/2-1.6),2.6*k);g.scale(k,1)
          box(0,0,1.41,.13,0,'#fffcddc7')
          for(const d of [-1,1]){g.save();g.translate(.48,d*.14);g.rotate(-d*.52);box(0,0,.68,.125,0,'#fffcddc7');g.restore()}
          g.restore()
        }
      }
    }
    for(const p of s.pumps){
      g.save();g.translate(p.u,0)
      box(.1,.14,2.14,1.57,.46,'#232a3266');box(0,0,2,1.48,.48,'#efca57')
      box(0,0,1.85,1.34,.4,'#b7b6ac')
      if(p.broken){
        box(0,0,1.73,1.29,.43,'#242329')
        g.rotate(.63);box(.44,0,1.55,.67,.07,'#474443')
        if(p.fuse!=null||clock-p.exploded<12)carBlast.flame(g,0,0,clock)
        g.restore();continue
      }
      if(night>.2)glow(0,0,6,'#fff5bba8')
      box(.24,.18,1.36,.98,.14,'#11192170')
      box(0,0,1.06,1.05,.11,stripe(0,1.05,shade,col,'#fff','#e4e6e5',col,shade))
      box(0,0,.72,.44,.058,'#112730');text('LITER',0,0,.17,'#b1ffed')
      for(const k of [-1,1]){
        g.beginPath();g.moveTo(.4*k,-.23);g.bezierCurveTo(k*1,-.64,k*.92,.66,k*.47,.32)
        g.lineWidth=.064;g.strokeStyle='#15191f';g.stroke()
        box(k*.48,.24,.146,.3,.03,k>0?'#22965e':'#22242c')
        box(k*.8,-.4,.155,.155,.08,'#ffe159')
      }
      g.restore()
    }
    if(weatherRain25>.12)for(let j=0;j<9;j++)box(Math.sin(31*j)*L*.38,B*.26+.16*j,1.3+.6*Math.sin(j),.13,.06,'#d4f7ff28')
    g.restore()
    if(s.shop){
      shop(s,clock,col,shade,trim)
      if(!s.ruin&&s.L>=15){
        g.save();g.translate(s.shop.x,s.shop.y);g.rotate(s.a+(s.shop.k<0?Math.PI:0))
        for(let i=0;i<2;i++){
          g.save();g.translate(2.6+i*.62,-3.59);g.rotate(-1.22)
          bikeDraw82(g,{m:fleet[22],color:i*2},true);g.restore()
        }
        box(-2.2,-3.08,1.1,.53,.07,'#e1e6e3')
        box(-2.2,-3.08,.87,.41,.06,'#519abb')
        g.restore()
      }
    }
  }
  function roof(s,clock){
    const [col,shade,trim]=palettes[s.seed%4],night=weather40.look.nightness
    const L=s.L-1,B=Math.min(s.B-.4,s.L>10?8.6:6)
    const dx=x-s.x,dy=y-s.y,dist=Math.max(Math.abs(dx*s.c+dy*s.sn)-L/2,Math.abs(dy*s.c-dx*s.sn)-B/2)
    g.save();g.translate(s.x,s.y);g.rotate(s.a)
    if(s.collapse){
      g.globalAlpha=.55
      g.scale(1,1-.38*Math.min(1,(clock-s.collapse)*1.85))
      for(let i=-3;i<=3;i++){
        g.save();g.translate(i*L/7,.42*Math.cos(i));g.rotate(.15*Math.sin(i*4))
        box(0,0,L/7,B*.61,.11,i%2?'#3b3735':'#221f1b');g.restore()
      }
    }else{
      g.globalAlpha=clip24(.035+dist*.16,.035,1)
      box(.67,.85,L+.2,B+.12,.52,'#17202962')
      box(0,0,L,B,.46,shade);box(-.07,-.12,L-.08,B-.14,.39,col)
      box(-.09,-.18,L-.38,B-.48,.32,night>.2?'#fffad1':trim)
      box(-.09,-.18,L-.56,B-.67,.28,col)
      if(s.rural){
        for(const k of [-1,1]){
          const h=(B-1.1)/2
          box(0,k*h/2-.16,L-.94,h,.05,stripe(k*h/2-.16,h,k>0?'#ab6040':'#6e3d29',k>0?'#843e27':'#e29a68'))
          for(let u=-L/2+.63;u<L/2-.49;u+=.24)box(u,k*h/2-.16,.052,h,.015,'#38150869')
          for(let v=.42;v<h;v+=.42)box(0,k*v-.16,L-.94,.039,.01,'#60281687')
        }
        box(0,-.16,L-.87,.19,.04,'#da8854')
      }else{
      box(-.09,-.18,L-.97,B-1.12,.21,stripe(0,B,'#707a80','#e5e8e4','#faf5ec','#c0c6c6','#848d91'))
      for(let i=-L/2+.96;i<L/2-.83;i+=.42)box(i,-.18,.041,B-1.41,0,'#21314329')
      for(const k of [-1,1]){
        box(k*(L*.29),0,L*.19,B*.48,.08,'#203646')
        for(let i=-3;i<=3;i++)box(k*(L*.29)+i*L*.025,0,.038,B*.47,0,'#88a4b9')
        box(k*(L*.29),0,L*.19,.052,0,'#95aab4')
      }
      }
      if(night>.15)for(const k of [-1,1]){
        box(0,k*(B/2-.32)-.13,L-.94,.12,.04,'#fff9c4')
        for(let i=0;i<5;i++)glow((i-2)*L*.198,k*B/2,1.9,'#ffec9c8a')
      }
    }
    g.restore()
    pylon(s,clock,false)
  }
  // Use the same radial height projection as streetlights. All offsets are
  // world coordinates, including the fixed cantilever and its cast shadow.
  function pylon(s,clock,lit){
    const [col,shade,trim]=palettes[s.seed%4],{x:u,y:v}=s.sign
    const lens=Math.max(65,innerWidth/(2*zoom)*1.25)
    const k=depth?9.6/lens:0
    const dx=s.down?-6*s.c:(u-cam.x)*k,dy=s.down?-6*s.sn:(v-cam.y)*k
    const armX=-2.05*s.sn,armY=2.05*s.c
    const X=dx-armX,Y=dy-armY
    const turn=s.a+(s.down?0:clock*.69+s.seed%9)
    g.save();g.translate(u,v)
    function tube(x,y,U,V,w){
      line(x,y,U,V,'#172431',w)
      line(x,y,U,V,'#768591',w*.76)
      line(x-.055,y-.055,U-.055,V-.055,'#e1e9e9',w*.29)
    }
    if(!lit){
      if(!s.down){
        g.save();g.globalAlpha=.31
        line(0,0,6,4.7,'#111923',.49)
        line(6,4.7,6-armX,4.7-armY,'#111923',.37)
        disc(6-armX,4.7-armY,1.77,'#111923');g.restore()
      }
      disc(0,0,.68,'#323d43');disc(0,0,.54,'#a9b5b7')
      for(let j=0;j<6;j++)disc(.44*Math.cos(j*Math.PI/3),.44*Math.sin(j*Math.PI/3),.069,'#384149')
      tube(0,0,dx,dy,.48)
      disc(dx,dy,.375,'#253541');disc(dx,dy,.265,'#aebdc3')
      tube(dx,dy,X,Y,.35)
      tube(dx*.72,dy*.72,dx-armX*.68,dy-armY*.68,.18)
    }
    // Price board sits on the station side of the mast.
    g.save();g.translate(dx*.41+armX*.58,dy*.41+armY*.58);g.rotate(s.a)
    if(!lit){
      box(.06,.08,2.52,1.64,.18,'#1b252a')
      box(0,0,2.48,1.55,.18,col);box(0,0,2.32,1.38,.13,'#0e1e24')
      box(0,0,2.14,.043,.01,'#485254')
    }
    text('PER LITER',0,-.32,.385,'#8effba')
    text(economy.priceLabel,0,.32,.385,'#ffcf64')
    g.restore()
    // A rotating enamel drum. Project the bottom and upper rims separately.
    const rx=s.down?0:((u-armX-cam.x)*1.35/lens)
    const ry=s.down?0:((v-armY-cam.y)*1.35/lens)
    if(!lit){
      for(let j=0;j<=8;j++)disc(X+rx*j/8,Y+ry*j/8,1.78,j===0?'#142231':j===6?trim:shade)
    }
    g.translate(X+rx,Y+ry)
    if(lit)glow(0,0,3.8,'#ffcd6866')
    else{
      disc(0,0,1.79,'#303a3e');disc(0,0,1.705,'#ced9dc')
      disc(0,0,1.62,trim);disc(0,0,1.49,stripe(0,3,col,col,shade))
    }
    g.rotate(turn)
    for(const side of [-1,1]){
      box(0,side*.88,1.64,.073,.035,trim)
      box(0,side*1.07,1,.054,.027,trim)
    }
    if(!lit)text('TANK',.05,.08,1.14,'#10232ab5')
    text('TANK',0,-.035,1.14,'#fffbe6')
    g.restore()
  }
  function lights(s,clock){
    if(s.collapse)return
    g.save();g.globalCompositeOperation='lighter'
    g.globalAlpha=weather40.look.nightness*.76
    for(const p of s.pumps)if(!p.broken)glow(p.x,p.y,5.6,'#ffe7ba59')
    if(s.shop&&!s.ruin){
      g.save();g.translate(s.shop.x,s.shop.y);g.rotate(s.a)
      for(const k of [-2,0,2])glow(k,-s.shop.k*2.7,3.8,'#ffecb54a')
      box(0,-s.shop.k*2.27,7.6,.7,.06,'#ffc98061')
      g.restore()
    }
    if(!s.down)pylon(s,clock,true)
    g.restore()
  }
  return {ground,roof,lights}
})()
