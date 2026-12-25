import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
// Run manually from the repository root with Node 22+ after replacing West.osm.pbf.
// Derived from © OpenStreetMap contributors (ODbL), https://www.openstreetmap.org/copyright
// Offline import of the local OSM extract. Only read tagged locations and road geometry.
import {nodes,number,readWest} from './osm-reader.mjs'
const ids=new Map(), locations=[], ways=[]
const borders=new Map(),rings=[]
function xy(id){
  const v=ids.get(id)
  return [Math.floor(v/262144)-65536,v%262144-65536]
}
function record(t,id,X,Y,refs,relation){
  if(relation){
    if(id===416271){
      let missing=0
      for(const way of nodes(relation[9])){
        if(number(relation[10])!==1)continue
        if(borders.has(way))rings.push(nodes(borders.get(way)))
        else missing++
      }
      if(missing)throw Error('Missing province boundary members: '+missing)
    }
    return
  }
  const road=t.highway && t.area!=='yes' && /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|track|road)(_link)?$/.test(t.highway)
  const address=t['addr:street']&&t['addr:housenumber']
  if(refs)borders.set(id,Object.assign(refs.subarray(),{i:0}))
  if(!address&&!road)return
  const path=refs?nodes(refs):null

  if(road&&path&&path.length>1){
    const one=t.oneway==='-1'?-1:(t.oneway==='yes'||t.junction==='roundabout'||t.highway==='motorway')?1:0
    const weight=/^(motorway|trunk)/.test(t.highway)?5:/^(primary|secondary)/.test(t.highway)?4:/^tertiary/.test(t.highway)?3:/^(service|track)/.test(t.highway)?1:2
    const restricted=['no','private'].includes(t.access)||t.motor_vehicle==='no'||t.motorcar==='no'
    ways.push([t.name||t.ref||'',restricted?0:weight,one,path])
  }
  if(!address)return
  if(path){
    if(!path.length)return
    for(const n of path){const [u,v]=xy(n);X+=u;Y+=v}
    X=Math.round(X/path.length);Y=Math.round(Y/path.length)
  }
  if(Number.isFinite(X+Y))locations.push([t['addr:street'],t['addr:housenumber'],t['addr:city']||'',t['addr:postcode']||'',X,Y])
}
readWest((id,lon,lat)=>{
  const X=Math.round(7500+(lon-28420000)*.00699)
  const Y=Math.round(7500+(511835000-lat)*.011125)
  ids.set(id,(X+65536)*262144+Y+65536)
  return [X,Y]
},record)
borders.clear()

console.log('roads, addresses, border ways',ways.length,locations.length,rings.length)
const loops=[]
while(rings.length){
 const chain=rings.pop().slice()
 while(chain[0]!==chain.at(-1)){
   const end=chain.at(-1)
   const k=rings.findIndex(r=>r[0]===end||r.at(-1)===end)
   if(k<0)break
   const next=rings.splice(k,1)[0].slice()
   if(next[0]!==end)next.reverse()
   for(let j=1;j<next.length;j++)chain.push(next[j])
 }
 loops.push(chain)
}
if(loops.length!==1||loops[0][0]!==loops[0].at(-1)||loops[0].some(n=>!ids.has(n)))throw Error('Incomplete province boundary')
// Bin boundary edges by latitude for the point-in-polygon test.
const rows=new Map(),border=loops[0].map(xy)
for(let i=1;i<border.length;i++){
 const [a,b]=border[i-1],[c,d]=border[i]
 for(let j=Math.min(b,d)>>7;j<=Math.max(b,d)>>7;j++){
   if(!rows.has(j))rows.set(j,[])
   rows.get(j).push([a,b,c,d])
 }
}
function inside(X,Y){
 let yes=false
 for(const [a,b,c,d] of rows.get(Y>>7)||[])
   if((b>Y)!==(d>Y)&&X<a+(Y-b)*(c-a)/(d-b))yes=!yes
 return yes
}
const towns=Object.entries(JSON.parse(readFileSync('src/data/towns.json')))
const townCache=new Map()
function town(X,Y){
 const key=(X>>7)*2048+(Y>>7)
 if(!townCache.has(key)){
   let name='',dist=Infinity
   for(const [n,[u,v]] of towns){
     const d=(X-u)**2+(Y-v)**2
     if(d<dist){dist=d;name=n}
   }
   townCache.set(key,name)
 }
 return townCache.get(key)
}
const groups=new Map()
for(const [street,num,city,zip,X,Y] of locations){
 if(!inside(X,Y))continue
 const village=town(X,Y)
 const key=[street,city,zip,village].join('|')
 if(!groups.has(key))groups.set(key,[street,city,zip,village])
 groups.get(key).push(num,X,Y)
}
function save(name,data){
 const out=gzipSync(JSON.stringify(data))
 console.log(name,out.length)
 writeFileSync('src/assets/'+name+'.gz',out)
}
save('addresses',[...groups.values()])
const indices=new Map(),coords=[],streets=[]
for(const [name,weight,one,path] of ways){
 let way=null
 for(const id of path){
   if(!indices.has(id)){
     const [u,v]=xy(id)
     indices.set(id,inside(u,v)?coords.length/2:-1)
     if(indices.get(id)>=0)coords.push(u,v)
   }
   const i=indices.get(id)
   if(i<0){way=null;continue}
   if(!way)way=[name,weight,one,i]
   else {
     if(way.length===4)streets.push(way)
     way.push(i)
   }
 }
}
console.log('groups, nodes, streets',groups.size,coords.length/2,streets.length)
save('streets',[coords,streets])
