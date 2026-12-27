// Run from the repository root. Read only packs around the five airports.
// Geometry © OpenStreetMap contributors, ODbL.
import fs from 'node:fs'
import z from 'node:zlib'
const rows=new Map()
for(const [x,y] of [[9740,5630],[33081,48107],[-5671,17497],[28159,-525],[28930,44404]]){
for(let i=Math.floor((x-2100)/2000);i<=Math.floor((x+2100)/2000);i++)for(let j=Math.floor((y-1900)/2000);j<=Math.floor((y+1900)/2000);j++){
const key=i*4+'_'+j*4,file='map/'+key+'.js'
if(!fs.existsSync(file))continue
for(const [id,t,p] of JSON.parse(z.gunzipSync(Buffer.from(fs.readFileSync(file,'utf8').split('"')[1],'base64')))[1])if(t.aeroway||t.building==='hangar')rows.set(id,[t,p])
}}

const fields=[]
for(const [id,[t,p]] of rows)if(t.aeroway==='aerodrome'){
 const bounds=axis=>{const values=p.map(q=>q[axis]);return (Math.min(...values)+Math.max(...values))/2}
 fields.push({code:t.icao,x:bounds(0),y:bounds(1),p,runways:[],taxi:[],pads:[],stands:[],buildings:[],socks:[]})
}
for(const [id,[t,p]] of rows){
 const d=f=>Math.hypot(f.x-p[0][0],f.y-p[0][1])
 const f=fields.slice().sort((a,b)=>d(a)-d(b))[0]
 if(d(f)>({EBOS:2300,EBKT:1250,EBFN:1900,EBZU:330,EBMO:550})[f.code])continue
 const type=t.aeroway
 if(type==='runway'&&t.ref){
   const points=p.slice()
   for(const [tag,q] of rows.values())if(tag.aeroway==='runway'&&!tag.ref){
     if(String(q.at(-1))===String(points[0]))points.unshift(...q.slice(0,-1))
     if(String(q[0])===String(points.at(-1)))points.push(...q.slice(1))
   }
   if(points[0][0]>points.at(-1)[0])points.reverse()
   f.runways.push({ref:t.ref.replace('-','/'),width:+t.width||45,grass:t.surface==='grass',start:points[0],end:points.at(-1)})
 }else if(type==='apron')f.stands.push(p)
 else if(type==='taxiway')f.taxi.push({p,ref:t.ref||'',w:parseFloat(t.width)||({EBOS:23,EBKT:13,EBFN:17})[f.code]||8})
 else if(type==='windsock')f.socks.push(p[0])
 else if(type==='helipad'&&f.code==='EBFN')f.pads.push(p[0])
 else if(['hangar','terminal','tower'].includes(type)||t.building==='hangar')f.buildings.push({type:type||'hangar',p})
}
for(const f of fields)console.log(f.code,f.runways.length,f.taxi.length,f.stands.length,f.buildings.length)
fs.writeFileSync('src/data/airports.json',JSON.stringify(fields))
