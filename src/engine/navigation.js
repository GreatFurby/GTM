// Province-wide street geometry uses OSM node identities, not intersections in screen space.
const streetGPS = (() => {
  const towns = /*@data towns*/null
  const cells = new Map(), major = []
  let coords, ways, addressBook, router
  const key = (i,j) => i * 2048 + j
  const ready = window.readNavigationData('streets').then(([points, streets]) => {
    coords = Int32Array.from(points)
    ways = streets
    for (const w of ways) {
      if (w[1] >= 3) major.push(w)
      let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
      for (let k=3;k<w.length;k++) {
        const i=coords[2*w[k]]>>9, j=coords[2*w[k]+1]>>9
        l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j)
      }
      for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
        const id=key(i,j)
        if(!cells.has(id))cells.set(id,[])
        cells.get(id).push(w)
      }
    }
  })
  function nearby(X,Y,w,h) {
    if(w>11500 || h>11500)return major
    const out=new Set()
    for(let i=(X-w)>>9;i<=((X+w)>>9);i++)
      for(let j=(Y-h)>>9;j<=((Y+h)>>9);j++)
        for(const road of cells.get(key(i,j))||[])out.add(road)
    return out
  }
  function nearest(X,Y,radius,named=false,prefer='') {
    let best=Infinity, result
    for(const w of nearby(X,Y,radius,radius)){
      if(named?!w[0]:!w[1])continue
      const penalty=prefer && normalize(w[0])!==prefer ? 65 : 0
      for(let i=4;i<w.length;i++){
        const from=w[i-1],to=w[i],u=coords[from*2],v=coords[from*2+1]
        const dx=coords[to*2]-u,dy=coords[to*2+1]-v,L=dx*dx+dy*dy
        if(!L)continue
        const t=Math.max(0,Math.min(1,((X-u)*dx+(Y-v)*dy)/L))
        const px=u+dx*t,py=v+dy*t,d=Math.hypot(X-px,Y-py)
        if(d>radius||d+penalty>=best)continue
        best=d+penalty
        result={level:w[1],x:px,y:py,from,to,one:w[2],name:w[0],distance:d}
      }
    }
    return result
  }
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
  function addresses(){
    return addressBook??=window.readNavigationData('addresses').then(groups=>groups.map(group=>({
      group, words:new Set(normalize(group.slice(0,4).join(' ')).split(' '))
    })))
  }
  async function search(query){
    const words=normalize(query).split(' ').filter(Boolean)
    if(!words.length)return []
    const matches=[],seen=new Set()
    for(const {group,words:tokens} of await addresses()){
      const missing=words.filter(w=>!tokens.has(w))
      if(missing.length>1 || (missing.length && !/^\d+[a-z]?$/.test(missing[0])))continue
      const [street,city,zip,village]=group
      const place=[...new Set([village,city].filter(Boolean))].join(' · ')
      // With no house number, pick a representative address near the middle.
      const first=missing.length?4:4+3*Math.floor((group.length-4)/6)
      for(let i=first;i<group.length;i+=3){
        if(missing.length && normalize(group[i])!==missing[0])continue
        const name=street+(missing.length?' '+group[i]:'')+', '+place
        if(!seen.has(name)){
          seen.add(name)
          matches.push({name,street,x:group[i+1],y:group[i+2],zip})
        }
        break
      }
    }
    return matches.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,12)
  }
  // Compact adjacency lists built only on the first GPS request.
  function graph(){
    const n=coords.length/2, head=new Int32Array(n)
    let size=1
    for(const w of ways)if(w[1])size+=(w.length-4)*(w[2]?1:2)
    const level=new Uint8Array(size),next=new Int32Array(size),target=new Int32Array(size),cost=new Float32Array(size)
    let count=0
    function add(i,j,d,k){
      level[count+1]=k
      next[++count]=head[i];head[i]=count;target[count]=j;cost[count]=d
    }
    for(const w of ways)if(w[1])for(let k=4;k<w.length;k++){
      const i=w[k-1],j=w[k]
      const d=Math.hypot(coords[i*2]-coords[j*2],coords[i*2+1]-coords[j*2+1])*[0,2.4,1.55,1.3,1.15,1][w[1]]
      if(w[2]>=0)add(i,j,d,w[1])
      if(w[2]<=0)add(j,i,d,w[1])
    }
    return {level,head,next,target,cost,dist:new Float64Array(n),parent:new Int32Array(n)}
  }
  function route(goal,origin){
    const fromPlayer=!origin
    origin??={x,y}
    const start=nearest(origin.x,origin.y,250)
    if(!start)return
    const points=[[start.x,start.y,start.level]]
    const distance=(i,p)=>Math.hypot(coords[2*i]-p.x,coords[2*i+1]-p.y)
    const direct=start.from===goal.from && start.to===goal.to &&
      (!start.one || start.one*(distance(start.from,goal)-distance(start.from,start))>=0)
    if(!direct){
      const {head,next,target,cost,dist,parent}=router??=graph()
      dist.fill(Infinity)
      const heap=[]
      function push(id,d,prev){
        if(d>=dist[id])return
        dist[id]=d;parent[id]=prev
        const item={id,d,f:d+distance(id,goal)}
        let j=heap.length
        while(j && heap[(j-1)>>1].f>item.f){heap[j]=heap[(j-1)>>1];j=(j-1)>>1}
        heap[j]=item
      }
      if(start.one>=0)push(start.to,distance(start.to,start),-1)
      if(start.one<=0)push(start.from,distance(start.from,start),-1)
      let end=-1
      while(heap.length){
        const {id,d}=heap[0],last=heap.pop()
        if(heap.length){
          let i=0
          while(i*2+1<heap.length){
            let j=2*i+1
            if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++
            if(heap[j].f>=last.f)break
            heap[i]=heap[j];i=j
          }
          heap[i]=last
        }
        if(d!==dist[id])continue
        if((goal.one>=0&&id===goal.from)||(goal.one<=0&&id===goal.to)){end=id;break}
        for(let e=head[id];e;e=next[e])push(target[e],d+cost[e],id)
      }
      if(end<0){
        // A clipped border road or isolated driveway can be closest to
        // the player. Try other nearby access points for delivery GPS only.
        if(fromPlayer&&goal.delivery){
          const tried=new Set([start.from+':'+start.to])
          for(const r of [25,65,110])for(let i=0;i<8;i++){
            const angle=i*Math.PI/4
            const p=nearest(x+r*Math.cos(angle),y+r*Math.sin(angle),r*.6)
            if(!p||p.level>3||Math.hypot(p.x-x,p.y-y)>120)continue
            const key=p.from+':'+p.to
            if(tried.has(key))continue
            tried.add(key)
            const path=route(goal,p)
            if(path?.length)return path
          }
        }
        return
      }
      const path=[]
      for(let i=end;i!==-1;i=parent[i]){
        let level=start.level
        if((goal.taxi||goal.delivery)&&parent[i]>=0){
          for(let e=head[parent[i]];e;e=next[e])if(target[e]===i){level=router.level[e];break}
        }
        path.push([coords[2*i],coords[2*i+1],level])
      }
      points.push(...path.reverse())
    }
    points.push([goal.x,goal.y,goal.level])
    const result=[]
    let X=origin.x,Y=origin.y
    for(const [u,v,level] of points){
      const L=Math.hypot(u-X,v-Y)
      if(L>.001)result.push({level,X,Y,L,c:(u-X)/L,s:(v-Y)/L,a:Math.atan2(v-Y,u-X)})
      X=u;Y=v
    }
    return result
  }
  return {addresses,ready,nearby,nearest,search,normalize,route,towns,get coords(){return coords}}
})()
