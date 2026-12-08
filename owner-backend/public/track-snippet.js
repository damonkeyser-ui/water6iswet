/**
 * Drop into the public map (index.html) to send pin / list / directions analytics.
 *
 * Usage after onStoreClick / directions / phone / website:
 *   if (window.w6Track) w6Track(storeId, 'pin');
 *
 * Set window.W6_OWNER_API = 'https://your-backend.example.com' before this script.
 */
(function () {
  var endpoint =
    (typeof window.W6_OWNER_API === 'string' && window.W6_OWNER_API.replace(/\/$/, '')) ||
    '';

  if (!endpoint) {
    window.w6Track = function () {};
    return;
  }

  window.w6Track = function (storeId, event, meta) {
    try {
      var id = Number(storeId);
      if (!id || !event) return;
      var body = JSON.stringify({
        storeId: id,
        event: String(event),
        meta: meta || undefined,
      });
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: 'application/json' });
        navigator.sendBeacon(endpoint + '/api/analytics/track', blob);
        return;
      }
      fetch(endpoint + '/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body,
        keepalive: true,
      }).catch(function () {});
    } catch (e) {}
  };
})();
