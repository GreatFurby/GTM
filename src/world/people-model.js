// Small articulated meshes, projected into the existing 2D world. Body axes
// are forward, right and up in metres. Cache only the poses actually seen.
const figure15=(()=>{
  const tau=Math.PI*2,cache=new Map(),rings=new Map()
  const ink='#19202c',cream='#fff0ce',red='#e43c26',sole='#e4e6df'
  let pixels=0
  function circle(n){
    if(!rings.has(n))rings.set(n,Array.from({length:n},(_,i)=>[Math.cos(tau*i/n),Math.sin(tau*i/n)]))
    return rings.get(n)
  }
  // Rasterise at sprite size. A depth buffer lets arms pass behind the jacket,
  // hair cover the collar and bent knees overlap, even during a camera turn.
  let depth=new Float32Array(0)
  function render(l,pose,phase,width,fall,punch,glance,ppm){
    const hero=l.hero15,style=l.style15,swim=pose==='swim',sit=pose==='sit'
    const bike=pose==='bike'||pose==='race',horse=pose==='horse',ride=horse||bike
    const run=pose==='run',moving=run||pose==='walk'||swim
    const wave=moving?Math.sin(phase):0,beat=Math.cos(phase)
    const w=2*ppm,h=2*ppm,ox=ppm,oy=ppm
    const size=w*h
    if(depth.length<size)depth=new Float32Array(size)
    depth.fill(-20,0,size)
    const image=new ImageData(w,h),data=image.data
    const tilt=fall*1.46+(swim?1.38:0)
    const ct=Math.cos(tilt),st=Math.sin(tilt),pivot=ride?1.06:sit?.54:swim?1:0
    const high=ppm>=64,N=high?12:8
    function point(x,y,z){
      const X=x*ct+(z-(swim?1:.76))*st
      const Z=(z-pivot)*ct-x*st+fall*.17
      // Match the road plane. Height affects visibility and lighting only.
      // Let the world transform rotate the finished pose with the vehicle.
      return [ox+ppm*X,oy+ppm*y,Z]
    }
    function triangle(a,b,c,r,g,bv){
      const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],area=ux*vy-uy*vx
      if(Math.abs(area)<.002)return
      const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])))
      const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])))
      const du=vy/area,dv=-uy/area
      for(let y=y0;y<=y1;y++){
        let u=(x0-a[0])*du-(y-a[1])*vx/area,v=(x0-a[0])*dv+(y-a[1])*ux/area
        for(let x=x0,i=y*w+x;x<=x1;x++,i++,u+=du,v+=dv){
          if(u<-.00001||v<-.00001||u+v>1.00001)continue
          const d=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2])
          if(d<=depth[i])continue
          depth[i]=d
          const j=i*4
          data[j]=r;data[j+1]=g;data[j+2]=bv;data[j+3]=255
        }
      }
    }
    function face(a,b,c,d,col,light=1){
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=(b[2]-a[2])*ppm
      const vx=c[0]-a[0],vy=c[1]-a[1],vz=(c[2]-a[2])*ppm
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
      const len=Math.sqrt(nx*nx+ny*ny+nz*nz)||1
      const sun=Math.max(0,Math.sign(nz)*(-.54*nx-.43*ny+.72*nz)/len)
      const k=(.54+.68*sun)*light,shine=high?Math.pow(sun,9)*18:0
      const rgb=parseInt(col.length===4?col[1]+col[1]+col[2]+col[2]+col[3]+col[3]:col.slice(1),16)
      const r=(rgb>>16)*k+shine,g=(rgb>>8&255)*k+shine,bv=(rgb&255)*k+shine
      triangle(a,b,c,r,g,bv)
      if(d)triangle(a,c,d,r,g,bv)
    }
    function join(a,b,col,light){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length
        face(a[i],a[j],b[j],b[i],col,light)
      }
    }
    // Each cross section controls both the silhouette and material changes.
    function loft(rows,col,n=N,angle=0){
      const cs=Math.cos(angle),sn=Math.sin(angle)
      let last
      for(const [x,y,z,rx,ry,paint,light] of rows){
        const ring=circle(n).map(([u,v])=>point(x+rx*u*cs-ry*v*sn,y+rx*u*sn+ry*v*cs,z))
        if(last)join(last,ring,paint||col,light)
        else for(let j=2;j<n;j++)face(ring[0],ring[j-1],ring[j],null,col,.66)
        last=ring
      }
      for(let j=2;j<n;j++)face(last[0],last[j-1],last[j],null,rows.at(-1)[5]||col)
    }
    function bone(a,b,sections,col){
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1
      const planar=Math.hypot(dx,dy),ux=planar?-dy/planar:1,uy=planar?dx/planar:0
      let last
      for(const [t,r,paint,light] of sections){
        const ring=circle(high?8:6).map(([u,v])=>point(
          a[0]+dx*t+r*(u*ux-v*dz*uy/len),a[1]+dy*t+r*(u*uy+v*dz*ux/len),
          a[2]+dz*t+r*v*(dx*uy-dy*ux)/len))
        if(last)join(last,ring,paint||col,light)
        else for(let j=2;j<ring.length;j++)face(ring[0],ring[j-1],ring[j],null,col)
        last=ring
      }
      for(let j=2;j<last.length;j++)face(last[0],last[j-1],last[j],null,sections.at(-1)[2]||col)
    }
    const shirt=l.shirt,pants=l.pants,skin=l.skin,hair=l.hair
    const bob=moving?Math.abs(beat)*(run?.074:.036):0
    const waist=.93+bob,lean=run?.088:pose==='race'?.32:bike?.185:swim?.02:.025
    const twist=wave*(run?.076:.042),sway=wave*.025
    const chest=waist+.445,shoulder=hero?.214:l.dress?.178:.201
    const coat=!hero&&!l.dress&&style===3
    if(pose!=='drive'&&pose!=='passenger')for(const s of [-1,1]){
      const push=wave*s,up=moving?Math.max(0,beat*s):0
      const ankle=[bike?.09+s*.155*beat:horse?-.1:sit?.4:moving?push*(run?.395:.265)-up*.105:s*.063+.025,
        s*(horse?.45:bike?.15:moving?.104:.124),
        bike?.31+s*.155*Math.sin(phase):horse?.41:sit?.56:.092+up*(run?.33:.14)]
      const knee=[ride?.31+s*(bike?.08*beat:0):sit?.435:.045+ankle[0]*.5+up*(run?.36:.17),s*(horse?.405:bike?.215:.132),
        ride?.72:sit?waist:.505+bob+up*(run?.205:.075)]
      const upper=l.dress||coat?shirt:pants
      bone([0,s*.105,waist],knee,[[0,.105],[.26,.114,upper],[.56,.103,upper],[.89,.089],[1.08,.081]],pants)
      bone(knee,ankle,[[-.09,.077],[.16,.087],[.68,.068],[.82,.077,pants,.76],[1,.062]],pants)
      const [x,y,z]=ankle
      const shoe=hero?'#f2eee1':style%2?ink:'#ddd7cc'
      loft([[x+.055,y,z-.084,.154,.076],[x+.059,y,z-.048,.16,.08,sole],
        [x+.067,y,z-.021,.149,.078,hero?red:ink],[x+.051,y,z+.016,.138,.074,shoe],
        [x-.014,y,z+.072,.076,.068,shoe]],shoe,8,s*.105)
    }

    if(l.dress||coat)loft([[0,0,waist-(coat?.24:.32),.25,.285],[0,0,waist,.19,.224]],shirt)
    loft([[0,0,waist-.1,.149,.202],[0,0,waist-.035,.16,.214,hero?ink:shirt,.78],
      [lean*.25,sway,waist+.04,.155,.192],[lean*.6,sway,waist+.22,.188,shoulder],
      [lean,sway,chest-.045,.19,shoulder+.041],[lean,sway,chest+.025,.154,shoulder+.018],
      [lean,sway,chest+.075,.12,.124]],shirt)
    // Padded collar, side panels, cuffs and separate hands.
    const short=!hero&&(style===1||style===4||l.dress)
    for(const s of [-1,1]){
      const root=[lean-twist*s,s*shoulder+sway,chest-.017]
      const elbow=[ride?lean+.05:swim?.12:lean-.076-s*wave*(run?.23:.155),
        s*(ride?.335:swim?.59:run?.304:.264+fall*.25),chest-(swim?.06:run?.214:.292)]
      const hand=[bike?(pose==='race'?.47:.455):horse?.55:swim?s*wave*.65:elbow[0]+(run?.235:.183)-s*wave*.11,
        s*(bike?width*.445:horse?.22:swim?.64:run?.235:.276+fall*.27),
        ride?1.06:swim?1.34:run?chest-.15-s*wave*.16:waist-.095+Math.abs(wave)*.08]
      if(pose==='drive'){
        elbow[0]=.16;elbow[1]=s*.225;elbow[2]=chest-.17
        hand[0]=.42;hand[1]=s*.143;hand[2]=chest-.11
      }
      if(pose==='passenger'){
        elbow[0]=.04;elbow[1]=s*.22
        hand[0]=.26;hand[1]=s*.095;hand[2]=waist
      }
      if(pose==='handle'&&s>0){
        elbow[0]=.29;elbow[1]=.24;elbow[2]=chest-.13
        hand[0]=.61;hand[1]=.12;hand[2]=chest-.23
      }
      if(pose==='wave'&&s<0){
        elbow[0]=.08;elbow[1]=-.43;elbow[2]=chest+.06
        hand[0]=.12+.22*Math.sin(phase);hand[1]=-.56+.12*Math.cos(phase);hand[2]=chest+.38
      }else if(punch&&s<0){elbow[0]=.24;elbow[2]=chest;hand[0]=.41;hand[2]=chest+.31+wave*.09}
      bone(root,elbow,[[-.27,.018],[-.16,.076],[.06,.096],[.22,.093,hero?cream:shirt],
        [.33,.104,hero?red:shirt],[.61,.091],[.84,.078,short?skin:shirt],[1.09,.075,short?skin:shirt]],shirt)
      bone(elbow,hand,[[-.14,.056],[.16,.085],[.72,.065],[.83,.069,short?skin:shirt,.74],[.92,.057],[1,.036,skin]],short?skin:shirt)
      const [x,y,z]=hand
      loft([[x,y,z-.087,.033,.031],[x,y,z-.04,.058,.052],[x,y,z+.041,.055,.048],
        [x,y,z+.075,.033,.032]],skin,6)
      if(high)bone(hand,[x+.06,y-s*.032,z+.015],[[0,.038],[.82,.029],[1,.009]],skin)
    }
    loft([[lean,0,chest+.024,.104,.101],[lean+.018,0,chest+.191,.081,.082]],skin)
    if(hero||coat||style===2){
      loft([[lean-.034,0,chest-.042,.177,.176],[lean-.047,0,chest+.074,.166,.177],
        [lean-.027,0,chest+.103,.143,.152,hero?red:shirt],[lean,0,chest+.096,.098,.107,ink]],shirt)
    }
    if(l.backpack&&!swim){
      loft([[lean*.44-.203,0,waist+.058,.104,.15],[lean*.46-.206,0,waist+.16,.137,.184],
        [lean-.212,0,chest-.05,.143,.179],[lean-.208,0,chest+.024,.083,.128]],l.bagCol)
    }else if(hero){
      // Embroidered wing motif across the back of the racing jacket.
      for(const s of [-1,1]){
        for(let i=0;i<2;i++){
          const z=chest-.062-i*.067
          face(point(lean-.209,0,z-.071),point(lean-.154,s*.196,z+.036),
            point(lean-.164,s*.164,z-.032),point(lean-.217,0,z-.132),i?red:cream)
        }
        // Continue the stripes across the shoulder tops for the overhead view.
        const u=lean-s*twist
        for(const [offset,color] of [[-.042,red],[.004,cream]]){
          const z=chest+.082
          face(point(lean+offset,s*.123,z),point(u+offset-.025,s*.276,z-.022),
            point(u+offset+.014,s*.278,z-.022),point(lean+offset+.038,s*.123,z),color)
        }
      }
    }
    const turn=glance-wave*.115,cs=Math.cos(turn),sn=Math.sin(turn)
    const headX=lean+.025+(run?.025:0),headZ=chest+.242
    const head=(u,v,z)=>[headX+.82*(u*cs-v*sn),sway+.82*(u*sn+v*cs),headZ+z]
    function part(rows,col,n=N){loft(rows.map(([u,v,z,...rest])=>[...head(u,v,z),...rest]),col,n,turn)}
    part([[.048,0,-.153,.09,.078],[.018,0,-.101,.139,.121],[.011,0,.001,.158,.144],
      [0,0,.115,.143,.133],[-.025,0,.164,.094,.087]],skin)
    part([[.16,0,-.071,.035,.027],[.158,0,-.044,.052,.028],[.145,0,.025,.02,.018]],skin,6)
    for(const s of [-1,1]){
      part([[-.016,s*.142,-.065,.024,.015],[0,s*.14,.005,.041,.03],[0,s*.137,.038,.028,.018]],skin,6)
      if(hero||style===3){
        part([[.16,s*.071,-.056,.023,.046],[.153,s*.071,.003,.032,.069],[.151,s*.071,.021,.027,.063,'#58778a']],ink,6)
        bone(head(.16,s*.106,.012),head(-.012,s*.152,.017),[[0,.012],[1,.013]],ink)
      }else bone(head(.157,s*.035,.001),head(.133,s*.105,.008),[[0,.013],[1,.015]],hair)
    }
    if(l.hat){
      part([[0,0,.01,.175,.157],[0,0,.055,.184,.167],[0,0,.154,.144,.139],[-.01,0,.2,.05,.05]],l.hatCol)
      if(l.hat===1)part([[.148,0,.038,.132,.141],[.15,0,.057,.127,.14]],l.hatCol)
    }else{
      const long=style===3||style===1
      part([[-.104,0,long?-.213:-.081,.087,long?.166:.109],[-.059,0,.018,.137,.155],
        [-.022,0,.092,.183,.162],[0,0,.165,.141,.129],[-.035,0,.186,.078,.073]],hair)
      if(style===1)part([[-.177,0,-.19,.079,.063],[-.212,0,.057,.113,.1],[-.191,0,.154,.04,.034]],hair,8)
      if(style===3){
        // Shoulder-length side locks frame the face.
        for(const s of [-1,1])part([[-.059,s*.14,-.24,.095,.037],
          [-.032,s*.155,-.128,.128,.052],[-.008,s*.143,.047,.128,.046],
          [-.032,s*.11,.144,.084,.025]],hair,8)
      }
      if(high&&style!==0){
        for(let j=-3;j<=3;j++){
          const v=j*.039,z=.184-j*j*.006
          if(style===4){
            for(const s of [-1,1])part([[s*.081,v,z-.116,.064,.05],[s*.082,v,z,.074,.061],[s*.079,v,z+.037,.037,.031]],hair,6)
          }else if(style===1||style===3){
            part([[-.053,v,z-.08,.101,.041],[.012,v,z-.024,.124,.042],
              [.035,v-Math.sign(v)*.043,z+.012,.071,.024,hair,j%2?1.19:.94]],hair,6)
          }else{
            part([[.058,v,z-.111,.097,.04],[.053,v,z-.031,.139,.042],
              [-.012,v+.018,z+.015,.142,.027,hair,j%2?1.28:.89],[-.126,v+.023,z+.026,.041,.008]],hair,6)
          }
        }
      }
    }
    return {image,ox,oy}
  }

  return function draw(q,l,phase,pose,width,fall=0,punch=false,glance=0){
    const hero=!!l.hero15,ride=['bike','race','horse'].includes(pose)
    const ppm=hero?112:zoom>=22?80:zoom>=6?36:20
    const steps=hero?32:ppm>=64?20:ppm>=36?10:4
    const stride=pose==='wave'||punch||ride||['run','walk','swim'].includes(pose)
    const frame=stride?Math.round((phase||0)*steps/tau)%steps:0
    const lean=Math.round(fall*12)/12
    const rest=hero&&!stride&&!fall?Math.sin(tick13*.002)*.14:0
    const turn=ppm<36?0:Math.round((glance+rest)*10)/10
    l.style15??=(parseInt(l.shirt.slice(1),16)+parseInt(l.hair.slice(1),16))%5
    const key=[ppm,hero,l.shirt,l.pants,l.skin,l.hair,l.style15,l.hat&&l.hatCol,l.hat,
      l.backpack&&l.bagCol,l.dress,pose,frame,width,lean,!!punch,turn].join('/')
    let sprite=cache.get(key)
    if(sprite)cache.delete(key)
    else{
      const {image,ox,oy}=render(l,pose,tau*frame/steps,width,lean,punch,turn,ppm)
      const area=image.width*image.height
      let canvas
      while(pixels+area>4800000){
        const id=cache.keys().next().value,old=cache.get(id).canvas
        pixels-=old.width*old.height
        if(old.width===image.width)canvas=old
        cache.delete(id)
      }
      if(!canvas){
        canvas=document.createElement('canvas')
        canvas.width=image.width;canvas.height=image.height
      }
      canvas.getContext('2d').putImageData(image,0,0)
      pixels+=area
      sprite={canvas,ox,oy}
    }
    cache.set(key,sprite)
    q.save()
    const scale=(ride?1:l.scale||1)/ppm
    q.scale(scale,scale)
    q.drawImage(sprite.canvas,-sprite.ox,-sprite.oy)
    q.restore()
  }
})()

