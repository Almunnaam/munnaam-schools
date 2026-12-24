// منظومة إدارة المدرسة — Service Worker
// يخزّن هيكل التطبيق فقط (الصفحة والأيقونات)، ولا يخزّن أي بيانات API:
// طلبات RPC إلى مشروع «المنعم للمدارس» تمر من الشبكة دائماً.
const CACHE = "munnaam-school-app-v2";
const SHELL = [
  "./",
  "./index.html",
  "./config.js",
  "./manifest.webmanifest",
  "./icon.svg"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // لا تخزين لبيانات API أبداً: غير GET، أو أي أصل آخر (Supabase)، أو مسارات rest/rpc
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.includes("/rest/") || u.pathname.includes("/rpc/")) return;
  // config.js من الشبكة أولاً حتى يصل ربط المشروع الجديد دون انتظار تحديث الكاش
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const c = r.clone();
        caches.open(CACHE).then((x) => x.put(e.request, c));
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
