// Lets the student app open without signal. It keeps only the app's own files and exercise pictures.
// Answers from the server (names, workouts, logins) live on another address and never pass through here.
const APP = 'treino-aluno-app-__VERSION__', PICS = 'treino-aluno-fotos', BASE = '/treino/', FILES = __FILES__, KEEP = 150;

self.addEventListener('install', (e) => { e.waitUntil(caches.open(APP).then((c) => c.addAll([BASE, ...FILES])).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  // Only this app's old copies: the address is shared with other gym pages.
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('treino-aluno-app-') && k !== APP).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
  if (e.request.mode === 'navigate') { if (url.pathname === BASE) e.respondWith(page()); return; }
  if (FILES.includes(url.pathname)) e.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetch(e.request)));
  else if (url.pathname.startsWith(BASE + 'media/')) e.respondWith(picture(e.request, url.pathname));
});
/** The newest version when there is signal; the kept one after 4 seconds without an answer. */
async function page() {
  const kept = await (await caches.open(APP)).match(BASE);
  const stop = new AbortController(), clock = setTimeout(() => stop.abort(), 4000);
  try { const r = await fetch(BASE, { signal: stop.signal }); return r.ok || !kept ? r : kept; } catch { return kept ?? Response.error(); } finally { clearTimeout(clock); }
}
async function picture(request, path) {
  const box = await caches.open(PICS), hit = await box.match(path);
  if (hit) return hit;
  const r = await fetch(request);
  if (r.ok && r.status === 200) { await box.put(path, r.clone()); const all = await box.keys(); for (const old of all.slice(0, Math.max(0, all.length - KEEP))) await box.delete(old); }
  return r;
}
