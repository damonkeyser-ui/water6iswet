/* water6iswet — map polish + profile only (age gate handled in index head) */
(function () {
  var css = document.createElement('style');
  css.textContent = [
    '.leaflet-zoom-anim .leaflet-zoom-animated{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-pan-anim .leaflet-map-pane{transition:transform .45s cubic-bezier(.25,.1,.25,1)!important}',
    '#w6-auth-bar{display:inline-flex!important;align-items:center;gap:4px;margin-left:4px;flex-shrink:0;position:relative!important;top:auto!important;right:auto!important;z-index:3002!important}',
    '#w6-profile-btn,#w6-owner-link,#w6-master-pill{display:inline-flex!important;align-items:center;justify-content:center;height:32px;border-radius:999px;border:none;background:var(--card,#0d1612);color:#22c55e;cursor:pointer;text-decoration:none;flex-shrink:0;font-size:0.75rem;font-weight:700;padding:0 0.65rem;font-family:inherit;line-height:1}',
    '#w6-profile-btn{width:32px;min-width:32px;padding:0;border:1px solid #243028}',
    '#w6-profile-btn svg{width:16px;height:16px;display:block;pointer-events:none}',
    '#w6-owner-link{height:32px;padding:0 .55rem;border:1px solid #243028;color:var(--muted,#8fa894);font-size:.7rem}',
    '#w6-master-pill{border:1px solid rgba(34,197,94,.35);background:rgba(34,197,94,.12);max-width:72px}',
    '#w6-auth-bar.w6-float{position:fixed!important;top:calc(8px + env(safe-area-inset-top,0px))!important;right:calc(8px + env(safe-area-inset-right,0px))!important;z-index:2147483000!important}'
  ].join('');
  (document.head || document.documentElement).appendChild(css);

  var GH_TOKEN_KEY = 'w6iw-gh-token';
  var TRUST_KEY = 'w6_trusted_master';
  var PROFILE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg>';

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
  function ensureMaster() {
    if (!isTrustedMaster()) return;
    try {
      localStorage.setItem(TRUST_KEY, '1');
      var u = JSON.parse(localStorage.getItem('w6_auth_user') || 'null');
      if (!u || u.role !== 'master') {
        localStorage.setItem('w6_auth_user', JSON.stringify({
          id: 'master-device', email: 'master@device', name: 'Master',
          role: 'master', plan: 'pro', subscriptionStatus: 'active'
        }));
      }
    } catch (e) {}
  }
  function sitePath(route) {\n    var prefix = '';\n    if (/\\.github\\.io$/i.test(location.hostname)) { var parts = location.pathname.split('/').filter(Boolean); if (parts.length) prefix = '/' + parts[0]; }\n    return prefix + '/' + String(route || '').replace(/^\\/+/, '');\n  }\n  function profileHref() {
    ensureMaster();
    if (isTrustedMaster()) return sitePath('owner/admin.html');
    try {
      var user = JSON.parse(localStorage.getItem('w6_auth_user') || 'null');
      if (user && user.role === 'owner') return sitePath('owner/dashboard.html');
      if (user) return sitePath('user/dashboard.html');
    } catch (e) {}
    return sitePath('user/?next=') + encodeURIComponent(sitePath(''));
  }
  function injectChrome() {
    try {
      ensureMaster();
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
      var ownerLink = document.getElementById('w6-owner-link');\n      if (!ownerLink) { ownerLink = document.createElement('a'); ownerLink.id = 'w6-owner-link'; ownerLink.textContent = 'Owners'; ownerLink.title = 'Owner sign in and registration'; bar.appendChild(ownerLink); }\n      ownerLink.href = sitePath('owner/');\n      var pill = document.getElementById('w6-master-pill');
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
  function revealIfSkipped() {
    try {
      if (!document.documentElement.classList.contains('w6-skip-gate')) return;
      var gate = document.getElementById('age-gate');
      var app = document.getElementById('app');
      if (gate) {
        gate.classList.add('hidden');
        gate.style.setProperty('display', 'none', 'important');
      }
      if (app) {
        app.classList.add('on');
        app.style.display = 'flex';
        app.style.opacity = '1';
      }
      if (typeof window.enterSite === 'function' && !window.__w6AutoEntered) {
        window.__w6AutoEntered = true;
        try { window.enterSite(); } catch (e) {}
      }
    } catch (e) {}
  }
  function boot() {
    if (hasGithubToken()) {
      try { localStorage.setItem(TRUST_KEY, '1'); } catch (e) {}
      ensureMaster();
    }
    injectChrome();
    revealIfSkipped();
    var n = 0;
    var t = setInterval(function () {
      n++;
      injectChrome();
      revealIfSkipped();
      if (n > 40) clearInterval(t);
    }, 250);
  }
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
