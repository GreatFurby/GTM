const race52=(()=>{
const rand=Math.random,pick=a=>a[Math.floor(rand()*a.length)],dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),here=()=>({x,y}),point=(e,d,l=0)=>({x:e.X+e.c*d-e.s*l,y:e.Y+e.s*d+e.c*l,a:e.a,e}),reverse=e=>graph[e.to]?.find(f=>f.to===e.from)
let graph=[],grids=[],network=-1,localEdges=[],menuRequest=0
function valid(e){
 const n=Math.ceil(e.L/70)
 for(let i=0;i<=n;i++){
  const u=e.X+e.c*e.L*i/n,v=e.Y+e.s*e.L*i/n
  if(!stream99.covers(u,v)||!stream99.covers(u+32,v)||!stream99.covers(u-32,v)||!stream99.covers(u,v+32)||!stream99.covers(u,v-32))return false
 }
 return true
}
function syncRoads(){
 if(network===stream99.revision)return
 network=stream99.revision
 water57=fields.filter(f=>f.color==='#537f91');waterCells58.clear()
 decks57=new Map(bridges19.filter(b=>!b.flat).map(b=>[b.r,b]))
 graph=[];grids=[];localEdges=[]
 const byWay=new Map(),bridgeSet=new Set(bridges19.map(b=>b.r))
 for(const e of stream99.raceEdges()){
  if(!valid(e))continue
  ;(graph[e.from]??=[]).push(e);localEdges.push(e)
  if(e.L>48&&!e.circle&&e.k<5&&e.r.w>=6&&!e.r.t?.bridge&&!bridgeSet.has(e.r))grids.push(e)
  if(e.r.ext){if(!byWay.has(e.r.ext))byWay.set(e.r.ext,[]);byWay.get(e.r.ext).push(e)}
 }
 function resolve(e){
  if(!e.r.ext)return e
  return byWay.get(e.r.ext)?.find(q=>Math.abs(q.a-e.a)<.00001&&dist(point(q,clip24((e.X-q.X)*q.c+(e.Y-q.Y)*q.s,0,q.L)),{x:e.X,y:e.Y})<.05)
 }
 events=events.filter(r=>{
  const e=resolve(r.e);if(!e)return false
  r.e=e
  for(const part of r.t.parts){
   const q=resolve(part);if(!q)return false
   part.r=q.r;part.from=q.from;part.to=q.to
  }
  return true
 })
 if(!gps?.streetGoal)nav=null
}
function packsFor(t){
 const keys=new Set()
 for(const e of t.parts)for(let i=0,n=Math.ceil(e.L/50);i<=n;i++){
  const u=e.X+e.c*e.L*i/n,v=e.Y+e.s*e.L*i/n
  for(const a of [-45,45])for(const b of [-45,45])keys.add(4*Math.floor((u+a)/2000)+'_'+4*Math.floor((v+b)/2000))
 }
 return keys
}
const proj=(e,p)=>clip24((p.x-e.X)*e.c+(p.y-e.Y)*e.s,0,e.L)
function search(seeds,limit=Infinity,block=null,end=-1){
 const D=new Map(),prev=new Map(),heap=[]
 function push(id,d,e){
  if(d>limit||d>=(D.get(id)??Infinity))return
  D.set(id,d);prev.set(id,e)
  let i=heap.length
  while(i&&heap[(i-1)>>1][0]>d){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}
  heap[i]=[d,id]
 }
 for(let [id,d,e] of seeds)push(id,d,e)
 while(heap.length){
  let [d,id]=heap[0],last=heap.pop()
  if(heap.length){
   let i=0,j
   while((j=i*2+1)<heap.length){
    if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++
    if(heap[j][0]>=last[0])break
    heap[i]=heap[j];i=j
   }
   heap[i]=last
  }
  if(id===end)break
  if(d>D.get(id))continue
  for(let e of graph[id]||[])if(!block?.has(e))push(e.to,d+e.L,e)
 }
 return {D,path(id){let path=[];for(let e=prev.get(id);e;e=prev.get(id)){path.push(e);if(e.seed)break;id=e.from}return path.reverse()}}
}
function fromCar(){
 let best=Infinity,near=[]
 for(let e of localEdges){
  let d=proj(e,here()),gap=dist(point(e,d),here())
  if(gap<best)best=gap
  if(gap<best+22)near.push({e,d,gap})
 }
 const seeds=near.filter(t=>t.gap<best+6).map(({e,d,gap})=>[e.to,e.L-d+gap,{...e,X:e.X+d*e.c,Y:e.Y+d*e.s,L:e.L-d,seed:true}])
 return {...search(seeds),seeds}
}
function directions(tree,r){
 let best=Infinity,steps=[]
 for(let e of [r.e,reverse(r.e)].filter(Boolean)){
  const d=proj(e,r),cost=tree.D.get(e.from)+d
  if(cost<best){best=cost;steps=[...tree.path(e.from),{...e,L:d}]}
  for(let [id,len,f] of tree.seeds)if(id===e.to&&f.from===e.from&&f.L>=e.L-d&&len-e.L+d<best){
   best=len-e.L+d;steps=[{...f,L:f.L-e.L+d}]
  }
 }
 if(!steps.length)return
 const p=steps[0],gap=Math.hypot(p.X-x,p.Y-y)
 if(gap>.1)steps.unshift({X:x,Y:y,c:(p.X-x)/gap,s:(p.Y-y)/gap,a:Math.atan2(p.Y-y,p.X-x),L:gap})
 return track(steps)
}
function track(edges){
 let L=0,parts=[],turns=[],gates=[],last=0
 for(let e of edges){
  if(e.L<.001)continue
  let bend=wrap24(e.a-(parts.at(-1)?.a??e.a))
  if(Math.abs(bend)>.47&&L>4)turns.push({d:L,bend})
  parts.push({...e,d:L});L+=e.L
 }
 function at(d,l=0){
  let i=0,j=parts.length
  while(j-i>1){let k=(i+j)>>1;if(parts[k].d<=d)i=k;else j=k}
  let e=parts[i];return point(e,d-e.d,l)
 }
 for(let t of [...turns,{d:L}]){
  while(t.d-last>275){last+=Math.min(230,(t.d-last)/2);gates.push(last)}
  if(t.d===L||t.d-last>24&&L-t.d>22){last=t.d;gates.push(last)}
 }
 return {parts,L,turns,gates,at}
}
function project(t,lo,hi){
 let best=Infinity,d=lo
 for(let e of t.parts){
  if(e.d>hi)break
  if(e.d+e.L<lo)continue
  let u=clip24(proj(e,here())+e.d,lo,hi),gap=dist(point(e,u-e.d),here())
  if(gap<best){best=gap;d=u}
 }
 return {d,gap:best}
}
let events=[],gps=null,nav=null,race=null,bots=[],clock=0,next=0,cool=0,view=[],route=null,pos=0,notice='',until=0
const places={19427:'Slijpe',21396:'Leffinge',17266:'Middelkerke',19991:'Wilskerke'}
function generate(tree,slot,shortOnly=false){
 const loop=slot%2===1,long=slot%4>=2&&!shortOnly
 let pool=grids.filter(e=>Math.hypot(e.X+e.c*e.L/2-x,e.Y+e.s*e.L/2-y)<24000+e.L/2&&tree.D.has(e.from)&&tree.D.get(e.from)>45&&tree.D.get(e.from)<(slot===0?620:slot<4?3600:22000)&&events.every(r=>dist(r,point(e,e.L/2))>165))
 if(!pool.length)pool=grids.filter(e=>Math.hypot(e.X+e.c*e.L/2-x,e.Y+e.s*e.L/2-y)<24000+e.L/2&&tree.D.has(e.from)&&events.every(r=>dist(r,point(e,e.L/2))>60))
 let fallback
 for(let i=0;i<35&&pool.length;i++){
  const e=pick(pool),s=37+rand()*(e.L-48),start=point(e,s),block=new Set([e,reverse(e)])
  if(!stream99.inWindow([start.x,start.y]))continue
  let steps=[{...e,X:start.x,Y:start.y,L:e.L-s}],laps=1,circuit=loop&&i<30
  if(circuit){
   let path=search([[e.to,0,null]],long?7350:2700,block,e.from).path(e.from)
   if(!path.length)continue
   steps.push(...path,{...e,L:s})
  }else{
   const max=long?9800:2950,T=search([[e.to,0,null]],max,block)
   let choices=[...T.D].filter(([id,d])=>d>(long?4000:1000)&&d+e.L-s<=max)
   if(!choices.length)continue
   steps.push(...T.path(pick(choices)[0]))
  }
  const t=track(steps)
  if(t.L<570||t.turns.some(q=>Math.abs(q.bend)>2.79))continue
  if(circuit){
   const options=[1,2,3].filter(n=>n*t.L>=(long?6000:2000)&&n*t.L<=(long?15000:5000))
   laps=pick(options)||Math.min(3,Math.max(1,Math.round((long?7000:3000)/t.L)))
  }
  if(circuit&&i<20&&events.some(r=>r.circuit&&Math.abs(r.t.L-t.L)<1))continue
  let town='Polder',min=2600
  for(let o of churchList){let gap=Math.hypot(o.u-start.x,o.v-start.y);if(places[o.i]&&gap<min){town=places[o.i];min=gap}}
  town=stream99.townAt(start.x,start.y)||town
  town=town.replace(/[<>&]/g,'')
  let name=town+' '+pick(circuit?['Loop','Circuit','Cup','Grand Prix']:['Sprint','Rush','Dash','Express'])
  if(events.some(r=>r.name===name))name+=' '+(slot+1)
  const r={...start,packs:packsFor(t),slot,name,t,laps,circuit,expires:clock+220+tree.D.get(e.from)/10+rand()*330}
  if(!circuit||long&&laps*t.L>=6000||!long&&laps*t.L>=2000)return r
  fallback=r
  if(i>=12)break
 }
 return fallback
}
function refresh(){
 syncRoads()
 const tree=fromCar()
 events=events.filter(r=>r.expires>clock&&stream99.inWindow([r.x,r.y])&&directions(tree,r))
 if(gps&&!gps.streetGoal&&!events.includes(gps)){gps=nav=null;flash('Start buiten het zoekgebied')}
 for(let slot=0;slot<8;slot++)if(!events.some(r=>r.slot===slot)){
  const r=generate(tree,slot)||generate(tree,slot,true);if(r)events.push(r)
 }
 return tree
}
const panel=$('rPanel'),list=$('rList'),hud=$('rHud'),button=$('rBtn')
const km=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km',time=d=>Math.floor(d/60)+':'+String(Math.floor(d%60)).padStart(2,'0'),stamp=d=>time(d)+'.'+String(Math.floor(d*100)%100).padStart(2,'0')
function flash(s){notice=s;until=clock+2}
function grid(r,i){return r.t.at(-3-Math.floor(i/2)*6.3-(i%2)*.9,i%2?1.46:-1.46)}
function stage(){
 let p=player.m.B>2.65?race.r.t.at(-36):grid(race.r,race.slot);if(player.m.B>2.65)race.d=-36
 x=p.x;y=p.y;a=p.a;vx=vy=0;deck19=roadDeck63(p.e.r,x,y);player.turn=0;sync24(true)
 for(let i=cars24.length-1;i>=0;i--)if(dist(cars24[i],race.r)<43)cars24.splice(i,1)
}
const number61=$('number61'),traffic61=$('traffic61')
for(const control of [number61,traffic61]){
 const key='slijpe.'+control.id
 try{
  const v=localStorage.getItem(key)
  if([...control.options].some(o=>o.value===v))control.value=v
 }catch{}
 control.onchange=()=>{try{localStorage.setItem(key,control.value)}catch{}}
}
function record61(o){
 return {model:o.m.name,seconds:0,metres:0,max:0,stopped:0,braking:0,racers:0,traffic:0,world:0,hits:new Map(),splits:[],recoveries:0}
}
function sample61(o,speed,dt){
 const s=o===player?race.stats:o.stats
 dt=Math.min(dt,race.time)
 s.seconds+=dt;s.metres+=speed*dt;s.max=Math.max(s.max,speed)
 if(speed<.5)s.stopped+=dt
 if(o.braking&&!(o===player&&(sink||air20)))s.braking+=dt
 if(o.m.name!==s.model)s.model='Gemengd'
}
function hit61(o,b=null){
 if(!race||race.time<0||o.finish||o===player&&race.result)return
 const s=o===player?race.stats:o.stats
 if(!s)return
 const last=s.hits.get(b)
 s.hits.set(b,race.time)
 if(last!=null&&race.time-last<.8)return
 s[!b?'world':b===player||b.racer57?'racers':'traffic']++
}
function report61(r,rows){
 const rivals=rows.filter(o=>o.name!=='You'),me=r.stats
 list.innerHTML='<div class="tabs61"><button aria-pressed="true">Klassement</button><button aria-pressed="false">Rijdersstatistieken</button></div><div id="order61"></div><section id="report61" hidden><label>Vergelijk met <select id="who61">'+rivals.map((o,i)=>'<option value="'+i+'">'+o.name+'</option>').join('')+'</select></label><div id="data61"></div></section>'
 const tabs=list.querySelectorAll('.tabs61 button'),order=$('order61'),report=$('report61'),who=$('who61'),data=$('data61')
 tabs.forEach((tab,i)=>tab.onclick=()=>{
  tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)))
  order.hidden=!!i;report.hidden=!i;panel.scrollTop=0;update()
 })
 who.onchange=update
 function update(){
  if(report.hidden)return
  const o=rivals[+who.value],s=o.stats
  const row=(title,a,b)=>'<tr><th scope="row">'+title+'</th><td>'+a+'</td><td>'+b+'</td></tr>'
  const pair=(title,fn)=>row(title,fn(me),fn(s))
  const sec=n=>n.toFixed(1)+' s',speed=n=>(n*3.6).toFixed(1)
  const head='<tr><th>Rijder</th><th>Jij</th><th>'+o.name+'</th></tr>'
  let html='<div class="summary52">'+r.total+' rijders · '+({Easy:'Makkelijk',Medium:'Gemiddeld',Hard:'Moeilijk'})[ai55.value]+' · Verkeer '+(r.traffic&&count24?['','rustig','normaal','druk'][count24]:'uit')+'</div><table>'+head+
   pair('Voertuig',v=>vehicleNameNL(v.model))+row('Tijd',stamp(r.playerTime),o.finish?stamp(o.finish):r.closed?'DNF':stamp(r.time)+' *')+
   pair('Gem. km/u',v=>speed(v.metres/(v.seconds||1)))+pair('Top km/u',v=>speed(v.max))+
   pair('Stilstand',v=>sec(v.stopped))+pair('Remtijd',v=>sec(v.braking))+
   pair('Botsingen met racers',v=>v.racers)+pair('Botsingen met verkeer',v=>v.traffic)+pair('Botsingen met obstakels',v=>v.world)+
   pair('Herstelacties',v=>v.recoveries)+'</table>'+
   '<p>'+(!o.finish&&!r.closed?'* Nog aan het racen. ':'')+'Het gemiddelde telt stilstand mee (minder dan 1,8 km/u). De remtijd omvat ook de handrem. Automatische resets tellen als herstelacties.</p>'+
   '<h3>Tussentijden</h3><p>Tijd sinds de start. Een positief verschil betekent dat '+o.name+' achter je lag.</p><table><tr><th>Punt</th><th>Jij</th><th>'+o.name+'</th><th>Verschil</th></tr>'
  const n=r.r.t.gates.length
  me.splits.forEach((a,i)=>{
   const b=s.splits[i],diff=b-a
   const label=(r.r.laps>1?'L'+(1+Math.floor(i/n))+' · ':'')+(i%n===n-1?'Finish':i%n+1)
   html+='<tr><th scope="row">'+label+'</th><td>'+stamp(a)+'</td><td>'+(b==null?'—':stamp(b))+'</td><td class="'+(diff>0?'plus61':'')+'">'+(b==null?'—':(diff>0?'+':'')+diff.toFixed(2))+'</td></tr>'
  })
  data.innerHTML=html+'</table>'
 }
 return {order,update}
}

