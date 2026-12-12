/* TK ISLAM BINA TAQWA — lightweight PWA service worker.
   Keeps the app shell available while leaving Supabase and live content online. */
const CACHE_NAME = 'tk-bina-taqwa-app-v26';
const APP_SHELL = [
 '/',
 '/index.html',
 '/style.css',
 '/style-premium.css',
 '/app-mode.css',
 '/app-shell.js',
 '/app-mode.js',
 '/school-page.html',
 '/school-pages.js',
 '/school-content.html',
 '/script.js',
 '/public-gallery.js',
 '/announcements.js',
 '/supabase-config.js',
 '/maskot-anak-tk.svg',
 '/site.webmanifest',
 '/tk-islam-bina-taqwa.webmanifest',
 '/logo.png',
 '/icon-192.png',
 '/icon-512.png'
];

self.addEventListener('install', event => {
 event.waitUntil(
  caches.open(CACHE_NAME)
   .then(cache => cache.addAll(APP_SHELL))
   .then(() => self.skipWaiting())
 );
});

self.addEventListener('activate', event => {
 event.waitUntil(
  caches.keys()
   .then(keys => Promise.all(keys.filter(key => key.startsWith('tk-bina-taqwa-') && key !== CACHE_NAME).map(key => caches.delete(key))))
   .then(() => self.clients.claim())
 );
});

self.addEventListener('fetch', event => {
 const request = event.request;
 if (request.method !== 'GET') return;

 const url = new URL(request.url);
 if (url.origin !== self.location.origin) return;
 if (url.pathname.startsWith('/admin') || url.pathname.includes('supabase')) return;

 if (url.pathname === '/school-content.html') {
  event.respondWith(
   fetch(request)
    .then(response => {
     if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
     }
     return response;
    })
    .catch(() => caches.match('/school-content.html'))
  );
  return;
 }

 if (request.mode === 'navigate') {
  event.respondWith(
   fetch(request)
    .then(response => {
     if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
     }
     return response;
    })
    .catch(() => caches.match(request).then(cached => cached || caches.match('/index.html')))
  );
  return;
 }

 if (/\.(?:css|js|png|jpe?g|webp|svg|ico|woff2?)$/i.test(url.pathname) || url.pathname === '/site.webmanifest') {
  event.respondWith(
   fetch(request)
    .then(response => {
     if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
     }
     return response;
    })
    .catch(() => caches.match(request))
  );
 }
});
