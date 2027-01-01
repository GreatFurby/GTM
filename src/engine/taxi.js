// A shift follows the actual vehicle, including while it coasts without a driver.
const taxi=(()=>{
  const button=$('taxiBtn'),status=$('taxiStatus')
  const pick=a=>a[Math.floor(Math.random()*a.length)]
  const weighted=limits=>{const n=Math.random()*100;return limits.findIndex(v=>n<v)}
  const distance=p=>Math.hypot(p.x-x,p.y-y)
  const types=['Rustig','Normaal','Haast']
  const requests=[
    ["Naar @, astenblieft. ’t Stikt nie ip een minuutje!","Schoon weere vo noa @ te rien.","Kundje mie noa @ bringn?"],
    ["Breng me kji noa @, alstenblief!","Kmoen noa @.","Volgende halte, @!"],
    ["@! Gif moa sjette!","Kzin loate! Zjirre noa @!","Rechte noa @, en tert mo deure woa dat effen es!"]
  ]
  const minor=["Past ip jong!","Minne kaffie!","Bitje rustig e moat!","Oeie da ga geld kosten wi!","Allee weer al een krasse bie"]
  const heavy=["Min nekke godverdimme!","Get gie wok ju riebewijs bij de kellocks get zeker??","Amai minne tikker!","Amai min beire oore!"]
  const late=["Zin we der ollichte?","Ka beter te voete gewist!","We zin te loate!","Zin we oens boane kwit?"]
  const stop=["Lat mie derut!","Stopt iere!","Zit mie langst de kanten!","Ket get! Stopt den otto!"]
  const left=["Ewel, woa goawe noa toe?","Ey ey ey! Kzitn ier wok nog e!","Kjir e kji were!"]
  const thanks=[["Noaste kji pak ek den bus","We zin der ollik geroakt!"],["Merci chauffeur!","Tot noaste kjir e!"],["5 sterren! Goe bezig!","Beste rit van min leven!"]]
  let shift=null,walker=null,book=[],now=0,speech='',until=0,lastHit=0,summary='',summaryEnd=0
  const chatter=[
    ["Kzitn ier wel ip min gemak","Wuk doej nog vandoage?","Ja ja, a wier zin e.","Kmoest minne kodak nog mee get en."],
    ["En? Vele werk vandoage?","Oelang ejje die voiture ol?","Iere misse kik olsan minnen bocht.","Witj gie ier een goeie frituure zin?"],
    ["Peist je daw der goan geroaken?","Minne gsm goa al hjil den dag!","Es da wel de kortste boane?","Est nog verre? Kmoe piesen."]
  ]
  const fast=["Amai gie goa zjirre!","Sjans dak minne gordel an e.","Rie gie dikwijls koersen?","Miljaar min tasse vlieg van minne shoot!"]
  const near=["Nog bitje verder! Merci!","We zin der verre.","Zet mie doa moar af."]
  let nextChat=0,anchor
  function say(lines,seconds=3,panic=0){
    speech=typeof lines==='string'?lines:pick(lines.filter(s=>s!==speech))
    until=now+seconds
    nextChat=until+5+Math.random()*6
    anchor=shift.car
    if(distance(anchor)<60)passengerSound(shift.pitch,panic,speech.length)
  }
  function menu(){
    $('rBtn').disabled=!!shift||delivery.active||delivery.busy
    button.disabled=delivery.active||delivery.busy
    $('postBtn').disabled=!!shift||delivery.busy
    button.firstChild.nodeValue=shift?'Taxidienst beëindigen':'Taxi'
    button.querySelector('small').textContent=shift?('Ritten: '+shift.trips+' · Sterren: '+shift.score.toLocaleString('nl-BE')):'Haal passagiers op en verdien sterren'
  }
  function totals(){return shift.trips+(shift.trips===1?' rit':' ritten')+' · '+shift.score.toLocaleString('nl-BE')+(shift.score===1?' ster':' sterren')}
  function cancel(){
    if(!shift)return
    if(race52.destination?.taxi)race52.stopGPS()
    shift=null
    document.body.classList.remove('taxiShift')
    status.hidden=true
    menu()
  }
  button.onclick=async()=>{
    if(shift){
      summary='Dienst beëindigd · '+totals();summaryEnd=now+5;until=0
      cancel();closeMenu();return
    }
    if(onFoot||pilot||railTraffic.driver||!carBody.eligible(player)||player.m.category!==0&&!player.m.limousine&&!player.m.cabrio||player.condition===0)
      return alert('Kies een rijklare personenwagen om je taxidienst te starten.')
    if(race52.running||race52.locked||race52.results)return alert('Rij eerst de race uit of annuleer ze.')
    button.disabled=true
    const car=player
    try{
      await streetGPS.ready
      book=await streetGPS.addresses()
      if(!$('menu').open||player!==car)return
      shift={car,trips:0,score:0}
      if(!pickup()){shift=null;return alert('Geen bereikbare passagier in de buurt. Probeer een andere straat.')}
      document.body.classList.add('taxiShift')
      summaryEnd=until=0;menu();closeMenu()
    }catch(error){
      cancel()
      console.error(error)
      alert('Kan de taxiroutes niet laden. Probeer het opnieuw.')
    }finally{button.disabled=false}
  }
  function plan(p,min,max){
    if(!p||distance(p)>max||distance(p)<min*.35)return
    p.taxi=true
    const edges=streetGPS.route(p)
    if(!edges?.length)return
    const length=edges.reduce((sum,e)=>sum+e.L,0)
    if(length>=min&&length<=max)return edges
  }
  function roadPoints(radius){
    const points=[],c=streetGPS.coords
    for(const w of streetGPS.nearby(x,y,radius,radius)){
      if(!w[1]||w[1]>3)continue
      for(let i=4;i<w.length;i++){
        const a=w[i-1]*2,b=w[i]*2
        const u=(c[a]+c[b])/2,v=(c[a+1]+c[b+1])/2
        if(Math.hypot(u-x,v-y)<=radius)points.push([u,v])
      }
    }
    return points
  }
  function pickup(){
    const local=roadPoints(500).length
    const [min,max]=local>180?[150,500]:local>40?[250,800]:[500,1500]
    for(const radius of [max,3000]){
      const points=roadPoints(radius)
      for(let i=0;i<32&&points.length;i++){
        const [u,v]=pick(points),p=streetGPS.nearest(u,v,8)
        if(!p||!stream99.has(p.x,p.y))continue
        const edges=plan(p,radius===max?min:120,radius)
        if(!edges)continue
        const c=streetGPS.coords,h=Math.atan2(c[p.to*2+1]-c[p.from*2+1],c[p.to*2]-c[p.from*2])
        for(const offset of [3.6,-3.6,4.6,-4.6,5.4,-5.4]){
          const U=p.x-Math.sin(h)*offset,V=p.y+Math.cos(h)*offset
          if(!pedFree40(U,V,.65)||stream99.pavedQ(U,V)||parkedNear74(U,V,6).some(o=>pedPointInCar40(U,V,o,.45)))continue
          p.name='Haal passagier op'+(p.name?' · '+p.name:'')
          if(race52.navigate(p,edges))continue
          Object.assign(shift,{phase:'pickup',goal:p,boarding:null,retry:0,away:false,wait:0,
            person:{u:U,v:V,h:h-Math.sign(offset)*Math.PI/2,look:{...parkLook69(),umbrella:false},phase:0,state:'idle'}})
          return true
        }
      }
    }
    return false
  }
  function destinations(kind){
    if(!kind){
      const sites=[]
      for(const {group:g} of book){
        const i=4+3*Math.floor(Math.random()*((g.length-4)/3))
        if(Math.abs(g[i+1]-x)>15200||Math.abs(g[i+2]-y)>15200)continue
        sites.push({x:g[i+1],y:g[i+2],name:g[0]+' '+g[i]+', '+(g[3]||g[1]),street:g[0]})
      }
      return sites
    }
    const sites=stream99.taxiPlaces.filter(p=>p.kind===kind)
    if(kind===1)for(const {q:[x,y,name]} of nearStores40(7500))sites.push({x,y,name})
    if(kind===2)for(const p of railTraffic.stops)sites.push({...p,name:p.name+(p.tram?' tramhalte':' station')})
    if(kind===3){
      for(const [name,[x,y]] of Object.entries(streetGPS.towns))sites.push({x,y,name:name+' centrum'})
      for(const p of churchList)sites.push({x:p.u,y:p.v,name:stream99.townAt(p.u,p.v)+' kerk'})
    }
    if(kind===5)for(const f of airports.fields)sites.push({x:f.x,y:f.y,name:f.name})
    return sites
  }
  // Keep the pickup active until the passenger is seated and the door shuts.
  function passengerHinge(o){
    return o.m.cabrio ? .38 : (o.m.i===8||o.m.postVan) ? 1.52 : Math.min(1.45,o.L*.2)
  }
  function approach(s,dt){
    const o=s.car,p=s.person
    if(!s.boarding){
      if(now<s.retry||Math.hypot(o.x-p.u,o.y-p.v)>6)return
      const hinge=passengerHinge(o)
      const path=streetLife.passengerPath(o,p,hinge)
      if(!path){s.retry=now+1;return}
      s.retry=0
      s.boarding={path,hinge,x:o.x,y:o.y,a:o.a,time:0}
    }
    const b=s.boarding
    if(Math.hypot(b.x-o.x,b.y-o.y)>.16||Math.abs(wrap24(b.a-o.a))>.08){
      s.boarding=null;return
    }
    if(b.path.length){
      const [u,v]=b.path[0],d=Math.hypot(u-p.u,v-p.v),step=Math.min(d,dt*1.65)
      p.h=Math.atan2(v-p.v,u-p.u)
      p.u+=Math.cos(p.h)*step;p.v+=Math.sin(p.h)*step;p.phase+=step*5
      if(step>=d){
        b.path.shift()
        if(!b.path.length){p.h=o.a-Math.PI/2;streetLife.doorSound(true)}
      }
      return
    }
    b.time+=dt
    if(b.time<1.2)return
    streetLife.doorSound(false)
    s.boarding=null
    if(!board()){summary='Geen bereikbare bestemming · '+totals();summaryEnd=now+5;cancel()}
  }
  function drawBoarding(s){
    const o=s.car,p=s.person,b=s.boarding
    if(b.path.length){
      g.save();g.translate(p.u,p.v);g.rotate(p.h)
      figure15(g,p.look,p.phase,'walk',0);g.restore()
      return
    }
    drawDoorStep(o,p,b.hinge,b.time,false)
  }
  function drawDoorStep(o,p,hinge,time,leaving){
    const t=clip24((time-.32)/.56,0,1),k=t*t*(3-2*t)
    const seat=o.m.cabrio?-.18:hinge-.55
    const c=Math.cos(o.a),s=Math.sin(o.a)
    const side=(p.v-o.y)*c-(p.u-o.x)*s<0?-1:1
    if(o.m.cabrio||k<1){
      g.save();g.translate(p.u+(o.x+seat*c-.34*s-p.u)*k,p.v+(o.y+seat*s+.34*c-p.v)*k)
      g.rotate(o.a+(leaving?1:-1)*side*(1-k)*Math.PI/2)
      if(!o.m.cabrio)g.globalAlpha*=1-clip24((k-.45)/.55,0,1)
      const pose=k>.75?'passenger':time<.32&&!leaving?'handle':'walk'
      figure15(g,p.look,p.phase+(leaving?1-k:k)*5,pose,0);g.restore()
    }
    const swing=clip24(Math.min(time,1.2-time)/.36,0,1)
    streetLife.drawDoor(o,side,hinge,swing*swing*(3-2*swing))
  }
  function board(){
    const kind=weighted([35,50,65,75,85,90,95,100])
    const [min,max]=[[500,2000],[2000,5000],[5000,10000],[10000,15000]][weighted([40,80,95,100])]
    const addresses=destinations(0)
    for(const [sites,lo,hi,radius] of [[kind?destinations(kind):addresses,min,max,kind===5?1500:250],[addresses,min,max,130],[addresses,500,15000,180]]){
      const pool=sites.filter(p=>distance(p)>=lo*.65&&distance(p)<=hi)
      for(let i=0;i<16&&pool.length;i++){
        const site=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
        const p=streetGPS.nearest(site.x,site.y,radius,false,site.street?streetGPS.normalize(site.street):'')
        const edges=plan(p,lo,hi)
        if(!edges)continue
        p.name=site.name||p.name||'Bestemming'
        if(race52.navigate(p,edges))continue
        const type=weighted([30,80,100])
        let seconds=0
        for(const [j,e] of edges.entries()){
          seconds+=e.L*3.6/[50,50,60,75,90,120][e.level||1]
          if(j&&Math.abs(wrap24(e.a-edges[j-1].a))>.85)seconds+=1.3
        }
        Object.assign(shift,{phase:'ride',trip:{metres:edges.reduce((sum,e)=>sum+e.L,0)},goal:p,stars:5,type,pitch:135+Math.random()*100,near:false,time:Math.ceil(seconds*[1.35,1.15,.95][type]),penalty:0})
        lastHit=-Infinity
        say(pick(requests[type]).replace('@',p.name),5)
        return true
      }
    }
    return false
  }
  function lose(amount){
    shift.stars=Math.max(0,shift.stars-amount)
    if(!shift.stars){
      shift.phase='stop'
      race52.stopGPS()
      say(stop,3,1)
    }
  }
  function impact(car,loss){
    if(shift?.phase!=='ride'||shift.car!==car||now-lastHit<.65)return
    lastHit=now
    const big=loss>12
    if(loss>10)lose(.5)
    if(shift.stars&&(big||now>=until-1.6))say(big?heavy:minor,3,big?2:1)
  }
  function depart(blast){
    const s=shift,o=s.car
    const hinge=passengerHinge(o)
    const [u,v]=streetLife.passengerExit(o,hinge)||[o.x-Math.sin(o.a)*2,o.y+Math.cos(o.a)*2]
    const h=blast?Math.atan2(v-o.y,u-o.x):o.a+((v-o.y)*Math.cos(o.a)-(u-o.x)*Math.sin(o.a)<0?-1:1)*Math.PI/2
    walker={...s.person,u,v,h,age:0,state:'walk'}
    if(blast){
      walker.launch={x:o.x,y:o.y}
      walker.u+=Math.cos(h)*3;walker.v+=Math.sin(h)*3
    }
    else{
      walker.exit={car:o,x:o.x,y:o.y,hinge}
      streetLife.doorSound(true)
    }
    const success=!blast&&s.phase==='ride'
    if(success){
      s.trips++;s.score+=s.stars
      say(thanks[s.stars===5?2:s.stars>=3?1:0],4)
    }else say(blast?["Kgoa ni mji mee me joen!","Get den otto ontploft, gie oelewapper!","Nooit mji!"]:["Kgoa wel tevoete goan!","Slechtste rit ooit!","Kbelle wel nen anderen Taxi!","Ket get! kzin na min tente!"],4,blast?2:1)
    if(!blast)anchor=walker
    receipt.innerHTML=success?economy.taxiFare(s.trip,s.stars):''
    summary=(success?'Rit voltooid · '+s.stars.toLocaleString('nl-BE')+'/5 ★':'Rit mislukt · 0 ★')+' · '+totals()
    summaryEnd=now+5
    race52.stopGPS()
    if(blast){cancel();return}
    s.phase='result';s.away=false
  }
  function moveWalker(dt){
    const w=walker
    if(!w)return
    w.age+=dt
    if(w.age>8){walker=null;return}
    if(w.exit){
      const {car,x,y}=w.exit
      if(w.age<1.2&&Math.hypot(car.x-x,car.y-y)<.45)return
      w.exit=null;streetLife.doorSound(false)
    }
    if(w.launch&&w.age<.75)return
    w.phase+=dt*8
    for(const angle of [0,.8,-.8,1.6,-1.6,Math.PI]){
      const h=w.h+angle,u=w.u+Math.cos(h)*dt*1.55,v=w.v+Math.sin(h)*dt*1.55
      if(!pedFree40(u,v,.55))continue
      w.u=u;w.v=v;w.h=h;break
    }
  }
  function guide(s,away){
    race52.stopGPS()
    if(away){
      const o=s.car,p=streetGPS.nearest(o.x,o.y,250)
      if(p&&distance(o)>.1){
        const d=distance(o),a=Math.atan2(o.y-y,o.x-x)
        const direct=[{X:x,Y:y,L:d,a,c:Math.cos(a),s:Math.sin(a)}]
        race52.navigate({...p,x:o.x,y:o.y,name:'Terug naar taxi',taxi:true},d<10?direct:null)
      }
    }else if(s.phase==='ride'||s.phase==='pickup')race52.navigate(s.goal)
    s.wait=now+2
  }
  function step(dt){
    now+=dt
    moveWalker(dt)
    const s=shift
    if(!s)return
    const o=s.car,away=!!onFoot||player!==o||!!pilot||!!railTraffic.driver
    if(o.destroyed){
      if(s.phase==='ride'||s.phase==='stop')depart(true)
      else{summary='Taxi vernield · '+totals();summaryEnd=now+5;cancel()}
      return
    }
    if(s.phase==='result'){
      if(now>=summaryEnd&&!away){
        receipt.replaceChildren()
        const region=stream99.audit()
        if(!stream99.has(x,y)||region.busy||region.pending){
          summary='Passagier zoeken…';summaryEnd=now+1
        }else if(!pickup()){
          summary='Rijd dichter naar een bereikbare straat · '+totals();summaryEnd=now+5
        }
      }
      if(!away)return
    }
    if(s.away!==away){
      s.away=away
      if(s.phase==='ride'){if(away)say("Ewel, woa goawe noa toe?");else until=0}
      guide(s,away)
    }
    if(s.phase==='ride'){
      s.time-=dt
      if(s.time<=-10*(s.penalty+1)){
        s.penalty++
        if(now>until)say(late)
        lose(.5)
      }
    }
    const stopped=away?!o.coast:Math.hypot(vx,vy)<.35
    if(s.phase==='stop'){
      if(stopped){depart(false);return}
      if(now>until+.6)say(stop,3,1)
    }
    if(s.phase==='ride'){
      if(away&&now>until+4)say(left)
      else if(!away&&now>until&&s.time>0){
        if(!s.near&&distance(s.goal)<115){s.near=true;say(near)}
        else if(now>nextChat){
          if(s.time<15)say(["Oeie, kgoa verre teloate zin.","Allez! Doe kji voort!"],3,1)
          else if(Math.hypot(vx,vy)>32&&Math.random()<.65)say(fast,3,1)
          else say(chatter[s.type])
        }
      }
    }
    const target=away?o:s.goal
    if((away||s.phase!=='stop')&&now>s.wait&&distance(target)>9&&
       (!race52.destination||Math.hypot(race52.destination.x-target.x,race52.destination.y-target.y)>5))guide(s,away)
    if(away||!stopped||sink||air20||Math.abs(o.z||0)>1.5){
      s.boarding=null;s.retry=0;return
    }
    if(s.phase==='pickup')approach(s,dt)
    else if(s.phase==='ride'&&distance(s.goal)<=7)depart(false)
  }
  function draw(z,heading){
    const s=shift,w=walker
    if(w){
      g.save()
      g.globalAlpha*=Math.min(1,8-w.age)
      if(w.launch&&w.age<.75){
        const f=w.age/.75,arc=4*f*(1-f)
        g.translate(w.launch.x+(w.u-w.launch.x)*f,w.launch.y+(w.v-w.launch.y)*f)
        g.rotate(-heading);g.translate(0,-arc*1.8);g.scale(1+arc*.5,1+arc*.5)
        g.rotate(w.h+f*2*Math.PI)
        figure15(g,w.look,0,'idle',0,0)
      }else if(w.exit)drawDoorStep(w.exit.car,w,w.exit.hinge,1.2-w.age,true)
      else pedDraw40(w)
      g.restore()
    }
    if(now<until&&anchor){
      const speaker=anchor===w?{x:w.u,y:w.v,L:1}:anchor
      if(!(anchor===w&&w.exit&&w.age<.7)&&distance(speaker)<100)bubble(z,heading,speaker)
    }
    if(!s||!s.away&&(s.phase==='result'||s.phase==='stop'))return
    const p=s.phase==='pickup'?s.person:null
    if(s.boarding){drawBoarding(s);return}
    if(p&&distance(s.goal)<170){
      g.save();g.translate(p.u,p.v);g.rotate(p.h)
      figure15(g,p.look,now*8,'wave',0)
      g.restore()
    }
    const target=s.away?s.car:p?{x:p.u,y:p.v}:s.goal
    if(distance(target)>180||now<until&&(s.away||distance(target)<10))return
    const color=p||s.away?'#ffcf55':'#5ff1ab'
    g.save();g.translate(target.x,target.y);g.rotate(-heading)
    g.lineWidth=2/z;g.strokeStyle=color;g.beginPath();g.arc(0,0,p&&!s.away?1.1:6,0,Math.PI*2);g.stroke()
    g.scale(1/z,1/z)
    const label=s.away?'Your taxi':p?"Alloooo! Taxiiii!!!!":'Stop here'
    g.font='800 14px system-ui';g.textAlign='center'
    const width=g.measureText(label).width+20
    g.fillStyle=color;g.beginPath();g.roundRect(-width/2,-48,width,26,9);g.fill()
    g.beginPath();g.moveTo(-5,-23);g.lineTo(0,-16);g.lineTo(5,-23);g.fill()
    g.fillStyle='#102234';g.fillText(label,0,-30);g.restore()
  }
  function bubble(z,heading,speaker){
    g.save()
    g.translate(speaker.x,speaker.y);g.rotate(-heading);g.scale(1/z,1/z)
    g.translate(0,-Math.max(28,speaker.L*z*.56+8))
    g.font='700 14px system-ui';g.textAlign='center';g.textBaseline='middle'
    const limit=Math.min(innerWidth*.65,255),rows=[]
    let line=''
    for(const word of speech.split(' ')){
      const next=line?line+' '+word:word
      if(line&&g.measureText(next).width>limit){rows.push(line);line=word}
      else line=next
    }
    rows.push(line)
    const width=Math.min(limit,Math.max(...rows.map(r=>g.measureText(r).width)))+24
    const height=rows.length*18+14
    g.fillStyle='#fff8e6';g.strokeStyle='#152339';g.lineWidth=2
    g.beginPath();g.roundRect(-width/2,-height-9,width,height,11);g.fill();g.stroke()
    g.beginPath();g.moveTo(-7,-10);g.lineTo(0,0);g.lineTo(7,-10);g.fill();g.stroke()
    g.fillStyle='#152339'
    rows.forEach((r,i)=>g.fillText(r,0,-height+7+i*18,limit))
    g.restore()
  }
  const title=document.createElement('b'),clock=document.createElement('time')
  const receipt=document.createElement('div')
  status.append(clock,title,receipt)
  function hud(){
    const s=shift
    status.hidden=!s&&now>=summaryEnd
    if(status.hidden)return
    receipt.hidden=s?.phase!=='result'||s.away||now>=summaryEnd
    clock.hidden=s?.phase!=='ride'
    let text=summary
    if(s?.phase==='result'&&s.away)text='Terug naar taxi · '+Math.round(distance(s.car))+' m'
    if(s&&s.phase!=='result'){
      const t=s.time<0?Math.floor(-s.time):Math.ceil(s.time||0)
      const timer=(s.time<0?'+':'')+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
      if(!clock.hidden){
        const label=mobile?timer:(s.time<0?'Overtijd ':'Resterende tijd ')+timer
        if(clock.textContent!==label)clock.textContent=label
        clock.classList.toggle('urgent',s.time<=15)
      }
      text=s.phase==='pickup'?'TAXI · Stop bij de passagier':s.phase==='stop'?'Rit mislukt · Stop om uit te laten':
        types[s.type]+' · '+s.stars.toLocaleString('nl-BE')+'/5 ★ · '+s.goal.name
      if(s.away)text+=' · Terug naar taxi ('+Math.round(distance(s.car))+' m)'
    }
    if(mobile&&s){
      const nav=$('rNav')
      if(nav.textContent.startsWith('Haal passagier op'))nav.textContent=nav.textContent.replace(/^Haal passagier op(?: · )?/,'')
      if(s.away)text='Terug naar taxi · '+Math.round(distance(s.car))+' m'
      else if(s.phase==='pickup')text='Haal passagier op'
      else if(s.phase==='stop')text='Stop om uit te laten'
      else if(s.phase==='ride')text=['Rustig','Normaal','Haast'][s.type]+' · '+s.stars.toLocaleString('nl-BE')+'/5 ★'
    }
    if(s?.phase==='pickup'&&!s.away){
      if(s.boarding)text='Blijf staan · Passagier stapt in'
      else if(s.retry>now)text='Maak ruimte aan de passagierskant'
    }
    if(clock.hidden)clock.textContent=''
    if(title.textContent!==text)title.textContent=text

  }
  function passenger(o){
    return shift?.car===o&&(shift.phase==='ride'||shift.phase==='stop')?shift.person:null
  }
  return {passenger,step,impact,draw,hud,menu,cancel,get active(){return !!shift},get visible(){return !!shift||now<summaryEnd}}
})()
