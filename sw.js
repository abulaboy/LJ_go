/* 家裡走走：沒有網路也能開（第 163 版加入）
   - 遊戲頁面（根目錄、smooth/、office/）：有網路一律抓最新版，順便存一份；沒網路（或 8 秒連不上）才用存下來的那一份。
   - three.js（固定版本的檔案）：存過就直接用。
   - 其他東西（字型、廣播、線上同房、舊版存檔資料夾）完全不碰。
   要停用：把這個檔案的內容換成「self.addEventListener('install',()=>self.skipWaiting());
   self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));」再推上去。 */
const VER = 'jz-v1';
const PAGES = VER + '-pages', LIBS = VER + '-libs', ICONS = VER + '-icons';
const SCOPE = new URL('./', self.location.href);            // sw.js 所在的資料夾
const PAGE_RE = /^(?:|smooth\/|office\/)(?:index\.html)?$/;
const LIB_RE = /\/three@0\.149\.0\/build\/three\.min\.js$/;
const LIB_HOSTS = ['cdn.jsdelivr.net', 'unpkg.com'];

self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('jz-') && !k.startsWith(VER + '-')).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url; try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin === SCOPE.origin && url.pathname.startsWith(SCOPE.pathname)) {
    const rel = url.pathname.slice(SCOPE.pathname.length);
    if (req.mode === 'navigate' && PAGE_RE.test(rel)) { e.respondWith(page(e, req, url)); return; }
    if (/^pwa\/[\w.-]+$/.test(rel)) { e.respondWith(icon(e, req)); return; }
    return;
  }
  if (LIB_HOSTS.indexOf(url.hostname) >= 0 && LIB_RE.test(url.pathname)) { e.respondWith(lib(e, url)); }
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }

// 遊戲頁面：網路優先
async function page(e, req, url) {
  const key = url.origin + url.pathname.replace(/index\.html$/, '');
  const cache = await caches.open(PAGES);
  const cached = await cache.match(key);
  try {
    const net = await (cached ? Promise.race([fetch(req), timeout(8000)]) : fetch(req));
    if (net && net.ok && net.type === 'basic') e.waitUntil(cache.put(key, net.clone()).catch(() => {}));
    return net;
  } catch (err) {
    if (cached) return cached;
    throw err;
  }
}

// three.js：存過就用；兩個來源存的是同一個檔案，可以互相頂替
async function lib(e, url) {
  const cache = await caches.open(LIBS);
  const hit = await cache.match(url.href);
  if (hit) return hit;
  try {
    const net = await fetch(url.href, { mode: 'cors', credentials: 'omit' });
    if (net && net.ok) e.waitUntil(cache.put(url.href, net.clone()).catch(() => {}));
    if (net && net.ok) return net;
    throw new Error('bad status');
  } catch (err) {
    for (const h of LIB_HOSTS) {
      const other = await cache.match('https://' + h + (h === 'unpkg.com' ? '/three@0.149.0/build/three.min.js' : '/npm/three@0.149.0/build/three.min.js'));
      if (other) return other;
    }
    throw err;
  }
}

// 圖示與 manifest：網路優先，沒網路用存的
async function icon(e, req) {
  const cache = await caches.open(ICONS);
  try {
    const net = await fetch(req);
    if (net && net.ok && net.type === 'basic') e.waitUntil(cache.put(req.url, net.clone()).catch(() => {}));
    return net;
  } catch (err) {
    const hit = await cache.match(req.url);
    if (hit) return hit;
    throw err;
  }
}
