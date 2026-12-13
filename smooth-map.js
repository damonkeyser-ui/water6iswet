/* water6iswet — age gate once per visit; master trust; header profile */
(function () {
  var css = document.createElement('style');
  css.setAttribute('data-w6-smooth', '1');
  css.textContent = [
    '.leaflet-zoom-anim .leaflet-zoom-animated{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-pan-anim .leaflet-map-pane{transition:transform .45s cubic-bezier(.25,.1,.25,1)!important}',
    'label:has(#event-upcoming-only){display:none!important}',
    '#event-upcoming-only{display:none!important}',
    '#w6-auth-bar{display:inline-flex!important;align-items:center;gap:4px;margin-left:4px;flex-shrink:0;position:relative!important;top:auto!important;right:auto!important;z-index:3002!important}',
    '#w6-profile-btn,#w6-master-pill{display:inline-flex!important;align-items:center;justify-content:center;height:32px;border-radius:999px;border:none;background:var(--card,#0d1612);color:#22c55e;cursor:pointer;text-decoration:none;flex-shrink:0;font-size:0.75rem;font-weight:700;padding:0 0.65rem;font-family:inherit;line-height:1;box-shadow:none}',
    '#w6-profile-btn{width:32px;min-width:32px;padding:0;border:1px solid #243028}',
    '#w6-profile-btn svg{width:16px;height:16px;display:block;pointer-events:none}',
    '#w6-master-pill{color:#22c55e;border:1px solid rgba(34,197,94,.35);background:rgba(34,197,94,.12);max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.header .nav #w6-auth-bar{margin-left:2px}',
    '@media (max-width:800px){',
    '  #w6-profile-btn,#w6-master-pill{height:30px;font-size:0.7rem}',
    '  #w6-profile-btn{width:30px;min-width:30px}',
    '  #w6-master-pill{padding:0 0.5rem;max-width:64px}',
    '}',
    '#w6-auth-bar.w6-float{position:fixed!important;top:calc(8px + env(safe-area-inset-top,0px))!important;right:calc(8px + env(safe-area-inset-right,0px))!important;z-index:2147483000!important}',
    'html.w6-skip-gate #age-gate{display:none!important;visibility:hidden!important}',
    'html.w6-skip-gate #app{display:flex!important;opacity:1!important}'
  ].join('');
  document.head.appendChild(css);

  var PROFILE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg>';
  var GH_TOKEN_KEY = 'w6iw-gh-token';
  var TRUST_KEY = 'w6_trusted_master';
  var AGE_KEY = 'w6_age_ok'; // session only — clears when you leave the site/tab

  function loadScript(src) {
    return new Promise(function (resolve) {
      if (document.querySelector('script[src="' + src + '"]')) return resolve(true);
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
  }
  function qs(name) {
    try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; }
  }
  function hasGithubToken() {
    try { return (localStorage.getItem(GH_TOKEN_KEY) || '').length > 12; } catch (e) { return false; }
  }
  function isTrustedMaster() {
    try {
      if (localStorage.getItem(TRUST_KEY) === '1') return true;
      if (hasGithubToken()) return true;
      var u = null;
      try { u = JSON.parse(localStorage.getItem('w6_auth_user') || 'null'); } catch (e) {}
      if (u && u.role === 'master' && localStorage.getItem('w6_auth_token')) return true;
    } catch (e) {}
    return false;
  }
  function ageOk() {
    try { return sessionStorage.getItem(AGE_KEY) === '1'; } catch (e) { return false; }
  }
  function markAgeOk() {
    try { sessionStorage.setItem(AGE_KEY, '1'); } catch (e) {}
  }
  function ensureLocalMasterProfile() {
    try {
      if (!isTrustedMaster()) return;
      var u = null;
      try { u = JSON.parse(localStorage.getItem('w6_auth_user') || 'null'); } catch (e) {}
      if (u && u.role === 'master') return;
      if (!localStorage.getItem('w6_auth_token')) {
        localStorage.setItem('w6_auth_user', JSON.stringify({
          id: 'master-device', email: 'master@device', name: 'Master',
          role: 'master', plan: 'pro', subscriptionStatus: 'active'
        }));
      }
      localStorage.setItem(TRUST_KEY, '1');
    } catch (e) {}
  }
  function hideAgeGate() {
    try {
      document.documentElement.classList.add('w6-skip-gate');
      var gate = document.getElementById('age-gate');
      var app = document.getElementById('app');
      if (gate) {
        gate.classList.add('hidden');
        gate.style.display = 'none';
        gate.style.visibility = 'hidden';
      }
      if (app) {
        app.classList.add('on');
        app.style.display = 'flex';
        app.style.opacity = '1';
        app.style.background = '#0b0f0c';
      }
    } catch (e) {}
  }
  function openMapNow() {
    markAgeOk();
    hideAgeGate();
    try {
      window.__w6pendingEnter = true;
      if (typeof window.enterSite === 'function') window.enterSite();
      else if (typeof window.__w6start === 'function') window.__w6start();
      else if (typeof window.__w6revealApp === 'function') window.__w6revealApp();
    } catch (e) {}
  }
  // Skip Enter screen if already pressed this visit, or master, or map return link
  function shouldAutoEnter() {
    if (ageOk()) return true;
    if (isTrustedMaster()) return true;
    if (qs('w6open') === '1') return true;
    try {
      if (sessionStorage.getItem('w6_open_map') === '1') return true;
      if (sessionStorage.getItem('w6_just_logged_in') === '1') return true;
    } catch (e) {}
    return false;
  }
  function profileHref() {
    try {
      ensureLocalMasterProfile();
      var user = (window.W6Auth && W6Auth.getUser && W6Auth.getUser()) || null;
      if (!user) { try { user = JSON.parse(localStorage.getItem('w6_auth_user') || 'null'); } catch (e) {} }
      if (isTrustedMaster() || (user && user.role === 'master')) return '/owner/admin.html';
      if (!user) return '/user/?next=' + encodeURIComponent('/?w6open=1');
      if (user.role === 'owner') return '/owner/dashboard.html';
      return '/user/dashboard.html';
    } catch (e) { return '/user/?next=' + encodeURIComponent('/?w6open=1'); }
  }
  function findNavHost() {
    return document.querySelector('.header .nav') || document.querySelector('header .nav') || document.querySelector('.header-right') || document.querySelector('.header') || null;
  }
  function injectChrome() {
    try {
      ensureLocalMasterProfile();
      var user = null;
      try {
        if (window.W6Auth && W6Auth.getUser) user = W6Auth.getUser();
        if (!user) user = JSON.parse(localStorage.getItem('w6_auth_user') || 'null');
      } catch (e) {}
      var master = isTrustedMaster() || (user && user.role === 'master');
      var bar = document.getElementById('w6-auth-bar');
      if (!bar) { bar = document.createElement('div'); bar.id = 'w6-auth-bar'; }
      var host = findNavHost();
      if (host) {
        bar.classList.remove('w6-float');
        if (bar.parentElement !== host) host.appendChild(bar);
      } else {
        bar.classList.add('w6-float');
        if (bar.parentElement !== document.body) document.body.appendChild(bar);
      }
      var profile = document.getElementById('w6-profile-btn');
      if (!profile) {
        profile = document.createElement('a');
        profile.id = 'w6-profile-btn';
        profile.innerHTML = PROFILE_SVG;
        bar.appendChild(profile);
      }
      profile.href = profileHref();
      profile.title = master ? 'Master account' : (user ? 'Your account' : 'Log in');
      var pill = document.getElementById('w6-master-pill');
      if (master) {
        if (!pill) {
          pill = document.createElement('span');
          pill.id = 'w6-master-pill';
          pill.textContent = 'Master';
          bar.appendChild(pill);
        }
        pill.style.display = 'inline-flex';
      } else if (pill) pill.style.display = 'none';
    } catch (e) {}
  }
  function wrapEnterSite() {
    if (window.__w6EnterWrapped) return;
    var orig = window.enterSite;
    if (typeof orig !== 'function') return;
    window.__w6EnterWrapped = true;
    window.enterSite = function () {
      // First press of Enter this visit — remember until tab closes
      markAgeOk();
      hideAgeGate();

      if (isTrustedMaster()) {
        try { localStorage.setItem(TRUST_KEY, '1'); } catch (e) {}
        ensureLocalMasterProfile();
        return orig.apply(this, arguments);
      }

      // Optional login for non-master (only if you still want gate)
      // With age already OK, allow map without forcing login every time in-session
      var logged = false;
      try {
        logged = !!(window.W6Auth && W6Auth.isLoggedIn && W6Auth.isLoggedIn());
        if (!logged) logged = !!localStorage.getItem('w6_auth_token');
      } catch (e) {}

      // Master-only login force disabled for in-session browse after Enter
      // (login still available via profile icon)
      try {
        var u = JSON.parse(localStorage.getItem('w6_auth_user') || 'null');
        if (u && u.role === 'master') localStorage.setItem(TRUST_KEY, '1');
      } catch (e3) {}

      return orig.apply(this, arguments);
    };
  }
  async function boot() {
    if (shouldAutoEnter()) {
      markAgeOk();
      hideAgeGate();
      try {
        sessionStorage.removeItem('w6_open_map');
        sessionStorage.removeItem('w6_just_logged_in');
      } catch (e) {}
    }

    if (!window.W6_OWNER_API) await loadScript('owner-config.js');
    if (!window.W6Auth) await loadScript('auth-client.js');

    if (hasGithubToken()) {
      try { localStorage.setItem(TRUST_KEY, '1'); } catch (e) {}
      ensureLocalMasterProfile();
    }

    injectChrome();
    wrapEnterSite();

    if (window.W6Auth && W6Auth.me && localStorage.getItem('w6_auth_token')) {
      try {
        var user = await W6Auth.me();
        if (user && user.role === 'master') {
          try { localStorage.setItem(TRUST_KEY, '1'); } catch (e) {}
        }
      } catch (e) {}
    }
    injectChrome();

    // Already entered this visit, or master, or returning from dashboard → open map
    if (shouldAutoEnter()) {
      openMapNow();
      setTimeout(openMapNow, 120);
      setTimeout(openMapNow, 500);
      setTimeout(openMapNow, 1200);
    }

    var n = 0;
    var t = setInterval(function () {
      n++;
      wrapEnterSite();
      injectChrome();
      if (shouldAutoEnter()) {
        hideAgeGate();
        if (n < 15) openMapNow();
      }
      if (n > 50) clearInterval(t);
    }, 200);
  }
  function apiBase() { return (window.W6_OWNER_API || '').replace(/\/$/, ''); }
  function track(storeId, event) {
    try {
      var base = apiBase(); if (!base) return;
      var id = Number(storeId); if (!id || !event) return;
      var body = JSON.stringify({ storeId: id, event: String(event) });
      if (navigator.sendBeacon) navigator.sendBeacon(base + '/api/analytics/track', new Blob([body], { type: 'application/json' }));
      else fetch(base + '/api/analytics/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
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
        window.onStoreClick = function (id) { track(id, 'pin'); return orig.apply(this, arguments); };
        window.onStoreClick._w6Tracked = true;
      }
      if (tries > 80) clearInterval(timer);
    }, 250);
    document.addEventListener('click', function (ev) {
      var t = ev.target; if (!t || !t.closest) return;
      var a = t.closest('a,button');
      if (a && (a.id === 'enter-btn' || /i am 18/i.test(a.textContent || ''))) markAgeOk();
      if (!a) return;
      var href = (a.getAttribute('href') || '').toLowerCase();
      var text = (a.textContent || '').toLowerCase();
      var card = a.closest('[data-store-id], .store-card, .shop-card');
      var sid = (card && (card.getAttribute('data-store-id') || card.dataset.storeId)) || a.getAttribute('data-store-id');
      if (!sid && window.activeId) sid = window.activeId;
      if (!sid) return;
      if (href.indexOf('google.com/maps') >= 0 || href.indexOf('maps.apple.com') >= 0 || /direction/.test(text)) track(sid, 'directions');
      else if (href.indexOf('tel:') === 0 || /call|phone/.test(text)) track(sid, 'phone');
      else if ((href.indexOf('http') === 0 && !/maps/.test(href)) || /website|site/.test(text)) track(sid, 'website');
    }, true);
  }

  // Early: if already entered this visit, hide gate before paint
  if (ageOk() || isTrustedMaster() || qs('w6open') === '1') hideAgeGate();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { boot(); installClickTracking(); });
  } else {
    boot();
    installClickTracking();
  }
})();
