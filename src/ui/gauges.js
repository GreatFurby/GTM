function speedometer(w, h, km) {
  const d = pilot?Math.min(176,Math.max(108,h*.255),w*.31):Math.min(176, h * .24, w * .24),
    radius = d / 2
  g.save()
  g.translate(railTraffic.driver?radius+14:w/2, h - radius - insetBottom)
  g.scale(d / 180, d / 180)
  const dial = pilot ? pilot.max*3.6 : railTraffic.driver ? (railTraffic.driver.r.tram?80:160) : (player.m.bike||player.m.horse) ? 60 : Math.max(100, Math.ceil(player.m.max / 100) * 100)
  const angle = v => Math.PI * (.75 + 1.5 * v / dial)

  function arc(r, a, b, color, width) {
    g.beginPath();
    g.arc(0, 0, r, a, b);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke()
  }
  arc(88, 0, 7, '#cbd7dc', 2)
  g.fillStyle = '#101e27f5';
  g.fill()
  if(pilot){
    const altitude=pilot.alt,blue='#7ce3ff',gold='#ffd07a'
    function band(r,value,start,color){
      arc(r,start,start+2.56,'#384e5c',8)
      arc(r,start,start+2.56*clip24(value,0,1),color,8)
      for(let j=0;j<=10;j++){
        g.save();g.rotate(start+j*.256)
        g.fillStyle=color;g.fillRect(r-13,-1,j%5?5:8,2);g.restore()
      }
    }
    band(78,km/dial,Math.PI+.29,gold)
    band(78,altitude/pilot.ceiling,.29,blue)
    g.textAlign='center';g.textBaseline='middle'
    function reading(value,label,y,color){
      g.fillStyle=color;g.font='bold 14px system-ui';g.fillText(label,0,y-23)
      g.fillStyle='#fff';g.font='bold 34px monospace';g.fillText(value,0,y+3)
    }
    reading(Math.round(km),'KM/H',-23,gold)
    g.fillStyle='#506675';g.fillRect(-51,4,102,2)
    reading(altitude<10?altitude.toFixed(1):Math.round(altitude),'ALT · M',44,blue)
    g.restore();return
  }
  arc(80, angle(0), angle(dial), '#465963', 5)
  if (km > 0) arc(80, angle(0), angle(Math.min(dial, km)), '#ffca67', 5)
  g.textAlign = 'center';
  g.textBaseline = 'middle'
  for (let i = 0; i <= dial; i += dial / 40) {
    const t = angle(i),
      big = i % (dial / 10) === 0
    g.save();
    g.rotate(t);
    g.fillStyle = big ? 'white' : '#96a8b2'
    g.fillRect(big ? 65 : 71, -1, big ? 10 : 4, 2);
    g.restore()
    if (big) {
      g.fillStyle = 'white';
      g.font = 'bold 11px sans-serif';
      g.fillText(i, 51 * Math.cos(t), 51 * Math.sin(t))
    }
  }
  g.save();
  g.rotate(angle(Math.min(dial, km)));
  g.fillStyle = '#ff5447'
  g.beginPath();
  g.moveTo(76, 0);
  g.lineTo(-6, 4);
  g.lineTo(-6, -4);
  g.fill();
  g.restore()
  g.beginPath();
  g.arc(0, 0, 7, 0, 7);
  g.fillStyle = '#ff5447';
  g.fill()
  g.fillStyle = '#fff';
  g.font = 'bold 35px monospace';
  g.fillText(Math.round(km), 0, 38)
  g.fillStyle = '#ffcf79';
  g.font = 'bold 14px sans-serif';
  g.fillText('km/h', 0, 64)
  fuel.gauge()
  g.restore()
}

function mini(w, h, roads) {
  const size = Math.min(196, h * .29, w * .32),
    half = size / 2,
    scale = size / 650
  drivingMap.hud(size);fuel.hud(size)
  g.save()
  g.translate(w - half - insetX, half + insetY)
  g.beginPath();
  g.roundRect(-half, -half, size, size, 15);
  g.fillStyle = '#13222bf5';
  g.fill()
  g.strokeStyle = '#ffffff88';
  g.lineWidth = 2;
  g.stroke();
  g.clip()
  map17(scale);race52.mini(scale)
  fuel.markers(g,u=>(u-x)*scale+half,v=>(v-y)*scale+half,size,size,true)
  if(pilot)flight.mini(scale)
  if(!bench)railTraffic.mini(scale)
  if(player.m.spider)spider.mini(scale)
  g.fillStyle = '#14202b';
  g.fillRect(-half + 6, -half + 6, 21, 21)
  g.fillStyle = 'white';
  g.font = 'bold 14px sans-serif';
  g.fillText('N', -half + 11, -half + 22)
  g.rotate(a)
  g.beginPath();
  g.moveTo(15, 0);
  g.lineTo(-10, -10);
  g.lineTo(-6, 0);
  g.lineTo(-10, 10);
  g.closePath()
  g.strokeStyle = '#101922';
  g.lineWidth = 6;
  g.stroke();
  g.strokeStyle = 'white';
  g.lineWidth = 2.5;
  g.stroke()
  g.fillStyle = '#ff413b';
  g.fill();
  g.restore()
}
