SLIJPE STREETS   /   0.99b   /   WEST FLANDERS OFFLINE PREVIEW

Extract the entire ZIP. Open index.html in Chrome or Edge on desktop.
Keep map beside index.html. No network connection or installer needed.
Use arrows to drive. Menu > Testing > World Streaming Inspector lets
you select a town and choose Drive here. Slijpe returns you home.
Allow time for local map reads after moving to another town.

The original 15 km square keeps its detailed scenery and races.
Outside it, this is an experimental free drive. Roads, buildings,
paths, fields, waterways and selected sport/play areas use simplified
styles. Some features appear only as inspector data. Expect pauses
when a pack changes, imprecise traffic and bridges, sparse scenery
and possible seams. Coverage near borders is approximate.
A 31 x 31 overview shows availability. To keep memory down, the game
requests local 2 km packs touching a 5 x 5 window of 500 m chunks.
The home map stays available. No Android package is included.

DATA
© OpenStreetMap contributors, ODbL 1.0
https://www.openstreetmap.org/copyright
https://opendatacommons.org/licenses/odbl/1-0/
Belgium source via https://download.geofabrik.de/europe/belgium.html
West.osm.pbf is the province extract (relation 416271, osmium
complete_ways). All source tags on retained objects are preserved.
Cross-border relations can lack members. This archive is for future
development and is not read during gameplay. Geographical databases
in this release are distributed under ODbL 1.0.
map/*.js wraps base64 gzip JSON [pack key, records]. Records contain
ID (negative for nodes), original tags and projected metre coordinates.
Runtime conversion excludes relations, untagged objects and ways over
10 km in either dimension. The home area uses its existing game data.
