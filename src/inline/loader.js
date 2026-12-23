
(function(){
"use strict";
const maps={"map/core.json":"@@core@@"},scriptData="@@scripts@@",inspector="",tilesData="";let scripts;
const originalFetch=window.fetch.bind(window),urls=new Map();let inspectPromise,tilesPromise;
async function unpack(data){const raw=atob(data),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));return new Response(stream).text()}
window.__embeddedScriptsReady=unpack(scriptData).then(text=>{scripts=JSON.parse(text)});
const navigationData={streets:'@@asset:streets.gz@@',addresses:'@@asset:addresses.gz@@'}
window.readNavigationData=async key=>JSON.parse(await unpack(navigationData[key]))
window.__embeddedScriptURL=function(path){if(!(path in scripts))throw Error('Missing embedded script: '+path);if(!urls.has(path))urls.set(path,URL.createObjectURL(new Blob([scripts[path]],{type:'text/javascript'})));return urls.get(path)};
window.fetch=async function(input,options){const url=typeof input==='string'?input:input.url;let path;try{path=new URL(url,location.href).pathname;const base=new URL('.',location.href).pathname;if(path.startsWith(base))path=path.slice(base.length);else path=url.replace(/^\.\//,'')}catch(e){path=url.replace(/^\.\//,'')}
if(path in maps)return new Response(await unpack(maps[path]),{status:200,headers:{'Content-Type':'application/json'}});
if(/^map\/tiles\/\d+_\d+\.json$/.test(path)){if(!tilesPromise)tilesPromise=unpack(tilesData).then(JSON.parse);const all=await tilesPromise;if(!(path in all))return new Response('Not found',{status:404});return new Response(JSON.stringify(all[path]),{status:200,headers:{'Content-Type':'application/json'}})}
if(/^map\/inspect\/\d+_\d+\.json$/.test(path)){if(!inspectPromise)inspectPromise=unpack(inspector).then(JSON.parse);const all=await inspectPromise;const ids=all.tiles[path];if(!ids)return new Response('Not found',{status:404});return new Response(JSON.stringify(ids.map(i=>all.records[i])),{status:200,headers:{'Content-Type':'application/json'}})}
return originalFetch(input,options)};
})();
