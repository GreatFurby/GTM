// The van and parcels live outside the streamed scenery. All stages derive
// their target from the same parcel records, including after a lost parcel.
const delivery=(()=>{
  const {offset,dist,open}=deliveryRoute
  const btn=$('postBtn'),hud=$('postHud'),result=$('postResult')
  const count=state=>job.parcels.filter(p=>p.state===state).length
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  const stars=j=>Math.max(0,5-j.parcels.filter(p=>p.state==='destroyed').length-Math.floor(Math.max(0,j.time-j.limit)/10)*.5)
  const rating=j=>'<span class="postStars" aria-label="'+stars(j)+' op 5" style="--score:'+stars(j)*20+'%">★★★★★</span>'
  const text={
    office:'Parkeer je voertuig en stap uit.',pickup:'Haal de pakjes op aan het postkantoor.',
    load:'Laad de pakjes in de bestelwagen.',enter:'Stap in de bestelwagen om je bezorgronde te starten.',
    park:'Parkeer de bestelwagen en stap uit.',take:'Neem een pakje uit de bestelwagen.',
    drop:'Bezorg het pakje aan de voordeur.',board:'Stap terug in de bestelwagen.',
    lost:'Haal het verloren pakje op.',recover:'Breng het pakje terug naar de bestelwagen.',
    reload:'Breng het pakje terug naar de bestelwagen voor een ander adres.',
    home:'Breng de bestelwagen terug naar het postkantoor.',leave:'Stap uit om de bestelwagen in te leveren.'
  }
  const brief={
    office:'Parkeer & stap uit',pickup:'Haal pakjes op',load:'Laad de pakjes in',
    enter:'Stap in de bus',park:'Parkeer & stap uit',take:'Pakje uitladen',
    reload:'Terug naar de bus',drop:'Naar de voordeur',board:'Terug naar de bus',lost:'Zoek je pakje',
    recover:'Pakje terug naar bus',home:'Naar postkantoor',leave:'Stap uit'
  }
  let job,busy=false
  function notify(s,bad=false){
    job.notice=s;job.until=job.age+(bad?4:2)
    if(!audio||muted)return
    const {ctx,master}=audio,o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime
    o.frequency.value=bad?340:720;o.frequency.exponentialRampToValueAtTime(bad?125:1060,t+.17)
    v.gain.value=.09;v.gain.exponentialRampToValueAtTime(.001,t+.25)
    o.connect(v);v.connect(master);o.start();o.stop(t+.26)
  }
  function menuState(){
    btn.disabled=busy||taxi.active
    btn.firstChild.nodeValue=busy?'Postkantoor zoeken…':job?'Bezorgronde stoppen':'bpost – Pakjesbezorger'
    btn.querySelector('small').textContent=job?'Annuleer je huidige opdracht':'Bezorg vijf pakjes met de rode bestelwagen'
    document.body.classList.toggle('postShift',!!job)
    hud.hidden=!job
    taxi.menu()
  }
  function cancel(){
    if(!job)return
    const {van}=job
    if(player!==van){
      streetLife.removeMission(van)
      if(onFoot?.road?.player===van)van.destroyed=true
    }
    race52.stopGPS();job=null;menuState()
  }
  function finish(reason){
    const j=job,over=Math.max(0,j.time-j.limit)
    const rows=[['Afgeleverde pakjes',count('delivered')],['Vernietigd',count('destroyed')],['Teruggevonden',j.recovered],
      ['Bezorgtijd',clock(j.time)],['Tijdslimiet',clock(j.limit)],['Overtijd',clock(over)],
      ['Verloren sterren door schade',count('destroyed')],['Verloren sterren door tijd',Math.floor(over/10)*.5]]
    result.querySelector('article').innerHTML=reason?'<h2>Bezorgronde mislukt</h2><p>'+reason+'</p>':
      '<h2>Bezorgronde voltooid</h2>'+rating(j)+' '+stars(j).toLocaleString('nl-BE')+' / 5<dl>'+
      rows.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v.toLocaleString('nl-BE')+'</dd>').join('')+'</dl>'+economy.post(j,count('delivered'),stars(j))
    cancel();clearInputs();result.showModal()
  }
  function navigate(road){
    race52.stopGPS()
    if(road&&dist(road,{x,y})>9)race52.navigate({...road,delivery:true,name:road.name||'Bestemming'})
  }
  function placeVan(j){
    const {x,y,a}=j.home.park
    Object.assign(j.van,{x,y,a})
  }
  async function begin(){
    if(job||busy||taxi.active||race52.running||race52.locked||race52.results||pilot||railTraffic.driver||sink)return
    busy=true;menuState()
    const original=player
    try{
      await streetGPS.ready
      const active=()=>menu.open&&player===original&&!taxi.active
      for(const site of deliveryRoute.offices().slice(0,8)){
        if(!active())return
        const route=await deliveryRoute.prepare(site,active)
        if(!active())return
        if(!route)continue
        const van=make24(postVanModel,0,0,0,0)
        job={...route,officeName:site.name,van,parcels:route.stops.map((stop,id)=>({id,stop,state:'waiting'})),
          stage:onFoot?'pickup':'office',age:0,time:0,started:false,done:false,recovered:0,cool:0}
        placeVan(job);streetLife.parkMission(van)
        navigate(job.home.road);closeMenu();return
      }
      if(menu.open&&player===original&&!taxi.active)alert('Geen bereikbare ronde gevonden. Rij naar een doorgaande weg en probeer opnieuw.')
    }catch(error){console.error(error);cancel();alert('De bezorgronde kon niet worden voorbereid.')}
    finally{busy=false;menuState()}
  }
  btn.onclick=()=>{if(job){cancel();closeMenu()}else return begin()}
  $('postFree').onclick=()=>result.close()
  $('postAgain').onclick=()=>{result.close();toggle.click();show53(false,true);$('deliveries').open=true;begin()}
  function canBoard(o){
    if(!job)return true
    if(job.stage==='office')return o!==job.van&&!o.kind
    return o===job.van&&['enter','park','board','home','leave','lost','take'].includes(job.stage)
  }
  function rear(van){
    for(const s of [0,.9,-.9,1.55,-1.55]){
      const p=offset(van,-3.85,s)
      if(open(p))return p
    }
    for(const s of [-1.8,1.8]){
      const p=offset(van,-2.65,s)
      if(open(p))return p
    }
    return offset(van,-3.55)
  }
  function next(){
    const j=job
    j.current=j.parcels.find(p=>p.state==='loaded')
    j.stage=j.done?'home':'park'
    navigate(j.done?j.home.road:j.current?.stop.road)
  }
  function impact(o,speed){
    const j=job
    if(!j||speed<9||o!==j.van||!j.started||j.done||j.cool>j.age||!Number.isFinite(speed))return
    const p=j.parcels.find(q=>q.state==='loaded')
    if(!p)return
    let landing
    for(const d of [6,4.6,3.8,2,0])for(const s of [1.9,-1.9,0,3,-3]){
      const q=offset(o,-d,s)
      if(!landing&&dist(o,q)>3.4&&open(q)&&!pedPointInCar40(q.x,q.y,o,.4))landing=q
    }
    if(!landing)return
    Object.assign(p,landing,{state:'ejected',from:offset(o,-2.5),at:j.age,a:o.a+2.4})
    j.cool=j.age+2.4
    race52.stopGPS();notify('PAKJE VERLOREN! Haal het terug voordat het beschadigd raakt.',true)
  }
  function runOver(p){
    if(dist(p,{x,y})>180)return false
    for(const {o,shape} of streetLife.nearby(p.x,p.y,12)){
      const moving=o===player?Math.hypot(vx,vy)>.15:
        o.coast||Math.abs(o.speed)>.15||Math.hypot(o.ux||0,o.uy||0)>.15
      if(!moving)continue
      if(parts24(shape).some(q=>pedPointInCar40(p.x,p.y,q,.08)))return true
    }
    return false
  }
  function chooseDoor(j,alternate){
    const site=j.current.stop
    const point=deliveryRoute.handoff(site,j.van,rear(j.van),alternate?j.handoff:null)
    if(point){
      j.atGate=point!==site.door
      j.handoff=point
      if(j.atGate)notify('Bezorg bij de ingang.')
      return true
    }
    if(alternate){
      j.stage='reload'
      notify('Breng het pakje terug naar de bus.')
      return false
    }
    return rerouteParcel(j)
  }
  function rerouteParcel(j){
    const parcel=j.current,site=parcel.stop
    const other=deliveryRoute.replacement(site,j.stops)
    if(other){
      Object.assign(site,other,{localCheck:true})
      parcel.state='loaded'
      j.stage='board'
      notify('Ander adres gekozen. Stap in.')
      return false
    }
    // A farm may have no other addresses. Allow a new parking approach
    // instead of ending the shift or trapping the player with a parcel.
    parcel.state='loaded'
    j.stage='board'
    notify('Parkeer dichter bij de ingang.',true)
    return false
  }
  $('postBlocked').onclick=()=>{
    if(job?.stage!=='drop')return
    closeMenu()
    chooseDoor(job,true)
  }
  function refresh(site,office){
    if((office?site.checked:site.localCheck)||dist(site,{x,y})>100||!stream99.has(site.x,site.y))return
    if(!office)site.localCheck=true
    const updated=deliveryRoute.resolve(site,office)
    if(!updated){
      // A remote plan had only OSM outlines. Never direct the walker into
      // solid local scenery if it invalidates a proposed doorstep.
      if(office)return false
      const replacement=deliveryRoute.replacement(site,job.stops)
      if(!replacement)return
      Object.assign(site,replacement)
      if(job.stage==='park')navigate(site.road)
      return
    }
    Object.assign(site,updated)
    if(office)placeVan(job)
  }
  function step(dt){
    const j=job
    if(!j)return
    const v=j.van,driving=player===v&&!onFoot,foot=onFoot&&!onFoot.fall&&!onFoot.launch
    if(v.destroyed||v.condition===0)return finish('De bestelwagen is niet meer rijklaar.')
    j.age+=dt
    if(j.started&&!j.done)j.time+=dt
    const near=(p,r=deliveryRoute.interactionRadius)=>dist(p,{x,y})<=r
    if(!j.started&&refresh(j.home,true)===false)return finish('Rond het postkantoor is geen veilige laadplaats vrij.')
    if(j.current?.state==='loaded'&&!j.done)refresh(j.current.stop,false)
    for(const p of j.parcels)if(p.state==='ejected'&&j.age-p.at>1.65&&runOver(p)){
      p.state='destroyed';p.crushed=j.age
      notify('PAKJE VERNIETIGD! −1 ster',true)
    }
    if(!j.done&&j.started&&count('delivered')+count('destroyed')===5){
      j.done=true;j.stage=driving?'home':'board';if(driving)next()
    }
    const lost=j.parcels.find(p=>p.state==='ejected')
    if(lost&&!count('carried')){
      j.stage='lost'
      if(foot&&j.age-lost.at>.82&&near(lost,1.3)&&Math.abs(v.speed)<1.4){
        lost.state='carried';j.stage='recover';j.until=0
      }
    }else if(j.stage==='lost'){
      if(driving)next();else j.stage='board'
    }
    const back=()=>{
      if(!j.back||dist(j.back.origin,v)>.04||j.back.origin.a!==v.a)
        j.back={origin:{x:v.x,y:v.y,a:v.a},point:rear(v)}
      return j.back.point
    }
    switch(j.stage){
      case 'office':
        if(foot&&near(j.home.arrival,13)){j.stage='pickup';navigate()}
        break
      case 'pickup':
        if(foot&&near(j.home.door)){
          navigate();for(const p of j.parcels)p.state='carried'
          j.stage='load';notify('Vijf pakjes opgehaald.')
        }
        break
      case 'load':
        if(foot&&near(back())){
          for(const p of j.parcels)p.state='loaded'
          j.stage='enter';notify('Bestelwagen geladen.')
        }
        break
      case 'enter':case 'board':
        if(driving){j.started=true;next()}
        break
      case 'park':
        if(foot&&dist(v,j.current.stop.park)<13&&Math.abs(v.speed)<1.4){navigate();j.stage='take'}
        break
      case 'take':
        if(driving){next();break}
        if(foot&&near(back())&&chooseDoor(j,false)){j.current.state='carried';j.stage='drop'}
        break
      case 'drop':
        if(!deliveryRoute.separate(j.handoff,v,back())){
          chooseDoor(j,true)
        }else if(foot&&j.current.state==='carried'&&near(j.handoff)){
          j.current.state='delivered';j.stage='board';notify('Pakje afgeleverd!')
          if(count('delivered')+count('destroyed')===5)j.done=true
        }
        break
      case 'reload':
        if(foot&&near(back()))rerouteParcel(j)
        break
      case 'recover':
        if(foot&&near(back())){
          j.parcels.find(p=>p.state==='carried').state='loaded'
          j.recovered++;j.stage='board';notify('Pakje teruggevonden!')
        }
        break
      case 'home':
        if(dist(v,j.home.park)<10&&Math.abs(v.speed)<1.4){navigate();j.stage='leave'}
        break
      case 'leave':
        if(dist(v,j.home.park)>11)next()
        else if(foot)return finish()
        break
    }
    const stage=j.stage
    j.target=({office:j.home.arrival,pickup:j.home.door,enter:v,board:v,park:j.current?.stop.park,
      drop:j.handoff,lost,home:j.home.park,leave:v})[stage]||back()
    j.short=onFoot&&(stage==='park'||stage==='home')?brief.board:
      stage==='office'&&!near(j.target,45)?'Naar postkantoor':
      stage==='park'&&!near(j.target,45)?'Volgend adres':''
    j.instruction=j.done&&stage==='board'?'Stap in en breng de bestelwagen terug naar het postkantoor.':text[stage]
    if(stage==='drop'&&j.atGate){j.short='Naar de ingang';j.instruction='Bezorg het pakje bij de ingang.'}
    if(stage==='office'&&!near(j.target,45))j.instruction='Rij naar '+j.officeName+'.'
    if(stage==='park'&&!near(j.target,45))j.instruction='Rij naar het volgende adres.'
    if(onFoot&&(stage==='park'||stage==='home')){
      j.target=v;j.instruction=text.board
    }
    if(race52.destination&&['park','office','home'].includes(stage)&&near(j.target,10))navigate()
    if(!race52.destination&&!onFoot&&['park','office','home'].includes(stage)&&!near(j.target,45)&&j.age>=(j.retry||0)){
      j.retry=j.age+3
      navigate(stage==='park'?j.current.stop.road:j.home.road)
    }
    updateHud(j)
  }
  function updateHud(j){
    const left=j.limit-j.time,meters=Math.round(dist(j.target,{x,y}))
    const objective=mobile?(j.short||brief[j.stage]):j.instruction
    const line=objective+' · '+(meters<1000?meters+' m':(meters/1000).toFixed(1).replace('.',',')+' km')
    const numbers=j.done?'Bezorgronde voltooid · '+stars(j).toLocaleString('nl-BE')+' van 5 sterren verdiend':'Bezorgd '+count('delivered')+'/5 · In bus '+count('loaded')+' · Verloren '+count('ejected')+' · Vernietigd '+count('destroyed')
    const note=j.age<j.until?j.notice:''
    const stats=mobile?(j.done?'Ronde voltooid':!j.started?'':[
      count('delivered')+'/5',count('loaded')+' in bus',
      count('ejected')?count('ejected')+' kwijt':'',count('destroyed')?count('destroyed')+' stuk':''
    ].filter(Boolean).join(' · ')):numbers
    const time=!j.started||j.done?'':(left<0?'+':'')+clock(left<0?-left:Math.ceil(left))
    const key=[line,stats,note,time,stars(j)].join('|')
    if(key===j.key)return
    j.key=key
    $('postRating').innerHTML=rating(j)
    hud.querySelector('time').textContent=time
    hud.querySelector('strong').textContent=line
    hud.querySelector('div').textContent=stats
    hud.querySelector('b').textContent=mobile?note
      .replace('PAKJE VERLOREN! Haal het terug voordat het beschadigd raakt.','Pakje verloren!')
      .replace('PAKJE VERNIETIGD! −1 ster','Vernietigd! −1 ★')
      .replace('Ander adres gekozen. Stap in.','Nieuw adres')
      .replace('Breng het pakje terug naar de bus.','Terug naar de bus'):note
  }
  function navigation(msg){
    $('rLine').textContent=''
    $('rNav').textContent=(msg||'').replace('Right','Rechts').replace('Left','Links').replace('Return to','Keer terug naar').replace('Turn around','Keer om')
  }
  function draw(z,w,h,heading){
    if(!job?.target)return
    postArt.scene(g,job,z,w,h,heading)
  }
  return {step,impact,draw,navigation,cancel,canBoard,owns:o=>job?.van===o,get dropping(){return job?.stage==='drop'},get active(){return !!job},get busy(){return busy},get paused(){return result.open}}
})()
