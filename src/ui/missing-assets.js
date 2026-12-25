/* Development tool. The catalog is generated from the same OSM records and surface renderer as this build. */
const missingCatalog71=[];
let missingHighlight71=null;
function assetHighlight71(w,h,z,now){
 const q=missingHighlight71;if(!q)return;
 const b=q.box,r=Math.max(w,h)/z+20;
 if(b[0]>x+r||b[1]>y+r||b[2]<x-r||b[3]<y-r)return;
 g.save();g.strokeStyle='#ffdf55';g.fillStyle='#ffdf5528';g.lineWidth=2.5/z;g.lineJoin='round';
 if(q.p.length>1){path(q.p);if(q.closed){g.closePath();g.fill()}g.stroke()}
 g.beginPath();g.arc(q.at[0],q.at[1],8/z,0,Math.PI*2);g.stroke();
 g.beginPath();g.moveTo(q.at[0]-13/z,q.at[1]);g.lineTo(q.at[0]+13/z,q.at[1]);g.moveTo(q.at[0],q.at[1]-13/z);g.lineTo(q.at[0],q.at[1]+13/z);g.stroke();g.restore();
}
(()=>{
 const dialog=document.createElement('dialog');dialog.id='missing71';
 dialog.innerHTML=`
 <header><div><h2>Missing Assets Inspector</h2><small id="m71summary"></small></div><button id="m71close">Back to Testing</button></header>
 <p class="m71note">Find flat-colour surfaces and candidates for more detailed scenery. Inside the loaded 31 × 31 window, measured to each feature’s centre.</p>
 <div class="m71controls"><input id="m71search" type="search" placeholder="Search tags, names or OSM IDs" aria-label="Search assets"><select id="m71kind" aria-label="Asset type"><option value="">All types</option><option value="flat">Flat colours</option><option value="model">Missing model candidates</option><option value="generic">Generic scenery</option></select><select id="m71sort" aria-label="Sort categories"><option value="count">Most assets</option><option value="area">Largest total area</option><option value="distance">Nearest first</option></select><label><input id="m71hide" type="checkbox"> Hide completed</label></div>
 <div class="m71grid"><section><h3>Tags <span id="m71groupscount"></span></h3><div id="m71groups" class="m71scroll"></div></section><section><h3 id="m71listtitle">Assets</h3><div id="m71items" class="m71scroll"></div><div class="m71pages"><button id="m71prevpage">Previous</button><small id="m71page"></small><button id="m71nextpage">Next</button></div></section><section class="m71detail"><h3>Selected asset</h3><canvas id="m71preview" width="360" height="180" aria-label="Map preview of selected asset"></canvas><div id="m71details"></div><div class="m71actions"><button id="m71go">Teleport nearby</button><button id="m71map">Inspect on world map</button><button id="m71review">Mark reviewed</button><button id="m71copy">Copy details</button><button id="m71prev">← Asset</button><button id="m71next">Asset →</button></div><small id="m71notice" role="status"></small></section></div>
 <footer><button id="m71export">Export filtered report (CSV)</button><button id="m71clear">Clear world highlight</button><small>Yellow outline = selected feature · blue dot = proposed road spawn. Model/generic results are review candidates, not confirmed bugs.</small></footer>`;
 document.body.append(dialog);
 const css=document.createElement('style');css.textContent=`
 #missing71{color:#e6eff6;background:#142533;border:1px solid #54768a;border-radius:16px;width:min(1180px,96vw);max-width:96vw;max-height:94dvh;padding:14px;overflow:auto;font:500 13px/1.4 system-ui;touch-action:pan-y}
 #missing71 *{touch-action:pan-y}#missing71 input,#missing71 select,#missing71 pre,#missing71 .m71tags{user-select:text;-webkit-user-select:text}#missing71::backdrop{background:#071019aa}
 #missing71 header,#missing71 footer,#missing71 .m71controls,#missing71 .m71actions,#missing71 .m71pages{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
 #missing71 header{justify-content:space-between}#missing71 h2{margin:0;font-size:21px}#missing71 h3{margin:0 0 8px;font-size:14px;color:#c4e7f6}#missing71 small{color:#adc3d2;font-size:11px}
 #missing71 button,#missing71 select,#missing71 input[type=search]{color:#eaf1f6;background:#20384a;border:1px solid #4d7186;border-radius:7px;padding:8px;font:600 12px system-ui;min-width:0}
 #missing71 button:disabled{opacity:.42;cursor:default}#missing71 button:not(:disabled){cursor:pointer}#missing71 button:hover:not(:disabled){background:#2b4a60}
 #missing71 .m71controls{margin:8px 0 12px}#m71search{flex:1;min-width:160px!important}#missing71 .m71note{color:#b4cad8;margin:8px 0}
 #missing71 .m71grid{display:grid;grid-template-columns: minmax(170px,.85fr) minmax(190px,1fr) minmax(260px,1.3fr);gap:10px}
 #missing71 section{min-width:0;background:#101e2b;border:1px solid #304a5c;border-radius:10px;padding:10px}
 #missing71 .m71scroll{height:min(49vh,420px);overflow:auto;overscroll-behavior:contain}
 #missing71 .m71row{display:block;width:100%;text-align:left;margin:0 0 5px;padding:8px;overflow-wrap:anywhere}
 #missing71 .m71row.active{border-color:#f8cc64;background:#394338}#missing71 .m71row strong{display:block}#missing71 .m71row small{display:block;margin-top:3px}
 #missing71 .m71pages{justify-content:space-between;margin-top:6px}#missing71 .m71pages button{padding:5px}
 #missing71 canvas{position:static;display:block;width:100%;height:auto;max-height:180px;background:#546747;border-radius:6px}
 #m71details{max-height:200px;overflow:auto;overflow-wrap:anywhere;margin:8px 0}#m71details p{margin:4px 0}#m71details .m71tags{white-space:pre-wrap;font:11px/1.45 monospace;color:#c1d9e7}
 #m71go{background:#245951!important;border-color:#62b7a5!important}#m71notice{min-height:16px;color:#ffd380!important;margin:6px 0}#missing71 footer{margin-top:12px}
 @media(max-width:750px){#missing71{padding:10px}#missing71 .m71grid{grid-template-columns:1fr 1fr}#missing71 .m71detail{grid-column:1/-1}#missing71 .m71scroll{height:23vh}#missing71 canvas{max-height:140px;width:auto;max-width:100%;margin:auto}#missing71 h2{font-size:17px}}
 `;document.head.append(css);
 const $m=id=>dialog.querySelector('#m71'+id),flags={flat:'Flat colour',model:'Missing model candidate',generic:'Generic scenery'};
 const reviewKey='slijpe.missing-assets.reviewed.v1';let reviewed=new Set();
 try{reviewed=new Set(JSON.parse(localStorage.getItem(reviewKey)||'[]'))}catch{}
 let group='',selected=null,filtered=[],groupItems=[],page=0,origin=[0,0];const size=60;
 const dist=q=>Math.hypot(q.at[0]-origin[0],q.at[1]-origin[1]);
 const areaText=n=>n>=10000?(n/10000).toFixed(2)+' ha':Math.round(n).toLocaleString()+' m²';
 const distanceText=n=>n>=1000?(n/1000).toFixed(2)+' km':Math.round(n)+' m';
 const name=q=>q.tags.name||q.tags['name:nl']||q.tags.sport||q.id;
 const status=q=>q.complete?"Complete":q.flags.map(f=>flags[f]).join(' · ');
 function row(parent,title,sub,active,click){const b=document.createElement('button');b.className='m71row'+(active?' active':'');const a=document.createElement('strong'),c=document.createElement('small');a.textContent=title;c.textContent=sub;b.append(a,c);b.onclick=click;parent.append(b)}
 function refresh(){
  const query=$m('search').value.toLowerCase().trim(),kind=$m('kind').value,hide=$m('hide').checked,sort=$m('sort').value;
  const nearby=stream99.assetList(),roadsAt=stream99.roadGrid()
  filtered=nearby.filter(q=>(!kind||q.flags.includes(kind))&&(!hide||!q.complete)&&(!query||[q.id,q.tag,JSON.stringify(q.tags),status(q)].join(' ').toLowerCase().includes(query)));
  for(const q of filtered){
   if(q.dest&&stream99.covers(q.dest[0],q.dest[1]))continue
   if(q.revision===stream99.revision)continue
   q.dest=null;q.revision=stream99.revision
   const [X,Y]=q.at
   let best=500*500
   for(const r of roadsAt(q.at)){
    if(r.fixed||r.l17>X+500||r.r17<X-500||r.t17>Y+500||r.b17<Y-500)continue
    for(let i=1;i<r.p.length;i++){
     const [a,b]=r.p[i-1],dx=r.p[i][0]-a,dy=r.p[i][1]-b,L=dx*dx+dy*dy
     if(!L)continue
     const f=Math.max(0,Math.min(1,((X-a)*dx+(Y-b)*dy)/L)),u=a+f*dx,v=b+f*dy,d=(u-X)**2+(v-Y)**2
     if(d<best&&stream99.covers(u,v)){best=d;q.dest=[u,v,Math.atan2(dy,dx)]}
    }
   }
  }
  const groups=new Map();
  for(const q of filtered){if(!groups.has(q.tag))groups.set(q.tag,{tag:q.tag,items:[],area:0,dist:Infinity});const r=groups.get(q.tag);r.items.push(q);r.area+=q.area;r.dist=Math.min(r.dist,dist(q))}
  const list=[...groups.values()].sort((a,b)=>(sort==='area'?b.area-a.area:sort==='distance'?a.dist-b.dist:b.items.length-a.items.length)||a.tag.localeCompare(b.tag));
  if(!groups.has(group)){group=list[0]?.tag||'';selected=null;page=0}
  $m('summary').textContent=nearby.length.toLocaleString()+' in window · '+filtered.length.toLocaleString()+' matching · '+nearby.filter(q=>q.complete).length+' complete';
  $m('groupscount').textContent='('+list.length+')';$m('groups').replaceChildren();
  for(const r of list)row($m('groups'),(r.items.every(q=>q.complete)?'✓ Complete · ':'')+r.tag+'  ·  '+r.items.length,areaText(r.area)+' · '+distanceText(r.dist)+' away',group===r.tag,()=>{group=r.tag;selected=null;page=0;refresh()});
  groupItems=(groups.get(group)?.items||[]).slice().sort((a,b)=>sort==='area'?b.area-a.area:dist(a)-dist(b)||a.id.localeCompare(b.id));
  if(!groupItems.includes(selected))selected=groupItems[0]||null;
  if(selected)page=Math.floor(groupItems.indexOf(selected)/size);else page=0;
  renderItems();detail();
 }
 function renderItems(){
  $m('listtitle').textContent=group||'Assets';$m('items').replaceChildren();
  for(const q of groupItems.slice(page*size,(page+1)*size))row($m('items'),(q.complete?'✓ Complete · ':reviewed.has(q.id)?'✓ Reviewed · ':'')+name(q),q.id+' · '+distanceText(dist(q))+(q.area?' · '+areaText(q.area):''),selected===q,()=>{selected=q;renderItems();detail()});
  $m('page').textContent=groupItems.length?(page+1)+' / '+Math.ceil(groupItems.length/size):'No matches';$m('prevpage').disabled=page===0;$m('nextpage').disabled=(page+1)*size>=groupItems.length;
 }
 function preview(q){
  const c=$m('preview'),ctx=c.getContext('2d');const w=c.width,h=c.height;ctx.fillStyle='#637b4e';ctx.fillRect(0,0,w,h);if(!q)return;
  const b=q.box,d=q.dest,loX=Math.min(b[0],d?.[0]??b[0]),hiX=Math.max(b[2],d?.[0]??b[2]),loY=Math.min(b[1],d?.[1]??b[1]),hiY=Math.max(b[3],d?.[1]??b[3]);
  const z=Math.min((w-30)/Math.max(hiX-loX,35),(h-30)/Math.max(hiY-loY,35)),cx=(loX+hiX)/2,cy=(loY+hiY)/2;
  const path2=p=>{ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v))};
  ctx.save();ctx.translate(w/2,h/2);ctx.scale(z,z);ctx.translate(-cx,-cy);ctx.lineJoin='round';ctx.lineCap='round';
  const rx=w/2/z,ry=h/2/z;
  for(const r of stream99.list('ways')){if(!r.p.some(p=>Math.abs(p[0]-cx)<rx+120&&Math.abs(p[1]-cy)<ry+120))continue;path2(r.p);ctx.strokeStyle='#313a40';ctx.lineWidth=r.w||4;ctx.stroke()}
  ctx.lineWidth=2/z;ctx.strokeStyle='#ffe16b';ctx.fillStyle='#ffdf5550';if(q.p.length>1){path2(q.p);if(q.closed){ctx.closePath();ctx.fill()}ctx.stroke()}else{ctx.beginPath();ctx.arc(...q.at,5/z,0,7);ctx.fill();ctx.stroke()}
  if(d){ctx.beginPath();ctx.arc(d[0],d[1],5/z,0,7);ctx.fillStyle='#56d8ff';ctx.fill();ctx.strokeStyle='#102b3b';ctx.stroke()}
  ctx.restore();ctx.fillStyle='#e7f0f3';ctx.font='11px system-ui';ctx.fillText('N ↑',7,14);
 }
 function detail(){
  const q=selected,box=$m('details');box.replaceChildren();$m('notice').textContent='';preview(q);
  for(const id of ['go','map','review','copy','prev','next'])$m(id).disabled=!q;
  if(!q){box.textContent='Select a category and asset to inspect.';return}
  $m('go').disabled=!q.dest;$m('review').textContent=reviewed.has(q.id)?'Unmark reviewed':'Mark reviewed';
  const i=groupItems.indexOf(q);$m('prev').disabled=i<=0;$m('next').disabled=i>=groupItems.length-1;
  for(const t of [name(q)+' · '+q.id,status(q),q.reason,'World X '+q.at[0].toFixed(1)+' m E · Y '+q.at[1].toFixed(1)+' m S',q.area?'Mapped area: '+areaText(q.area):'Point or line feature',q.dest?'Road spawn: '+distanceText(Math.hypot(q.dest[0]-q.at[0],q.dest[1]-q.at[1]))+' from feature reference point':'No suitable road spawn found']){const p=document.createElement('p');p.textContent=t;box.append(p)}
  const pre=document.createElement('div');pre.className='m71tags';pre.textContent=Object.entries(q.tags).sort().map(([k,v])=>k+'='+v).join('\n')||'No original tags matched; renderer category only.';box.append(pre);
 }
 function advance(n){const i=groupItems.indexOf(selected)+n;if(i>=0&&i<groupItems.length){selected=groupItems[i];page=Math.floor(i/size);renderItems();detail();$m('items').querySelector('.active')?.scrollIntoView({block:'nearest'})}}
 $m('hide').checked=true
 for(const id of ['search','kind','sort','hide'])$m(id).addEventListener(id==='search'?'input':'change',()=>{page=0;refresh()});
 $m('prevpage').onclick=()=>{page--;selected=groupItems[page*size];renderItems();detail();$m('items').scrollTop=0};
 $m('nextpage').onclick=()=>{page++;selected=groupItems[page*size];renderItems();detail();$m('items').scrollTop=0};
 $m('prev').onclick=()=>advance(-1);$m('next').onclick=()=>advance(1);$m('close').onclick=()=>dialog.close();
 $m('review').onclick=()=>{if(!selected)return;const id=selected.id;if(reviewed.has(id))reviewed.delete(id);else reviewed.add(id);try{localStorage.setItem(reviewKey,JSON.stringify([...reviewed]))}catch{}refresh()};
 $m('clear').onclick=()=>{missingHighlight71=null;$m('notice').textContent='World highlight cleared.'};
 function report(q){return {id:q.id,category:q.tag,status:status(q),reason:q.reason,area_m2:q.area,world_x:q.at[0],world_y:q.at[1],spawn_x:q.dest?.[0]??'',spawn_y:q.dest?.[1]??'',complete:!!q.complete,reviewed:reviewed.has(q.id),tags:JSON.stringify(q.tags)}}
 $m('copy').onclick=async()=>{if(!selected)return;const str=JSON.stringify(report(selected),null,2);try{await navigator.clipboard.writeText(str)}catch{const t=document.createElement('textarea');t.value=str;dialog.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok){$m('notice').textContent='Clipboard unavailable; export CSV instead.';return}}$m('notice').textContent='Asset details copied.'};
 $m('export').onclick=()=>{const cols=Object.keys(report(filtered[0]||{flags:[],at:[]}));const esc=v=>{let s=String(v??'');if(/^[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};const csv=[cols.join(','),...filtered.map(q=>{const r=report(q);return cols.map(k=>esc(r[k])).join(',')})].join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='Slijpe-Streets-missing-assets.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
 $m('map').onclick=()=>{if(!selected)return;const q=selected;dialog.close();inspector40.openAsset(q)};
 $m('go').onclick=()=>{const q=selected;if(!q?.dest)return;if(race52.running||race52.locked||race52.results){$m('notice').textContent='Finish or cancel the race before teleporting.';return}
  dialog.close();closeMenu();reset();[x,y,a]=q.dest;player.turn=0;cam.snap=true;deck19=null;sync24(true);
  for(let i=cars24.length-1;i>=0;i--)if(Math.hypot(cars24[i].x-x,cars24[i].y-y)<25)cars24.splice(i,1);
  missingHighlight71=q;
 };
 dialog.addEventListener('close',()=>{selected=null;filtered=[];groupItems=[];$m('groups').replaceChildren();$m('items').replaceChildren()})
 $('missing71Btn').onclick=async()=>{
 origin=[x,y];page=0;selected=null;dialog.showModal()
  $m('summary').textContent='Checking nearby map data…'
  $m('groups').replaceChildren();$m('items').replaceChildren();filtered=[];detail()
 await stream99.settle();if(dialog.open)refresh()
};
})();
