/* water6iswet — smooth zoom + upcoming-only events */
(function () {
  /* --- Smooth zoom CSS --- */
  var css = document.createElement('style');
  css.setAttribute('data-w6-smooth', '1');
  css.textContent = [
    '.leaflet-zoom-anim .leaflet-zoom-animated{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-pan-anim .leaflet-map-pane{transition:transform .45s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-proxy{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    'label:has(#event-upcoming-only){display:none!important}',
    '#event-upcoming-only{display:none!important}'
  ].join('');
  document.head.appendChild(css);

  function patchMap(map) {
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

  function hidePastEventsToggle() {
    try {
      var cb = document.getElementById('event-upcoming-only');
      if (cb) {
        cb.checked = true;
        var lab = cb.closest('label');
        if (lab) lab.style.display = 'none';
        cb.style.display = 'none';
      }
    } catch (e) {}
  }

  function patchEvents() {
    try {
      // Force upcoming-only forever
      window._w6eventUpcomingOnly = true;

      if (typeof liveEvents === 'function' && typeof renderEvents === 'function') {
        var _origRender = renderEvents;
        window.renderEvents = function () {
          try {
            window._w6eventUpcomingOnly = true;
            var cb = document.getElementById('event-upcoming-only');
            if (cb) cb.checked = true;
          } catch (e1) {}
          // Prefer filtering via liveEvents if the page exposes it
          return _origRender.apply(this, arguments);
        };

        // Stronger: replace renderEvents body behavior by wrapping after load
        var _re = window.renderEvents;
        window.renderEvents = function () {
          try {
            hidePastEventsToggle();
            window._w6eventUpcomingOnly = true;
            var sel = document.getElementById('event-country-sel');
            var eventCountry = (sel && sel.value) || 'all';
            if (typeof window.eventCountry !== 'undefined' && sel) {
              try { eventCountry = window.eventCountry || sel.value || 'all'; } catch (e2) {}
            }
            // Call original — it respects _w6eventUpcomingOnly / checkbox
            var cb = document.getElementById('event-upcoming-only');
            if (cb) { cb.checked = true; }
          } catch (e3) {}
          return _re.apply(this, arguments);
        };
      }

      // If original renderEvents ignores flag when checkbox missing, monkey-patch live list path
      if (typeof liveEvents === 'function' && typeof updateEventMarkers === 'function') {
        try { updateEventMarkers(); } catch (e4) {}
      }
      if (typeof renderEvents === 'function') {
        try { renderEvents(); } catch (e5) {}
      }
      hidePastEventsToggle();
    } catch (e) {}
  }

  var n = 0;
  var t = setInterval(function () {
    n++;
    if (window.map) patchMap(window.map);
    if (typeof renderEvents === 'function') {
      patchEvents();
      clearInterval(t);
    }
    if (n > 100) clearInterval(t);
  }, 100);

  // Also re-run when user opens Events tab
  document.addEventListener('click', function (ev) {
    var el = ev.target;
    if (!el) return;
    var tab = el.closest && el.closest('[data-view="events"], #nav-events, .nav-events');
    if (tab || (el.textContent && /events/i.test(el.textContent) && el.closest('nav, .tabs, .bottom-nav, header'))) {
      setTimeout(function () {
        hidePastEventsToggle();
        try {
          window._w6eventUpcomingOnly = true;
          var cb = document.getElementById('event-upcoming-only');
          if (cb) cb.checked = true;
          if (typeof renderEvents === 'function') renderEvents();
          if (typeof updateEventMarkers === 'function') updateEventMarkers();
        } catch (e) {}
      }, 50);
    }
  }, true);
})();
