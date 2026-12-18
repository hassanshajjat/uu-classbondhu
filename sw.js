/* UU ClassBondhu service worker (uu-pwa-app-v1).
   Makes the app installable and usable offline for the app shell.
   Strategy: network-first for the shell (HTML/CSS/JS/manifest) so new
   versions arrive immediately, cache fallback when offline; cache-first
   for icons. Supabase API/storage calls are NEVER cached — board data,
   forum messages and photos always come from the network. */

"use strict";

const CACHE_NAME = "uu-pwa-app-v1";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  /* Never intercept Supabase (board, forum, polls, auth, storage) or any
     other cross-origin request — live data must stay live. */
  if (url.origin !== self.location.origin) return;

  const isIcon = url.pathname.includes("/icons/");
  if (isIcon) {
    /* Icons rarely change: cache-first, refresh in the background. */
    event.respondWith(
      caches.match(request, { ignoreSearch: true }).then((cached) => {
        const network = fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        }).catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  /* App shell: network-first so updates land at once (the ?v= cache-bust
     in index.html also helps), falling back to the cached shell offline.
     Navigations fall back to the cached index page. */
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request, { ignoreSearch: true })
          .then((cached) => cached ||
            (request.mode === "navigate"
              ? caches.match("./index.html")
              : Response.error())))
  );
});
