/* water6iswet — responsive map account access */
(function () {
  var css = document.createElement('style');
  css.textContent = [
    '.leaflet-zoom-anim .leaflet-zoom-animated{transition:transform .55s cubic-bezier(.25,.1,.25,1)!important}',
    '.leaflet-pan-anim .leaflet-map-pane{transition:transform .45s cubic-bezier(.25,.1,.25,1)!important}',
    '#w6-auth-bar{display:inline-flex!important;align-items:center;justify-content:flex-end;gap:6px;margin-left:auto;flex-shrink:0;position:relative!important;z-index:3002!important}',
    '#w6-profile-btn,#w6-owner-link,#w6-master-pill{display:inline-flex!important;align-items:center;justify-content:center;height:40px;border-radius:999px;border:1px solid #243028;background:var(--card,#0d1612);color:#22c55e;cursor:pointer;text-decoration:none;flex-shrink:0;font:700 .76rem/1 system-ui,sans-serif;padding:0 .75rem}',
    '#w6-profile-btn{width:40px;min-width:40px;padding:0}',
    '#w6-profile-btn svg,#w6-owner-link svg{width:19px;height:19px;display:block;pointer-events:none}',
    '#w6-owner-link{gap:7px;color:var(--muted,#8fa894)}',
    '#w6-master-pill{height:32px;border-color:rgba(34,197,94,.35);background:rgba(34,197,94,.12);max-width:80px;color:#4ade80}',
    '#w6-auth-bar a:focus-visible{outline:2px solid #4ade80;outline-offset:2px}',
    '@media(max-width:800px){#w6-auth-bar{gap:4px}#w6-profile-btn,#w6-owner-link{height:42px}#w6-profile-btn{width:42px;min-width:42px}#w6-owner-link{width:42px;padding:0}#w6-owner-link span{display:none}#w6-master-pill{display:none!important}.header-right{display:flex;align-items:center;min-width:max-content}}',
    '@media(max-width:380px){.header{gap:.2rem}.nav button{padding-left:.38rem!important;padding-right:.38rem!important;font-size:.78rem!important}.brand{font-size:.9rem!important}#w6-auth-bar{gap:3px}#w6-profile-btn,#w6-owner-link{width:38px;min-width:38px;height:38px}}',
    '#w6-auth-bar.w6-float{position:fixed!important;top:calc(8px + env(safe-area-inset-top,0px))!important;right:calc(8px + env(safe-area-inset-right,0px))!important;z-index:2147483000!important}'
  ].join('');
  (document.head || document.documentElement).appendChild(css);

  var PROFILE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg>';
  var OWNER_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h18"/><path d="m5 10 1 11h12l1-11"/><path d="m3 10 2-6h14l2 6"/><path d="M9 21v-6h6v6"/></svg>';

  function sitePath(route) {
    var prefix = '';
    if (/\.github\.io$/i.test(location.hostname)) {
      var parts = location.pathname.split('/').filter(Boolean);
      if (parts.length) prefix = '/' + parts[0];
    }
    return prefix + '/' + String(route || '').replace(/^\/+/, '');
  }
  function currentUser() {
    try { return window.w6CurrentUser || (window.W6Auth && window.W6Auth.getUser()) || null; }
    catch (error) { return null; }
  }
  function profileHref() {
    return sitePath('user/dashboard.html?view=home');
  }
  function injectChrome() {
    var header = document.querySelector('.header');
    var host = document.querySelector('.header-right') || (header && header.querySelector('.nav')) || header;
    var bar = document.getElementById('w6-auth-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'w6-auth-bar';
    }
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
      profile.setAttribute('aria-label', 'Open profile');
      profile.title = 'Profile';
      bar.appendChild(profile);
    }
    profile.href = profileHref();
    var oldOwnerLink = document.getElementById('w6-owner-link');
    if (oldOwnerLink) oldOwnerLink.remove();
    var oldMasterPill = document.getElementById('w6-master-pill');
    if (oldMasterPill) oldMasterPill.remove();
    var user = currentUser();
    profile.title = user && user.name ? user.name + ' · Profile' : 'Profile';
  }
  function refreshAccountState() {
    if (!window.W6Auth || !window.W6Auth.getToken()) {
      window.w6CurrentUser = null;
      injectChrome();
      return;
    }
    window.W6Auth.me().then(function (user) {
      window.w6CurrentUser = user || null;
      injectChrome();
    }).catch(function () {
      window.w6CurrentUser = null;
      injectChrome();
    });
  }
  function revealIfSkipped() {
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
      try { window.enterSite(); } catch (error) {}
    }
  }
  function boot() {
    injectChrome();
    revealIfSkipped();
    refreshAccountState();
    window.addEventListener('w6-role-ready', refreshAccountState);
  }
  window.w6Track = function (storeId, event) {
    try {
      var base = (window.W6_OWNER_API || '').replace(/\/$/, '');
      var id = Number(storeId);
      if (!base || !id || !event) return;
      var body = JSON.stringify({ storeId: id, event: String(event) });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(base + '/api/analytics/track', new Blob([body], { type: 'application/json' }));
      } else {
        fetch(base + '/api/analytics/track', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true
        }).catch(function () {});
      }
    } catch (error) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
/* Record a signed-in map visit without collecting location or identity in reports. */
(function(){
 function pulse(){
   if(document.hidden||!document.querySelector('#app.on')||!window.W6Auth?.getToken())return;
   W6Auth.request('/api/activity/heartbeat',{method:'POST'}).catch(()=>{});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pulse);else pulse();
 setInterval(pulse,60000);
 document.addEventListener('visibilitychange',pulse);
})();

(function(){
 function observe(){
   const app=document.getElementById('app');if(!app)return;
   new MutationObserver(()=>{if(app.classList.contains('on'))window.dispatchEvent(new Event('w6-activity-open'))}).observe(app,{attributes:true,attributeFilter:['class']});
 }
 window.addEventListener('w6-activity-open',()=>{if(window.W6Auth?.getToken())W6Auth.request('/api/activity/heartbeat',{method:'POST'}).catch(()=>{})});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe);else observe();
})();

// Search summaries contain only a category and result-count bucket.
(function(){
  const input=document.getElementById('search');if(!input)return;
  const allowed=['Dispensary','Private Club','Grow Shop','CBD Shop','Headshop'];
  let timer,last='';
  function queue(){
    clearTimeout(timer);timer=setTimeout(async()=>{
      const query=input.value.trim();
      if(query.length<2){last='';return}
      if(!window.__w6AccessResult?.allowed||!window.W6Auth?.getToken()||typeof getFiltered!=='function')return;
      const chip=document.querySelector('#chips .chip.on')?.dataset.f;
      const selected=document.getElementById('filter-type')?.value;
      const category=allowed.includes(chip)?chip:allowed.includes(selected)?selected:
        chip==='Facilities'||/Facility|Lab|Farm/.test(selected||'')?'Facilities':'All';
      let count;try{count=getFiltered().length}catch{return}
      const bucket=count===0?'zero':count<=5?'few':'many',signature=query+'|'+category+'|'+bucket;
      if(signature===last)return;last=signature;
      try{await W6Auth.request('/api/analytics/search',{method:'POST',body:{category,bucket}})}
      catch{last=''}
    },1200);
  }
  input.addEventListener('input',queue);
  document.getElementById('filter-type')?.addEventListener('change',queue);
  document.getElementById('chips')?.addEventListener('click',queue);
})();
