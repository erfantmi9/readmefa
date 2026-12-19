/* Readme.fa service worker: lets visited and saved pages open without a network.
 *
 * - Pages (navigations): network first, then the cached copy, then /offline.
 * - RSC payloads (*.txt, used by client-side navigation): network first, then cache; keyed without ?_rsc=.
 * - /_next/static, covers, icons: cache first (file names are hashed or never change).
 * - JSON indexes (search, glossary, review cards): served from cache, refreshed in the background.
 *
 * Cache names must match src/lib/offline.ts. Bump the version suffix only when the caching rules change;
 * new deploys need no bump, because pages are always fetched fresh when online.
 */
const PAGES = "readme-pages-v1";
const ASSETS = "readme-assets-v1";
const DATA = "readme-data-v1";
const KEEP = [PAGES, ASSETS, DATA];
const PRECACHE = ["/", "/offline"];
const PRECACHE_DATA = ["/search-index.json"]; // chapter titles for the offline page
const MAX_ASSETS = 600; // old builds' chunks pile up over deploys; keep the newest ones
const NETWORK_TIMEOUT = 4000; // on a bad connection, fall back to a cached page after this long

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

async function precache() {
  const pages = await caches.open(PAGES);
  await Promise.all([pages.addAll(PRECACHE), caches.open(DATA).then((c) => c.addAll(PRECACHE_DATA))]);
  // the precached pages must also run offline: cache the scripts, styles and fonts they load (best effort)
  const assets = await caches.open(ASSETS);
  for (const path of PRECACHE) {
    const html = await (await pages.match(path)).text();
    const urls = [...new Set(html.match(/\/_next\/static\/[\w./~-]+\.(?:js|css|woff2?)/g) || [])];
    await Promise.all(
      urls.map(async (u) => {
        if (await assets.match(u)) return;
        const res = await fetch(u).catch(() => null);
        if (ok(res)) await assets.put(u, res);
      }),
    );
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (!KEEP.includes(name)) await caches.delete(name);
      const assets = await caches.open(ASSETS);
      const keys = await assets.keys();
      for (const req of keys.slice(0, Math.max(0, keys.length - MAX_ASSETS))) await assets.delete(req);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") return event.respondWith(page(req, url));
  const p = url.pathname;
  if (p.startsWith("/_next/static/") || p.startsWith("/covers/") || p.startsWith("/icons/")) {
    return event.respondWith(cacheFirst(req));
  }
  if (p.endsWith(".txt")) return event.respondWith(networkFirst(req, PAGES, p));
  if (p.endsWith(".json")) return event.respondWith(staleWhileRevalidate(req, p, event));
});

const ok = (res) => res && res.ok && res.type === "basic";

/** Path without trailing slash or .html, so /books/x, /books/x/ and /books/x.html share one entry. */
const pageKey = (url) => url.pathname.replace(/\.html$/, "").replace(/(.)\/$/, "$1");

async function page(req, url) {
  const key = pageKey(url);
  const cache = await caches.open(PAGES);
  const cached = await cache.match(key);
  try {
    const res = await withTimeout(fetch(req), cached ? NETWORK_TIMEOUT : 0);
    if (ok(res)) cache.put(key, res.clone());
    return res;
  } catch {
    return cached ?? (await cache.match("/offline")) ?? Response.error();
  }
}

async function networkFirst(req, cacheName, key) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(key);
  try {
    const res = await withTimeout(fetch(req), cached ? NETWORK_TIMEOUT : 0);
    if (ok(res)) cache.put(key, res.clone());
    return res;
  } catch {
    return cached ?? Response.error();
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(req, { ignoreSearch: true });
  if (cached) return cached;
  const res = await fetch(req);
  if (ok(res)) cache.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(req, key, event) {
  const cache = await caches.open(DATA);
  const cached = await cache.match(key);
  const fresh = fetch(req)
    .then((res) => {
      if (ok(res)) cache.put(key, res.clone());
      return res;
    })
    .catch(() => null);
  if (cached) {
    event.waitUntil(fresh);
    return cached;
  }
  return (await fresh) ?? Response.error();
}

/** Rejects after `ms` (0 = wait for the network as long as it takes). */
function withTimeout(promise, ms) {
  if (!ms) return promise;
  return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);
}
