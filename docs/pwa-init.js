/* Register offline shell caching only on secure website origins (and localhost). */
'use strict';
if('serviceWorker' in navigator && window.isSecureContext){
  // An older worker can continue serving stale pages after a new release.
  // Once the new worker takes control, refresh only on the main screen so
  // we do not interrupt an active inspection or discard unsent UI input.
  let refreshedForController=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(refreshedForController)return;
    if(typeof data!=='undefined'&&data.page!=='dashboard')return;
    refreshedForController=true;
    window.location.reload();
  });
  addEventListener('load',()=>{
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>reg.update()).catch(e=>console.warn('Offline mode unavailable',e));
  });
}
// Prompting is not necessary for this small local prototype; storage is best effort.