function start(r){
 water57=fields.filter(f=>f.color==='#537f91');waterCells58.clear()
 const byRoad=new Map(roads.map(q=>[q.ext,q]))
 for(const e of r.t.parts)e.r=byRoad.get(e.r.ext)||e.r
 decks57=new Map(bridges19.filter(b=>!b.flat).map(b=>[b.r,b]))
 gps=nav=null
 const total=1+Number(number61.value),traffic=traffic61.value==='On'
 if(!traffic)cars24.length=0
 const slot=player.tail||player.m.L>6?total-1-(total%2?0:Math.floor(rand()*2)):Math.floor(rand()*total)
 race={r,total,traffic,stats:record61(player),slot,time:-3,gate:0,lap:0,last:0,best:Infinity,d:-3-Math.floor(slot/2)*6.3-(slot%2)*.9}
 bankT=null;deck19=null;under19=false;cam.snap=true;prevTrail=null
 clearInputs();stage()
 const names=['Furby','Rosje','Ann','Gio','Lars','Finn','Quintley','Modest','Dolly']
 const styles=[[1.07,1.08,.94,6],[1.04,1.17,1,5],[1.08,.96,.85,5],[.93,1.02,1.12,2],[1,1.08,1,5],[.98,1.09,1.04,5],[1.02,1.03,.96,2],[.97,1.12,1.06,5],[1.01,1,.95,6]]
 for(let i=0;i<total;i++)if(i!==slot){
  let p=grid(r,i),name=names.splice(Math.floor(rand()*names.length),1)[0],[pace,grip,gap,model]=styles.splice(Math.floor(rand()*styles.length),1)[0]
  let o=make24(fleet[model],[8,10,9,11,0,7,5,4,1,3][i],p.x,p.y,p.a)
  bots.push(Object.assign(o,{stats:record61(o),name,pace,grip,gap,d:-3-Math.floor(i/2)*6.3-(i%2)*.9,lane:i%2?1.46:-1.46,speed:0,delay:rand()*.22,racer57:true,lap:0,gate:0,ux:0,uy:0,think57:0,stuck:0,back:0,prevD:-50,try57:0}))
 }
}
const ai55=$('ai55'),levels55={
 Easy:{speed:.48,corner:.76,acc:.63,brake:.72,margin:5,note:'Steady pace and early braking.'},
 Medium:{speed:.67,corner:.88,acc:.81,brake:.86,margin:3.5,note:'Faster exits and a balanced cornering pace.'},
 Hard:{speed:1,corner:1,acc:1,brake:1,margin:2,note:'Full speed on clear straights and late braking.'}
}
let difficulty55=levels55.Medium
function select55(){
 difficulty55=levels55[ai55.value]||levels55.Medium
 $('hint55').textContent=difficulty55.note+' Changes apply immediately.'
}
try{
 const saved=localStorage.getItem('slijpe.raceAI')
 if(Object.hasOwn(levels55,saved))ai55.value=saved
}catch{}
ai55.onchange=()=>{
 select55()
 try{localStorage.setItem('slijpe.raceAI',ai55.value)}catch{}
}
select55()
// Test short arcs before committing to a parking-speed recovery manoeuvre.
function escape57(o,aim,all){
 const m=o.m,here=dist(o,aim),candidates=[]
 for(const dir of [-1,1])for(const steer of [-1,-.5,0,.5,1]){
  const probe={...o}
  for(let n=1;n<=16;n++){
   probe.a+=dir*steer*.5/m.radius
   probe.x+=dir*.5*Math.cos(probe.a);probe.y+=dir*.5*Math.sin(probe.a)
   if(wet58(probe)||obstacle24(probe,true)||all.some(b=>b!==o&&!b.finish&&Math.abs(b.x-probe.x)<18&&Math.abs(b.y-probe.y)<18&&contact24(probe,b)))break
   if(n<4)continue
   const goal=Math.atan2(aim.y-probe.y,aim.x-probe.x)
   const better=Math.cos(probe.a-goal)
   let score=here-dist(probe,aim)+better*7+.25*n+(dir<0?2:0)
   if(dir===o.lastDir&&steer===o.lastWheel)score-=8
   if(o.try57>0&&dir!==o.lastDir)score+=1.7
   if(dir<0&&o.path58&&o.stuck>.7)score+=4
   if(o.try57%3===2)score+=rand()*7
   candidates.push({score,dir,steer,n})
  }
 }
 const best=candidates.sort((a,b)=>b.score-a.score)[0]
 if(!best){
  // Make space in a queue. Only nudge with engine torque, never translate the car.
  const backwards=all.every(b=>b===o||dist(o,b)>6||(b.x-o.x)*Math.cos(o.a)+(b.y-o.y)*Math.sin(o.a)>0)
  o.escape57={x:o.x,y:o.y,dir:backwards?-1:1,steer:rand()*2-1,length:1.55}
  o.back=.6+rand()*.5
  return
 }
 o.lastDir=best.dir;o.lastWheel=best.steer
 o.escape57={x:o.x,y:o.y,dir:best.dir,steer:best.steer,length:best.n*.44}
 o.back=.85+best.n*.115
}
function prop57(o){
 for(const obj of fixed24.get((o.x>>6)*512+(o.y>>6))||[]){
  if(debris.has(obj))continue
  const [[u,v],r]=obj,dx=u-o.x,dy=v-o.y
  if(Math.abs(dx)>4||Math.abs(dy)>4||dx*o.ux+dy*o.uy<=0)continue
  const c=Math.cos(o.a),s=Math.sin(o.a),width=r?.45:.24,side=dy*c-dx*s
  if(Math.abs(dx*c+dy*s)>o.L*.5+width||Math.abs(side)>o.B*.5+width)continue
  const speed=Math.hypot(o.ux,o.uy)
  if(r&&speed<3.4)return true
  if(r){
   const carry=(r<2.1?.90:r<2.65?.75:.55)**Math.min(1.3,1600/o.m.mass)
   o.ux*=carry;o.uy*=carry
   o.spin25=clip24((o.spin25||0)+side*Math.sign(o.ux*c+o.uy*s)*(1-carry)*2.1,-3,3)
  }
  rememberDamage(debris,obj,{u,v,kind:r?'tree':'lamp',r,now:tick13,speed,angle:Math.atan2(o.uy,o.ux)},u,v)
  if(dist(player,o)<45)crash(r?'tree':'lamp',speed)
 }
 return false
}
// The route is a reference for the driver only. Distance is measured after motion.
function vehicles(){return race&&race.time>=0?cars24.concat(bots.filter(o=>!o.finish)):cars24}
function near(p,r){return bots.some(o=>!o.finish&&Math.abs(o.x-p.x)<r&&Math.abs(o.y-p.y)<r)}
function tiles57(group,r){
 if(!race)return group
 const pool=new Set(group)
 for(const o of bots)if(!o.finish)for(const id of stream99.regionIds(o.x,o.y,r))pool.add(id)
 return [...pool].sort()
}
let water57=base40.land.filter(f=>f.color==='#537f91')
let decks57=new Map(bridges19.filter(b=>!b.flat).map(b=>[b.r,b]))
let remote57=0
function traffic57(dt){
 if(!race.traffic)return
 remote57-=dt
 if(remote57>0||!count24)return
 remote57=.8
 const t=race.r.t
 for(const o of bots){
  if(o.finish||dist(o,player)<450)continue
  if(cars24.filter(b=>dist(o,b)<180).length>=count24*2)continue
  const p=t.at(Math.min(t.L-3,o.d+95+rand()*65))
  if(near(p,65)||dist(p,player)<280||cars24.some(b=>dist(b,p)<28))continue
  let e=bins24.get(cell24(p.x,p.y))?.find(q=>q.e.r.ext===p.e.r.ext&&Math.abs(q.e.a-p.e.a)<.001)?.e
  if(!e)continue
  if(rand()<.55)e=nodes24[e.to]?.find(q=>q.to===e.from)||e
  const b=npc24(e,proj(e,p),fleet[pick([0,1,2,3,4,7,8])])
  if(b.route.length<2||obstacle24(b,true)||suppressed60(b))continue
  b.far57=true;cars24.push(b)
 }
}
function locate57(o,t){
 const lo=o.gate?t.gates[o.gate-1]-9:-60,hi=t.gates[o.gate]
 const reach=3+o.speed*.04,min=Math.max(lo,o.d-reach),max=Math.min(hi,o.d+reach)
 let d=o.d,gap=Infinity
 let i=0,k=t.parts.length
 while(k-i>1){let j=(i+k)>>1;if(t.parts[j].d<=min)i=j;else k=j}
 for(;i<t.parts.length;i++){
  const e=t.parts[i]
  if(i&&e.d>max)break
  let v=clip24((o.x-e.X)*e.c+(o.y-e.Y)*e.s,Math.max(i?0:-60,min-e.d),Math.min(e.L,max-e.d))
  let ds=(e.X+e.c*v-o.x)**2+(e.Y+e.s*v-o.y)**2
  if(ds<gap){gap=ds;d=e.d+v}
 }
 o.d=d;o.error57=Math.sqrt(gap)
}
// Only search along this stretch of road. A driving target is never a position update.
const waterCells58=new Map()
function wet58(p){
 const u=p.x>>6,v=p.y>>6,key=u+":"+v
 if(!waterCells58.has(key))waterCells58.set(key,water57.filter(f=>f.l<=(u+1)*64&&f.r>=u*64&&f.t<=(v+1)*64&&f.b>=v*64))
 return waterCells58.get(key).some(f=>bounds13(f,p.x,p.y)&&inside(f.p,p.x,p.y))
}
function roadTarget58(t,d,goal,lane){
 const start=t.at(d)
 let angle=start.a,turn=0,firstBend=0
 for(let k=d+1;k<=goal+1;k++){
  const p=t.at(Math.min(k,goal))
  turn+=Math.abs(wrap24(p.a-angle));angle=p.a
  if(turn>.55&&!firstBend)firstBend=k
  if(turn>1.92)return t.at(Math.min(k-1,firstBend+2),0)
  if(turn>.85&&k-d>9)return t.at(Math.min(firstBend+4,d+9),0)
 }
 return t.at(goal,lane)
}
function bypass58(o,t,all,off){
 const d=o.d,p=t.at(d),next=t.gates[o.gate],prev=o.path58
 if(prev&&(prev.lap!==o.lap||d>prev.end||d<prev.start-10||race.time>prev.expire))o.path58=null
 if(o.z||o.flat||decks57.has(p.e.r)||Math.abs(wrap24(p.a-o.a))>1.2||o.error57>p.e.r.w/2+15){o.path58=null;return}
 if(o.scan58>race.time)return o.path58
 o.scan58=race.time+.18+rand()*.1
 const slow=[],nearby=[]
 for(const b of all){
  if(b===o||b.finish||Math.abs(b.z-o.z)>1.65)continue
  const dx=b.x-o.x,dy=b.y-o.y
  if(Math.abs(dx)>65||Math.abs(dy)>65)continue
  const f=dx*p.e.c+dy*p.e.s,l=off+dy*p.e.c-dx*p.e.s
  if(f< -12||Math.abs(l)>25)continue
  nearby.push(b)
  if(f>0&&f<39&&Math.abs(l)<p.e.r.w*.5+1.4&&b.speed<3.6&&(!b.racer57||race.time>2||b.speed<.3&&o.speed>7))
   slow.push({f,l,b})
 }
 if(!slow.length)return o.path58
 slow.sort((a,b)=>a.f-b.f)
 const first=slow.find(q=>Math.abs(q.l-off)<2.6||Math.abs(q.l)<2.3)
 if(!first||first.f>Math.max(17,o.speed*2+9)&&!o.path58)return o.path58
 let far=first.f
 for(const q of slow)if(q.f<=far+10)far=Math.max(far,q.f)
 let limit=Math.min(40,t.L-d,Math.max(0,next-d+2))
 // Do not steer a chord across a bend, a bridge or a different arm of a hairpin.
 let heading=p.a,bend=0
 for(let j=1;j<=limit;j++){
  const q=t.at(d+j)
  bend+=Math.abs(wrap24(q.a-heading));heading=q.a
  if(bend>.54||(decks57.has(q.e.r)||byIdT.has(q.e.r.ext))||flat24.has(q.e.r)){limit=j-1;break}
 }
 if(limit<first.f+3||limit<40&&limit<far+10){o.path58=null;return}
 const until=Math.min(limit,far+5),end=Math.min(limit,until+10)
 const probe={x:0,y:0,a:0,z:o.z,B:o.B+.55,L:o.L+.45}
 let best,score=Infinity
 for(const width of [1.5,3.2,4.9,6.6,8.5,11,14,17]){
  if(width>p.e.r.w*.5+15||width>Math.max(7,first.f*.78+3))break
  for(const sign of [-1,1]){
   const lane=sign*width
   let cost=width*.95+Math.abs(lane-off)*.46+(prev&&prev.lane*sign<0?6:0)+(o.lane*sign<0?.45:0)
   if(cost>=score)continue
   const rise=Math.max(3,Math.min(first.f-4,9+Math.abs(lane-off)*1.3))
   let safe=true
   for(let j=1;j<=end;j+=1.35){
    const shift=j<rise?off+(lane-off)*j/rise:j>until?lane+(sign*1.35-lane)*(j-until)/10:lane
    const q=t.at(d+j,shift)
    probe.x=q.x;probe.y=q.y;probe.a=q.a
    if(Math.abs(shift)>q.e.r.w*.5+15||obstacle24(probe,true)||wet58(q)){safe=false;break}
    for(const b of nearby){
     if(Math.abs(q.x-b.x)>19||Math.abs(q.y-b.y)>19)continue
     if(contact24(probe,b)){safe=false;break}
     if(b.speed>3.6){
      const seconds=Math.min(1.7,j/Math.max(7,o.speed))
      if(Math.hypot(q.x-b.x-b.speed*seconds*Math.cos(b.a),q.y-b.y-b.speed*seconds*Math.sin(b.a))<3.1){safe=false;break}
     }
     if(b.path58&&Math.abs(b.path58.lane-lane)<2.1)cost+=.05
    }
    if(!safe||cost>=score)break
   }
   if(safe&&cost<score){
    score=cost
    best={lane,start:d,lap:o.lap,until:d+until,end:d+end,expire:race.time+5}
   }
  }
 }
 if(best){o.path58=best;o.pass57=null}
 else if(o.path58&&o.stuck>1)o.path58=null
 return o.path58
}

