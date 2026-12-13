/* TK ISLAM BINA TAQWA — lightweight PWA service worker.
   Keeps the app shell available while leaving Supabase and live content online. */
const CACHE_NAME = 'tk-bina-taqwa-app-v57';
const APP_SHELL = [
 '/',
 '/index.html',
 '/games.html',
 '/games.css',
 '/games.js',
 '/games-teacher.svg',
 '/games-artwork.png',
 '/games-artwork.svg',
 '/games-teacher.webp',
 '/game-memory.svg',
 '/game-habits.svg',
 '/game-puzzle.svg',
 '/game-shapes.svg',
 '/game-hijaiyah.svg',
 '/game-animals.svg',
 '/game-count.svg',
 '/game-abc.svg',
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
 '/push-config.js',
 '/supabase-config.js',
 '/assets/characters/pengumuman.png',
 '/assets/characters/menu-sekolah.png',
 '/assets/characters/tentang.png',
 '/assets/characters/pendaftaran.png',
 '/assets/characters/kontak.png',
 '/assets/characters/media-sosial.png',
 '/assets/characters/profil.png',
 '/assets/characters/visi-misi-tujuan.png',
 '/assets/characters/struktur.png',
 '/assets/characters/kegiatan.png',
 '/assets/characters/galeri.png',
 '/assets/characters/program.png',
 '/maskot-anak-tk.svg',
 '/school-teacher-fatmawati.svg',
 '/maskot-visi.svg',
 '/maskot-misi.svg',
 '/maskot-tujuan.svg',
 '/maskot-kegiatan.svg',
 '/maskot-galeri.svg',
 '/maskot-kreatif.svg',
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

 if (/\.(?:css|js|png|jpe?g|webp|svg|ico|woff2?)$/i.test(url.pathname) || /\.(?:webmanifest|manifest)$/i.test(url.pathname)) {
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


/* Receive one fresh system notification. A stable tag replaces the previous
   school notice instead of piling up identical notifications on the device. */
self.addEventListener('push', event => {
 event.waitUntil((async () => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; }
  catch (_) { payload = { body: event.data ? event.data.text() : '' }; }
  const title = payload.title || 'Pengumuman TK Islam Bina Taqwa';
  const options = {
   body: payload.body || 'Ada informasi terbaru dari sekolah.',
   icon: '/icon-192.png',
   badge: '/icon-192.png',
   tag: 'tk-bina-taqwa-announcement',
   renotify: true,
   vibrate: [180, 80, 180],
   timestamp: Date.now(),
   data: { url: payload.url || '/#announcementBell', announcementId: payload.announcementId || null }
  };
  await self.registration.showNotification(title, options);
 })());
});

self.addEventListener('notificationclick', event => {
 event.notification.close();
 event.waitUntil((async () => {
  const target = new URL(event.notification.data?.url || '/#announcementBell', self.location.origin);
  if (target.origin !== self.location.origin) target.href = '/';
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of windows) {
   if ('focus' in client) {
    await client.focus();
    if ('navigate' in client) await client.navigate(target.href);
    return;
   }
  }
  if (self.clients.openWindow) await self.clients.openWindow(target.href);
 })());
});
