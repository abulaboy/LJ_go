// 重新產生「北海道棒球場開場計算的存檔」：index.html 裡的 const FROZEN_161（第 161 版加入）
//
// 這是什麼：第 117、122 版每次開網頁都要花 2～3 秒幫球場補牆、補樓梯、補護欄的碰撞盒，而且每次算出來都一樣。
//           第 161 版把算好的結果存進 index.html，開場直接套用；套用前會核對「球場碰撞盒指紋」，對不上就照舊重算。
// 什麼時候要跑：改了會影響球場碰撞盒的東西之後（例如替換第 47 版球場本體、改第 117／122 版）。
//           沒跑也不會壞，只是指紋對不上、開場又變慢。跑完記得重跑 make_smooth.js、make_office.js。
// 用法：cd tools && CHROME_PATH=瀏覽器路徑 node refreeze161.js          （過期就改寫 index.html）
//                                          node refreeze161.js --check  （只檢查，不寫入；過期時結束碼 3）
// 做法：用 ?nofrozen=1&cap161=1 開兩次（電腦、手機兩種大小），讓原本的程式重算並記下結果；兩次一樣才存。
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const file = path.resolve(__dirname, '..', 'index.html');
const check = process.argv.includes('--check');
const START = 'const FROZEN_161 = {', END = '\n};\n';
const J = JSON.stringify;
const die = (m, c) => { console.log(m); process.exit(c || 1); };
const num = (v) => { if (typeof v !== 'number' || !isFinite(v)) throw new Error('不是數字：' + v); return String(v); };
const sameKeys = (o, ks) => J(Object.keys(o)) === J(ks);

async function capture(html, three, W, H) {
  const mob = W < 600;
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: mob, isMobile: mob });
    const p = await ctx.newPage();
    await p.route('**/*', r => {
      const u = r.request().url();
      if (u.includes('three.min.js')) return r.fulfill({ body: three, contentType: 'application/javascript' });
      if (u.startsWith('http://t.local/')) return r.fulfill({ body: html, contentType: 'text/html; charset=utf-8' });
      return r.abort();
    });
    await p.goto('http://t.local/x.html?dbg=1&nofrozen=1&cap161=1', { timeout: 300000, waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.__lazyEscon161 && window.__lazyEscon161.cap && window.__lazyEscon161.cap.v117 && window.__lazyEscon161.cap.v122, null, { timeout: 300000 });
    return await p.evaluate(() => window.__lazyEscon161.cap);
  } finally { await b.close(); }
}

function gen(cap) {
  const a = cap.v117, c = cap.v122, XZ = ['x0', 'x1', 'z0', 'z1'];
  // 第 117 版：每個碰撞盒的欄位與順序要跟遊戲裡還原用的寫法一樣
  const K117 = XZ.concat(['top', 'bot', 'on', '__esconV117', '__tag']);
  a.cols.forEach(o => { if (!sameKeys(o, K117) || o.on !== true || o.__esconV117 !== true) throw new Error('第 117 版的碰撞盒格式變了：' + J(o)); });
  const tags117 = [...new Set(a.cols.map(o => o.__tag))].sort();
  const rows117 = a.cols.map(o => '[' + XZ.concat(['top', 'bot']).map(k => num(o[k])).concat(tags117.indexOf(o.__tag)).join(',') + ']').join(',');
  const stats = {}; ['added', 'skipped', 'stairsFixed', 'railsAdded'].forEach(k => { stats[k] = a.extra.stats[k]; });
  // 第 122 版：step 的欄位順序是 top、bot；rail／wall 是 bot、top
  const tags122 = ['step', 'rail', 'wall'], TAIL = ['on', '__v122Tag', '__v122Note'];
  const KTOP = XZ.concat(['top', 'bot'], TAIL), KBOT = XZ.concat(['bot', 'top'], TAIL), topFirst = {};
  c.cols.forEach(o => {
    const t = o.__v122Tag, tf = sameKeys(o, KTOP);
    if (tags122.indexOf(t) < 0 || o.on !== true || !(tf || sameKeys(o, KBOT)) || (t in topFirst && topFirst[t] !== tf)) throw new Error('第 122 版的碰撞盒格式變了：' + J(o));
    topFirst[t] = tf;
  });
  tags122.forEach(t => { if (!(t in topFirst)) throw new Error('第 122 版少了一種碰撞盒：' + t); });
  const notes122 = [...new Set(c.cols.map(o => o.__v122Note))].sort();
  const rows122 = c.cols.map(o => '[' + XZ.concat(['top', 'bot']).map(k => num(o[k])).concat(tags122.indexOf(o.__v122Tag), notes122.indexOf(o.__v122Note)).join(',') + ']').join(',');
  return `const FROZEN_161 = {
  v117: { fp: ${J(a.fp)}, stats: ${J(stats)}, meshCount: ${num(a.extra.meshCount)},
    tags: ${J(tags117)},
    rows: [${rows117}] },
  v122: { fp: ${J(c.fp)}, tags: ${J(tags122)}, topFirst: ${J(tags122.map(t => topFirst[t]))},
    notes: ${J(notes122)},
    walk: ${J(c.extra.walk)},
    rows: [${rows122}] }
};
`;
}

(async () => {
  const html = fs.readFileSync(file, 'utf8');
  const a = html.indexOf(START), b = a < 0 ? -1 : html.indexOf(END, a);
  if (a < 0 || b < 0 || html.indexOf(START, a + 1) >= 0) die('index.html 裡找不到唯一的「const FROZEN_161 = {」區段');
  const three = fs.readFileSync(path.join(__dirname, 'node_modules', 'three', 'build', 'three.min.js'));
  const c1 = await capture(html, three, 1100, 700), c2 = await capture(html, three, 375, 812);
  if (J(c1) !== J(c2)) die('兩次重算的結果不一樣（球場的開場計算變得跟畫面大小或時間有關），不能存。', 2);
  const text = gen(c1), cur = html.slice(a, b + END.length);
  console.log('第 117 版：' + c1.v117.cols.length + ' 個碰撞盒（指紋 ' + c1.v117.fp + '）；第 122 版：' + c1.v122.cols.length + ' 個（指紋 ' + c1.v122.fp + '）');
  if (cur === text) return console.log('存檔是最新的，不用改。');
  if (check) die('存檔過期了：請跑 node refreeze161.js 重新產生。', 3);
  fs.writeFileSync(file, html.slice(0, a) + text + html.slice(b + END.length));
  console.log('已更新 index.html 裡的 FROZEN_161（' + cur.length + ' → ' + text.length + ' 字）。記得重跑 make_smooth.js、make_office.js 再測試。');
})().catch(e => die('失敗：' + (e && e.message || e)));