// Circumscribe the full camera rectangle so rotations cannot expose a reset.
function unseen59(p){
 const z=zoom/(1+altitude20()*.024)
 const radius=(Math.hypot(innerWidth,innerHeight)/2+32)/Math.max(.1,z)+9
 return !cam.snap&&dist(cam,p)>radius&&dist(player,p)>radius
}
// Cooldowns follow simulation time, including the accelerated results phase.
const quiet60=[]
function age60(dt){
 for(let i=quiet60.length-1;i>=0;i--)if((quiet60[i].ttl-=dt)<=0)quiet60.splice(i,1)
}
function touches60(vehicle,spot){
 return parts24(vehicle).some(p=>{
  const dx=spot.x-p.x,dy=spot.y-p.y
  if(Math.abs(dx)>50||Math.abs(dy)>50)return false
  const c=Math.cos(p.a),s=Math.sin(p.a)
  return Math.hypot(Math.max(0,Math.abs(dx*c+dy*s)-p.L/2),Math.max(0,Math.abs(dy*c-dx*s)-p.B/2))<=35
 })
}
function suppressed60(vehicle){return quiet60.some(spot=>touches60(vehicle,spot))}
function clear60(o,all){
 const spot={x:o.x,y:o.y,ttl:10}
 quiet60.push(spot)
 for(let i=cars24.length-1;i>=0;i--){
  const b=cars24[i]
  if(b===player||b.racer57||!touches60(b,spot)||!parts24(b).every(unseen59))continue
  cars24.splice(i,1)
  const k=all.indexOf(b)
  if(k>=0)all.splice(k,1)
 }
}

