// Keeps a copy of all files, so that the app also starts without internet.
// Online the files always come from the server, so there is no version to update here.
const CACHE = 'led-detector';
const FILES = [
  './', 'camera.js', 'frame.js', 'gpu.js', 'i18n.js', 'layout.js', 'leds.js', 'motion.js', 'points.js', 'sounds.js', 'speech.js', 'toast.js', 'partials/settings.html', 'version.txt',
  'vendor/basecoat/basecoat.min.css', 'vendor/htmx/htmx.min.js',
  ...['de', 'fr', 'es', 'it', 'pt', 'nl', 'pl', 'sv', 'da', 'no', 'fi', 'tr', 'ru', 'uk', 'cs', 'ar', 'hi', 'id', 'vi', 'zh', 'ja', 'ko']
    .map((language) => `languages/${language}.json`),
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request.url, { cache: 'no-cache', signal: AbortSignal.timeout(4000) });
      if (response.ok) await cache.put(request.url, response.clone());
      return response;
    } catch (error) {
      const saved = await cache.match(request.url, { ignoreSearch: true });
      if (saved) return saved;
      throw error;
    }
  })());
});
