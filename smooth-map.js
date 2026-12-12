/* water6iswet — master device trust + map auth chrome */
(function () {
  var css = document.createElement('style');
  css.setAttribute('data-w6-smooth', '1');
  css.textContent = [
    '.leaflet-zoom-anim .leaflet-zoom-animated{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-pan-anim .leaflet-map-pane{transition:transform .45s cubic-bezier(.25,.1,.25,1)!important}',
    'label:has(#event-upcoming-only){display:none!important}',
    '#event-upcoming-only{display:none!important}',
    '#w6-profile-btn,#w6-logout-btn{display:inline-flex!important;align-items:center;justify-content:center;height:40px;min-width:40px;border-radius:999px;border:1px solid #243028;background:#0d1612;color:#22c55e;box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer;text-decoration:none;flex-shrink:0;margin-left:0.3rem;z-index:2147483000!important;pointer-events:auto!important;font-size:11px;font-weight:800;padding:0 10px;font-family:system-ui,sans-serif}',
    '#w6-profile-btn{width:40px;padding:0}',
    '#w6-profile-btn svg{width:22px;height:22px;display:block;pointer-events:none}',
    '#w6-logout-btn{color:#8fa894}',
    '#w6-logout-btn:hover{color:#e8f0e9;border-color:#22c55e}',
    '#w6-auth-bar{position:fixed!important;top:calc(10px + env(safe-area-inset-top,0px))!important;right:calc(10px + env(safe-area-inset-right,0px))!important;z-index:2147483000!important;display:flex;align-items:center;gap:6px}',
    '#w6-paywall{position:fixed;inset:0;z-index:2147483640;background:rgba(11,15,12,.92);display:none;align-items:center;justify-content:center;padding:1.25rem;font-family:system-ui,sans-serif}',
    '#w6-paywall.show{display:flex}',
    '#w6-paywall .box{max-width:380px;width:100%;background:#101815;border:1px solid #243028;border-radius:16px;padding:1.25rem;color:#e8f0e9}',
    '#w6-paywall h2{font-size:1.2rem;margin:0 0 .4rem}',
    '#w6-paywall p{color:#8fa894;font-size:.88rem;margin:0 0 1rem;line-height:1.4}',
    '#w6-paywall .btn{display:inline-flex;height:40px;align-items:center;justify-content:center;padding:0 1rem;border-radius:999px;background:#22c55e;color:#052e16;font-weight:800;border:none;cursor:pointer;width:100%;margin-bottom:.45rem}',
    '#w6-paywall .btn.ghost{background:transparent;color:#8fa894;border:1px solid #243028}'
  ].join('');
  document.head.appendChild(css);

  var PROFILE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg>';
  var GH_TOKEN_KEY = 'w6iw-gh-token';
  var TRUST_KEY = 'w6_trusted_master';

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
  function openMapNow() {
    try {
      if (typeof window.enterSite === 'function') window.enterSite();
      else if (typeof window.__w6start === 'function') window.__w6start();
      else if (typeof window.__w6revealApp === 'function') window.__w6revealApp();
    } catch (e) {}
  }
  function profileHref() {
    try {
      ensureLocalMasterProfile();
      var user = (window.W6Auth && W6Auth.getUser && W6Auth.getUser()) || null;
      if (!user) { try { user = JSON.parse(localStorage.getItem('w6_auth_user') || 'null'); } catch (e) {} }
      if (isTrustedMaster() || (user && user.role === 'master')) return '/owner/admin.html';
      if (!user) return '/user/';
      if (user.role === 'owner') return '/owner/dashboard.html';
      return '/user/dashboard.html';
    } catch (e) { return '/user/'; }
  }
  function injectChrome() {
    try {
      ensureLocalMasterProfile();
      var bar = document.getElementById('w6-auth-bar');
      if (!bar) { bar = document.createElement('div'); bar.id = 'w6-auth-bar'; document.body.appendChild(bar); }
      var user = null;
      try {
        if (window.W6Auth && W6Auth.getUser) user = W6Auth.getUser();
        if (!user) user = JSON.parse(localStorage.getItem('w6_auth_user') || 'null');
      } catch (e) {}
      var master = isTrustedMaster() || (user && user.role === 'master');
      var profile = document.getElementById('w6-profile-btn');
      if (!profile) {
        profile = document.createElement('a');
        profile.id = 'w6-profile-btn';
        profile.innerHTML = PROFILE_SVG;
        bar.appendChild(profile);
      }
      profile.href = profileHref();
      profile.title = master ? 'Master' : (user ? 'Account' : 'Log in');
      var logout = document.getElementById('w6-logout-btn');
      if (user || master) {
        if (!logout) {
          logout = document.createElement('button');
          logout.id = 'w6-logout-btn';
          logout.type = 'button';
          logout.textContent = master ? 'Master' : 'Log out';
          bar.appendChild(logout);
          logout.addEventListener('click', async function () {
            if (master) {
              try { if (window.W6Auth) await W6Auth.logout(); } catch (e) {}
              try { localStorage.setItem(TRUST_KEY, '1'); } catch (e2) {}
              ensureLocalMasterProfile();
              injectChrome();
              return;
            }
            try { if (window.W6Auth) await W6Auth.logout(); } catch (e) {}
            location.href = '/user/';
          });
        }
        logout.textContent = master ? 'Master' : 'Log out';
        logout.style.display = 'inline-flex';
      } else if (logout) logout.style.display = 'none';
    } catch (e) {}
  }
  function showPaywall() {
    var el = document.getElementById('w6-paywall');
    if (!el) {
      el = document.createElement('div');
      el.id = 'w6-paywall';
      el.innerHTML = '<div class="box"><h2>Subscription needs attention</h2><p id="w6-pay-msg">Renew to keep access.</p><button class="btn" type="button" id="w6-pay-renew">Try renew / pay</button><button class="btn ghost" type="button" id="w6-pay-account">Account</button><button class="btn ghost" type="button" id="w6-pay-logout">Log out</button></div>';
      document.body.appendChild(el);
      document.getElementById('w6-pay-account').onclick = function () { location.href = '/user/dashboard.html#plan'; };
      document.getElementById('w6-pay-logout').onclick = async function () {
        try { if (window.W6Auth) await W6Auth.logout(); } catch (e) {}
        location.href = '/user/';
      };
      document.getElementById('w6-pay-renew').onclick = async function () {
        try {
          var r = await W6Auth.request('/api/billing/renew', { method: 'POST', body: {} });
          if (r.ok) { el.classList.remove('show'); return; }
          if (r.renewUrl) { location.href = r.renewUrl; return; }
          document.getElementById('w6-pay-msg').textContent = r.message || 'Add PAYMENT_GATEWAY_URL on Render';
        } catch (e) {
          document.getElementById('w6-pay-msg').textContent = e.message || 'Renew failed';
        }
      };
    }
    el.classList.add('show');
  }
  function wrapEnterSite() {
    if (window.__w6EnterWrapped) return;
    var orig = window.enterSite;
    if (typeof orig !== 'function') return;
    window.__w6EnterWrapped = true;
    window.enterSite = function () {
      if (isTrustedMaster()) {
        try { localStorage.setItem(TRUST_KEY, '1'); } catch (e) {}
        ensureLocalMasterProfile();
        return orig.apply(this, arguments);
      }
      var logged = false;
      try {
        logged = !!(window.W6Auth && W6Auth.isLoggedIn && W6Auth.isLoggedIn());
        if (!logged) logged = !!localStorage.getItem('w6_auth_token');
      } catch (e) {}
      if (!logged) {
        try { sessionStorage.setItem('w6_after_login', '/?w6open=1'); } catch (e2) {}
        location.href = '/user/?next=' + encodeURIComponent('/?w6open=1');
        return;
      }
      try {
        var u = JSON.parse(localStorage.getItem('w6_auth_user') || 'null');
        if (u && u.role === 'master') localStorage.setItem(TRUST_KEY, '1');
      } catch (e3) {}
      return orig.apply(this, arguments);
    };
  }
  async function boot() {
    if (!window.W6_OWNER_API) await loadScript('owner-config.js');
    if (!window.W6Auth) await loadScript('auth-client.js');
    if (hasGithubToken()) {
      try { localStorage.setItem(TRUST_KEY, '1'); } catch (e) {}
      ensureLocalMasterProfile();
    }
    injectChrome();
    wrapEnterSite();
    var user = null;
    if (window.W6Auth && W6Auth.me && localStorage.getItem('w6_auth_token')) {
      try { user = await W6Auth.me(); } catch (e) {}
      if (user && user.role === 'master') {
        try { localStorage.setItem(TRUST_KEY, '1'); } catch (e) {}
      }
    }
    injectChrome();
    var shouldOpen = qs('w6open') === '1' || isTrustedMaster();
    try {
      if (sessionStorage.getItem('w6_open_map') === '1') { shouldOpen = true; sessionStorage.removeItem('w6_open_map'); }
      if (sessionStorage.getItem('w6_just_logged_in') === '1') { shouldOpen = true; sessionStorage.removeItem('w6_just_logged_in'); }
    } catch (e) {}
    if (user && window.W6Auth.needsPayment && W6Auth.needsPayment(user) && user.role !== 'master') {
      try {
        var ren = await W6Auth.request('/api/billing/renew', { method: 'POST', body: {} });
        if (!ren.ok) showPaywall();
      } catch (e) { showPaywall(); }
    }
    if (shouldOpen && (isTrustedMaster() || user)) {
      setTimeout(openMapNow, 50);
      setTimeout(openMapNow, 400);
      setTimeout(openMapNow, 1200);
    }
    var n = 0;
    var t = setInterval(function () {
      n++; wrapEnterSite(); injectChrome();
      if (hasGithubToken()) {
        try { localStorage.setItem(TRUST_KEY, '1'); } catch (e) {}
        ensureLocalMasterProfile();
      }
      if (n > 100) clearInterval(t);
    }, 300);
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
      var a = t.closest('a,button'); if (!a) return;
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(); installClickTracking(); });
  else { boot(); installClickTracking(); }
})();
