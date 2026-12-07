/* water6iswet smooth zoom overlay */
(function () {
  var css = document.createElement('style');
  css.setAttribute('data-w6-smooth', '1');
  css.textContent = [
    '.leaflet-zoom-anim .leaflet-zoom-animated{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-pan-anim .leaflet-map-pane{transition:transform .45s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-proxy{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}'
  ].join('');
  document.head.appendChild(css);

  function patch(map) {
    if (!map || map._w6Smooth) return;
    map._w6Smooth = true;
    try {
      map.options.zoomSnap = 0.25;
      map.options.zoomDelta = 0.5;
      map.options.wheelPxPerZoomLevel = 120;
      map.options.wheelDebounceTime = 20;
      map.options.zoomAnimationThreshold = 6;
      map.options.easeLinearity = 0.08;
      if (map.options.inertiaDeceleration) map.options.inertiaDeceleration = 1400;
      if (map.options.inertiaMaxSpeed) map.options.inertiaMaxSpeed = 4500;
    } catch (e) {}
  }

  var n = 0;
  var t = setInterval(function () {
    n++;
    if (window.map) { patch(window.map); clearInterval(t); }
    if (n > 80) clearInterval(t);
  }, 100);
})();
