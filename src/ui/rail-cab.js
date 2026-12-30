// The menu freezes the fleet while a remote service or the saved road position loads.
const railCab=(()=>{
  const entry=document.createElement('button')
  entry.className='choice53';entry.id='railEntry'
  $('transport53').append(entry)
  const picker=document.createElement('section')
  picker.id='railPicker';picker.hidden=true
  picker.innerHTML=`<label>Service type<select id="railType">
    <option value="tram">Kusttram</option><option value="passenger">Reizigerstrein</option>
    <option value="freight">Goederentrein</option></select></label>
    <label>Running services · closest first<select id="railService"></select></label>
    <p id="railInfo"></p><small>Take over at the current speed. Use W/S or ↑/↓ for power and brake. Space applies the emergency brake. Stop at a platform to open the doors automatically.</small>
    <p id="railError" role="status"></p><button id="railStart">Take controls</button>
    <button id="railReturn">Return to road vehicle</button>`
  $('home53').after(picker)
  const panel=document.createElement('div')
  panel.id='railHUD';panel.hidden=true
  panel.innerHTML=`<strong id="railNext"></strong><small id="railReadout"></small>
    <button id="railAssist"></button> <button id="railBell">Bell · H</button>`
  document.body.append(panel)
  const type=$('railType'),list=$('railService'),start=$('railStart'),leave=$('railReturn')
  let saved,busy=false,choices=[],last=''
  const label=o=>o.freight?'Goederentrein':o.r.tram?'Kusttram':o.r.name
  const distance=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.round(Math.max(0,d))+' m'
  function home(){
    const active=!!railTraffic.driver
    picker.hidden=true
    $('home53').hidden=false
    $('missionsBtn53').hidden=active
    entry.innerHTML=active?'Rail controls<small>Change service or return to your road vehicle</small>':'Drive trains & trams<small>Kusttram, passenger and freight services</small>'
    $('back53').textContent='Verder spelen';$('title53').textContent='Slijpe Streets'
  }
  home()
  menu.addEventListener('close',home)
  menu.addEventListener('cancel',e=>{if(busy)e.preventDefault()})
  $('back53').addEventListener('click',e=>{
    if(!picker.hidden){e.stopImmediatePropagation();if(!busy){picker.hidden=true;show53(true)}}
  },true)
  function info(){
    const o=choices[list.selectedIndex]
    start.disabled=!o||busy
    $('railInfo').textContent=o?[label(o),o.n+' sections',Math.round(o.speed*3.6)+' km/h',
      o.freight?distance(o.r.L-o.d)+' remaining':'Next · '+(o.r.halts[o.next]?.[1]||'Route end')].join('  ·  '):'No other service currently running in this category.'
  }
  function populate(){
    const gap=o=>Math.hypot(o.head.x-x,o.head.y-y)
    choices=railTraffic.available().filter(o=>o!==railTraffic.driver&&
      (o.freight?'freight':o.r.tram?'tram':'passenger')===type.value).sort((a,b)=>gap(a)-gap(b))
    list.replaceChildren()
    for(const o of choices){
      const stops=o.r.halts
      list.add(new Option(distance(gap(o))+' · '+stops[0][1]+' → '+(stops.length>1?stops.at(-1)[1]:o.r.name+' border')))
    }
    info()
  }
  type.onchange=populate;list.onchange=info
  entry.onclick=()=>{
    $('testing53').hidden=true;picker.hidden=false;menu.scrollTop=0
    $('title53').textContent='Rail services';$('back53').textContent='Back'
    leave.hidden=!saved;$('railError').textContent=''
    populate()
  }
  function cabZoom(){
    const o=railTraffic.driver
    // Bound the rotated view on large displays and keep the tile grid stable
    // when the driver brakes. Camera look-ahead still follows speed.
    return Math.max(3.6,Math.hypot(innerWidth,innerHeight)/310,
      Math.min(o.r.tram?12:8,innerHeight/(o.r.tram?56:90)))
  }
  async function change(o){
    if(busy)return
    if(bench||race52.running||air20||sink||player.fall82){
      $('railError').textContent='Finish the event or return to solid ground first.';return
    }
    busy=true;clearInputs();unlockSound()
    start.disabled=leave.disabled=type.disabled=list.disabled=true
    $('railError').textContent='Loading surroundings…'
    try{
      const dest=o?o.head:saved
      if(!await stream99.travel(dest.x,dest.y))throw Error('Map unavailable')
      if(!saved)saved={x,y,a,player,deck19,bankT,under19}
      railTraffic.take(o)
      restartTerrain()
      if(o){
        deck19=bankT=under19=null
        railTraffic.follow()
        player=make24(fleet[1],0,x,y,a)
      }else{
        ;({x,y,a,player,deck19,bankT,under19}=saved)
        if(saved.deckHeight!=null)deck19=driveSave.deckAt(saved.deckHeight)
        saved=null;vx=vy=0
      }
      refreshRender653=true
      cam.snap=true;sync24(true);zoom=o?cabZoom():driveZoom(0)
      panel.hidden=!o;document.body.classList.toggle('drivingRail',!!o)
      $('drift').textContent=o?'E-STOP':'DRIFT'
      $('brake').innerHTML=o?'BRAKE':'BRAKE<br>REV'
      $('gas').textContent=o?'POWER':'GAS'
      if(o)update()
      home();closeMenu()
    }catch(error){
      $('railError').textContent='Could not change service. '+error.message
    }finally{
      busy=false;leave.disabled=type.disabled=list.disabled=false;info()
    }
  }
  start.onclick=()=>change(choices[list.selectedIndex])
  leave.onclick=()=>change(null)
  function toggleAssist(){railTraffic.assist=!railTraffic.assist;update()}
  $('railAssist').onclick=toggleAssist
  $('railBell').onclick=()=>{unlockSound();railTraffic.ring()}
  function update(){
    const o=railTraffic.driver
    if(!o)return
    const {mode,served,missed,name,distance:d,braking}=railTraffic.instruments()
    const warning=!railTraffic.assist&&d<=braking+o.speed*1.5&&o.speed>1
    const title=(o.wait?Math.ceil(o.wait)+' s':distance(d))+' · '+name
    const status=(warning?'Brake now':mode)+' · '+(o.freight?'Stop in '+distance(braking):served+' served · '+missed+' missed')
    const key=title+status+railTraffic.assist
    if(key===last)return
    last=key
    $('railNext').textContent=title;$('railReadout').textContent=status
    $('railAssist').textContent='Assist '+(railTraffic.assist?'on':'off')+' · B'
    panel.classList.toggle('warning',warning)
  }
  return {zoom:cabZoom,update,toggleAssist,get parked(){return saved},get loading(){return busy},
    async resume(o,road){
      saved=road
      await change(o)
      if(!railTraffic.driver)saved=null
      return railTraffic.driver===o
    }}
})()
