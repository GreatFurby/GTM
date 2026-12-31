// Slijpe Streets • shared scenery rules. The same list runs for every active pack.
// [label, match(tags), builder(feature, tools)]. Return false to skip unsupported geometry.
// tools.decorate(feature, paint) schedules a canvas drawing in world metres.
// Stable feature keys include object type. Geometry is [east,south] in metres.
window.streetSceneryRules=[
 ['Farmyards',t=>t.landuse==='farmyard',(f,h)=>h.farmyard(f)],
 ['Cemeteries',t=>t.landuse==='cemetery'||t.amenity==='grave_yard',(f,h)=>h.cemetery(f)],
 ['Waste baskets',t=>t.amenity==='waste_basket',(f,h)=>h.wasteBasket(f)],
 ['Bicycle parking',t=>t.amenity==='bicycle_parking',(f,h)=>h.bikeParking(f)],
 ['Parking spaces',t=>t.amenity==='parking_space',(f,h)=>h.parkingSpace(f)],
 ['Parking',t=>t.amenity==='parking',(f,h)=>h.parking(f)],
 ['Crossings',t=>t.highway==='crossing'||t.footway==='crossing',(f,h)=>h.crossing(f)],
 ['Signals',t=>t.highway==='traffic_signals'||t.crossing==='traffic_signals',(f,h)=>h.signal(f)],
 ['Playgrounds',t=>t.leisure==='playground',(f,h)=>h.play(f)],
 ['Riding arenas',t=>t.sport==='equestrian',(f,h)=>h.riding(f)],
 ['Pitches',t=>t.leisure==='pitch',(f,h)=>h.pitch(f)],
 ['Restaurants',t=>t.amenity==='restaurant',(f,h)=>h.restaurant(f)],
 ['Stores',t=>t.amenity!=='restaurant'&&!!t.shop&&t.shop!=='vacant'&&t.shop!=='no',(f,h)=>h.store(f)],
 ['Fuel',t=>t.amenity==='fuel',(f,h)=>h.fuel(f)],
 ['Cycleways',t=>t.highway==='cycleway'||t.bicycle==='designated'&&t.highway==='path',(f,h)=>h.cycle(f)],
 ['Industry',t=>t.landuse==='industrial',(f,h)=>h.industry(f)],
 ['Rail lines',t=>['rail','light_rail','tram','narrow_gauge'].includes(t.railway),(f,h)=>h.rail(f)],
 ['Beach',t=>t.natural==='beach'||t.natural==='sand',(f,h)=>h.beach(f)],
 ['Greenery',t=>t.landuse==='village_green'||['park','garden'].includes(t.leisure)||['wood','scrub'].includes(t.natural)||t.landuse==='forest',(f,h)=>h.green(f)]
]
