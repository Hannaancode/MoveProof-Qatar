/* MoveProof iPhone PWA: keep app navigation fixed-scale, preserve media viewing. */
'use strict';
(() => {
  function mediaViewerOpen() {
    return !!(document.getElementById('photo-dialog')?.open ||
              document.getElementById('pwa-video-dialog')?.open);
  }
  function preventPageZoom(event) {
    if (mediaViewerOpen()) return;
    if (event.cancelable) event.preventDefault();
  }
  // Safari-specific page pinch gesture. Media dialogs intentionally remain exempt.
  document.addEventListener('gesturestart', preventPageZoom, {passive:false});
  document.addEventListener('gesturechange', preventPageZoom, {passive:false});
})();
