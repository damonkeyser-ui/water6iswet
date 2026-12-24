/* Same-document navigation for the map, account and sign-in pages. */
(function () {
  'use strict';
  var script = document.currentScript;
  if (!script) return;
  var base = new URL('../', script.src).href, mode = script.dataset.w6Navigation;
  // Opt out of cross-document view transitions in supporting browsers.
  if (!document.getElementById('w6-no-page-transition')) {
    var noTransition = document.createElement('style');
    noTransition.id = 'w6-no-page-transition';
    noTransition.textContent = '@view-transition{navigation:none}::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}';
    document.head.appendChild(noTransition);
  }
  var rt = window.__w6SoftRuntime;
  if (!rt) {
    var timers = new Set(), intervals = new Set(), frames = new Set();
    var timeout = window.setTimeout.bind(window), interval = window.setInterval.bind(window);
    var clearT = window.clearTimeout.bind(window), clearI = window.clearInterval.bind(window);
    var raf = window.requestAnimationFrame.bind(window), cancel = window.cancelAnimationFrame.bind(window);
    window.setTimeout = function (fn, delay) {
      var args = Array.prototype.slice.call(arguments, 2), id;
      id = timeout(typeof fn === 'function' ? function () { timers.delete(id); fn.apply(window, args); } : fn, delay);
      timers.add(id); return id;
    };
    window.setInterval = function (fn, delay) {
      var args = Array.prototype.slice.call(arguments, 2);
      var id = interval(function () { if (typeof fn === 'function') fn.apply(window, args); }, delay);
      intervals.add(id); return id;
    };
    window.clearTimeout = function (id) { timers.delete(id); intervals.delete(id); clearT(id); };
    window.clearInterval = function (id) { timers.delete(id); intervals.delete(id); clearI(id); };
    window.requestAnimationFrame = function (fn) {
      var id = raf(function (time) { frames.delete(id); fn(time); }); frames.add(id); return id;
    };
    window.cancelAnimationFrame = function (id) { frames.delete(id); cancel(id); };
    rt = window.__w6SoftRuntime = {
      cache:new Map(), serial:0, previous:[],
      clear:function () {
        timers.forEach(clearT); intervals.forEach(clearI); frames.forEach(cancel);
        timers.clear(); intervals.clear(); frames.clear();
      }
    };
  }
  rt.previous = rt.previous || [];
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
  function isMap(url) { return key(url) === ''; }
  function isDashboard(url) { return key(url) === 'user/dashboard'; }
  function absolute(url) { return new URL(url, location.href).href; }
  function historyTo(url, options) {
    if (options.pop || url === location.href) return;
    if (!options.replace) {
      rt.previous.push(location.href);
      if (rt.previous.length > 30) rt.previous.shift();
    }
    // Internal screens share one browser history entry. Safari can animate
    // history traversal even when the document has not changed.
    history.replaceState({w6Soft:true}, '', url);
  }
  async function html(url) {
    var u = new URL(url), cacheKey = u.origin + u.pathname;
    if (rt.cache.has(cacheKey)) return rt.cache.get(cacheKey);
    var response = await fetch(url, {credentials:'same-origin'});
    if (!response.ok || !/text\/html/i.test(response.headers.get('content-type') || '') || key(response.url) !== key(url))
      throw Error('Page unavailable');
    var text = await response.text();
    rt.cache.set(cacheKey, text); return text;
  }
  var mount = null, ownedStyles = [], observer = null, mapUrl = location.href, serial = 0;
  var readyListener = null, loadingTimer = null;
  if (mode === 'map' && !document.querySelector('base')) {
    var baseTag = document.createElement('base'); baseTag.href = base;
    document.head.prepend(baseTag);
  }
  function removeDashboard() {
    if (readyListener) { window.removeEventListener('w6-dashboard-ready', readyListener); readyListener = null; }
    if (loadingTimer !== null) { clearTimeout(loadingTimer); loadingTimer = null; }
    if (observer) { observer.disconnect(); observer = null; }
    if (mount) {
      window.dispatchEvent(new Event('w6-dashboard-dispose'));
      mount.remove(); mount = null;
    }
    ownedStyles.forEach(function (node) { node.remove(); }); ownedStyles = [];
    document.body.classList.remove('user-dashboard-theme', 'w6-master-view');
  }
  function addStyle(node) {
    ownedStyles.push(node); document.head.append(node);
  }
  function loadScript(src, rerun) {
    var path = new URL(src, base).pathname;
    if (!rerun && Array.from(document.scripts).some(function (s) {
      return s.src && new URL(s.src).pathname === path && s.dataset.w6Loaded === '1';
    })) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script'); s.src = src;
      s.onload = function () { s.dataset.w6Loaded = '1'; resolve(); };
      s.onerror = reject; document.head.append(s);
    });
  }
  function resolveAttributes(root, url) {
    root.querySelectorAll('[href],[src],[action]').forEach(function (el) {
      ['href','src','action'].forEach(function (attr) {
        if (!el.hasAttribute(attr)) return;
        var value = el.getAttribute(attr);
        if (!value || value[0] === '#') return;
        try { el.setAttribute(attr, new URL(value, url).href); } catch (_) {}
      });
    });
  }
  async function dashboard(url, options) {
    var ticket = ++serial, source = await html(url);
    if (ticket !== serial) return;
    var doc = new DOMParser().parseFromString(source, 'text/html');
    if (!doc.querySelector('.hub-shell')) throw Error('Dashboard unavailable');
    var scripts = Array.from(doc.querySelectorAll('head script[src]')).map(function (s) {
      return new URL(s.getAttribute('src'), url).href;
    });
    var styles = Array.from(doc.querySelectorAll('head link[rel="stylesheet"],head style'));
    resolveAttributes(doc.body, url);
    if (mode === 'map' && !mount) mapUrl = location.href;
    removeDashboard();
    historyTo(url, options);
    mount = document.createElement('div'); mount.id = 'w6-dashboard-mount';
    mount.style.cssText = 'position:fixed;inset:0;z-index:2147483647;overflow:auto;background:#0b120e;color:#e8f0e9';
    mount.setAttribute('aria-label', 'Account dashboard');
    mount.setAttribute('data-w6-loading', '');
    mount.setAttribute('aria-busy', 'true');
    mount.inert = true;
    mount.innerHTML = doc.body.innerHTML;
    var loadingStyle = document.createElement('style');
    loadingStyle.textContent = '#w6-dashboard-mount[data-w6-loading] > *{opacity:0!important;pointer-events:none!important}';
    addStyle(loadingStyle);
    var currentMount = mount;
    readyListener = function () {
      if (mount !== currentMount) return;
      window.removeEventListener('w6-dashboard-ready', readyListener); readyListener = null;
      if (loadingTimer !== null) { clearTimeout(loadingTimer); loadingTimer = null; }
      currentMount.removeAttribute('data-w6-loading');
      currentMount.removeAttribute('aria-busy'); currentMount.inert = false;
    };
    window.addEventListener('w6-dashboard-ready', readyListener);
    loadingTimer = setTimeout(function () {
      if (mount !== currentMount || !currentMount.hasAttribute('data-w6-loading')) return;
      failed(url);
    }, 30000);
    document.body.append(mount); document.body.classList.add('user-dashboard-theme');
    observer = new MutationObserver(function (records) {
      records.forEach(function (record) { record.addedNodes.forEach(function (node) {
        if (node.nodeType === 1 && (node.tagName === 'STYLE' ||
            (node.tagName === 'LINK' && node.rel === 'stylesheet'))) ownedStyles.push(node);
      }); });
    });
    observer.observe(document.head, {childList:true});
    var styleLoads = [];
    styles.forEach(function (node) {
      if (node.tagName === 'LINK') {
        var link = document.createElement('link'); link.rel = 'stylesheet';
        link.href = new URL(node.getAttribute('href'), url).href;
        styleLoads.push(new Promise(function (resolve, reject) {
          var timer = setTimeout(function () { reject(Error('Dashboard styles timed out')); }, 10000);
          link.onload = function () { clearTimeout(timer); resolve(); };
          link.onerror = function () { clearTimeout(timer); reject(Error('Dashboard styles unavailable')); };
        }));
        addStyle(link);
      } else {
        var style = document.createElement('style'); style.textContent = node.textContent; addStyle(style);
      }
    });
    await Promise.all(styleLoads);
    // Shared map scripts have already run. Dashboard scripts execute in dependency order.
    for (var i = 0; i < scripts.length; i++) {
      if (ticket !== serial) return;
      var src = scripts[i], name = new URL(src).pathname.split('/').pop();
      if (['soft-navigation.js','owner-config.js','auth-client.js','shop-feature.js','site-tools.js'].includes(name)) continue;
      await loadScript(src, name === 'account-hub.js');
    }
  }
  async function swap(url, options) {
    var ticket = ++serial, source = await html(url);
    if (ticket !== serial) return;
    historyTo(url, options);
    window.dispatchEvent(new Event('w6-document-dispose'));
    removeDashboard(); rt.clear();
    document.open(); document.write(source); document.close();
  }
  function failed(url) {
    var dialog = document.createElement('dialog');
    dialog.style.cssText = 'background:#101813;color:#e8f0e9;border:1px solid #2b3d30;border-radius:14px;padding:20px;max-width:calc(100% - 32px);font:15px/1.5 system-ui';
    var text = document.createElement('p'); text.textContent = 'This page could not be loaded. Please try again.';
    var retry = document.createElement('button'); retry.textContent = 'Retry';
    var close = document.createElement('button'); close.textContent = 'Close';
    [retry, close].forEach(function (button) {
      button.style.cssText = 'background:#183c25;color:#e8f0e9;border:0;border-radius:8px;padding:9px 14px;margin-right:8px;font:inherit;cursor:pointer';
    });
    retry.onclick = function () { dialog.close(); go(url, {replace:true}); };
    close.onclick = function () {
      dialog.close();
      if (mode === 'map' && mount) go(mapUrl, {replace:true});
    };
    dialog.addEventListener('close', function () { dialog.remove(); }, {once:true});
    dialog.append(text, retry, close); document.body.append(dialog); dialog.showModal();
  }
  function go(target, options) {
    options = options || {};
    var url = absolute(target), route = key(url);
    if (route === null) { location[options.replace ? 'replace' : 'assign'](url); return; }
    if (mode === 'map' && isDashboard(url)) {
      dashboard(url, options).catch(function () { failed(url); }); return;
    }
    if (mode === 'map' && isMap(url)) {
      ++serial; removeDashboard(); historyTo(url, options); mapUrl = url;
      if (typeof window.showView === 'function') window.showView('map');
      if (window.map && window.map.invalidateSize) window.map.invalidateSize({pan:false});
      window.dispatchEvent(new Event('w6-navigation-resume')); return;
    }
    swap(url, options).catch(function () { failed(url); });
  }
  history.replaceState(Object.assign({}, history.state || {}, {w6Soft:true}), '', location.href);
  window.W6SoftNav = {
    go:go, isMounted:function () { return !!mount; },
    url:function (relative) { return new URL(relative, location.href).href; }
  };
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var a = event.target && event.target.closest && event.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    var url = absolute(a.href), route = key(url);
    if (a.hasAttribute('data-w6-back') && route !== null) {
      event.preventDefault(); event.stopImmediatePropagation();
      go(rt.previous.pop() || url, {replace:true}); return;
    }
    if (route === null || (new URL(url).pathname === location.pathname &&
        new URL(url).search === location.search && new URL(url).hash)) return;
    event.preventDefault(); event.stopImmediatePropagation(); go(url);
  }, true);
  window.addEventListener('popstate', function (event) {
    if (!event.state || !event.state.w6Soft) return;
    var url = location.href;
    if (key(url) === null) return;
    event.stopImmediatePropagation(); go(url, {pop:true});
  }, true);
})();
