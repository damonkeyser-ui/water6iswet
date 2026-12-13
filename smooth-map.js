/* water6iswet v4 — seamless Enter (remember + never block) */
(function () {
  var GH_TOKEN_KEY = 'w6iw-gh-token';
  var TRUST_KEY = 'w6_trusted_master';
  var AGE_KEY = 'w6_age_ok';

  function markAgeOk() {
    try {
      localStorage.setItem(AGE_KEY, '1');
      sessionStorage.setItem(AGE_KEY, '1');
      document.documentElement.classList.add('w6-skip-gate');
    } catch (e) {}
  }
  function ageOk() {
    try {
      return localStorage.getItem(AGE_KEY) === '1' || sessionStorage.getItem(AGE_KEY) === '1';
    } catch (e) { return false; }
  }
  function hasGithubToken() {
    try { return (localStorage.getItem(GH_TOKEN_KEY) || '').length > 12; } catch (e) { return false; }
  }
  function isTrustedMaster() {
    try {
      if (localStorage.getItem(TRUST_KEY) === '1') return true;
      if (hasGithubToken()) return true;
      var u = JSON.parse(localStorage.getItem('w6_auth_user') || 'null');
      if (u && u.role === 'master') return true;
    } catch (e) {}
    return false;
  }
  function qs(name) {
    try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; }
  }
  function shouldSkipGate() {
    return ageOk() || isTrustedMaster() || qs('w6open') === '1';
  }

  // CSS first — hide gate before paint when already entered
  var css = document.createElement('style');
  css.id = 'w6-smooth-css';
  css.textContent = [
    'html.w6-skip-gate #age-gate,',
    'html.w6-skip-gate #age-gate:not(.hidden){',
    '  display:none!important;visibility:hidden!important;pointer-events:none!important;opacity:0!important;z-index:-999!important;',
    '}',
    'html.w6-skip-gate #app,html.w6-skip-gate #app.on{',
    '  display:flex!important;opacity:1!important;visibility:visible!important;',
    '}',
    '.leaflet-zoom-anim .leaflet-zoom-animated{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-pan-anim .leaflet-map-pane{transition:transform .45s cubic-bezier(.25,.1,.25,1)!important}',
    'label:has(#event-upcoming-only){display:none!important}',
    '#event-upcoming-only{display:none!important}',
    '#w6-auth-bar{display:inline-flex!important;align-items:center;gap:4px;margin-left:4px;flex-shrink:0;position:relative!important;top:auto!important;right:auto!important;z-index:3002!important}',
    '#w6-profile-btn,#w6-master-pill{display:inline-flex!important;align-items:center;justify-content:center;height:32px;border-radius:999px;border:none;background:var(--card,#0d1612);color:#22c55e;cursor:pointer;text-decoration:none;flex-shrink:0;font-size:0.75rem;font-weight:700;padding:0 0.65rem;font-family:inherit;line-height:1}',
    '#w6-profile-btn{width:32px;min-width:32px;padding:0;border:1px solid #243028}',
    '#w6-profile-btn svg{width:16px;height:16px;display:block;pointer-events:none}',
    '#w6-master-pill{border:1px solid rgba(34,197,94,.35);background:rgba(34,197,94,.12);max-width:72px}',
    '#w6-auth-bar.w6-float{position:fixed!important;top:calc(8px + env(safe-area-inset-top,0px))!important;right:calc(8px + env(safe-area-inset-right,0px))!important;z-index:2147483000!important}'
  ].join('');
  (document.head || document.documentElement).appendChild(css);

  if (shouldSkipGate()) {
    try { document.documentElement.classList.add('w6-skip-gate'); } catch (e) {}
  }

  function hideAgeGate() {
    try {
      document.documentElement.classList.add('w6-skip-gate');
      var gate = document.getElementById('age-gate');
      var app = document.getElementById('app');
      if (gate) {
        gate.classList.add('hidden');
        gate.setAttribute('hidden', '');
        gate.style.setProperty('display', 'none', 'important');
        gate.style.setProperty('visibility', 'hidden', 'important');
      }
      if (app) {
        app.classList.add('on');
        app.style.display = 'flex';
        app.style.opacity = '1';
        app.style.visibility = 'visible';
        app.style.background = '#0b0f0c';
      }
    } catch (e) {}
  }

  function callEnter() {
    try {
      if (typeof window.enterSite === 'function' && !window.enterSite._w6InCall) {
        window.enterSite._w6InCall = true;
        try { window.enterSite(); } finally { window.enterSite._w6InCall = false; }
      } else if (typeof window.__w6start === 'function') {
        window.__w6start();
      } else if (typeof window.__w6revealApp === 'function') {
        window.__w6revealApp();
      }
    } catch (e) {}
  }

  function openMapNow() {
    markAgeOk();
    hideAgeGate();
    window.__w6pendingEnter = true;
    callEnter();
  }

  // Enter button: always allow, always remember
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t) return;
    var btn = (t.id === 'enter-btn') ? t : (t.closest && t.closest('#enter-btn'));
    if (btn) {
      markAgeOk();
      hideAgeGate();
    }
  }, true);

  // Wrap enterSite WITHOUT blocking (no login redirect)
  function wrapEnterSite() {
    var cur = window.enterSite;
    if (typeof cur !== 'function' || cur._w6wrapped) return;
    var orig = cur;
    function wrapped() {
      markAgeOk();
      hideAgeGate();
      return orig.apply(this, arguments);
    }
    wrapped._w6wrapped = true;
    window.enterSite = wrapped;
  }

  var PROFILE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg>';

  function ensureLocalMasterProfile() {
    try {
      if (!isTrustedMaster()) return;
      var u = null;
      try { u = JSON.parse(localStorage.getItem('w6_auth_user') || 'null'); } catch (e) {}
      if (u && u.role === 'master') return;
      localStorage.setItem('w6_auth_user', JSON.stringify({
        id: 'master-device', email: 'master@device', name: 'Master',
        role: 'master', plan: 'pro', subscriptionStatus: 'active'
      }));
      localStorage.setItem(TRUST_KEY, '1');
    } catch (e) {}
  }

  function profileHref() {
    ensureLocalMasterProfile();
    if (isTrustedMaster()) return '/owner/admin.html';
    try {
      var user = JSON.parse(localStorage.getItem('w6_auth_user') || 'null');
      if (user && user.role === 'owner') return '/owner/dashboard.html';
      if (user) return '/user/dashboard.html';
    } catch (e) {}
    return '/user/?next=' + encodeURIComponent('/?w6open=1');
  }

  function injectChrome() {
    try {
      ensureLocalMasterProfile();
      var master = isTrustedMaster();
      var bar = document.getElementById('w6-auth-bar');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'w6-auth-bar';
      }
      var host = document.querySelector('.header .nav') || document.querySelector('header .nav') || document.querySelector('.header');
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
      profile.title = master ? 'Master' : 'Account';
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

  function boot() {
    if (hasGithubToken()) {
      try { localStorage.setItem(TRUST_KEY, '1'); } catch (e) {}
      ensureLocalMasterProfile();
    }

    wrapEnterSite();
    injectChrome();

    // Already entered before (like staying logged in on X) → open map, no gate
    if (shouldSkipGate()) {
      openMapNow();
      setTimeout(openMapNow, 100);
      setTimeout(openMapNow, 400);
      setTimeout(openMapNow, 1000);
    }

    var n = 0;
    setInterval(function () {
      n++;
      wrapEnterSite();
      injectChrome();
      var app = document.getElementById('app');
      if (app && app.classList.contains('on')) markAgeOk();
      if (shouldSkipGate()) {
        hideAgeGate();
        if (n < 25) openMapNow();
      }
    }, 200);
  }

  // Track map interactions (optional)
  window.w6Track = function (storeId, event) {
    try {
      var base = (window.W6_OWNER_API || '').replace(/\/$/, '');
      if (!base) return;
      var id = Number(storeId);
      if (!id || !event) return;
      var body = JSON.stringify({ storeId: id, event: String(event) });
      if (navigator.sendBeacon) navigator.sendBeacon(base + '/api/analytics/track', new Blob([body], { type: 'application/json' }));
      else fetch(base + '/api/analytics/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