function monitor59(o,t,all,dt){
 let h=o.recovery59
 if(!h||h.lap!==o.lap||h.gate!==o.gate||o.d>=h.d+5){
  h=o.recovery59={lap:o.lap,gate:o.gate,d:o.d,time:0,tries:o.try57,hidden:0,check:0}
 }
 h.time+=dt
 h.hidden=unseen59(o)?h.hidden+dt:0
 // Five seconds without gaining five metres. Give a car already pulling away time to escape.
 if(h.time<5-1e-8||h.hidden<.35||h.check>race.time)return
 const dir=t.at(o.d).a
 if(o.ux*Math.cos(dir)+o.uy*Math.sin(dir)>3.5&&h.time<8)return
 if(!h.cleared||race.time-h.cleared>=5){
  clear60(o,all)
  h.cleared=race.time
 }
 h.check=race.time+.32
 // Keep the car on its current section. Never move beyond the previous gate
 // or advance past the point where it stopped making progress.
 const floor=o.gate?t.gates[o.gate-1]:-29
 const anchor=Math.min(o.d,h.d)
 for(let back=3;back<=39;back+=2){
  let d=anchor-back
  if(d<floor)break
  let mid=t.at(d)
  if((decks57.has(mid.e.r)||byIdT.has(mid.e.r.ext))||flat24.has(mid.e.r)||Math.abs(wrap24(t.at(d+4).a-t.at(d-3).a))>.38)continue
  for(const lane of (o.lane>0?[1.35,-1.35,0]:[-1.35,1.35,0])){
   const p=t.at(d,lane)
   if(!unseen59(p)||dist(o,p)>41||dist(o,p)<4)continue
   const probe={...p,z:0,L:o.L+1.6,B:o.B+.5}
   let safe=true
   for(const ahead of [0,3,6]){
    probe.x=p.x+ahead*Math.cos(p.a);probe.y=p.y+ahead*Math.sin(p.a)
    if(obstacle24(probe,true)||wet58(probe)||all.some(b=>b!==o&&!b.finish&&(dist(probe,b)<(b.racer57?2.55:5)||contact24(probe,b)))){safe=false;break}
   }
   if(!safe||all.some(b=>b!==o&&b.racer57&&!b.finish&&b.reset60!=null&&race.time-b.reset60<2&&dist(p,b)<7))continue
   if(all.some(b=>{
    if(b===o||b.finish||dist(b,p)>55)return false
    const u=(p.x-b.x)*Math.cos(b.a)+(p.y-b.y)*Math.sin(b.a)
    return u>0&&u<b.speed*1.1+6&&Math.abs((p.y-b.y)*Math.cos(b.a)-(p.x-b.x)*Math.sin(b.a))<2.8
   }))continue
   Object.assign(o,{x:p.x,y:p.y,a:p.a,z:0,flat:false,d,lane,ux:0,uy:0,speed:0,turn:0,spin25:0,slip25:0,
    gear:0,change:0,rpm:0,prevD:d,stuck:0,unmoved:0,blocked57:0,think57:0,back:0,retry:0,
    wheel57:0,goal57:0,pass57:null,path58:null,scan58:0,escape57:null,prev54:null,retake57:false,
    reset60:race.time,error57:Math.abs(lane),recovery59:null,cut59:null,rescues59:(o.rescues59||0)+1})
   return
  }
 }
}
// A single local apex. Never target a distant checkpoint or the far side of a switchback.
function apex59(o,t,all){
 const d=o.d
 if(o.cut59&&(o.cut59.lap!==o.lap||d>o.cut59.d+8||d<o.cut59.d-20))o.cut59=null
 if(o.z||o.flat||o.back>0||o.error57>6.3||o.retake57)return null
 if(o.check59>race.time)return o.cut59
 o.check59=race.time+.13
 const turn=o.cut59||t.turns.find(b=>b.d>=d+3&&b.d<=d+17)
 if(!turn||Math.abs(turn.bend)<.64||Math.abs(turn.bend)>1.87||turn.d+12>t.L||turn.d>t.gates[o.gate]+.5)return null
 const before=t.at(turn.d-10),after=t.at(turn.d+10),center=t.at(turn.d)
 if(Math.abs(wrap24(after.a-before.a-turn.bend))>.23||t.turns.some(q=>q.d!==turn.d&&Math.abs(q.d-turn.d)<13))return null
 const sign=Math.sign(turn.bend)
 const cut=clip24(5.25*o.grip,5.05,5.85)
 const bisector=before.a+turn.bend/2
 const apex={x:center.x-sign*Math.sin(bisector)*cut,y:center.y+sign*Math.cos(bisector)*cut}
 const entry=t.at(turn.d-13,sign*1.1),exit=t.at(turn.d+13,sign*1.1)
 const probe={z:0,L:o.L+.5,B:o.B+.42}
 for(const [a,b] of [[entry,apex],[apex,exit]]){
  probe.a=Math.atan2(b.y-a.y,b.x-a.x)
  for(let i=0;i<=7;i++){
   probe.x=a.x+(b.x-a.x)*i/7;probe.y=a.y+(b.y-a.y)*i/7
   if(obstacle24(probe,true)||wet58(probe)||all.some(q=>q!==o&&!q.finish&&Math.abs(q.x-probe.x)<16&&Math.abs(q.y-probe.y)<16&&contact24(probe,q))){
    o.cut59=null;return null
   }
  }
 }
 return o.cut59={d:turn.d,bend:turn.bend,apex,exit,lap:o.lap}
}

