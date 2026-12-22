/* All Oddz – Offline-Zwischenspeicher. Bei jeder neuen Version die Zahl bei CACHE erhöhen. */
const CACHE = "all-oddz-v57.1";
const DATEIEN = ["./", "./index.html", "./manifest.webmanifest", "./appicon-192.png", "./appicon-512.png", "./apple-touch-appicon.png"];

self.addEventListener("install", (e) => {
	e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
	e.waitUntil(
		caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
	);
});

/* Aus dem Speicher starten (schnell, offline) und im Hintergrund die neueste Version nachladen */
self.addEventListener("fetch", (e) => {
	if (e.request.method !== "GET") return;
	e.respondWith(
		caches.match(e.request, { ignoreSearch: true }).then((cached) => {
			const netz = fetch(e.request)
				.then((r) => {
					if (r && r.ok && new URL(e.request.url).origin === location.origin) {
						const kopie = r.clone();
						caches.open(CACHE).then((c) => c.put(e.request, kopie));
					}
					return r;
				})
				.catch(() => cached);
			return cached || netz;
		}),
	);
});
