/* ==========================================================================
 * School ERP — Service Worker (sw.js)
 * Strategy: Cache-First + background refresh for static app shell files ONLY.
 * Never caches POST requests, authenticated mutations, Apps Script API calls,
 * or private Google Drive file payloads.
 * ========================================================================== */

const CACHE_VERSION = 'school-erp-shell-v8';
const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icon.svg',
  './campus-hero.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL_ASSETS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((oldKey) => caches.delete(oldKey))
      ))
      .then(() => self.clients.claim())
  );
});

function isCacheableStaticRequest(request) {
  if (request.method !== 'GET') return false;
  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return false;
  }

  // Only cache same-origin static shell files
  if (url.origin !== self.location.origin) return false;

  // Never cache Apps Script, Drive, API, or dynamic query calls
  const host = url.hostname.toLowerCase();
  if (
    host.includes('script.google.com') ||
    host.includes('script.googleusercontent.com') ||
    host.includes('drive.google.com') ||
    host.includes('googleusercontent.com') ||
    url.searchParams.has('action') ||
    url.searchParams.has('token')
  ) {
    return false;
  }

  const pathname = url.pathname;
  if (pathname === '/' || pathname.endsWith('/')) return true;
  return /\.(html|css|js|json|svg|jpg|jpeg|png|webp|woff2?)$/i.test(pathname);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!isCacheableStaticRequest(request)) {
    return; // Let browser handle network directly (POST, APIs, external origins)
  }

  event.respondWith(
    caches.open(CACHE_VERSION).then(async (cache) => {
      const cached = await cache.match(request);

      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        })
        .catch(() => cached || null);

      // Cache-First with silent background refresh
      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }

      const fresh = await networkFetch;
      if (fresh) return fresh;
      if (request.mode === 'navigate') {
        return cache.match('./index.html');
      }
      return Response.error();
    })
  );
});