function plan57(o,t,all){
 const skill=difficulty55,m=o.m,p=t.at(o.d),v=o.speed
 const c=Math.cos(o.a),s=Math.sin(o.a),offset=(o.y-p.y)*p.e.c-(o.x-p.x)*p.e.s
 // Sample road curvature once per route. Use the actual braking distance
 // at high speed, including the first turns of the next lap.
 if(!t.bends62){
  t.bends62=[]
  for(let d=0;d<t.L;d+=2){
   const angle=wrap24(t.at(d+4).a-t.at(d-4).a)
   if(Math.abs(angle)>.045)t.bends62.push({d,angle})
  }
 }
 const top=m.max/3.6
 let cap=Math.min(top,skill.speed===1?top:Math.min(top,74)*skill.speed*o.pace)*weatherTrafficSpeed25
 const braking=m.brake*weatherBrake25*skill.brake*.91
 const horizon=40+v*v/(2*braking)+v*.45
 let clear=200,bendDir=0
 function readRoad(base){
  const bends=t.bends62
  let lo=0,hi=bends.length
  while(lo<hi){const mid=(lo+hi)>>1;if(bends[mid].d+base<o.d)lo=mid+1;else hi=mid}
  for(let i=lo;i<bends.length;i++){
   const q=bends[i],j=q.d+base-o.d
   if(j>horizon)break
   const bend=Math.abs(q.angle)
   const curve=Math.max(5.5,(10.6+4.4*Math.max(0,1-bend*2))*skill.corner*o.grip/Math.sqrt(bend))*Math.sqrt(weatherGrip25)
   const avail=Math.max(0,j-skill.margin-v*.15)
   cap=Math.min(cap,Math.sqrt(curve*curve+2*braking*avail))
   if(bend>.34&&j<clear){clear=j;bendDir=Math.sign(q.angle)}
  }
 }
 readRoad(0)
 if(o.lap+1<race.r.laps&&t.L-o.d<horizon){
  readRoad(t.L)
  const seam=Math.abs(wrap24(t.at(0).a-t.at(t.L).a))
  if(seam>.1)cap=Math.min(cap,Math.sqrt(112*skill.corner**2*weatherGrip25/seam+2*braking*Math.max(0,t.L-o.d-5-v*.15)))
 }
 let nearby62=0
 let lane=Math.min(1.45,p.e.r.w*.22),lead=null,gap=Infinity,otherFree=true,rightFree=true,opposite=false,rear=false
 for(const b of all){
  if(b===o||b.finish||Math.abs(o.z-b.z)>1.65)continue
  const X=b.x-o.x,Y=b.y-o.y
  if(Math.abs(X)>175||Math.abs(Y)>175)continue
  const f=X*c+Y*s,l=Y*c-X*s,dir=Math.cos(b.a-o.a),speed=b.speed*dir
  const width=(b.B+o.B)/2+.24,len=(o.L+b.L)/2+(b.tail&&dir>0?b.tail.L:0)
  if(f>0&&f<115&&Math.abs(l)<5.5)nearby62+=Math.max(0,1-f/115)
  if(f<0&&f>-len-3&&Math.abs(l)<width)rear=true
  if(f> -len-2&&f<len+4&&Math.abs(offset+l-lane)<width)rightFree=false
  if(f> -len-8&&f<Math.max(16,v*.96)&&Math.abs(offset+l+lane)<width)otherFree=false
  if(dir<-.5&&f>0&&f<Math.max(30,(v-speed)*2.65)&&Math.abs(offset+l+lane)<width+.65)opposite=true
  if(f>0&&f-len<gap&&Math.abs(l)<width-.12){gap=f-len;lead={b,speed,dir}}
 }
 if(o.pass57&&(opposite||clear<22||o.pass57.finish||!all.includes(o.pass57)||(o.pass57.x-o.x)*c+(o.pass57.y-o.y)*s< -9)&&rightFree)o.pass57=null
 if(!o.pass57&&lead&&lead.dir>-.25&&gap<Math.max(20,1.9*v,(v*v-lead.speed**2)/(2*braking)+v*.5)&&lead.speed<cap-2&&otherFree&&!opposite&&clear>30&&p.e.r.w>=6&&offset>-.5&&o.d>1)o.pass57=lead.b
 if(o.pass57||offset<-.45&&!rightFree&&!opposite)lane=-lane
 // Keep two cars side by side through a bend instead of aiming both at its centre.
 const alongside62=!otherFree&&!rightFree&&!opposite&&Math.abs(offset)>.55
 if(alongside62)lane=Math.sign(offset)*Math.min(1.55,p.e.r.w*.23)

 if(o.d<2||o.d<32&&o.lane<0&&!opposite&&clear>14)lane=o.lane
 // Leave extra reaction time when multiple cars crowd the road ahead.
 if(nearby62>.25){
  const crowd=clip24((nearby62-.25)/1.75,0,1)
  cap=Math.min(cap,(33+12*skill.acc)+(1-crowd)**2*50)
 }
 const cruise58=cap
 if(lead&&gap<Math.max(100,v*v/(2*braking)+v)){
  const closing=Math.max(0,v-lead.speed)
  const safe=2.2+v*.63*o.gap+closing*.23
  const usable=Math.max(0,gap-safe)
  if(!o.pass57||gap<Math.max(5,v*.48+closing*.34)||!otherFree||opposite)
   cap=Math.min(cap,Math.sqrt(Math.max(0,lead.speed)**2+2*braking*usable))
  if(gap<1.6&&lead.speed<1)cap=0
 }
 const bypass=bypass58(o,t,all,offset)
 if(bypass){
  const remaining=bypass.until-o.d
  lane=remaining>=0?bypass.lane:bypass.lane+(Math.sign(bypass.lane)*1.35-bypass.lane)*Math.min(1,-remaining/10)
  const speedLimit=clip24(14-Math.abs(lane-offset)*1.25,5,13)
  cap=Math.min(cruise58,speedLimit)
  if(lead&&gap<4&&lead.speed<2)cap=Math.min(cap,gap<1?0:3.5)
 }else if(lead&&lead.speed<3&&gap<40){
  cap=Math.min(cap,Math.sqrt(Math.max(0,gap-3.5)*braking*1.6))
 }
 const next=t.gates[o.gate],last=o.gate===t.gates.length-1
 let look=clip24(4.4+v*.42,4.5,24)
 if(last&&o.d>=next-.05&&o.error57>2)o.retake57=true
 if(o.d<next-8)o.retake57=false
 const missed=last?o.retake57:o.d>=next-.25&&o.error57>6
 if(!bypass&&o.error57>5){cap=Math.min(cap,8);lane=0}
 // Open up the entry and move toward the inside only on a clear road.
 if(bendDir&&!bypass&&!lead&&!rear&&!opposite&&otherFree&&rightFree&&!o.pass57&&
    !o.z&&!o.flat&&o.d>30&&clear<38&&o.error57<3&&p.e.r.w>=5.5){
  const width=Math.min(1.7,(p.e.r.w-o.B)/2-.42)
  const blend=Math.min(1,(38-clear)/14)
  lane+=blend*(bendDir*width*clip24((12-clear)/10,-1,1)-lane)
 }else if(clear<13&&!bypass&&!alongside62)lane*=.48
 if(bypass)look=Math.min(look,7.5,Math.max(2,bypass.end-o.d))
 if(!bypass&&Math.abs(offset)>p.e.r.w/2+4){lane=0;look=4;cap=Math.min(cap,5)}
 let aim=roadTarget58(t,o.d,missed?(last?next-10:next):Math.min(o.d+look,next+(last?12:4)),missed?0:lane)
 const line59=!alongside62&&!missed&&!bypass&&apex59(o,t,all)
 if(line59){
  const u=line59.d-o.d
  const exit=t.at(line59.d+Math.min(11,Math.max(6,look-u)),Math.sign(line59.bend)*1.25)
  if(u>4.5&&dist(o,line59.apex)>2.5)aim=line59.apex
  else aim=exit
 }
 const delta=wrap24(Math.atan2(aim.y-o.y,aim.x-o.x)-o.a),distance=Math.max(2,dist(aim,o))
 const yaw=Math.min(Math.max(1,v)/m.radius,(m.lock/15)*Math.min(1,5/m.radius)/(1+v*.016))*Math.sqrt(weatherGrip25)
 const slip=Math.atan2(o.uy*c-o.ux*s,Math.max(3,o.ux*c+o.uy*s))
 let steer=clip24((2*Math.max(1,v)*Math.sin(clip24(delta,-1.57,1.57))/distance+.52*slip)/Math.max(.1,yaw),-1,1)
 if(Math.abs(delta)>.63)cap=Math.min(cap,Math.max(4,10/Math.abs(delta)))
 if(Math.abs(delta)>1.5)cap=Math.min(cap,3.8)
 if(o.back<=0&&o.retry<=0&&(o.stuck>.82+o.delay||Math.abs(delta)>1.95&&v<5||o.unmoved>3.1&&v<6||o.recovery59?.time>5&&v<7&&o.retry<=0)){
  escape57(o,aim,all);o.try57++
  o.stuck=0;o.pass57=null;o.retry=Math.max(0,o.back)+.28+rand()*.34;o.unmoved=0
 }
 // Coast through small speed errors. Keep a tight tolerance in traffic and recovery.
 o.coast62=(lead||bypass||missed||o.back>0||cap<9||o.error57>4) ? .3 : Math.min(1.65,cap*.048)
 if(o.back>0){
  const cmd=o.escape57
  if(dist(o,cmd)>=cmd.length||cmd.dir<0&&rear){o.back=0;cap=0}
  else {steer=cmd.steer;cap=cmd.dir*4}
 }
 if(o.unmoved>3&&o.back<=0)cap=Math.min(cap,3);o.wheel57=steer;o.goal57=cap
}
function drive57(o,dt,t,all){
 if(o.finish)return
 const p=t.at(o.d),m=o.m
 o.speed=Math.hypot(o.ux,o.uy)
 if(o.d>o.prevD+2){o.prevD=o.d;o.unmoved=0;o.blocked57=0}
 else {o.unmoved=(o.unmoved||0)+dt;o.blocked57=(o.blocked57||0)+dt}
 o.stuck=o.speed<1.4?o.stuck+dt:0
 o.back-=dt;o.retry=(o.retry||0)-dt;o.think57-=dt
 if(o.think57<=0){
  plan57(o,t,all)
  o.think57=.04+(1-difficulty55.acc)*.16+rand()*.012
 }
 const f=o.ux*Math.cos(o.a)+o.uy*Math.sin(o.a),goal=race.time<o.delay?0:o.goal57
 const gas=f<goal-.08,brake=f>goal+(o.coast62||.3)
 const oldA=o.a
 let on=o.error57<=p.e.r.w/2+2||stream99.pavedQ(o.x,o.y)
 if(!on)for(let i=-1;i<=1&&!on;i++)for(let j=-1;j<=1&&!on;j++){
  const bin=bins24.get(cell24(o.x,o.y)+512*i+j)
  if(bin)on=bin.some(({e})=>Math.abs(o.x-e.X)<e.L+9&&Math.abs(o.y-e.Y)<e.L+9&&dist(point(e,proj(e,o)),o)<e.r.w*.5+2)
 }
 const traction=on?1:m.dirt
 const bridge=o.error57<p.e.r.w*.65?roadDeck63(p.e.r,o.x,o.y):null
 o.boreU=bridge?.tunnelT?bridge:null;o.flat=flat24.has(p.e.r);o.z=bridge?height20(bridge,project19(bridge,o.x,o.y).s):0
 o.a=steer57(o,o.a,o.wheel57,o.speed,f,traction,dt)
 gearbox25(o,o.speed,dt,gas||brake,f<-.5)
 ;[o.ux,o.uy]=engine57(o,o.a,o.ux,o.uy,f,gas,brake,false,on,traction,1,dt,bridge)
 const n=Math.max(1,Math.ceil(Math.hypot(o.ux,o.uy)*dt/.75)),da=o.a-oldA
 for(let i=1;i<=n;i++){
  const ox=o.x,oy=o.y
  o.a=oldA+da*i/n
  o.x=ox+o.ux*dt/n;o.y=oy+o.uy*dt/n
  if(!stream99.covers(o.x,o.y)){o.x=ox;o.y=oy;o.ux=o.uy=0;break}
  let wall
  if(bridge){
   const q=project19(bridge,o.x,o.y)
   if(Math.abs(q.side)>bridge.rail-o.B/2&&q.s>0&&q.s<bridge.length)wall=[q.e.fy*Math.sign(q.side),-q.e.fx*Math.sign(q.side)]
  }
  if(wall||!o.z&&(obstacle24(o)||prop57(o)||!on&&water57.some(f=>bounds13(f,o.x,o.y)&&inside(f.p,o.x,o.y)))){
   hit61(o)
   wall=wall||surface25(o)
   if(wall)slide25(o,wall)
   else {o.ux*=-.23;o.uy*=-.23}
   o.x=ox;o.y=oy;o.a=oldA+da*(i-1)/n;o.think57=0
   if(o.back>0){o.back=0;o.retry=.35}
   break
  }
  for(const b of all){
   if(b===o||b.finish||Math.abs(o.x-b.x)>32||Math.abs(o.y-b.y)>32)continue
   const h=contact24(o,b)
   if(h)bounce25(o,b,h)
  }
 }
 o.speed=Math.hypot(o.ux,o.uy)
}
function field57(dt){
 const t=race.r.t
 traffic57(dt)
 const all=vehicles()
 if(!sink&&!air20&&!race.result)all.push(player)
 for(const o of bots)drive57(o,dt,t,all)
 if(touched25){settle25(all);touched25=false}
 if(!race.result)sample61(player,Math.hypot(vx,vy),dt)
 const active=bots.filter(o=>!o.finish)
 for(const o of active)sample61(o,Math.hypot(o.ux,o.uy),dt)
 for(const o of active)locate57(o,t)
 active.sort((a,b)=>a.lap-b.lap||a.gate-b.gate||a.d-b.d)
 for(const o of active){
  const last=o.gate===t.gates.length-1,pt=t.at(t.gates[o.gate])
  if(last?crossed54(o,t,o):dist(o,pt)<Math.max(6.7,pt.e.r.w*.65)){
   o.stats.splits.push(race.time)
   if(++o.gate===t.gates.length){
    if(++o.lap>=race.r.laps){o.finish=race.time;continue}
    o.cut59=null;o.path58=null;o.prev54=null;o.gate=0;o.d=0;o.prevD=-1;o.retake57=false
   }
  }
  monitor59(o,t,all,dt)
  o.stats.recoveries=o.rescues59||0
 }
}

