// Minimal service worker so the admin can be installed as an app.
// Always uses the network (no offline cache), so data stays live.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
