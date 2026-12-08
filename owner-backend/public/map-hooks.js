/**
 * Auto-hooks water6iswet map clicks → owner analytics backend.
 * Requires: window.W6_OWNER_API = 'https://your-backend'
 * Load after the main map script, or with defer at end of body.
 */
(function () {
  var api = (window.W6_OWNER_API || '').replace(/\/$/, '');
  if (!api) {
    console.warn('[w6] W6_OWNER_API not set — analytics disabled');
    return;
  }

  function track(storeId, event, meta) {
    try {
      var id = Number(storeId);
      if (!id || !event) return;
      var body = JSON.stringify({ storeId: id, event: String(event), meta: meta || undefined });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(api + '/api/analytics/track', new Blob([body], { type: 'application/json' }));
        return;
      }
      fetch(api + '/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body,
        keepalive: true,
      }).catch(function () {});
    } catch (e) {}
  }

  window.w6Track = track;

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

  document.addEventListener(
    'click',
    function (ev) {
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
    },
    true
  );
})();