function end(){
 if(!race){gps=nav=null;events=[];return}
 nextSpawn=0
 events=events.filter(r=>r!==race.r);race=null;bots=[];cars24.forEach(o=>o.far57=false);route=null;cool=clock+3;next=0;hud.hidden=true
}
function rank(){return 1+bots.filter(o=>o.finish||o.lap>race.lap||o.lap===race.lap&&(o.gate>race.gate||o.gate===race.gate&&o.d>race.d)).length}
function finish(){
 const r=race,playerTime=r.time
 r.result=true;route=null;hud.hidden=true;vx=vy=0;sync24();clearInputs()
 openPanel('Finish · '+r.r.name,'Vrij rijden')
 r.playerTime=playerTime
 const rows=[...bots,{name:'You',finish:playerTime}]
 function sort61(){rows.sort((a,b)=>(a.finish||Infinity)-(b.finish||Infinity)||b.lap-a.lap||b.gate-a.gate||b.d-a.d)
 }
 sort61()
 const receipt=economy.finish(r,rows.findIndex(o=>o.name==='You')+1)
 const stats=report61(r,rows)
 function show(){
  sort61()
  stats.update()
  stats.order.innerHTML=receipt+'<div class="summary52">P'+(rows.findIndex(o=>o.name==='You')+1)+' / '+r.total+' · '+({Easy:'Makkelijk',Medium:'Gemiddeld',Hard:'Moeilijk'})[ai55.value]+' · Beste ronde '+stamp(r.best)+'</div>'+rows.map((o,i)=>'<div class="row52 '+(o.name==='You'?'active52':'')+'"><b>'+(i+1)+' &nbsp; '+(o.name==='You'?'Jij':o.name)+'</b><span>'+(o.finish?stamp(o.finish):r.closed?'DNF':'Bezig · '+Math.floor(100*(o.lap+clip24(o.d/r.r.t.L,0,.999))/r.r.laps)+'%')+'</span></div>').join('')
 }
 show()
 let shown=r.time
 function advance(){
  if(race!==r)return
  if(!panel.open){end();return}
  if(!ready40()){requestAnimationFrame(advance);return}
  const deadline=performance.now()+6
  for(let i=0;i<24&&performance.now()<deadline;i++){
   r.time+=.033
   traffic24(.033,tick13+(r.time-playerTime)*1000,innerWidth,innerHeight,zoom)
   field57(.033)
   if(bots.every(o=>o.finish)||r.time-playerTime>Math.max(120,r.r.t.L*r.r.laps/10)){
    r.closed=true;show();end();return
   }
  }
  if(r.time-shown>.8){show();shown=r.time}
  requestAnimationFrame(advance)
 }
 requestAnimationFrame(advance)
}
function stopGPS(){
 gps=nav=route=null
 if(!race)hud.hidden=true
}
function navigate(goal,prepared){
 if(race)return 'Rond eerst de race af om de gps te starten.'
 if(!goal.taxi&&!goal.delivery&&dist(here(),goal)<9){stopGPS();return 'Je bent al op je bestemming.'}
 const edges=prepared||streetGPS.route(goal)
 if(!edges?.length)return 'Geen route gevonden. Rij naar een openbare weg.'
 gps={...goal,streetGoal:true}
 route=nav=track(edges);pos=0;cool=clock+2;until=clock
}
function reroute(){
 if(gps.streetGoal){
  const error=navigate(gps)
  if(error){stopGPS();flash(delivery.active?'Geen route gevonden. Rij naar een openbare weg.':error)}
  return
 }
 nav=directions(fromCar(),gps);cool=clock+1.6
 if(!nav){nav=track([{X:x,Y:y,L:dist(here(),gps),a:Math.atan2(gps.y-y,gps.x-x),c:(gps.x-x)/dist(here(),gps),s:(gps.y-y)/dist(here(),gps)}]);nav.direct=true}
}
function tick(dt){
 clock+=dt;route=null
 if(gps?.streetGoal&&!race){
  if(!gps.taxi&&!gps.delivery&&dist(here(),gps)<9){stopGPS();flash('Bestemming bereikt')}
 }else if(gps&&!race){
  if(gps.expires<=clock||!stream99.covers(gps.x,gps.y)){gps=nav=null;flash('Inschrijving gesloten')}
  else if(network!==stream99.revision&&!stream99.audit().busy&&!stream99.audit().pending){syncRoads();if(!events.includes(gps)){gps=nav=null;flash('Route niet beschikbaar')}}
 }
 if(!race&&!sink&&!air20){
  const r=gps&&!gps.streetGoal&&gps.expires>clock&&dist(here(),gps)<6.5?gps:null
  if(r&&!onFoot&&!pilot&&!railTraffic.driver)economy.register(()=>{
   if(gps!==r||race||onFoot||pilot||railTraffic.driver||sink||air20||dist(here(),r)>=6.5||r.expires<=clock)return false
   try{start(r);return true}catch(error){console.error(error);end();return false}
  },()=>{if(!race)stopGPS();else end()})
 }
 if(race){
  let R=race,t=R.r.t
  R.time+=dt
  if(R.time<0)stage()
  else{
   field57(dt)
   let gate=t.gates[R.gate],pt=t.at(gate)
   if(!sink&&!air20&&(R.gate===t.gates.length-1?crossed54(R,t):dist(here(),pt)<Math.max(6.7,pt.e.r.w*.65))){
    R.stats.splits.push(R.time)
    if(++R.gate===t.gates.length){
     R.best=Math.min(R.best,R.time-R.last);R.last=R.time
     if(++R.lap===R.r.laps){finish();return}
     R.prev54=null;R.gate=0;flash('Ronde '+(R.lap+1)+' · '+stamp(R.time))
    }
   }
   const lo=t.gates[R.gate-1]||0,hi=t.gates[R.gate]
   let q=project(t,Math.max(0,lo-8),hi)
   R.d=q.d
   if(!R.gate&&q.d===0)R.d=Math.min(0,(x-R.r.x)*R.r.e.c+(y-R.r.y)*R.r.e.s)
   R.off=R.d<0?R.d< -40||dist(t.at(R.d),here())>9:q.gap>10||q.d>=hi-.1&&q.gap>6
  }
  route=t;pos=Math.max(0,R.d)
 }else if(gps){
  if(!nav)reroute()
  if(!nav)return
  // Avoid jumping to a later crossing on a long province-wide route.
  let q=gps.streetGoal?project(nav,Math.max(0,pos-45),Math.min(nav.L,pos+125)):project(nav,0,nav.L)
  if((q.gap>9||nav.direct)&&clock>cool){reroute();if(!nav)return;q=project(nav,0,nav.L)}
  route=nav;pos=q.d
 }
}
function preview53(r,t){
 panel.scrollTop=0
 $('rTitle').textContent=r.name
 const active=gps===r, len=r.t.L
 let bends=r.t.turns.filter(q=>Math.abs(q.bend)>.76).length*1000/len
 let type=bends>3?'Technisch':bends<1.4?'Snel':'Gemengd'
 list.innerHTML='<canvas id="course53" width="840" height="480" aria-label="Raceparcours met het noorden bovenaan"></canvas><div class="legend53"><span>● Start'+(r.circuit?' / finish':'')+'</span>'+(r.circuit?'':'<span>● Finish</span>')+'<span>◆ Controlepunten</span></div><div class="summary52">'+type+' · '+(r.circuit?'Circuit · '+r.laps+(r.laps===1?' ronde':' rondes'):'Sprint')+' · '+km(len*r.laps)+'</div><p>'+r.t.gates.length*r.laps+' controlepunten · '+(t?km(t.L):km(dist(r,here()))+' hemelsbreed')+' tot de start<br>Start binnen '+time(r.expires-clock)+'</p><button id="set53">'+(active?'Gps wissen':'Gps instellen')+'</button>'
 const ctx=$('course53').getContext('2d'),parts=r.t.parts,finish=r.t.at(len)
 let left=r.x,right=r.x,top=r.y,bottom=r.y
 for(const e of [...parts,{X:finish.x,Y:finish.y}]){
  left=Math.min(left,e.X);right=Math.max(right,e.X);top=Math.min(top,e.Y);bottom=Math.max(bottom,e.Y)
 }
 const scale=Math.min(740/(right-left||1),380/(bottom-top||1)),cx=(left+right)/2,cy=(top+bottom)/2
 ctx.fillStyle='#102330';ctx.fillRect(0,0,840,480);ctx.save()
 ctx.translate(420,240);ctx.scale(scale,scale);ctx.translate(-cx,-cy)
 ctx.lineJoin=ctx.lineCap='round'
 for(let major of [false,true]){
  ctx.beginPath()
  for(let road of roads){
   if((road.w>=9)!==major||road.l17>cx+420/scale||road.r17<cx-420/scale||road.t17>cy+240/scale||road.b17<cy-240/scale)continue
   road.p.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v))
  }
  ctx.strokeStyle=major?'#527383':'#304c5d';ctx.lineWidth=(major?4:2)/scale;ctx.stroke()
 }
 ctx.beginPath()
 for(let e of parts)ctx.lineTo(e.X,e.Y)
 ctx.lineTo(finish.x,finish.y)
 for(let [c,w] of [['#061620',16],['#4fc4ff',9]]){ctx.strokeStyle=c;ctx.lineWidth=w/scale;ctx.stroke()}
 function dot(p,color,radius){
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(1/scale,1/scale);ctx.beginPath()
  if(radius===6){ctx.rotate(Math.PI/4);ctx.rect(-5,-5,10,10)}else ctx.arc(0,0,radius,0,7)
  ctx.strokeStyle='#071a28';ctx.lineWidth=3;ctx.fillStyle=color;ctx.fill();ctx.stroke();ctx.restore()
 }
 for(let d of r.t.gates.slice(0,-1))dot(r.t.at(d),'#dff5ff',6)
 for(let d=len*.12;d<len;d+=Math.max(len/6,90/scale)){
  let u=r.t.at(d)
  ctx.save();ctx.translate(u.x,u.y);ctx.rotate(u.a);ctx.scale(1/scale,1/scale)
  ctx.beginPath();ctx.moveTo(-6,-8);ctx.lineTo(5,0);ctx.lineTo(-6,8);ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke();ctx.restore()
 }
 dot(r,'#61edb4',15);if(!r.circuit)dot(finish,'#ff8369',15)
 ctx.restore();ctx.font='bold 22px system-ui';ctx.fillStyle='white';ctx.fillText('↑ N',770,36)
 $('set53').onclick=()=>{gps=active?null:r;nav=gps?t:null;cool=0;panel.close()}
 $('rBack').onclick=()=>button.onclick()
}

