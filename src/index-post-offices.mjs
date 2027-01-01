// Run after a West Flanders map update. Only the small office directory is
// written. Geometry, streets and addresses stay in the original map packs.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { runInNewContext } from 'node:vm'

const folder=new URL('../map/',import.meta.url)
const source=readFileSync(new URL('world/post-offices.js',import.meta.url),'utf8')
const matches=runInNewContext('('+source.split('const postOffices=')[0]+')')
const sites=new Map()
for(const file of readdirSync(folder).sort()){
  if(!/^-?\d+_-?\d+\.js$/.test(file))continue
  const payload=readFileSync(new URL(file,folder),'utf8').match(/[a-zA-Z0-9+/=]{15,}/)?.[0]
  if(!payload)throw Error('Missing pack payload in '+file)
  const raw=gunzipSync(Buffer.from(payload,'base64')).toString()
  if(!raw.includes('post_office'))continue
  const [,rows]=JSON.parse(raw)
  for(const [id,t,p] of rows){
    if(!matches(t))continue
    const xs=p.map(q=>q[0]),ys=p.map(q=>q[1])
    sites.set(id,[id,(Math.max(...xs)+Math.min(...xs))/2,(Math.max(...ys)+Math.min(...ys))/2,t.name||'Postkantoor'])
  }
}
const directory=[...sites.values()].sort((a,b)=>a[0]-b[0])
writeFileSync(new URL('data/post-offices.json',import.meta.url),JSON.stringify(directory)+'\n')
console.log(directory.length+' postal sites')
