/* SMART-POS v1.0.5 — app-shell service worker (offline first-open support).
   Supabase API calls and any non-GET request are never cached or intercepted.
   v1.0.5: page navigations wait at most 3 s for the network, then use the cached shell
   (a weak/captive Wi-Fi used to hang the POS start-up until the browser's own timeout). */
const VERSION = 'smart-pos-shell-v1.0.5';
const SHELL = ['./', './index.html', './SMART-POS-v1.0.5.html', './manifest.webmanifest', './icon.svg'];
const CDN_HOSTS = ['unpkg.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const NAV_TIMEOUT_MS = 3000;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.all(SHELL.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('smart-pos-shell-') && k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('.supabase.co') || url.hostname.endsWith('.supabase.in')) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await withTimeout(fetch(req), NAV_TIMEOUT_MS);
        if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
        return res;
      } catch (e) {
        return (await cache.match(req, { ignoreSearch: true }))
          || (await cache.match('./SMART-POS-v1.0.5.html'))
          || (await cache.match('./index.html'))
          || (await cache.match('./'))
          || new Response('ออฟไลน์ และยังไม่เคยเปิดโปรแกรมนี้ขณะออนไลน์ กรุณาเชื่อมต่ออินเทอร์เน็ตเพื่อเปิดครั้งแรก', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin && !CDN_HOSTS.includes(url.hostname)) return;

  // Static assets and CDN libraries: cache first, refresh in the background.
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req);
    const refresh = fetch(req).then((res) => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {});
      return res;
    }).catch(() => null);
    if (hit) { event.waitUntil(refresh); return hit; }
    return (await refresh) || new Response('', { status: 504 });
  })());
});
