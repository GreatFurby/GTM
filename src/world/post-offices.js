function postOfficeTags(t){
  return (t.amenity==='post_office'||t.building==='post_office'||t.office==='post_office'||
    /^(yes|post_office|post_partner)$/.test(t.post_office))&&
    !/(dpd|dhl|postnl|gls|mondial relay|\bups\b)/i.test([t.name,t.brand,t.operator].join(' '))
}

const postOffices=(()=>{
  let sites=()=>[]
  const fronts=new Map()
  function load(rows){sites=index(rows);fronts.clear()}
  function panel(x,y,w,h,r,color){
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  function draw(w,h,z){
    fronts.clear()
    if(bench)return
    const radius=Math.hypot(w,h)/(2*z)+50
    for(const site of sites(radius)){
      if(Math.hypot(site.q[0]-x,site.q[1]-y)>radius)continue
      const r=restaurants.locate(site)
      if(!r||fronts.has(r.p))continue
      fronts.set(r.p,r)
      const {face:f,half}=r
      g.save();g.transform(f.c,f.s,f.nx,f.ny,...r.at(0,0))
      const depth=Math.min(2.65,Math.max(1.6,half*.74))
      // Stone threshold, recessed door mat, tactile studs and canopy shadow.
      panel(-half,0,2*half,depth,.08,'#8a8b86')
      const n=Math.ceil(half*2)
      for(let i=0;i<n;i++)for(let j=0;j<3;j++)
        panel(-half+i*2*half/n,.02+j*depth/3,2*half/n-.025,depth/3-.03,.025,(i+j)%3?'#babbb4':'#c6c6bd')
      panel(-1,.03,2,1.34,.04,'#343c42')
      for(let i=0;i<12;i++)panel(-.96,.09+i*.105,1.92,.025,0,'#556168')
      for(let i=-6;i<=6;i++)panel(i*.14,depth-.2,.065,.065,.03,'#e6d9a8')
      panel(-half+.16,.05,half*2,1.95,.12,'#10223351')
      if(half>3.1&&depth>2){
        // Recessed returns chutes on the ends of the entrance apron.
        for(const s of [-1,1]){
          g.save();g.translate(s*(half-.64),1.6)
          panel(-.41,-.27,1.06,1.08,.12,'#12253555')
          panel(-.49,-.41,.98,1.02,.08,'#303943')
          panel(-.46,-.39,.92,.89,.09,'#a71028')
          panel(-.46,-.42,.92,.73,.11,'#eb2638')
          panel(-.39,-.36,.78,.05,.025,'#ff8380')
          panel(-.36,-.09,.72,.18,.04,'#780f23')
          panel(-.32,-.06,.64,.1,.02,'#142535')
          panel(-.22,.14,.44,.105,.02,'#fff6dc')
          g.restore()
        }
      }
      g.restore()
    }
  }
  function windows(face,detail){
    const r=fronts.get(face.footprint)
    if(r?.face!==face)return
    const {mid,half:h}=r
    const rect=(l,b,u,t,color)=>detail(mid+l,mid+u,b,t,color)
    const lit=weather40.minutes>420&&weather40.minutes<1140&&weather40.look.windows>.12
    rect(-h,0,h,2.78,'#303a43')
    for(const sign of [-1,1]){
      const pane=(l,b,u,t,col)=>rect(sign>0?l:-u,b,sign>0?u:-l,t,col)
      pane(.035,.07,.87,2.37,lit?'#f4cf90':'#628597')
      pane(.06,1.56,.84,2.31,lit?'#ffe9b8':'#a4c0c6')
      pane(.04,.98,.85,1.08,'#f4f1e7')
      pane(.11,.76,.16,1.32,'#d7e3df')
      if(h<1.6)continue
      pane(.98,.15,h-.12,2.45,'#d7dad8')
      if(sign===1){
        const n=Math.max(1,Math.floor((h-1.13)/.56)),w=(h-1.13)/n
        for(let i=0;i<n;i++)for(let j=0;j<4;j++){
          const l=1+i*w,b=.2+j*.54
          pane(l,b,l+w-.035,b+.5,i===0&&j===2?'#203746':'#ca1d35')
          pane(l+.05,b+.36,l+w-.08,b+.394,'#f69a92')
          pane(l+.04,b+.22,l+.1,b+.27,'#46222b')
        }
      }else{
        pane(1.03,.37,h-.17,2.3,lit?'#f2c37b':'#597889')
        pane(1.03,1.83,h-.17,2.3,lit?'#ffe2a6':'#acc7d1')
        for(let u=2.1;u<h-.18;u+=1.1)pane(u,.32,u+.045,2.34,'#293842')
      }
    }
    rect(-h,2.45,h,2.78,'#d61b32')
    rect(-h,2.4,h,2.45,'#fff3cd')
  }
  function canopy(r,lens){
    const {face:f,half:h}=r,[u,v]=r.at(0,0),k=1+2.7/lens
    g.save();g.transform(f.c*k,f.s*k,f.nx*k,f.ny*k,x+(u-x)*k,y+(v-y)*k)
    if(f.c*f.ny-f.s*f.nx<0)g.scale(-1,1)
    const w=Math.min(2.2,h-.04)
    const red=g.createLinearGradient(0,0,0,1.7)
    for(const [d,c] of [[0,'#930d27'],[.32,'#e61733'],[.88,'#fe3949'],[1,'#b50922']])red.addColorStop(d,c)
    panel(-h,-.08,h*2,.68,.06,'#82152a')
    panel(-h,-.1,h*2,.54,.06,red)
    panel(-w,.12,2*w,1.78,.18,'#5e1526')
    panel(-w,0,2*w,1.73,.17,red)
    panel(-w+.12,1.62,2*w-.24,.055,.025,'#ffded3')
    for(const sign of [-1,1])if(h>w+.56){
      const a=sign>0?w+.04:-h+.06,b=h-w-.1
      panel(a,.51,b,.79,.04,'#334959')
      panel(a+.05,.55,b-.1,.63,.03,'#79a0b0')
      for(let i=.45;i<b;i+=.51)panel(a+i,.52,.055,.73,.01,'#dae5e7')
    }
    const size=w*.53
    g.translate(0,.84);g.scale(size,size);postArt.logo(g)
    g.restore()
  }
  // A glazed dormer belongs only to the branch's section of a shared roof.
  function dormer(p,k){
    const r=fronts.get(p)
    if(!r||r.dedicated||r.half<2||p.info.floors>3)return
    const {face:f}=r,[u,v]=r.at(0,0),h=r.half-.14
    g.save()
    g.transform(f.c*k,f.s*k,f.nx*k,f.ny*k,x+(u-x)*k,y+(v-y)*k)
    panel(-h+.18,-4.12,h*2,4.2,.09,'#100d145c')
    panel(-h,-4.38,h*2,4.4,.07,'#343c46')
    panel(-h+.09,-4.31,h*2-.18,4.22,.05,'#879199')
    panel(-h+.2,-4.17,h*2-.4,3.98,0,'#515e68')
    const n=Math.max(2,Math.round(h*1.65)),w=(h*2-.7)/n
    const glass=g.createLinearGradient(0,-3.84,0,-.64)
    glass.addColorStop(0,'#253744');glass.addColorStop(.42,'#517180')
    glass.addColorStop(.44,'#7395a1');glass.addColorStop(1,'#36505e')
    for(let i=0;i<n;i++){
      const left=-h+.35+w*i
      panel(left,-3.94,w-.045,3.21,.015,'#b3c0c3')
      panel(left+.04,-3.89,w-.14,3.09,.012,glass)
      panel(left,-2.62,w-.05,.06,0,'#b7c3c0')
      panel(left,-.76,w-.04,.12,0,'#212930')
    }
    panel(-h,-.48,h*2,.48,.06,'#ab142a')
    panel(-h,-.45,h*2,.28,.05,'#e4273d')
    panel(-h,-.43,h*2,.05,0,'#ff817f')
    g.restore()
  }
  function roof(p,k){
    const r=fronts.get(p)
    if(!r?.dedicated)return false
    const {cs,sn,L,W,U,V}=p.info
    g.save()
    g.fillStyle='#61696b';g.fill()
    g.strokeStyle='#303b41';g.lineWidth=1.35;g.stroke()
    g.strokeStyle='#d2d3cc';g.lineWidth=.72;g.stroke()
    g.strokeStyle='#c01c35';g.lineWidth=.32;g.stroke()
    g.transform(cs*k,sn*k,-sn*k,cs*k,x+(U-x)*k,y+(V-y)*k)
    for(let i=-L;i<L;i+=.88)panel(i,-W,.04,W*2,0,'#202d3638')
    for(let i=-L+2;i<L-2;i+=2.05){
      panel(i-.7,-1.15,1.99,2.9,.05,'#1c29358a')
      panel(i-.89,-1.4,1.89,2.74,.06,'#c6ccca')
      panel(i-.8,-1.31,1.71,2.56,.03,'#36505d')
      for(let j=0;j<4;j++)panel(i-.73,-1.23+j*.62,1.56,.55,.02,j<2?'#7698a7':'#4c7085')
    }
    g.restore()
    return true
  }
  return {load,draw,windows,canopy,roof,dormer,front:p=>fronts.get(p)}
})()
