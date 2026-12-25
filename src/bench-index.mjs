// Offline import from West.osm.pbf. © OpenStreetMap contributors (ODbL).
import {readWest,nodes} from './osm-reader.mjs'
import {writeFileSync} from 'node:fs'
const points=new Map(), seats=[], compass='N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ')
const stride=4194304,offset=1200000
readWest((id,lon,lat)=>{
  const x=Math.round(75000+(lon-28420000)*.0699),y=Math.round(75000+(511835000-lat)*.11125)
  points.set(id,(x+offset)*stride+y+offset)
  return [x/10,y/10]
},(t,id,x,y,refs,relation)=>{
  if(t.amenity!=='bench'||relation)return
  let heading=null
  if(refs){
    const p=nodes(refs).map(n=>points.get(n)).filter(Number.isFinite)
    if(!p.length)return
    const a=p[0],b=p.at(-1)
    x=((Math.floor(a/stride)+Math.floor(b/stride))/2-offset)/10
    y=((a%stride+b%stride)/2-offset)/10
    heading=Math.atan2(b%stride-a%stride,Math.floor(b/stride)-Math.floor(a/stride))+Math.PI/2
  }
  const i=compass.indexOf(t.direction?.toUpperCase())
  if(i>=0||Number.isFinite(+t.direction))heading=((i>=0?i*22.5:+t.direction)-90)*Math.PI/180
  seats.push([x,y,heading===null?null:Math.round(heading*100)/100,t.backrest==='no'?0:1])
})
console.log(seats.length,'benches',seats.filter(s=>s[2]!==null).length,'oriented',seats.sort((a,b)=>Math.hypot(a[0]-7912,a[1]-10721)-Math.hypot(b[0]-7912,b[1]-10721)).slice(0,3))
writeFileSync('src/data/benches.json',JSON.stringify(seats))
