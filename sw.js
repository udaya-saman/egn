// Change the cache version whenever an app-shell asset changes.
const cacheName = "egrama-field-v1-20261207a";
const shell = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./style.css",
  "./app.js",
  "./schema.js",
  "./registry.js",
  "./requests.js",
  "./store.js",
  "./ui.js",
  "./settings.js",
  "./reports.js",
  "./google.js",
  "./assets/field-desk.webp",
  "./assets/divisions.json",
  "./assets/icons.svg",
  "./assets/NotoSansSinhala.woff2",
  "./assets/NotoSansSinhala-LICENSE.txt",
  "./assets/AbhayaLibre-SemiBold.ttf",
  "./assets/DMSans.ttf",
  "./assets/icon-180.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/AbhayaLibre-LICENSE.txt",
  "./assets/DMSans-LICENSE.txt",
  "./assets/Lucide-LICENSE.txt",
];
const assets = new Set(
  shell.map((p) => new URL(p, self.registration.scope).href),
);
async function populate() {
  const cache = await caches.open(cacheName);
  await cache.addAll(
    shell.map(
      (p) =>
        new Request(new URL(p, self.registration.scope), { cache: "reload" }),
    ),
  );
}
self.addEventListener("install", (event) => event.waitUntil(populate()));
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith("egrama-field-") && name !== cacheName)
          await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin)
    return;
  if (
    event.request.mode === "navigate" &&
    (url.pathname === new URL(self.registration.scope).pathname ||
      url.pathname ===
        new URL("./index.html", self.registration.scope).pathname)
  ) {
    event.respondWith(
      caches
        .open(cacheName)
        .then((c) => c.match(new URL("./index.html", self.registration.scope)))
        .then((r) => r || fetch(event.request)),
    );
    return;
  }
  if (assets.has(url.href))
    event.respondWith(
      caches
        .open(cacheName)
        .then((c) => c.match(event.request))
        .then((r) => r || fetch(event.request)),
    );
});
self.addEventListener("message", (event) => {
  if (event.data === "refresh")
    event.waitUntil(
      populate().then(
        () => event.ports[0]?.postMessage("ok"),
        () => event.ports[0]?.postMessage("error"),
      ),
    );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const scope = self.registration.scope;
      const all = await self.clients.matchAll({ type: "window" });
      const app = all.find((c) => c.url.startsWith(scope));
      if (app) {
        await app.navigate(scope + "#tasks");
        return app.focus();
      }
      return self.clients.openWindow(scope + "#tasks");
    })(),
  );
});
