/* UU ClassBondhu service worker (uu-pwa-app-v1, uu-mobile-theme-update-v1,
   uu-force-update-v1, uu-professional-polish-v1,
   uu-menu-nav-update-v1,
   uu-forum-notify-v1, uu-forum-ui-v2, uu-poll-highlight-v1,
   uu-inapp-update-v1).
   Makes the app installable and usable offline for the app shell.
   Strategy: network-first for the shell (HTML/CSS/JS/manifest) so new
   versions arrive immediately, cache fallback when offline; cache-first
   for icons. Supabase API/storage calls are NEVER cached — board data,
   forum messages and photos always come from the network. */

"use strict";

/* Cache version = release marker: bumping it makes browsers install a
   new worker; the page then auto-applies the update itself
   (uu-inapp-update-v1, deferred only while typing, loop-guarded),
   with the banner as the manual fallback.
   RELEASE CHECKLIST (uu-force-update-v1): bump this together with
   APP_VERSION in app.js and "version" in version.json on every push. */
const CACHE_NAME = "uu-notify-reliable-v1";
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
  /* No skipWaiting() here (uu-mobile-theme-update-v1): the new worker
     waits so the page can show "new update — Refresh" instead of
     swapping versions silently mid-use. First-ever install has no old
     worker to wait behind, so it activates immediately as before. */
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      /* cache:"reload" so precaching can never store a stale shell
         served from the HTTP cache (uu-force-update-v1). */
      cache.addAll(SHELL.map((path) => new Request(path, { cache: "reload" }))))
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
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

  /* version.json must always come straight from the network, never
     from any cache — installed apps compare it against their own
     APP_VERSION to self-detect updates (uu-force-update-v1). */
  if (url.pathname.endsWith("/version.json")) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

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
     Navigations fall back to the cached index page.
     uu-force-update-v1: cache:"no-cache" revalidates with the server so
     a stale HTTP cache can never pin an old shell in an installed app.
     Navigations are re-fetched by URL because some browsers reject a
     non-default cache mode on navigate-mode requests. */
  const networkRequest = request.mode === "navigate"
    ? fetch(request.url, { cache: "no-cache", credentials: "same-origin" })
    : fetch(request, { cache: "no-cache" });
  event.respondWith(
    networkRequest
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

/* uu-menu-nav-update-v1: tapping the "update available" phone
   notification focuses the already-open app (or opens it), so the
   student lands on the in-app update banner. */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data &&
    event.notification.data.url) || "./";
  const url = new URL(target, self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if ("focus" in client) {
            if ("navigate" in client) {
              return client.navigate(url).then((c) => (c || client).focus());
            }
            return client.focus();
          }
        }
        return self.clients.openWindow(url);
      })
  );
});