function openPanel(title,close='Terug'){
 clearInputs();closeMenu();$('rTitle').textContent=title;$('rBack').textContent=close;list.replaceChildren()
 $('rBack').onclick=()=>panel.close()
 if(!panel.open)panel.showModal();panel.scrollTop=0
}
$('rBack').onclick=()=>panel.close()
panel.onclose=()=>{if(race?.result)end();clearInputs();button.blur()}
button.onclick=async()=>{
 const request=++menuRequest
 openPanel(race?race.r.name:'Straatraces')
 $('rBack').onclick=()=>{panel.close();toggle.onclick();show53(false,true)}
 if(race){
  list.innerHTML='<p>Positie '+rank()+' / '+race.total+' · Ronde '+(race.lap+1)+' / '+race.r.laps+' · '+stamp(Math.max(0,race.time))+'</p><button id="leave52">Race annuleren</button>'
  $('leave52').onclick=()=>{end();panel.close();flash('Race geannuleerd')}
  return
 }
 list.innerHTML='<p>Wegen in de buurt zoeken…</p>'
 await stream99.settle()
 if(!panel.open||request!==menuRequest)return
 const tree=refresh()
 view=events.map(r=>({r,t:directions(tree,r)})).filter(q=>q.t).sort((a,b)=>(a.t?.L??Infinity)-(b.t?.L??Infinity))
 list.innerHTML=view.length?'<p>Races in de buurt, gesorteerd op rijafstand. Kies een race om de route te bekijken en je gps in te stellen.</p>':'<p>Geen bereikbare startpunten in de buurt. Rij naar een andere weg en probeer het opnieuw.</p>'
 for(let {r,t} of view){
  let b=document.createElement('button')
  b.dataset.startX=r.x;b.dataset.startY=r.y;b.className='row52'+(gps===r?' active52':'')
  b.innerHTML='<div><b>'+r.name+'</b><small>'+(r.circuit?'Circuit · '+r.laps+(r.laps>1?' rondes':' ronde'):'Sprint')+' · '+km(r.t.L*r.laps)+'</small></div><div><b>'+(gps===r?'Gps actief':t?km(t.L):'Hemelsbreed '+km(dist(r,here())))+'</b><small>Start binnen '+time(r.expires-clock)+'</small></div>'
  b.onclick=()=>preview53(r,t)
  list.append(b)
 }
}
const blue='#46c8ff',gold='#ffd46a'
function ring(p,r,color,z){
 g.beginPath();g.arc(p.x,p.y,r,0,7);g.fillStyle=color+'30';g.fill()
 g.strokeStyle=color;g.lineWidth=3/z;g.stroke()
}
function mini(scale){
 g.save();g.scale(scale,scale);g.translate(-x,-y)
 if(route){
  g.beginPath()
  let p=route.at(pos);g.moveTo(p.x,p.y)
  for(let e of route.parts)if(e.d>pos&&e.d<pos+850)g.lineTo(e.X,e.Y)
  p=route.at(Math.min(pos+850,route.L));g.lineTo(p.x,p.y)
  g.strokeStyle=blue;g.lineWidth=3/scale;g.stroke()
 }
 for(let p of race?bots.filter(o=>!o.finish):gps?[gps]:[])ring(p,3/scale,race?rival54:gold,scale)
 if(race&&!race.result&&route&&race.gate<route.gates.length)ring(route.at(route.gates[race.gate]),5/scale,blue,scale)
 g.restore()
}
function cars(upper){
 for(let o of bots)if(!o.finish&&tunnelVisibleT(o)&&!!(o.z>0||o.flat||o.z<0&&deck19?.tunnelT)===upper&&dist(o,here())<220){
  g.save();g.translate(o.x,o.y);g.rotate(o.a);draw24(g,o);g.restore()
 }
}
function line54(t){
 const end=t.at(t.L),start=t.at(t.L-3)
 return {...end,a:Math.atan2(end.y-start.y,end.x-start.x),width:end.e.r.w}
}
function crossed54(R,t,{x,y}=here()){
 const p=line54(t),dx=x-p.x,dy=y-p.y,c=Math.cos(p.a),s=Math.sin(p.a)
 const u=dx*c+dy*s,v=dy*c-dx*s
 const prev=R.prev54;R.prev54={u,v}
 if(!prev||prev.u>=0||u<0||Math.hypot(u-prev.u,v-prev.v)>8)return false
 return Math.abs(prev.v+(v-prev.v)*(-prev.u)/(u-prev.u))<=p.width/2+.5
}
function paint54(){
 if(!race||race.result)return
 const R=race,t=R.r.t,active=R.gate===t.gates.length-1
 if(!active&&!R.r.circuit)return
 const p=line54(t)
 if(dist(p,here())>200)return
 const final=active&&R.lap+1===R.r.laps
 const label=active?(final?'FINISH':'LAP '+(R.lap+1)):(R.time<1?'START':'LAP '+(R.lap+1))
 const width=p.width,half=width/2,n=Math.round(width/.53),cell=width/n
 const accent=final?'#ffcd49':'#63d6ff'
 g.save();g.translate(p.x,p.y);g.rotate(p.a+Math.PI/2)
 g.fillStyle='#0c1522';g.fillRect(-half,-cell*1.5-.14,width,cell*3+.28)
 g.fillStyle='#f9faf3'
 for(let i=0;i<n;i++)for(let j=0;j<3;j++)if((i+j)%2===0)g.fillRect(-half+i*cell,(j-1.5)*cell,cell+.015,cell+.015)
 g.fillStyle=accent
 for(let side of [-1,1])g.fillRect(-half,side*(cell*1.5+.18)-.06,width,.12)
 g.fillStyle='#0b1725ea';g.fillRect(-half,-3.15,width,1.9)
 g.fillStyle=accent;g.fillRect(-half,-3.19,width,.1)
 g.textAlign='center';g.textBaseline='middle';g.font='1000 64px system-ui'
 g.save();g.translate(0,-2.27);g.scale(.023,.023);g.fillText(label,0,0,(width-1.1)/.023);g.restore()
 for(let sign of [-1,1]){
  g.save();g.translate(sign*(half+.34),0)
  g.fillStyle='#0b1725';g.fillRect(-.32,-3.3,.64,4.55)
  g.fillStyle=accent;g.fillRect(-.21,-3.18,.42,4.28)
  g.shadowColor=accent;g.shadowBlur=14;g.fillStyle='#fff9cc'
  for(let i=0;i<3;i++)g.fillRect(-.19,.71-i*.65,.38,.28)
  g.restore()
 }
 g.restore()
}
const rival54='#ff9952'
function labels54(w,h,z,heading){
 const cos=Math.cos(heading),sin=Math.sin(heading)
 const project=o=>({x:w/2+z*((o.x-cam.x)*cos-(o.y-cam.y)*sin),y:h/2+z*((o.x-cam.x)*sin+(o.y-cam.y)*cos)})
 const visible=bots.filter(o=>!o.finish&&(deck19?.tunnelT?tubeActorU(o):tunnelVisibleT(o))).map(o=>({...project(o),o})).filter(p=>p.x>0&&p.x<w&&p.y>0&&p.y<h)
 const occupied=[]
 for(let p of [...visible,{...project(player),o:player}]){
  const a=p.o.a+heading,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a))
  p.dx=z*(c*p.o.L+s*p.o.B)/2;p.dy=z*(s*p.o.L+c*p.o.B)/2
  occupied.push([p.x-p.dx,p.y-p.dy,p.x+p.dx,p.y+p.dy])
 }
 if(race.time<.85)occupied.push([w/2-44,h*.31-44,w/2+44,h*.31+44])
 const dial=Math.min(176,h*.24,w*.24),map=Math.min(196,h*.29,w*.32)
 occupied.push([w/2-dial/2,h-dial-15,w/2+dial/2,h],[w-map-20,0,w,map+18],[0,0,110,94],[w<681&&h>500?0:w/2-100,0,w<681&&h>500?200:w/2+100,w<681&&h>500?160:72])
 g.save();g.font='bold 12px system-ui';g.textBaseline='middle';g.textAlign='center';g.lineJoin='round'
 for(let p of visible){
  const width=Math.ceil(g.measureText(p.o.name).width)+16,side=p.x<w/2?-1:1
  let tx,ty
  for(let [dx,dy] of [[side,0],[-side,0],[0,-1],[0,1],[side,-1],[side,1],[-side,-1],[-side,1]]){
   const u=p.x+dx*(p.dx+width/2+10),v=p.y+dy*(p.dy+18),l=u-width/2,r=u+width/2
   if(l<3||r>w-3||v<14||v>h-14||occupied.some(([a,b,c,d])=>r>a&&l<c&&v+12>b&&v-12<d))continue
   tx=u;ty=v;occupied.push([l-3,v-12,r+3,v+12]);break
  }
  g.save();g.translate(p.x,p.y);g.rotate(p.o.a+heading);g.lineWidth=2;g.strokeStyle=rival54
  g.beginPath();g.roundRect(-p.o.L*z/2-2,-p.o.B*z/2-2,p.o.L*z+4,p.o.B*z+4,5);g.stroke();g.restore()
  if(tx===undefined)continue
  const ux=tx-p.x,uy=ty-p.y,ratio=Math.min(p.dx/Math.abs(ux||.001),p.dy/Math.abs(uy||.001))
  g.beginPath();g.moveTo(p.x+ux*ratio,p.y+uy*ratio);g.lineTo(tx,ty);g.strokeStyle=rival54;g.lineWidth=1.5;g.stroke()
  g.fillStyle='#0c1829f5';g.beginPath();g.roundRect(tx-width/2,ty-10,width,20,6);g.fill();g.stroke()
  g.fillStyle='#fff8e9';g.fillText(p.o.name,tx,ty-.5)
 }
 g.restore()
}

