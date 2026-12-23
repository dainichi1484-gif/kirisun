// 配管切り寸法：電波がなくても動くための保存係
const CACHE = 'kirisun-1798066638';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-64.png', './fonts/barlow-condensed-500.woff2', './fonts/barlow-condensed-600.woff2', './fonts/barlow-condensed-700.woff2'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {   // 画面本体：電波があれば最新を取りに行く（4秒で間に合わなければ保存分）
    e.respondWith(caches.open(CACHE).then(function (c) {
      var net = fetch(req, {cache: 'no-store'}).then(function (res) {
        if (res && res.ok) c.put('./index.html', res.clone());
        return res;
      });
      var late = new Promise(function (ok) { setTimeout(function () { ok(null); }, 4000); });
      return Promise.race([net.catch(function () { return null; }), late]).then(function (r) {
        return r || c.match('./index.html').then(function (hit) { return hit || net; });
      });
    }));
    return;
  }
  var key = req;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(key, {ignoreSearch: true}).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) c.put(key, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
