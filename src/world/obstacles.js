const blocks24 = new Map(),
  fixed24 = new Map()

function registerBlock40(p) {
  let l = Infinity,
    r = -Infinity,
    t = Infinity,
    b = -Infinity
  for (const [u, v] of p) {
    l = Math.min(u, l);
    r = Math.max(u, r);
    t = Math.min(v, t);
    b = Math.max(v, b)
  }
  p.box24 = {
    l,
    r,
    t,
    b
  }
  for (let i = (l - 11) >> 6; i <= (r + 11) >> 6; i++)
    for (let j = (t - 11) >> 6; j <= (b + 11) >> 6; j++) put24(blocks24, i * 512 + j, p)
}
for (const q of props24) {
  const [u, v] = q[0]
  for (let i = (u - 11) >> 6; i <= (u + 11) >> 6; i++)
    for (let j = (v - 11) >> 6; j <= (v + 11) >> 6; j++) put24(fixed24, i * 512 + j, q)
}

function obstacle24(o, props = false, skipSoft = false) {
  if(solidHit66(o))return true
  const key = (o.x >> 6) * 512 + (o.y >> 6)
  if (wall24(o, blocks24.get(key) || [])) return true
  if(props && !skipSoft && shrubsNear69(o.x,o.y,o.L/2+3).some(q=>!debris.has(q)&&overlap24(o,{x:q[0][0],y:q[0][1],a:0,L:q[1]*1.45,B:q[1]*1.45})))return true
  if (props)
    for (const obj of fixed24.get(key) || []) {
      const [
        [X, Y], r
      ] = obj
      if ((!skipSoft||r) && !debris.has(obj) && overlap24(o, {
          x: X,
          y: Y,
          a: 0,
          L: r ? .9 : .48,
          B: r ? .9 : .48
        })) return true
    }
  return false
}

// OSM directed node graph. Road classes 1 local, 2 rural, 3 connector,
// 4 arterial, 5 motorway. Defaults 20 living, 30 residential, 50 local,
// 70 primary/secondary, 90 trunk, 120 motorway. Assume one lane per
// direction unless mapped or motorway. No turn relation data in extract.
