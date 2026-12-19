/* دار بر الوالدين — نسخة الآيفون (وأي موبايل يضيفها للشاشة الرئيسية).
   Keeps the program on the phone so it opens without internet, and brings a new version in the background:
   version.json is checked first (tiny), and the program itself is downloaded only when its build number is newer.
   The data is not here: it stays in the phone's own storage (IndexedDB) and is never touched by updates. */
const CACHE = 'dar-birr-1';
const FILES = ['./', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
const buildOf = s => Number((/window\.DAR_BUILD = (\d+);/.exec(s) || [])[1]) || 0;
let last = 0, lastV = null;

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

async function cachedBuild(c) { const r = await c.match('./'); return r ? buildOf(await r.text()) : 0; }
// download a newer program into the cache; it opens at the next launch (or at once with «تحديث الآن»)
async function refresh(c) {
  const v = lastV = await (await fetch('version.json', {cache: 'no-store'})).json();
  if (!(Number(v.build) > await cachedBuild(c))) { last = Date.now(); return v; }
  const r = await fetch('./', {cache: 'no-store'});
  if (!r.ok || buildOf(await r.clone().text()) !== Number(v.build)) throw new Error('not ready yet');
  await c.put('./', r);
  last = Date.now();
  return v;
}

self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  if (q.mode === 'navigate') {
    const c = caches.open(CACHE), up = c.then(refresh).catch(() => {});
    e.waitUntil(up);
    e.respondWith(c.then(async c => (await c.match('./')) || (await up, await c.match('./')) || fetch(q)));
    return;
  }
  e.respondWith(caches.match(q, {ignoreSearch: true}).then(hit => hit || fetch(q)));
});

// the page asks: is there a version newer than the one I am running? (a check right after a launch reuses that launch's look)
self.addEventListener('message', e => {
  if (e.data?.type !== 'check') return;
  e.waitUntil(caches.open(CACHE).then(async c => {
    let ok = true, v = lastV;
    try { if (e.data.manual || Date.now() - last > 60e3) v = await refresh(c); } catch { ok = false; }
    const b = await cachedBuild(c);
    e.source?.postMessage(b > (Number(e.data.build) || 0) ? {type: 'dar-update', build: b, notes: v?.build === b ? v.notes : undefined} : {type: ok ? 'dar-latest' : 'dar-fail'});
  }));
});