function overlay(w,h,z,heading){
 g.save();g.translate(w/2,h/2);g.rotate(heading);g.scale(z,z);g.translate(-cam.x,-cam.y)
 g.lineCap='round';g.lineJoin='round'
 if(!race&&gps&&!gps.taxi&&!gps.delivery)for(let r of [gps])if(dist(r,here())<180){
  g.shadowColor=gold;g.shadowBlur=14;ring(r,6.5,gold,z)
  g.save();g.translate(r.x,r.y);g.rotate(-heading);g.scale(1/z,1/z)
  g.textAlign='center';g.fillStyle=gold;g.font='900 16px system-ui';g.fillText(r.streetGoal?'⚑  GPS':'⚑  START',0,-2);g.restore()
 }
 let msg='',count='',line=''
 if(route){
  let t=route,goal=race?t.gates[race.gate]:t.L,p=t.at(goal),off=race?.off,remaining=goal-pos
  if(race){
   const last=race.gate===t.gates.length-1
   g.shadowBlur=11;g.shadowColor=last?gold:blue
   if(!last)ring(p,Math.max(6.7,p.e.r.w*.65),blue,z)
   const R=race
   line='P'+rank()+'/'+R.total+'  ·  Ronde '+(R.lap+1)+'/'+R.r.laps+'  ·  '+stamp(Math.max(0,R.time))
   if(R.time<.85)count=R.time<0?Math.ceil(-R.time):'START!'
   msg=(last?(R.lap+1===R.r.laps?'Finish':'Rondelijn'):'Controlepunt '+(R.gate+1)+'/'+t.gates.length)+' · '+km(off?dist(p,here()):remaining)
  }else line='GPS  ·  '+km(remaining)+(gps.streetGoal?'':'  ·  '+time(Math.max(0,gps.expires-clock)))
  const turn=t.turns.find(u=>u.d>pos+.6&&u.d-pos<100&&u.d<=goal+1)
  let target=off?p:t.at(Math.min(goal,pos+11))
  if(turn&&!off)msg=(turn.bend>0?'↱ Rechts':'↰ Links')+' in '+km(turn.d-pos)+(race?' · '+(race.gate+1)+'/'+t.gates.length:'')
  if(!msg)msg=gps.name
  if(off)msg='Keer terug naar '+msg
  if(!off&&Math.abs(wrap24(Math.atan2(target.y-y,target.x-x)-a))>2.25)msg='Keer om · '+km(remaining)
  g.shadowColor='#002848';g.shadowBlur=4
  function arrow(px,py,angle){
   g.save();g.translate(px,py);g.rotate(angle);g.scale(1/z,1/z)
   g.beginPath();g.moveTo(-7,-8);g.lineTo(3,0);g.lineTo(-7,8)
   g.strokeStyle='#032c50';g.lineWidth=8;g.stroke();g.strokeStyle=blue;g.lineWidth=5;g.stroke();g.restore()
  }
  if(!off&&turn){
   let a=t.at(Math.max(0,turn.d-4)),b=t.at(turn.d),c=t.at(Math.min(t.L,turn.d+4))
   g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(b.x,b.y,c.x,c.y)
   g.strokeStyle=blue;g.lineWidth=4/z;g.stroke()
   arrow(c.x,c.y,c.a)
  }
  if(!off)for(let d=Math.floor((pos+5)/7)*7+7;d<Math.min(t.L,pos+85,goal+14);d+=7){
   if((race&&goal===t.L&&d>goal-4)||turn&&Math.abs(turn.d-d)<5)continue;let u=t.at(d);arrow(u.x,u.y,u.a)
  }
  let angle=Math.atan2(target.y-y,target.x-x),radius=Math.min(5.1,Math.min(w,h)*.18/z)
  if((!race||goal!==t.L||remaining>8)&&dist(target,here())>2)arrow(x+radius*Math.cos(angle),y+radius*Math.sin(angle),angle)
 }
 taxi.draw(z,heading)
 g.restore()
 if(race)labels54(w,h,z,heading)
 hud.hidden=!delivery.active&&!taxi.visible&&!route&&until<=clock
 if(!hud.hidden){
  $('rLine').textContent=line
  $('rNav').textContent=until>clock?notice:msg
  taxi.hud()
  if(delivery.active)delivery.navigation(msg)
 }
 if(count){
  g.save();g.fillStyle='#061320d9';g.beginPath();g.arc(w/2,h*.31,42,0,7);g.fill()
  g.textAlign='center';g.textBaseline='middle';g.font='900 40px system-ui';g.fillStyle=count==='START!'?'#59ffc2':gold;g.fillText(count,w/2,h*.31);g.restore()
 }
}
return {navigate,stopGPS,get destination(){return gps},get navigation(){return gps?nav:null},
refreshWaterP(){water57=fields.filter(f=>f.color==='#537f91');waterCells58.clear()},regionChanged(){
 if(!race&&(!gps||gps.streetGoal)){
  graph=[];grids=[];events=[];view=[];localEdges=[];network=-1
  if(!gps)nav=null
  water57=[];decks57.clear();waterCells58.clear();list.replaceChildren()
 }
},holds:k=>!!gps&&!gps.streetGoal&&stream99.covers(gps.x,gps.y)&&gps.packs.has(k),hit61,get noTraffic61(){return race&&!race.traffic},removeCar(o){const i=bots.indexOf(o);if(i>=0){bots.splice(i,1);if(race)race.total--}},reset61(){if(race&&!race.result&&race.time>=0)race.stats.recoveries++},get results(){return race?.result},age60,suppressed60,vehicles,near,tiles57,paint54,tick,overlay,mini,cars,end,get paused(){return panel.open||drivingMap.open},get running(){return !!race&&!race.result&&race.time>=0},get locked(){return race&&race.time<0}}
})()
const originalReset52=reset;reset=()=>{delivery.cancel();taxi.cancel();race52.end();spider.reset();originalReset52()}
layout();
driveSave.start().finally(()=>{
  stream99.tick();requestAnimationFrame(frame)
})
