const CACHE = "vohu-menu-v4";
const LOCAL = self.location.hostname === "localhost" || self.location.hostname === "127.0.0.1";
const CORE = ["/", "/manifest.webmanifest", "/icon.svg", "/favicon.ico", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/figma/frappe.png", "/figma/cake.png", "/figma/about.png", "/figma/search.svg", "/figma/heart.svg", "/figma/plus.svg", "/figma/check.svg", "/figma/close.svg", "/figma/share.svg"];
self.addEventListener("install", event => {
  if (LOCAL) { event.waitUntil(self.skipWaiting()); return; }
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([caches.keys().then(keys => Promise.all(keys.filter(key => LOCAL || key !== CACHE).map(key => caches.delete(key)))), self.clients.claim()]));
});
self.addEventListener("fetch", event => {
  if (LOCAL) return;
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (new URL(request.url).pathname === "/api/connection") return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(async () => (await caches.match(request)) || (request.mode === "navigate" ? await caches.match("/") : Response.error())));
});

