# Slijpe Streets

Vanilla JavaScript driving sandbox for desktop and Android browsers. This checkout is the source of truth. Work locally on the current GitHub Desktop branch. Check git status first and keep unrelated edits intact. Leave commits, pushes and publishing to the owner unless explicitly requested.

## Keep context small

- Start with the relevant entry in SOURCE-GUIDE.md. Search specific functions in src/engine, src/vehicles, src/world, src/ui, src/audio or src/inline. Use short excerpts.
- Skip index.html, map/, src/data/ and src/assets/ in normal searches and reviews. These contain generated output or large data. For geography issues use only relevant packs and print concise counts or tags.
- Prefer a focused diff. Avoid unrelated rewrites. Keep reports brief and state what remains untested.

## Build and compatibility

- Edit src/ or the external scenery.js. Never hand-edit index.html. Run node build.mjs after changes, then node build.mjs --check. Include the rebuilt index.html in the working tree for GitHub Pages.
- No npm install. Use Node.js 22+ for building. No server, npm runtime, CDN or new online dependency. Preserve file:// play and GitHub Pages subpaths.
- Classic scripts share globals. Keep src/modules.json in execution order. New bundled scripts must be listed there. Keep inline code in src/inline. Change the release number in src/version.txt.
- Preserve the 31 by 31 regional window, 500 m chunks, streaming worker and fallback, map pack format, road elevation separation and offline controls. Never regenerate map packs as a side effect of a feature.
- Verify affected gameplay and browser errors when possible. A build check alone does not establish gameplay correctness.
