const version = new URL(self.location.href).searchParams.get("v");
const prefix = "vohu-menu-";
const nameOfCache = prefix + version;
const pages = ["/", "/menu", "/about"];

async function cacheFiles(cache, paths, required) {
  const queue = paths.values();
  async function download() {
    for (const path of queue) {
      try {
        await cache.add(new Request(path, { priority: "low" }));
      } catch (error) {
        // Keep the previous worker if any required script, style or font is missing.
        if (required) throw error;
      }
    }
  }
  await Promise.all([download(), download(), download()]);
}

async function installMenu() {
  const cache = await caches.open(nameOfCache);
  const manifest = await fetch("/api/menu-assets", { cache: "no-store" });
  const { core, photos } = await manifest.json();
  const files = new Set(core);
  const documents = await Promise.all(pages.map(async path => {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
      throw new Error("Missing menu document");
    }
    const html = await response.clone().text();
    const chunks = html.match(/\/_next\/static\/[\w./-]+\.(?:js|css)/g);
    if (!chunks?.length) throw new Error("Missing menu assets");
    chunks.forEach(file => files.add(file));
    return [path, response];
  }));
  // Bound competing downloads while the first screen is rendering.
  await cacheFiles(cache, [...files], true);
  for (const [path, response] of documents) await cache.put(path, response);
  await cacheFiles(cache, photos, false);
  await self.skipWaiting();
}

self.addEventListener("install", event => {
  if (version) event.waitUntil(installMenu());
});

self.addEventListener("activate", event => {
  if (!version) return;
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== nameOfCache)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function navigate(request, path) {
  const cached = await caches.match(path, { cacheName: nameOfCache }).catch(() => undefined);
  if (!cached) return fetch(request);
  try {
    const response = await fetch(request, { signal: AbortSignal.timeout(3000) });
    if (!response.ok) return cached;
    const cache = await caches.open(nameOfCache);
    await cache.put(path, response.clone()).catch(() => {});
    return response;
  } catch {
    return cached;
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (!version || request.method !== "GET" || url.origin !== self.location.origin) return;
  const path = url.pathname;
  if (request.mode === "navigate" && pages.includes(path)) {
    event.respondWith(navigate(request, path));
    return;
  }
  // Leave API calls and Next.js router requests on the network.
  if (path === "/_next/image") {
    const source = url.searchParams.get("url");
    if (!source?.startsWith("/figma/")) return;
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) return response;
      } catch { /* Use the original local photo offline. */ }
      return (await caches.match(source, { cacheName: nameOfCache })) || Response.error();
    })());
  } else if (path === "/api/photos") {
    event.respondWith((async () => {
      const cache = await caches.open(nameOfCache);
      const hit = await cache.match(request);
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone()).catch(() => {});
      return response;
    })());
  } else if (/^\/(?:_next\/static|fonts|figma|images)\//.test(path)) {
    event.respondWith(caches.match(request, { cacheName: nameOfCache })
      .catch(() => undefined).then(hit => hit || fetch(request)));
  }
});
