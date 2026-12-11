/* water6iswet — smooth zoom + events + analytics + role-aware profile */
(function () {
  var css = document.createElement('style');
  css.setAttribute('data-w6-smooth', '1');
  css.textContent = [
    '.leaflet-zoom-anim .leaflet-zoom-animated{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-pan-anim .leaflet-map-pane{transition:transform .45s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-proxy{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    'label:has(#event-upcoming-only){display:none!important}',
    '#event-upcoming-only{display:none!important}',
    '#w6-profile-btn{display:inline-flex!important;align-items:center;justify-content:center;width:36px;height:36px;min-width:36px;border-radius:999px;border:1px solid #243028;background:#0d1612;color:#22c55e;box-shadow:0 2px 10px rgba(0,0,0,.3);cursor:pointer;text-decoration:none;flex-shrink:0;margin-left:0.35rem;position:relative;z-index:4000}',
    '#w6-profile-btn:hover{background:#121c17;border-color:#22c55e}',
    '#w6-profile-btn svg{width:20px;height:20px;display:block}',
    '#w6-profile-btn.w6-float{position:fixed!important;top:calc(10px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px));z-index:10050!important;margin:0}'
  ].join('');
  document.head.appendChild(css);

  var PROFILE_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M20 21a8 8 0 0 0-16 0"/>' +
    '<circle cx="12" cy="8" r="4"/>' +
    '</svg>';

  function loadScript(src) {
    return new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
  }

  function profileHref() {
    try {
      var user = null;
      if (window.W6Auth && W6Auth.getUser) user = W6Auth.getUser();
      if (!user) {
        try { user = JSON.parse(localStorage.getItem('w6_auth_user') || 'null'); } catch (e) {}
      }
      if (!user) return (window.W6_USER_STUDIO || '/user/');
      if (user.role === 'master') return '/owner/admin.html';
      if (user.role === 'owner') return (window.W6_OWNER_STUDIO || '/owner/') + 'dashboard.html';
      return (window.W6_USER_STUDIO || '/user/') + 'dashboard.html';
    } catch (e) {
      return '/user/';
    }
  }

  function injectProfile() {
    try {
      var href = profileHref();
      var existing = document.getElementById('w6-profile-btn');
      if (existing) {
        existing.href = href;
        existing.title = 'Your account';
        existing.setAttribute('aria-label', 'Your account');
        existing.innerHTML = PROFILE_SVG;
        return;
      }
      var a = document.createElement('a');
      a.id = 'w6-profile-btn';
      a.href = href;
      a.title = 'Your account';
      a.setAttribute('aria-label', 'Your account');
      a.innerHTML = PROFILE_SVG;
      var headerRight =
        document.querySelector('.header-right') ||
        document.querySelector('.header .nav') ||
        document.querySelector('header .header-right') ||
        document.querySelector('.header');
      if (headerRight) headerRight.appendChild(a);
      else {
        a.classList.add('w6-float');
        document.body.appendChild(a);
      }
    } catch (e) {}
  }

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
      window._w6eventUpcomingOnly = true;
      if (typeof renderEvents === 'function') {
        var _re = renderEvents;
        window.renderEvents = function () {
          try {
            hidePastEventsToggle();
            window._w6eventUpcomingOnly = true;
            var cb = document.getElementById('event-upcoming-only');
            if (cb) cb.checked = true;
          } catch (e3) {}
          return _re.apply(this, arguments);
        };
      }
      try { if (typeof updateEventMarkers === 'function') updateEventMarkers(); } catch (e4) {}
      try { if (typeof renderEvents === 'function') renderEvents(); } catch (e5) {}
      hidePastEventsToggle();
    } catch (e) {}
  }

  function apiBase() {
    return (window.W6_OWNER_API || '').replace(/\/$/, '');
  }

  function track(storeId, event, meta) {
    try {
      var base = apiBase();
      if (!base) return;
      var id = Number(storeId);
      if (!id || !event) return;
      var body = JSON.stringify({ storeId: id, event: String(event), meta: meta || undefined });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(base + '/api/analytics/track', new Blob([body], { type: 'application/json' }));
        return;
      }
      fetch(base + '/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body,
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }
  window.w6Track = track;

  function installClickTracking() {
    if (window._w6TrackInstalled) return;
    window._w6TrackInstalled = true;
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (typeof window.onStoreClick === 'function' && !window.onStoreClick._w6Tracked) {
        var orig = window.onStoreClick;
        window.onStoreClick = function (id) {
          track(id, 'pin');
          return orig.apply(this, arguments);
        };
        window.onStoreClick._w6Tracked = true;
      }
      if (typeof onStoreClick === 'function' && !onStoreClick._w6Tracked) {
        var o2 = onStoreClick;
        onStoreClick = function (id) {
          track(id, 'pin');
          return o2.apply(this, arguments);
        };
        onStoreClick._w6Tracked = true;
      }
      if (tries > 80) clearInterval(timer);
    }, 250);

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var a = t.closest('a,button');
      if (!a) return;
      var href = (a.getAttribute('href') || '').toLowerCase();
      var text = (a.textContent || '').toLowerCase();
      var card = a.closest('[data-store-id], .store-card, .shop-card');
      var sid =
        (card && (card.getAttribute('data-store-id') || card.dataset.storeId)) ||
        a.getAttribute('data-store-id');
      if (!sid && window.activeId) sid = window.activeId;
      if (!sid) return;
      if (href.indexOf('google.com/maps') >= 0 || href.indexOf('maps.apple.com') >= 0 || /direction/.test(text)) {
        track(sid, 'directions');
      } else if (href.indexOf('tel:') === 0 || /call|phone/.test(text)) {
        track(sid, 'phone');
      } else if ((href.indexOf('http') === 0 && !/maps/.test(href)) || /website|site/.test(text)) {
        track(sid, 'website');
      }
    }, true);
  }

  async function boot() {
    if (!window.W6_OWNER_API) await loadScript('owner-config.js');
    if (!window.W6Auth) await loadScript('auth-client.js');
    installClickTracking();
    injectProfile();
    if (window.W6Auth && W6Auth.me) {
      try { await W6Auth.me(); injectProfile(); } catch (e) {}
    }
  }

  var n = 0;
  var t = setInterval(function () {
    n++;
    if (window.map) patchMap(window.map);
    injectProfile();
    if (typeof renderEvents === 'function') {
      patchEvents();
      clearInterval(t);
    }
    if (n > 120) clearInterval(t);
  }, 100);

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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { boot(); injectProfile(); });
  } else {
    boot();
  }
  setTimeout(injectProfile, 500);
  setTimeout(injectProfile, 1500);
  setTimeout(injectProfile, 3000);
})();
