const drivingMap = (() => {
  const trigger=document.createElement('button')
  trigger.id='openDrivingMap'
  trigger.hidden=true
  trigger.setAttribute('aria-label','Open driving map')
  const label=document.createElement('span')
  trigger.append(label)
  const panel=document.createElement('dialog')
  panel.id='drivingMap'
  panel.setAttribute('aria-label','Driving map')
  panel.innerHTML=`
    <form><input type="search" aria-label="West Flanders address" placeholder="Street, number, town" autocomplete="off">
      <button>Search</button><button type="button" data-close>Close</button></form>
    <section><canvas aria-label="Street map"></canvas>
      <aside><button data-plus aria-label="Zoom in">+</button><button data-minus aria-label="Zoom out">−</button>
      <button data-home aria-label="Centre on car">◎</button>
      <button data-rail aria-pressed="false">Rail</button></aside>
      <div data-results></div><small>© OpenStreetMap contributors · ODbL</small>
    </section>
    <footer><span role="status"></span><button data-stop>Disable GPS</button><button data-go>Navigate here</button></footer>`
  document.body.append(trigger,panel)
  const find=s=>panel.querySelector(s), canvas=find('canvas'), q=canvas.getContext('2d')
  const status=find('footer span'), go=find('[data-go]'),stop=find('[data-stop]')
  const input=find('input'),results=find('[data-results]')
  let X,Y,z,chosen,w,h,pending=false,lastLabel=-Infinity,layoutKey='',request=0
  function hud(size){
    const key=[size,insetX,insetY].join()
    if(key!==layoutKey){
      layoutKey=key
      if(mobile)$('rHud').style.setProperty('--map-edge',(size+insetX)+'px')
      Object.assign(trigger.style,{width:size+'px',height:size+'px',right:insetX+'px',top:insetY+'px'})
      trigger.hidden=false
    }
    if(tick13>=lastLabel && tick13-lastLabel<350)return
    lastLabel=tick13
    const road=streetGPS.nearest(x,y,24,true)
    label.textContent=[stream99.townAt(x,y),road?.name].filter(Boolean).join(', ')
  }
  function redraw(){
    if(!panel.open||pending)return
    pending=true
    requestAnimationFrame(()=>{pending=false;if(panel.open)draw()})
  }
  const px=u=>w/2+(u-X)*z, py=v=>h/2+(v-Y)*z
  function draw(){
    const ratio=Math.min(2,devicePixelRatio||1)
    w=canvas.clientWidth;h=canvas.clientHeight
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    }
    q.setTransform(ratio,0,0,ratio,0,0)
    q.fillStyle='#102632';q.fillRect(0,0,w,h)
    const coords=streetGPS.coords
    if(!coords)return
    const layers=[[],[],[],[],[],[]],labels=[],occupied=[]
    for(const road of streetGPS.nearby(X,Y,w/(2*z),h/(2*z))){
      if(z<.065&&road[1]<2||z<.023&&road[1]<3)continue
      layers[road[1]].push(road)
    }
    q.lineJoin=q.lineCap='round'
    for(let i=0;i<6;i++){
      q.beginPath()
      for(const road of layers[i]){
        let length=0,anchor
        let a=px(coords[2*road[3]]),b=py(coords[2*road[3]+1])
        q.moveTo(a,b)
        for(let k=4;k<road.length;k++){
          const u=px(coords[2*road[k]]),v=py(coords[2*road[k]+1])
          q.lineTo(u,v)
          if(z>.18&&road[0]&&u>0&&v>0&&u<w&&v<h){
            const d=(u-a)**2+(v-b)**2
            if(d>length){length=d;anchor=[road[0],(u+a)/2,(v+b)/2]}
          }
          a=u;b=v
        }
        if(anchor&&length>120)labels.push(anchor)
      }
      q.strokeStyle=['#365361','#506878','#829ba5','#a4b7bb','#e0b576','#ffd180'][i]
      q.lineWidth=Math.max(.85,Math.min(14,z*(i+3))+(i>=3?1:0))
      q.stroke()
    }
    const route=race52.navigation
    if(route){
      q.beginPath()
      for(const e of route.parts)q.lineTo(px(e.X),py(e.Y))
      q.lineTo(px(race52.destination.x),py(race52.destination.y))
      q.strokeStyle='#36caff';q.lineWidth=4;q.stroke()
    }
    q.textAlign='center';q.textBaseline='middle'
    const seen=new Set()
    function caption(text,u,v,town){
      if(u<0||u>w||v<0||v>h||seen.has(text))return
      const half=text.length*(town?4.6:3.4)
      if(occupied.some(([a,b,r])=>Math.abs(a-u)<r+half+10&&Math.abs(v-b)<23))return
      occupied.push([u,v,half]);seen.add(text)
      q.font=town?'bold 15px system-ui':'600 11px system-ui'
      q.lineWidth=4;q.strokeStyle='#102632';q.strokeText(text,u,v)
      q.fillStyle=town?'#fff5cf':'#f0f7fc';q.fillText(text,u,v)
    }
    if(pilot)for(const f of airports.fields){
      for(const r of f.runways){
        q.beginPath();q.moveTo(px(r.start[0]),py(r.start[1]))
        q.lineTo(px(r.end[0]),py(r.end[1]))
        q.strokeStyle='#87e9ff';q.lineWidth=Math.max(4,z*r.width);q.stroke()
      }
      caption('✈ '+f.name,px(f.x),py(f.y)-15,true)
    }
    if(showRail)railTraffic.map(q,px,py,z,caption)
    for(const [name,[u,v]] of Object.entries(streetGPS.towns))caption(name,px(u),py(v),true)
    for(const args of labels.reverse())caption(...args,false)
    fuel.markers(q,px,py,w,h)
    function dot(u,v,color){
      q.beginPath();q.arc(px(u),py(v),7,0,7);q.fillStyle=color;q.fill()
      q.lineWidth=2.5;q.strokeStyle='white';q.stroke()
    }
    const marker=chosen||race52.destination
    if(marker)dot(marker.x,marker.y,'#fc865b')
    dot(x,y,'#159ee7')
    const metres=[10,20,50,100,200,500,1000,2000,5000,10000].find(n=>n*z>45)
    q.fillStyle='#e7f2f6';q.fillRect(14,h-14,metres*z,2)
    q.font='bold 11px system-ui';q.textAlign='left';q.fillText(metres>=1000?metres/1000+' km':metres+' m',14,h-25)
  }
  function message(text){
    status.textContent=text
    go.hidden=!chosen
    stop.hidden=!race52.destination
    redraw()
  }
  function home(){X=x;Y=y;z=.42;redraw()}
  trigger.onclick=()=>{
    clearInputs();chosen=null;input.value='';results.replaceChildren()
    panel.showModal();find('[data-close]').focus();home()
    message(race52.destination?.name||'Tap a street or search West Flanders.')
  }
  panel.onclose=()=>{request++;clearInputs();trigger.blur();pointers.clear()}
  find('[data-close]').onclick=()=>panel.close()
  find('[data-home]').onclick=home
  let showRail=false
  find('[data-rail]').onclick=e=>{
    showRail=!showRail
    e.currentTarget.setAttribute('aria-pressed',String(showRail))
    if(showRail&&z>.05)z=.025
    message(showRail?'Tap a stop for GPS or a train for details. Yellow trams · Blue trains · Orange freight.':'Tap a street or search West Flanders.')
  }
  stop.onclick=()=>{if(delivery.active)return message('Beëindig eerst je bezorgronde.');if(taxi.active)return message('End your taxi shift first.');race52.stopGPS();chosen=null;message('GPS disabled.')}
  go.onclick=()=>{
    if(!chosen)return
    if(delivery.active)return message('Beëindig eerst je bezorgronde.')
    if(taxi.active)return message('End your taxi shift first.')
    const error=race52.navigate(chosen)
    if(error)message(error)
    else panel.close()
  }
  function select(u,v,address){
    results.replaceChildren()
    if(showRail&&!address){
      const pick=railTraffic.pick(u,v,14/z)
      if(pick?.message){chosen=null;return message(pick.message)}
      if(pick){address=pick;u=pick.x;v=pick.y}
    }
    chosen=streetGPS.nearest(u,v,address?300:Math.min(250,18/z+5),false,address?streetGPS.normalize(address.street):'')
    if(!chosen)return message('No public road here. Try a nearby street.')
    chosen.name=address?.name||[stream99.townAt(chosen.x,chosen.y),chosen.name||'Selected road'].join(', ')
    if(address){X=chosen.x;Y=chosen.y;z=1.35}
    message(chosen.name)
  }
  find('form').onsubmit=async e=>{
    e.preventDefault()
    const id=++request
    input.blur();chosen=null;results.replaceChildren()
    message('Searching West Flanders…')
    try{
      const list=await streetGPS.search(input.value)
      if(request!==id)return
      if(!list.length)return message('Address not found. Please choose an address inside West Flanders.')
      if(list.length===1)return select(list[0].x,list[0].y,list[0])
      message('Choose a matching address.')
      for(const p of list){
        const button=document.createElement('button')
        button.textContent=p.name+(p.zip?' · '+p.zip:'')
        button.onclick=()=>select(p.x,p.y,p)
        results.append(button)
      }
    }catch{message('Offline address data unavailable.')}
  }
  input.oninput=()=>{request++;results.replaceChildren();chosen=null;message('Enter a street, optional house number and town.')}
  function zoom(factor,u=w/2,v=h/2){
    const next=Math.max(.006,Math.min(5,z*factor))
    X+=(u-w/2)*(1/z-1/next);Y+=(v-h/2)*(1/z-1/next);z=next;redraw()
  }
  find('[data-plus]').onclick=()=>zoom(1.7)
  find('[data-minus]').onclick=()=>zoom(1/1.7)
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)}
  const pointers=new Map()
  let tap
  function gesture(){
    const [a,b]=pointers.values()
    return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[...a,0]
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,[e.offsetX,e.offsetY])
    tap=pointers.size===1?[e.offsetX,e.offsetY]:null
  }
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return
    const [a,b,d]=gesture()
    pointers.set(e.pointerId,[e.offsetX,e.offsetY])
    const [u,v,r]=gesture()
    if(tap&&Math.hypot(u-tap[0],v-tap[1])>5)tap=null
    X-=(u-a)/z;Y-=(v-b)/z
    if(d&&r)zoom(r/d,u,v)
    redraw()
  }
  canvas.onpointerup=e=>{
    if(tap&&pointers.has(e.pointerId)){
      request++
      select(X+(e.offsetX-w/2)/z,Y+(e.offsetY-h/2)/z)
    }
    pointers.delete(e.pointerId);tap=null
  }
  canvas.onpointercancel=e=>{pointers.delete(e.pointerId);tap=null}
  new ResizeObserver(redraw).observe(canvas)
  streetGPS.ready.then(redraw).catch(()=>message('Offline map data unavailable.'))
  return {hud,get open(){return panel.open}}
})()
