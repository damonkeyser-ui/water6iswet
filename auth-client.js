/* Shared auth + subscription client */
(function (global) {
  var API = (global.W6_OWNER_API || 'https://water6-owner.onrender.com').replace(/\/$/, '');
  var TOKEN_KEY = 'w6_auth_token';
  var USER_KEY = 'w6_auth_user';

  function apiBase() {
    return (global.W6_OWNER_API || API).replace(/\/$/, '');
  }
  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
  }
  function setSession(token, user) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_KEY);
      if (user) {
        localStorage.setItem('w6_user', JSON.stringify({
          email: user.email, name: user.name, plan: user.plan, role: user.role,
          subscriptionStatus: user.subscriptionStatus, subscriptionEndsAt: user.subscriptionEndsAt
        }));
      }
    } catch (_) {}
  }
  function getUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  }
  function isLoggedIn() { return !!getToken() && !!getUser(); }

  function siteBase() {
    try {
      if (/\.github\.io$/i.test(location.hostname)) {
        var parts = location.pathname.split('/').filter(Boolean);
        if (parts.length) return '/' + parts[0];
      }
    } catch (_) {}
    return '';
  }
  function sitePath(path) { return siteBase() + '/' + String(path || '').replace(/^\/+/, ''); }

  function mapUrl() {
    // Always land on map root with flag so smooth-map opens past age gate
    return sitePath('?w6open=1');
  }

  // The server decides whether Turnstile is required. Older servers may lack
  // the configuration endpoint; enforcement always happens on the server.
  var turnstileSettings, turnstileScript;
  var challengeActions = {
    '/api/auth/login': 'login', '/api/auth/register': 'register',
    '/api/account/forgot': 'forgot', '/api/account/resend': 'resend'
  };
  function getTurnstileSettings() {
    if (!turnstileSettings) turnstileSettings = fetch(apiBase() + '/api/security/turnstile', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
    return turnstileSettings;
  }
  function loadTurnstile() {
    if (global.turnstile) return Promise.resolve(global.turnstile);
    if (!turnstileScript) turnstileScript = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = function () { global.turnstile ? resolve(global.turnstile) : reject(Error('Security check unavailable.')); };
      script.onerror = function () { script.remove(); reject(Error('Security check unavailable.')); };
      document.head.appendChild(script);
    }).catch(function (e) { turnstileScript = null; throw e; });
    return turnstileScript;
  }
  async function challengeToken(action) {
    var settings = await getTurnstileSettings();
    if (!settings || !settings.enabled) return '';
    if (!settings.siteKey) throw Error('Security check unavailable.');
    var api = await loadTurnstile();
    return new Promise(function (resolve, reject) {
      var box = document.createElement('div'), widget, timer, finished = false;
      var form = document.activeElement && document.activeElement.closest('form');
      if (form) form.appendChild(box); else document.body.appendChild(box);
      function finish(token) {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        if (widget !== undefined) try { api.remove(widget); } catch (_) {}
        box.remove();
        token ? resolve(token) : reject(Error('Security check failed. Please try again.'));
      }
      timer = setTimeout(function () { finish(''); }, 120000);
      try {
        widget = api.render(box, { sitekey: settings.siteKey, action: action,
          callback: function (token) { finish(token); },
          'error-callback': function () { finish(''); },
          'expired-callback': function () { finish(''); } });
      } catch (_) { finish(''); }
    });
  }

  async function request(path, opts) {
    opts = opts || {};
    var headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    var token = getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;
    if (opts.method === 'POST' && challengeActions[path]) {
      var challenge = await challengeToken(challengeActions[path]);
      if (challenge) headers['X-Turnstile-Token'] = challenge;
    }
    var res = await fetch(apiBase() + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    var data = null;
    try { data = await res.json(); } catch (_) {}
    if (!res.ok) {
      var err = new Error((data && data.error) || res.statusText || 'Request failed');
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  var GUEST_KEY = 'w6_guest_profile_v1', merging = null;
  function guestData() {
    try { var x = JSON.parse(localStorage.getItem(GUEST_KEY) || '{}'); return {saved:Array.isArray(x.saved)?x.saved:[],visited:Array.isArray(x.visited)?x.visited:[],prefs:x.prefs||{}}; }
    catch (_) { return {saved:[],visited:[],prefs:{}}; }
  }
  function saveGuest(data) { localStorage.setItem(GUEST_KEY, JSON.stringify(data)); }
  async function mergeGuest() {
    if (merging) return merging;
    var guest = guestData();
    if (!guest.saved.length && !guest.visited.length) return;
    merging = (async function(){
      var current = await request('/api/user/data');
      function combine(a,b) {
        var map = new Map();
        (Array.isArray(a)?a:[]).concat(b).forEach(function(item){
          var id = item && (item.storeId || item.id);
          if (id != null && !map.has(String(id))) map.set(String(id),item);
        });
        return Array.from(map.values()).slice(-200);
      }
      await request('/api/user/data',{method:'PUT',body:{saved:combine(current.saved,guest.saved),visited:combine(current.visited,guest.visited)}});
      try { localStorage.removeItem(GUEST_KEY); } catch (_) {}
    })().finally(function(){merging=null;});
    return merging;
  }
  async function register(email, password, name) {
    var data = await request('/api/auth/register', { method: 'POST', body: { email: email, password: password, name: name } });
    return data;
  }
  async function login(email, password) {
    var data = await request('/api/auth/login', { method: 'POST', body: { email: email, password: password } });
    setSession(data.token, data.user);
    try { await mergeGuest(); } catch (_) {}
    return data.user;
  }
  async function logout() {
    try { await request('/api/auth/logout', { method: 'POST' }); } catch (_) {}
    setSession(null, null);
  }
  async function me(strict) {
    if (!getToken()) return null;
    try {
      var data = await request('/api/auth/me');
      setSession(getToken(), data.user);
      try { await mergeGuest(); } catch (_) {}
      return data.user;
    } catch (e) {
      if (e.status === 401) { setSession(null, null); return null; }
      if (strict) throw e;
      return null;
    }
  }
  async function getUserData() { return request('/api/user/data'); }
  async function putUserData(payload) { return request('/api/user/data', { method: 'PUT', body: payload }); }

  function needsPayment(user) {
    if (!user) return true;
    if (user.role === 'master') return false;
    if ((user.plan || 'free') === 'free') return false;
    var st = user.subscriptionStatus || 'active';
    if (st === 'active') return false;
    return true; // past_due or expired
  }

  function dashboardForRole(role) {
    return sitePath('user/dashboard.html?view=home');
  }

  function goAfterLogin(user) {
    // Prefer map as home after login; account via profile icon
    try { sessionStorage.setItem('w6_just_logged_in', '1'); } catch (_) {}
    location.href = mapUrl();
  }

  function goMap() {
    try { sessionStorage.setItem('w6_open_map', '1'); } catch (_) {}
    location.href = mapUrl();
  }

  // Visible signed-in activity supports aggregate audience and retention analytics.
  // The server enforces account-level throttling and excludes master accounts.
  var lastHeartbeat=0,heartbeatBusy=false;
  function sendHeartbeat() {
    var user=getUser(),token=getToken(),now=Date.now();
    if(document.hidden||!token||!user||user.role==='master'||heartbeatBusy||now-lastHeartbeat<60000)return;
    lastHeartbeat=now;heartbeatBusy=true;
    request('/api/activity/heartbeat',{method:'POST'}).catch(function(){}).finally(function(){heartbeatBusy=false});
  }
  if(typeof document!=='undefined'){
    document.addEventListener('visibilitychange',sendHeartbeat);
    global.addEventListener('storage',sendHeartbeat);
    global.setInterval(sendHeartbeat,60000);
    sendHeartbeat();
  }

  global.W6Auth = {
    apiBase: apiBase, getToken: getToken, getUser: getUser, setSession: setSession,
    guestData: guestData, saveGuest: saveGuest, mergeGuest: mergeGuest,
    isLoggedIn: isLoggedIn, register: register, login: login, logout: logout, me: me,
    getUserData: getUserData, putUserData: putUserData, needsPayment: needsPayment,
    dashboardForRole: dashboardForRole, goAfterLogin: goAfterLogin, goMap: goMap,
    mapUrl: mapUrl, sitePath: sitePath, request: request,
  };
})(typeof window !== 'undefined' ? window : globalThis);

