# Slijpe Streets 1.0

This release moves 0.99v into editable source files. It keeps the original game, offline entry point, map format and script order. The repository root is also the playable GitHub Pages folder.

## First use with GitHub Desktop

1. Commit any work you want to keep. Create a branch such as v1-source.
2. In GitHub Desktop open Repository → Show in Explorer. Use the folder containing index.html, scenery.js and map/.
3. Extract the upgrade ZIP into that folder. Replace the old index.html. If you have existing AGENTS.md instructions or a src folder, merge them deliberately. The full ZIP is for a fresh copy. Use GitHub Desktop for the large map directory.
4. Open index.html to play. No build or server is required for the packaged version.
5. Install Node.js LTS (22 or newer) once from https://nodejs.org/ to build changes. Open this same folder in Codex and ask it to follow AGENTS.md.
6. Review source changes in GitHub Desktop and playtest. Commit the source and rebuilt index.html together. Merge into your Pages branch and push only when satisfied. Keep your existing Pages publishing settings.

## Everyday workflow

Give Codex one scoped task. It can run `node build.mjs` directly. To rebuild manually on Windows, double-click Build-Game.bat. Refresh the browser after the build. If the build fails, fix the reported error before continuing. The build writes to a temporary file before replacing the playable HTML.

`node build.mjs --check` compares the current build to the existing index.html without writing. Use the same Node version for repeatable output. A different compression library can produce a different file even when gameplay is unchanged. No npm dependencies or package installation are needed.

Example request for Codex

> Follow AGENTS.md. Adjust only the bicycle camera zoom at low speed. Preserve the car camera and high-speed behaviour. Rebuild and check the game. Tell me which files changed and what I should verify. Leave Git operations to me.

## Find the relevant source

All paths below are relative to the repository root. Read just the row relevant to the task.

| Area | Start here | Related code or functions |
| --- | --- | --- |
| Menu markup, HUD, controls | src/shell.html and src/styles/ | src/ui/menu.js, controls.js, gauges.js |
| Version text | src/version.txt | Appears in the title and menu |
| Camera and zoom | src/engine/camera.js | driveZoom in src/engine/state.js |
| Main loop, rendering order, driving inputs | src/engine/frame.js | frame and engine57 |
| Map streaming, regional data, worker, monitor | src/engine/stream.js | planV, stageV, sceneryV, finishV, detail, build, tick |
| Active chunks and paths | src/inline/chunks.js | ready40, groundPath70, paintCycle67 |
| Ground tile cache and road drawing | src/engine/tiles.js | render17, roads17 and prepareQ in stream.js |
| Terrain, water, surface effects | src/world/ground.js | terrain.js, terrain-effects.js, trails.js |
| Bridges, tunnels and ramps | src/world/bridges.js | rail19, corridorT, paintT, drawApproachesU and geometryV in stream.js |
| Vehicles and gearbox | src/vehicles/fleet.js | gearbox.js and src/ui/garage.js |
| Handling, contacts and obstacles | src/vehicles/physics.js | contacts.js, src/world/obstacles.js and clearance.js |
| NPC drivers and cyclists | src/vehicles/traffic.js | routeV, roadNet, cycleStep86 and src/world/signals.js |
| Postal scenery and traffic | src/world/post-offices.js | After changing map packs run `node src/index-post-offices.mjs` to refresh the offline office directory before building. Shared storefront placement in restaurants.js. vehicles/post-traffic.js controls courier stops for ordinary traffic vans. |
| Deliveries | src/engine/delivery.js | delivery-route.js selects OSM stops and estimates time with streetGPS.route(goal, origin). vehicles/post-art.js caches van and parcel art. street-life.js keeps the van across streaming. |
| Racing, events, navigation | src/engine/start.js | race52 and the startup calls at the end |
| Pedestrians, sport and parks | src/world/pedestrians.js | animals.js and beach.js |
| Buildings and scenery | scenery.js at root | src/world/buildings.js, parcels.js, industry.js, businesses.js, cemeteries.js |
| Map inspector | src/inline/inspector.js | src/ui/missing-assets.js is the separate Missing Assets Inspector |
| Weather and audio | src/engine/weather.js | src/audio/mixer.js and splash.js |

## How the build works

- src/shell.html contains the page and include markers. The five CSS files and four inline scripts are inserted where the markers appear.
- src/inline/loader.js supplies embedded resources. src/inline/boot.js uses src/modules.json to run the bundled scripts as classic scripts. Preserve shared globals and order. The stream worker serialises selected functions, so check the worker and fallback when changing their dependencies.
- For a new ordinary script, create it under src/ and insert its relative path in src/modules.json before its first consumer. Files outside that list need an explicit include or an external reference.
- Markers such as `/*@data towns*/null` become the original JSON literal from src/data/towns.json. Keep the comment and null together. Binary asset markers become base64. Keep the feature IDs and array ordering intact when modifying data because tables reference each other.
- src/data/core.json is embedded and compressed separately. The large map/ directory stays external. The root scenery.js stays external and is read directly at runtime. Both must remain beside index.html.
- The build checks syntax, included JSON, the manifest and presence of expected external packs. It does not validate game physics, visual rendering or the contents of every map pack.

## Useful playtest locations

Use the map inspector in world metres east and south. Start at Slijpe (7912, 10721). Try the northern Expressweg roundabout (32000, 4995) and southern roundabout (32560, 6940). Approach the tunnel along the main road. Verify driving above and below, cycling bridge clearance and streaming across the 7000 m south boundary. Also check the Leffinge canal, AZ Oostende Damiaan, a race, vehicle switching and touch controls when relevant.

For rollback, restore the matching source and generated HTML from the same commit. A later build will overwrite any changes made only to index.html.
