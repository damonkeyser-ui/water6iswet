/* water6iswet service worker — real offline cache (not a blob URL) */
const CACHE = 'w6iw-v33';
const PRECACHE = [
  './',
  './index.html',
  './site.webmanifest',
  './user/soft-navigation.js?v=6',
  './user/bleaf-browser.css?v=2',
  './user/bleaf-browser.js?v=3',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.Default.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/leaflet.markercluster.min.js'
];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE).then(function(cache) {
      return Promise.all(PRECACHE.map(function(u) {
        return cache.add(u).catch(function(){ /* ignore individual failures */ });
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = req.url || '';
  // Keep tiles available offline, but check current app files before using cache.
  var isTile = /tile\.openstreetmap|basemaps\.cartocdn|tile\.|\/tiles?\//i.test(url);
  var isApp = url.indexOf(self.location.origin) === 0 || /cdnjs\.cloudflare\.com/.test(url);
  if (isTile) {
    e.respondWith(
      fetch(req).then(function(res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy); });
        }
        return res;
      }).catch(function() {
        return caches.match(req).then(function(hit) {
          return hit || new Response('', { status: 503, statusText: 'Offline tile' });
        });
      })
    );
    return;
  }
  if (isApp) {
    e.respondWith(
      fetch(req).then(function(res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy); });
        }
        return res;
      }).catch(function() {
        return caches.match(req).then(function(hit) {
          return hit || new Response('', { status: 503, statusText: 'Offline page' });
        });
      })
    );
  }
});

