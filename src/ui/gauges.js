function speedometer(w, h, km) {
  const d = Math.min(176, h * .24, w * .24),
    radius = d / 2
  g.save()
  g.translate(railTraffic.driver?radius+14:w/2, h - radius - insetBottom)
  g.scale(d / 180, d / 180)
  const dial = railTraffic.driver ? (railTraffic.driver.r.tram?80:160) : (player.m.bike||player.m.horse) ? 60 : Math.max(100, Math.ceil(player.m.max / 100) * 100)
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
  g.restore()
}

function mini(w, h, roads) {
  const size = Math.min(196, h * .29, w * .32),
    half = size / 2,
    scale = size / 650
  drivingMap.hud(size)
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
