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

  async function request(path, opts) {
    opts = opts || {};
    var headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    var token = getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;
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

  async function register(email, password, name) {
    var data = await request('/api/auth/register', { method: 'POST', body: { email: email, password: password, name: name } });
    setSession(data.token, data.user);
    return data.user;
  }
  async function login(email, password) {
    var data = await request('/api/auth/login', { method: 'POST', body: { email: email, password: password } });
    setSession(data.token, data.user);
    return data.user;
  }
  async function logout() {
    try { await request('/api/auth/logout', { method: 'POST' }); } catch (_) {}
    setSession(null, null);
  }
  async function me() {
    if (!getToken()) return null;
    try {
      var data = await request('/api/auth/me');
      setSession(getToken(), data.user);
      return data.user;
    } catch (e) {
      if (e.status === 401) setSession(null, null);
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
    if (role === 'master') return sitePath('owner/dashboard.html');
    if (role === 'owner') return sitePath('owner/dashboard.html');
    return sitePath('user/dashboard.html');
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

  global.W6Auth = {
    apiBase: apiBase, getToken: getToken, getUser: getUser, setSession: setSession,
    isLoggedIn: isLoggedIn, register: register, login: login, logout: logout, me: me,
    getUserData: getUserData, putUserData: putUserData, needsPayment: needsPayment,
    dashboardForRole: dashboardForRole, goAfterLogin: goAfterLogin, goMap: goMap,
    mapUrl: mapUrl, sitePath: sitePath, request: request,
  };
})(typeof window !== 'undefined' ? window : globalThis);

