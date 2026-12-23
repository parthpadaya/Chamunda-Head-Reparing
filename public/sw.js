const CACHE_NAME = "chr-pwa-v2";
const PRECACHE_URLS = [
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icon-48.png",
  "/icon-96.png",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-icon.png",
  "/icon.svg",
];

// Never cache API endpoints, admin portal, auth, cart, wishlist, or user form/tracking pages
const PRIVATE_PREFIXES = [
  "/api/",
  "/admin",
  "/login",
  "/cart",
  "/wishlist",
  "/repair-enquiry",
  "/repair-tracking",
  "/contact",
];

function isPrivatePath(pathname) {
  return PRIVATE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/images/") ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.svg" ||
    pathname === "/apple-icon.png" ||
    /^\/icon-\d+\.png$/.test(pathname) ||
    pathname === "/manifest.webmanifest"
  );
}

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Offline | Chamunda Head Reparing</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#08090B;color:#fff;font-family:system-ui,-apple-system,sans-serif;padding:24px;text-align:center}
    .card{max-width:380px;border:1px solid rgba(255,106,0,.35);background:#111419;border-radius:16px;padding:28px}
    h1{font-size:20px;margin:0 0 8px;color:#FF6A00;letter-spacing:.04em;text-transform:uppercase}
    p{color:#BFC5CC;font-size:14px;line-height:1.5;margin:0 0 18px}
    button,a{display:inline-block;background:#FF6A00;color:#08090B;font-weight:700;border:none;border-radius:6px;padding:10px 18px;text-decoration:none;font-size:13px;cursor:pointer}
  </style>
</head>
<body>
  <div class="card">
    <h1>You Are Offline</h1>
    <p>Chamunda Head Reparing requires an encrypted internet connection for live stock, orders, and tracking updates.</p>
    <button onclick="location.reload()">Try Again</button>
  </div>
</body>
</html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "CLEAR_USER_CACHE") {
    event.waitUntil(
      caches.open(CACHE_NAME).then(async (cache) => {
        const requests = await cache.keys();
        await Promise.all(
          requests
            .filter((req) => {
              const path = new URL(req.url).pathname;
              return !PRECACHE_URLS.includes(path);
            })
            .map((req) => cache.delete(req)),
        );
      }),
    );
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Enforce encrypted HTTPS/localhost context and never cache private/user-input routes
  if (isPrivatePath(url.pathname)) return;

  // Static icons, images, and immutable JS/CSS chunks: Stale-While-Revalidate
  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((res) => {
            if (res && res.status === 200 && res.type === "basic") {
              cache.put(request, res.clone());
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkPromise;
      }),
    );
    return;
  }

  // Public page navigations without query parameters: Network-First with offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (!url.search && res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(async () => {
          if (!url.search) {
            const cached = await caches.match(request);
            if (cached) return cached;
          }
          return new Response(OFFLINE_HTML, {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }),
    );
  }
});
