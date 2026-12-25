import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
// Reader for the repository's dense-node OSM extract.
export function number(b) {
  let n = 0, m = 1
  while (b.i < b.length) {
    const v = b[b.i++]
    n += (v & 127) * m
    if (v < 128) return n
    m *= 128
  }
  throw Error('Truncated PBF')
}
function signed(b) {
  const v = number(b)
  return v % 2 ? -(v+1)/2 : v/2
}
function fields(b,visit) {
  b.i=0
  while(b.i<b.length){
    const tag=number(b), kind=tag&7
    if(!kind) visit(tag>>3,number(b))
    else if(kind===2){
      const size=number(b), slice=b.subarray(b.i,b.i+size)
      slice.i=0
      b.i+=size
      visit(tag>>3,slice)
    } else throw Error('Unsupported PBF field')
  }
}
function unpack(b) {
  const f=[]
  fields(b,(k,v)=>f[k]=v)
  return f
}
export function nodes(refs){
  const out=[]
  let n=0
  while(refs.i<refs.length){n+=signed(refs);out.push(n)}
  return out
}
export function readWest(storePoint,record){
  const file=readFileSync('West.osm.pbf')
  for(let offset=0;offset<file.length;){
    const n=file.readUInt32BE(offset)
    const header=unpack(file.subarray(offset+4,offset+4+n))
    offset+=4+n
    const blob=unpack(file.subarray(offset,offset+header[3]))
    offset+=header[3]
    if(header[1].toString()!=='OSMData')continue
    const strings=[]
    fields(inflateSync(blob[3]),(k,group)=>{
      if(k===1)fields(group,(_,s)=>strings.push(s.toString()))
      if(k!==2)return
      fields(group,(kind,obj)=>{
        const f=unpack(obj)
        if(kind===2){
          let id=0,lat=0,lon=0
          while(f[1].i<f[1].length){
            id+=signed(f[1]);lat+=signed(f[8]);lon+=signed(f[9])
            const [X,Y]=storePoint(id,lon,lat)
            if(f[10]&&f[10].i<f[10].length){
              let key=number(f[10])
              if(!key)continue
              const t={}
              while(key){t[strings[key]]=strings[number(f[10])];key=number(f[10])}
              record(t,id,X,Y)
            }
          }
        } else {
          const t={}
          while(f[2]&&f[2].i<f[2].length)t[strings[number(f[2])]]=strings[number(f[3])]
          record(t,f[1],0,0,f[8],kind===4?f:null)
        }
      })
    })
  }
}
