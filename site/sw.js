// 通知の受信、右肩の数字、通信できないときの表示を担当する。
const CACHE = "aijc-1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "papers.json"]))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const r = await fetch(e.request); if (r.ok) await c.put(e.request, r.clone()); return r; }
    catch (err) { const r = await c.match(e.request, { ignoreSearch: true }); if (r) return r; throw err; }
  })());
});
const idb = () => new Promise((ok, ng) => { const r = indexedDB.open("aijc", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); });
async function addUnread(ids) {
  const d = await idb();
  try {
    return await new Promise((ok, ng) => {
      const t = d.transaction("kv", "readwrite"), s = t.objectStore("kv"), g = s.get("unread"); let u;
      g.onsuccess = () => { u = [...new Set([...(g.result || []), ...ids])]; s.put(u, "unread"); };
      t.oncomplete = () => ok(u.length); t.onerror = () => ng(t.error);
    });
  } finally { d.close(); }
}
self.addEventListener("push", (e) => {
  let m = {}; try { m = e.data.json(); } catch {}
  e.waitUntil((async () => {
    try { const n = await addUnread(m.ids || []); if (n && self.navigator.setAppBadge) await self.navigator.setAppBadge(n); } catch {}
    await self.registration.showNotification(m.title || "新着論文", { body: m.body || "", icon: "icon-192.png", tag: "aijc" });
  })());
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((w) => (w[0] ? w[0].focus() : self.clients.openWindow("./"))));
});
