/* Instant account navigation. Keep the map alive underneath the account view. */
(function () {
  'use strict';
  var script = document.currentScript;
  if (!script) return;
  var base = new URL('../', script.src).href, mode = script.dataset.w6Navigation;
  var rt = window.__w6SoftRuntime = window.__w6SoftRuntime || {
    cache:new Map(), scripts:new Map(), styles:new Map(), previous:[], serial:0
  };
  var mount = null, mapUrl = location.href, dashboardStyles = [], readyListener = null;
  function setDashboardStyles(active) {
    dashboardStyles.forEach(function (el) { el.media = active ? 'all' : 'not all'; });
  }
  if (!document.getElementById('w6-no-page-transition')) {
    var css = document.createElement('style');
    css.id = 'w6-no-page-transition';
    css.textContent = '@view-transition{navigation:none}::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}';
    document.head.append(css);
  }
  if (mode === 'map' && !document.querySelector('base')) {
    var tag = document.createElement('base'); tag.href = base; document.head.prepend(tag);
  }
  function stylesReady(ticket) {
    // A stylesheet load event can precede its application in mobile Safari.
    // Check real computed styles before allowing any dashboard content to paint.
    return new Promise(function (resolve, reject) {
      var deadline = Date.now() + 12000;
      function check() {
        if (ticket !== undefined && ticket !== rt.serial) { reject(Error('Navigation cancelled')); return; }
        var css = getComputedStyle(document.documentElement);
        if (['--w6-hub-css-ready','--w6-theme-css-ready','--w6-master-css-ready'].every(function (p) {
          return css.getPropertyValue(p).trim() === '1';
        })) { resolve(); return; }
        if (Date.now() >= deadline) { reject(Error('Dashboard styles unavailable')); return; }
        setTimeout(check, 32);
      }
      check();
    });
  }
  function key(input) {
    var u;
    try { u = new URL(input, location.href); } catch (_) { return null; }
    var b = new URL(base);
    if (u.origin !== b.origin || !u.pathname.startsWith(b.pathname)) return null;
    var p = u.pathname.slice(b.pathname.length).replace(/\/+$/, '').replace(/\.html$/, '');
    if (p === 'index') p = '';
    if (p === 'user/index') p = 'user';
    return ['', 'user/dashboard', 'user', 'user/auth-actions', 'user/plans'].includes(p) ? p : null;
  }
  function historyTo(url, options) {
    if (options.pop || url === location.href) return;
    if (!options.replace) {
      rt.previous.push(location.href);
      if (rt.previous.length > 30) rt.previous.shift();
    }
    history.replaceState({w6Soft:true}, '', url);
  }
  async function html(url) {
    var u = new URL(url), k = u.origin + u.pathname;
    if (!rt.cache.has(k)) {
      var promise = fetch(url, {credentials:'same-origin'}).then(function (r) {
        if (!r.ok || !(r.headers.get('content-type') || '').toLowerCase().includes('text/html') || key(r.url) !== key(url)) throw Error('Page unavailable');
        return r.text();
      }).catch(function (e) { rt.cache.delete(k); throw e; });
      rt.cache.set(k, promise);
    }
    return rt.cache.get(k);
  }
  function loadStyle(node, url) {
    var k = node.tagName === 'LINK' ? new URL(node.getAttribute('href'), url).href : node.textContent;
    if (rt.styles.has(k)) return rt.styles.get(k);
    var promise = new Promise(function (resolve, reject) {
      var el;
      if (node.tagName === 'LINK') {
        var existing = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).find(function (s) { return s.href === k; });
        if (existing) { resolve(); return; }
        el = document.createElement('link'); el.rel = 'stylesheet'; el.href = k; el.media = 'not all';
        el.onload = resolve;
        el.onerror = function () { el.remove(); rt.styles.delete(k); reject(Error('Styles unavailable')); };
      } else {
        var same = node.id && document.getElementById(node.id);
        if (same) { resolve(); return; }
        el = document.createElement('style'); el.media = 'not all'; el.textContent = node.textContent;
      }
      dashboardStyles.push(el); document.head.append(el);
      if (node.tagName !== 'LINK') resolve();
    });
    rt.styles.set(k, promise); return promise;
  }
  function loadScript(src) {
    var name = new URL(src).pathname.split('/').pop();
    if (name === 'soft-navigation.js') return Promise.resolve();
    if (name === 'account-hub.js' && window.W6MountAccountHub) return Promise.resolve();
    var k = new URL(src).pathname;
    if (rt.scripts.has(k)) return rt.scripts.get(k);
    var existing = Array.from(document.scripts).some(function (s) {
      return s.src && new URL(s.src).pathname === k;
    });
    if (existing) return Promise.resolve();
    var promise = new Promise(function (resolve, reject) {
      var s = document.createElement('script'); s.async = false; s.src = src;
      s.dataset.w6DeferredMount = '1';
      s.onload = resolve;
      s.onerror = function () { s.remove(); rt.scripts.delete(k); reject(Error('Script unavailable')); };
      document.head.append(s);
    });
    rt.scripts.set(k, promise); return promise;
  }
  function resolveAttributes(root, url) {
    root.querySelectorAll('[href],[src],[action]').forEach(function (el) {
      ['href','src','action'].forEach(function (attr) {
        var value = el.getAttribute(attr);
        if (!value || value[0] === '#') return;
        try { el.setAttribute(attr, new URL(value, url).href); } catch (_) {}
      });
    });
  }
  function dispose() {
    if (readyListener) {
      window.removeEventListener('w6-dashboard-ready', readyListener); readyListener = null;
    }
    window.dispatchEvent(new Event('w6-dashboard-dispose'));
    if (mount) { mount.remove(); mount = null; }
    document.body.classList.remove('user-dashboard-theme', 'w6-master-view');
  }
  function prepareDashboard() {
    if (mode !== 'map') return Promise.resolve();
    if (rt.preparation) return rt.preparation;
    var url = new URL('user/dashboard.html', base).href;
    rt.preparation = html(url).then(function (source) {
      var doc = new DOMParser().parseFromString(source, 'text/html');
      var styles = Array.from(doc.querySelectorAll('head link[rel="stylesheet"],head style'));
      var scripts = Array.from(doc.querySelectorAll('head script[src]')).map(function (s) {
        return new URL(s.getAttribute('src'), url).href;
      });
      // Fetch account assets without executing scripts or changing the map view.
      var downloads = scripts.filter(function (src) {
        var u = new URL(src);
        return u.origin === location.origin && !Array.from(document.scripts).some(function (s) {
          return s.src && new URL(s.src).pathname === u.pathname;
        });
      }).map(function (src) {
        return fetch(src, {credentials:'same-origin', cache:'force-cache', priority:'low'})
          .then(function (r) { if (!r.ok) throw Error('Asset unavailable'); return r.arrayBuffer(); });
      });
      return Promise.all(styles.map(function (s) { return loadStyle(s, url); }).concat(downloads));
    }).catch(function () { rt.preparation = null; });
    return rt.preparation;
  }
  async function dashboard(url, options, ticket) {
    var identity = window.W6Auth?.getToken() && new URL(url).searchParams.get('guest') !== '1'
      ? W6Auth.me(true, true) : Promise.resolve(null);
    var source = (await Promise.all([html(url), identity]))[0];
    if (ticket !== rt.serial) return;
    var doc = new DOMParser().parseFromString(source, 'text/html');
    if (!doc.querySelector('.hub-shell')) throw Error('Dashboard unavailable');
    var styles = Array.from(doc.querySelectorAll('head link[rel="stylesheet"],head style'));
    var scripts = Array.from(doc.querySelectorAll('head script[src]')).map(function (s) {
      return new URL(s.getAttribute('src'), url).href;
    });
    resolveAttributes(doc.body, url);
    // Download scripts and styles together. Ordered script execution preserves dependencies.
    await Promise.all(styles.map(function (s) { return loadStyle(s, url); })
      .concat(scripts.map(loadScript)));
    if (ticket !== rt.serial) return;
    setDashboardStyles(true);
    try { await stylesReady(ticket); }
    catch (e) {
      if (ticket === rt.serial && mode === 'map' && !mount) setDashboardStyles(false);
      throw e;
    }
    if (ticket !== rt.serial) return;
    if (mode === 'map' && !mount) mapUrl = location.href;
    dispose();
    historyTo(url, options);
    mount = document.createElement('div'); mount.id = 'w6-dashboard-mount';
    mount.style.cssText = 'position:fixed;inset:0;z-index:2147483647;overflow:auto;background:#0b120e;color:#e8f0e9;opacity:0!important;pointer-events:none!important';
    mount.setAttribute('aria-label','Account dashboard');
    mount.setAttribute('aria-busy','true'); mount.inert = true;
    mount.innerHTML = doc.body.innerHTML;
    if (mode === 'dashboard') document.body.replaceChildren(mount);
    else document.body.append(mount);
    setDashboardStyles(true);
    document.body.classList.add('user-dashboard-theme');
    var prepared = mount;
    readyListener = function () {
      if (mount !== prepared) return;
      window.removeEventListener('w6-dashboard-ready', readyListener); readyListener = null;
      prepared.style.removeProperty('opacity'); prepared.style.removeProperty('pointer-events');
      prepared.removeAttribute('aria-busy'); prepared.inert = false;
      document.documentElement.classList.remove('account-pending');
    };
    window.addEventListener('w6-dashboard-ready', readyListener);
    if (!window.W6MountAccountHub) throw Error('Account dashboard unavailable');
    window.W6MountAccountHub();
  }
  function failed(url) {
    var dialog = document.createElement('dialog');
    dialog.style.cssText = 'background:#101813;color:#e8f0e9;border:1px solid #2b3d30;border-radius:14px;padding:20px;max-width:calc(100% - 32px);font:15px/1.5 system-ui';
    var text = document.createElement('p'); text.textContent = 'This page could not be loaded. Please try again.';
    var retry = document.createElement('button'); retry.textContent = 'Retry';
    var close = document.createElement('button'); close.textContent = 'Close';
    retry.onclick = function () { dialog.close(); go(url, {replace:true}); };
    close.onclick = function () { dialog.close(); };
    dialog.addEventListener('close', function () { dialog.remove(); }, {once:true});
    dialog.append(text,retry,close); document.body.append(dialog); dialog.showModal();
  }
  function go(target, options) {
    options = options || {};
    var url = new URL(target, location.href).href, route = key(url), ticket = ++rt.serial;
    if ((mode === 'map' || mode === 'dashboard') && route === 'user/dashboard') {
      dashboard(url, options, ticket).catch(function () { if (ticket === rt.serial) failed(url); });
      return;
    }
    if (mode === 'map' && route === '') {
      dispose(); setDashboardStyles(false); historyTo(url, options); mapUrl = url;
      if(window.w6SetMapMode)window.w6SetMapMode(new URL(url).searchParams.get('mode'));
      if (typeof window.showView === 'function') window.showView('map');
      if (window.__w6AccessResult && window.__w6AccessResult.allowed) {
        if (!document.getElementById('app')?.classList.contains('on') && typeof window.enterSite === 'function') window.enterSite();
        if (window.map && window.map.invalidateSize) window.map.invalidateSize({pan:false});
      } else if (typeof window.__w6RequestEntry === 'function') window.__w6RequestEntry();
      window.dispatchEvent(new Event('w6-navigation-resume')); return;
    }
    // A standalone account or sign-in page has no map instance to resume.
    // Load the real map document instead of replacing the current document in place.
    location.replace(url);
  }
  if (mode === 'map') {
    function warmAccount() { prepareDashboard().catch(function () {}); }
    function scheduleAccount() {
      if (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '')) return;
      if (window.requestIdleCallback) requestIdleCallback(warmAccount, {timeout:3000});
      else setTimeout(warmAccount, 1200);
    }
    if (document.readyState === 'complete') scheduleAccount();
    else window.addEventListener('load', scheduleAccount, {once:true});
    ['pointerenter','pointerdown','focusin','touchstart'].forEach(function (type) {
      document.addEventListener(type, function (event) {
        if (event.target?.closest?.('#w6-profile-btn')) warmAccount();
      }, {capture:true, passive:true});
    });
  }
  history.replaceState(Object.assign({}, history.state || {}, {w6Soft:true}), '', location.href);
  window.W6SoftNav = {go:go, stylesReady:stylesReady, isMounted:function () { return !!mount; },
    url:function (relative) { return new URL(relative, location.href).href; }};
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var a = event.target && event.target.closest && event.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    var url = new URL(a.href, location.href).href, route = key(url);
    if (a.hasAttribute('data-w6-back') && route !== null) {
      event.preventDefault(); event.stopImmediatePropagation();
      go(rt.previous.pop() || url, {replace:true}); return;
    }
    if (route === null || (new URL(url).pathname === location.pathname &&
        new URL(url).search === location.search && new URL(url).hash)) return;
    event.preventDefault(); event.stopImmediatePropagation(); go(url);
  }, true);
  window.addEventListener('popstate', function (event) {
    if (!event.state || !event.state.w6Soft || key(location.href) === null) return;
    event.stopImmediatePropagation(); go(location.href, {pop:true});
  }, true);
})();
