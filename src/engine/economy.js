const economy=(()=>{
  const cfg=economyConfig,key='slijpe.balance.cents'
  const currency=new Intl.NumberFormat('nl-BE',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'})
  const money=n=>(n<0?'− ':'')+'€ '+currency.format(Math.abs(n)/100)
  const signed=n=>(n>0?'+ ':'')+money(n)
  const litres=n=>n.toLocaleString('nl-BE',{maximumFractionDigits:3})+' L'
  let balance=cfg.initial
  try{
    const saved=localStorage.getItem(key)
    if(saved!==null&&Number.isSafeInteger(+saved)&&+saved>=0)balance=+saved
    else localStorage.setItem(key,String(balance))
  }catch{}
  const wallet=document.createElement('div'),dialog=document.createElement('dialog')
  wallet.id='wallet';wallet.innerHTML='<b></b><small></small>'
  dialog.id='checkout';dialog.lang='nl'
  document.body.append(wallet,dialog)
  const value=wallet.firstChild,delta=wallet.lastChild
  let shown=balance,animation,timer
  value.textContent=money(balance)
  function feedback(n){
    cancelAnimationFrame(animation);clearTimeout(timer)
    const from=shown,start=performance.now()
    function update(now){
      const t=Math.min(1,Math.max(0,(now-start)/650))
      shown=Math.round(balance+(from-balance)*(1-t)**3)
      value.textContent=money(shown)
      if(t<1)animation=requestAnimationFrame(update)
    }
    animation=requestAnimationFrame(update)
    delta.textContent=signed(n);delta.className=n>0?'gain':'loss'
    timer=setTimeout(()=>delta.textContent='',3000)
    if(n>0)fuel.chime()
  }
  const affordable=n=>Number.isSafeInteger(n)&&n>=0&&n<=balance
  function change(n){
    if(!Number.isSafeInteger(balance+n)||balance+n<0)return false
    balance+=n
    try{localStorage.setItem(key,String(balance))}catch{}
    if(n)feedback(n)
    return true
  }
  const earn=n=>Number.isSafeInteger(n)&&n>=0&&change(n)
  const spend=n=>affordable(n)&&change(-n)
  const rows=list=>'<section class="bill">'+list.map(([label,amount,style=''])=>
    '<span>'+label+'</span><strong class="'+style+'">'+amount+'</strong>').join('')+'</section>'
  // Mission objects are unique to a run and are never restored from drive checkpoints.
  const receipts=new WeakMap()
  function settle(run,total,details){
    if(receipts.has(run))return receipts.get(run)
    if(!earn(total))return 'Uitbetaling mislukt.'
    const html=rows([...details,['Nieuw saldo',money(balance)]])
    receipts.set(run,html)
    return html
  }
  function finish(run,place){
    const prize=cfg.prizes[place-1]||0,net=prize-cfg.entry
    return settle(run,prize,[['Eindpositie',place+'e'],['Prijzengeld',money(prize)],
      ['Inschrijvingsgeld',money(-cfg.entry)],[net<0?'Nettoverlies':'Nettowinst',signed(net),net>0?'gain':net<0?'loss':'']])
  }
  function taxiFare(trip,stars){
    const rate=cfg.taxi,distance=Math.round(trip.metres*rate.km/1000)
    const base=rate.start+distance,bonus=Math.round(base*rate.bonus*stars/5)
    return settle(trip,base+bonus,[['Starttarief',money(rate.start)],['Afstandsvergoeding',money(distance)],
      ['Prestatiebonus',money(bonus)],['Totaal verdiend',money(base+bonus),'gain']])
  }
  function post(job,count,stars){
    const rate=cfg.post,distance=Math.round(job.metres*rate.km/1000)
    const parcels=count*rate.parcel,bonus=Math.round(stars*rate.star),total=parcels+distance+bonus
    return settle(job,total,[['Pakjesvergoeding',money(parcels)],['Afstandsvergoeding',money(distance)],
      ['Prestatiebonus',money(bonus)],['Totaal verdiend',money(total),'gain']])
  }
  const find=s=>dialog.querySelector(s)
  function ask(title,body,label,confirm,cancel=()=>{}){
    if(dialog.open)return
    clearInputs()
    dialog.innerHTML='<h2>'+title+'</h2>'+body+'<footer><button autofocus>Annuleren</button><button>'+label+'</button></footer>'
    let done=false
    function close(action){
      if(done||!dialog.open)return
      done=true;dialog.close();clearInputs();action()
    }
    dialog.oncancel=e=>{e.preventDefault();close(cancel)}
    find('footer button').onclick=()=>close(cancel)
    find('footer button:last-child').onclick=()=>close(confirm)
    dialog.showModal()
  }
  function register(start,cancel){
    if(dialog.open)return
    if(!affordable(cfg.entry)){
      cancel();alert('Onvoldoende saldo. Je hebt €'+cfg.entry/100+' nodig om deel te nemen aan deze race.')
      return
    }
    ask('Inschrijven voor de race?',rows([['Inschrijvingsgeld',money(cfg.entry)]])+
      '<b>Prijzengeld</b>'+rows(cfg.prizes.map((n,i)=>[i+1+'e plaats',money(n)]))+
      rows([['Beschikbaar saldo',money(balance)],['Saldo na inschrijving',money(balance-cfg.entry)]]),
      'Inschrijven – '+money(cfg.entry).replace(/,00$/,''),()=>{
        if(!affordable(cfg.entry)||!start()||!spend(cfg.entry)){
          cancel();alert('De race kon niet starten. Er is niets afgeschreven.')
        }
      },cancel)
  }
  function refuel(car,valid,complete){
    const price=cfg.litre,room=car.m.fuel-car.fuel,max=Math.min(room,balance/price)
    if(!balance||room<=0)return
    const presets=cfg.presets.map(n=>'<button data-cents="'+n+'">'+money(n)+'</button>').join('')
    ask('Tankstation',rows([['Prijs per liter',money(price)],['Beschikbaar saldo',money(balance)],
      ['Huidige tankinhoud',litres(car.fuel)],['Tankcapaciteit',litres(car.m.fuel)]])+
      '<nav>'+presets+'<button data-cents="'+balance+'">'+(max<room?'Maximaal':'Volledig vullen')+'</button></nav>'+
      '<label>Hoeveelheid tanken <output></output><input type="range" min="0" max="'+max+'" step="any"></label><div></div>',
      'Tanken',()=>{
        if(!valid()||amount<=0||amount>car.m.fuel-car.fuel||!spend(cost))return
        car.fuel=Math.min(car.m.fuel,car.fuel+amount)
        driveSave.write()
        complete('Getankt: '+litres(amount).replace(' L',' liter')+' – '+money(cost))
      })
    let amount,cost
    const slider=find('input')
    slider.setAttribute('aria-label','Hoeveelheid tanken in liter')
    function select(n){
      amount=Math.min(max,n)
      cost=amount?Math.max(1,Math.round(amount*price)):0
      slider.value=amount
      slider.setAttribute('aria-valuetext',litres(amount))
      find('output').textContent=litres(amount)
      find('div').innerHTML=rows([['Te betalen',money(cost)],['Saldo na tanken',money(balance-cost)]])
      find('footer button:last-child').disabled=!cost
    }
    slider.oninput=()=>select(+slider.value)
    for(const b of dialog.querySelectorAll('nav button'))b.onclick=()=>select(+b.dataset.cents/price)
    select(max)
  }
  $('resetEconomy').onclick=()=>ask('Economie resetten?','Je saldo wordt '+money(cfg.initial)+'.','Reset economie',()=>change(cfg.initial-balance))
  function hud(){
    wallet.hidden=!!bench
    wallet.style.right=(insetX+3)+'px'
    wallet.style.top=(insetY+3)+'px'
  }
  return {priceLabel:money(cfg.litre),hud,register,finish,taxiFare,post,refuel,earn,spend,affordable,get balance(){return balance},get paused(){return dialog.open}}
})()
