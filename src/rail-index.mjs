// Manual offline import: node src/rail-index.mjs. Does not change map packs.
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
import {writeFileSync} from 'node:fs'
import {nodes,number,readWest} from './osm-reader.mjs'

const coords=new Map(),ways=new Map(),tags=new Map(),routes=[],streets=[]
const stride=4194304,offset=1200000
function point(id){
  const n=coords.get(id)
  if(n===undefined)throw Error('Missing OSM node '+id)
  return [(Math.floor(n/stride)-offset)/10,(n%stride-offset)/10]
}
readWest((id,lon,lat)=>{
  const X=Math.round(75000+(lon-28420000)*.0699),Y=Math.round(75000+(511835000-lat)*.11125)
  coords.set(id,(X+offset)*stride+Y+offset)
  return []
},(t,id,X,Y,refs,relation)=>{
  if(relation){
    if(['train','tram'].includes(t.route)){
      const members=nodes(relation[9]).map(n=>[n,number(relation[10])])
      routes.push({t,members})
    }
  }else if(!refs){
    if(t.railway)tags.set(id,t)
  }else{
    const rail=['rail','tram'].includes(t.railway)
    const road=/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|track|road)(_link)?$/.test(t.highway)
    if(!rail&&!road)return
    const path=nodes(refs)
    if(rail)ways.set(id,{t,path})
    if(road)streets.push([t.highway,t.width,path])
  }
})

// Build services only from ordered relation members. Never join through a
// missing piece outside the extract, even if the rails look close on screen.
const services=[],crossings=[],stops=new Set(),crossByNode=new Map()
for(const [kind,width,path] of streets){
  for(let i=0;i<path.length;i++){
    const n=path[i],type=tags.get(n)?.railway
    if(!['level_crossing','tram_level_crossing'].includes(type))continue
    const [u,v]=point(n),[x,y]=point(path[Math.max(0,i-1)]),[a,b]=point(path[Math.min(path.length-1,i+1)])
    const w=parseFloat(width)||({primary:10,secondary:10,tertiary:9,service:5,track:4})[kind]||7
    if(crossByNode.has(n)||Math.hypot(a-x,b-y)<.1)continue
    const angle=Math.atan2(b-y,a-x),tram=type==='tram_level_crossing'
    // Opposite tracks of the same crossing operate one pair of gates.
    let index=crossings.findIndex(([X,Y,A,,T])=>T===tram&&Math.hypot(u-X,v-Y)<12&&Math.abs(Math.cos(angle-A))>.94)
    if(index<0){
      index=crossings.length
      crossings.push([u,v,+angle.toFixed(5),Math.min(17,w),tram,0])
    }else{
      const c=crossings[index]
      c[5]=Math.max(c[5],Math.hypot(c[0]-u,c[1]-v)/2)
      c[0]=(c[0]+u)/2;c[1]=(c[1]+v)/2
    }
    crossByNode.set(n,index)
  }
}
function service(rel,track){
  if(track.length<2)return
  const {t,members}=rel,tram=t.route==='tram'
  const stopNodes=new Set(members.filter(([n,k])=>!k&&tags.has(n)).map(([n])=>n))
  const line=[],halts=[],gates=[]
  let length=0,last
  for(let i=0;i<track.length;i++){
    const {path,t:meta}=track[i]
    const reverse=i?path.at(-1)===last:track[1].path.includes(path[0])
    const order=reverse?path.slice().reverse():path
    if(i&&order[0]!==last)throw Error('Disconnected '+t.ref)
    const level=meta.tunnel&&meta.tunnel!=='no'||meta.location==='underground'?-1:meta.bridge&&meta.bridge!=='no'?1:0
    for(const n of order){
      const [x,y]=point(n)
      if(line.length){
        const prev=line.at(-1),d=Math.hypot(x-prev[0],y-prev[1])
        if(!d){last=n;continue}
        length+=d
      }
      line.push([x,y,level])
      if(stopNodes.has(n)){
        const name=tags.get(n).name
        if(name&&(!halts.length||length-halts.at(-1)[0]>20)){
          halts.push([+length.toFixed(1),name])
          if(tram)stops.add(name)
        }
      }
      if(crossByNode.has(n))gates.push([+length.toFixed(1),crossByNode.get(n)])
      last=n
    }
  }
  if(length<3000)return
  const name=t.ref||'L'
  services.push({name,tram,line,halts,gates})
}
for(const rel of routes){
  const {t,members}=rel
  if(t.route!=='tram'&&!['IC-01','IC-12','IC-03','IC-04','IC-29','L.66','L-02','K80'].includes(t.ref)
    &&![t.from,t.to].includes('Zeebrugge-Dorp')&&t.to!=='Zottegem')continue
  let track=[]
  for(const [id,k] of members){
    if(k!==1||!ways.has(id))continue
    const w=ways.get(id),prev=track.at(-1)?.path
    if(prev&&![prev[0],prev.at(-1)].some(n=>n===w.path[0]||n===w.path.at(-1))){
      service(rel,track);track=[]
    }
    track.push(w)
  }
  service(rel,track)
}
if(stops.size!==67)throw Error('Check coastal tram stop coverage: '+stops.size)
console.log(services.length,'services,',stops.size,'coastal stops,',new Set(services.flatMap(s=>s.gates.map(g=>g[1]))).size,'active crossings')
writeFileSync('src/data/services.json',JSON.stringify({services,crossings})+'\n')
