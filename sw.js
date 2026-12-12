const CACHE_NAME = 'mk-wiki-v1';
const ASSETS = [
  './', './index.html', './css/main.css', './js/app.js',
  './js/data/constants.js', './js/core/db.js', './js/core/ui.js',
  './js/core/utils.js', './js/core/images.js', './js/core/state.js'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('fetch', (e) => {
  if (!e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    caches.match(e.request).then(res => {
      return res || fetch(e.request).then(response => {
        return caches.open(CACHE_NAME).then(cache => {
          if (e.request.method === 'GET' && response.status === 200) {
            cache.put(e.request, response.clone());
          }
          return response;
        });
      });
    }).catch(() => caches.match('./index.html'))
  );
});