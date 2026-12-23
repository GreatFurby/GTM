const modules40 = /*@modules*/[];
let base40
async function start40() { await window.__embeddedScriptsReady; await document.getElementById('clubLogo24').decode().catch(()=>{});
  base40 = await json40('map/core.json')
  // Classic scripts share the v0.30 simulation state. Fetch concurrently, execute in manifest order.
  await Promise.all(modules40.map(src => new Promise((resolve, reject) => {
    const tag = document.createElement('script')
    tag.async = false;
    tag.src = window.__embeddedScriptURL(src);
    tag.onload = resolve;
    tag.onerror = () => reject(Error(src))
    document.head.append(tag)
  })))
}
start40().catch(e => {
  document.getElementById('load40').textContent = 'Loading failed. Check the server and reload. ' + e.message
})
