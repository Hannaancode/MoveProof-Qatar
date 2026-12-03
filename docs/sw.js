/* Cache app code and icons, never users' inspection data or recorded videos. */
'use strict';
const CACHE='moveproof-ios-shell-2026-12-03-v40-inspection-room-folders';
const SHELL=['./','./index.html','./styles.css?v=mp-20261203-inspection-room-folders-v40','./app.js?v=mp-20261203-inspection-room-folders-v40','./pwa-media.js','./zoom-controls.js?v=mp-20261201-accessibility-v30','./pwa-init.js?v=mp-20261203-fresh-root-v35','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png'];
self.addEventListener('install',event=>{
  // Reload the app shell from the server, not from an older Safari HTTP cache.
  const fresh=SHELL.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}));
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(fresh)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(Promise.all([caches.keys().then(names=>Promise.all(names.filter(name=>name.startsWith('moveproof-ios-shell-')&&name!==CACHE).map(name=>caches.delete(name)))),self.clients.claim()]));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  if(req.mode==='navigate'){
    // Plain /MoveProof-Qatar/ and /MoveProof-Qatar/?refresh=... must use
    // the same fresh HTML. The query string must not determine the app version.
    event.respondWith(fetch(new Request(req,{cache:'reload'})).then(async response=>{
      if(response.ok){
        // Update the offline fallback without delaying or breaking the live page
        // if Cache Storage is full or temporarily unavailable.
        try{await (await caches.open(CACHE)).put('./index.html',response.clone())}catch(err){}
      }
      return response;
    }).catch(()=>caches.match('./index.html')).then(response=>response||Response.error()));
    return;
  }
  event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{
    if(response.ok){const copy=response.clone();void caches.open(CACHE).then(cache=>cache.put(req,copy))}
    return response;
  })).then(response=>response||Response.error()));
});
