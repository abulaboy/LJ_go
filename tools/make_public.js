// 產生「公開版」（家裡進不去）：node tools/make_public.js 輸出檔案
// 預設寫到 ../bebeno-go/play/index.html（網址 https://bebenogo.com/play/）。主線每次更新後都要重跑，用 tools/release.sh 會一起做。
// 和主線的差別：
//   1. 起點在 BEBENO 公司；家門鎖著，走不進去、傳送不到，家裡的東西整個拿掉
//   2. 陽台拍的兩張真照片換成空白圖、家的平面圖不顯示、孩子名字改成哥哥／弟弟
//   3. 真實球隊與球員名字換成虛構的
//   4. 程式的註解全部拿掉（裡面有家裡的說明），不連主線網址
// 最後會檢查禁用字，還有殘留就停下來不寫檔。
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const dest = path.resolve(process.argv[2] || path.join(root, '..', 'bebeno-go', 'play', 'index.html'));
let s = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const must = (a, b, all) => { if (!s.includes(a)) throw new Error('找不到（主線可能改過寫法）：' + a.slice(0, 80)); s = all ? s.split(a).join(b) : s.replace(a, () => b); };
const NAME = 'BEBENO 走走';

// ---- 真照片 ----
const PIX = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
let photos = 0; s = s.replace(/data:image\/jpeg;base64,[A-Za-z0-9+/=]{2000,}/g, () => { photos++; return 'data:image/jpeg;base64,' + PIX; });
if (photos !== 2) throw new Error('真照片應該有 2 張，找到 ' + photos + ' 張：請確認新加的照片能不能公開');

// ---- 真實球隊、球員 ----
const SUR = ['青空', '北風', '雪山', '湖水', '白樺', '星野川', '向日', '麥田', '薰衣', '松林', '小熊', '雲海', '石橋川', '早安', '月見', '火花'], GIV = ['一郎', '二郎', '三郎', '四郎', '五郎', '六郎', '七郎', '八郎', '九郎', '十郎'];
const nameMap = {}; let nn = 0; const fake = (n) => { const k = n.replace(/\s/g, ''); return nameMap[k] || (nameMap[k] = SUR[nn % SUR.length] + ' ' + GIV[Math.floor(nn++ / SUR.length) % GIV.length]); };
const zone = (a, b, fn) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('找不到區段 ' + a); s = s.slice(0, i) + fn(s.slice(i, j)) + s.slice(j); };
const rename = (t) => t.replace(/name: '([^']+)'/g, (m, n) => "name: '" + fake(n) + "'");
const TEAMS = ['海風隊', '港都隊', '森林隊', '野牛山隊', '雪獅隊', '晨光隊', '條紋隊', '星星隊', '鯉魚旗隊', '燕子隊', '飛龍隊', '彩虹隊'], teamKeys = [];
zone('window.__lineup73 = {', '\n  };', (t) => { t = rename(t); let m; const re = /^\s*'([^']+)': \[/gm; while ((m = re.exec(t))) teamKeys.push(m[1]); return t; });
teamKeys.forEach((k, i) => { s = s.split(k).join(TEAMS[i % TEAMS.length]); });
zone('var __LU_LINEUP = [', '];', rename); zone('var __LU2_ROSTER = [', '];', rename);
[['大谷翔平', '傳說球員'], ['達比修有與傳說球員', '傳奇投手'], ['日本ハム', '主隊'], ['FIGHTERS FLAGSHIP STORE', 'TEAM FLAGSHIP STORE'], ['FIGHTERS FAMILY SHOP', 'FAMILY SHOP'], ['FIGHTERS', 'HOME'], ['Go Fighters', 'Go Go'], ['鬥士', '主隊']].forEach(([a, b]) => { s = s.split(a).join(b); });

// ---- 名字與文字 ----
s = s.split('Lucas').join('哥哥').split('Jasper').join('弟弟').split('/lucas|jasper/i').join('/哥哥|弟弟/').replace(/'lucas'/g, "'boyA'").replace(/'jasper'/g, "'boyB'");
must('https://abulaboy.github.io/LJ_go/pwa/icon-512.png', 'https://bebenogo.com/logo.jpg'); must('repos/abulaboy/LJ_go/commits', 'repos/abulaboy/bebeno-go/commits');
s = s.replace(/<link rel="manifest"[^>]*>/, '').replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="/icon-64.png">').replace(/<link rel="apple-touch-icon"[^>]*>/, '<link rel="apple-touch-icon" href="/icon-180.png">');
s = s.split('把家裡做成 3D，全家人可以一起在裡面走動、互動、到處玩。').join('用瀏覽器就能玩的 3D 小世界：棒球場、遊樂園、溜冰場、怪獸樂園，還有 BEBENO 公司。');
must('家裡走走 最新更新', '網站最新更新'); s = s.split('家裡走走').join(NAME);
must('、走出家門對面就是 BEBENO 公司', ''); must("say('回到家裡客廳。')", "say('回到 BEBENO 公司。')", true); must("['home','🏠 家（客廳）'],", '');
must("panel(0,'家',", "panel(0,'公司',"); must("DNAME={home:'家'", "DNAME={home:'公司'"); must("'客廳有聖誕樹喔' : '客廳的聖誕樹下有今天的禮物'", "'大家都戴上聖誕帽了' : '大家都戴上聖誕帽了'");
must('async function netStart(){', "async function netStart(){netStatus('線上：公開版不連線');return;");
must('</head>', '<link rel="canonical" href="https://bebenogo.com/play/"><meta property="og:url" content="https://bebenogo.com/play/"></head>');

s = s.split('家・16 樓').join('16 樓電梯廳').split('歡迎回家').join('四處逛逛吧').split('🏠 回家').join('🏢 回公司');

s = s.split('打屁股').join('拍拍背');

// ---- 家門鎖起來 ----
const block = `
(function () {
  'use strict';
  try {
    var HOME = ['toy', 'game', 'bath1', 'bath0', 'hall', 'foyer', 'living', 'dining', 'study', 'master', 'closet', 'bath2', 'laundry', 'balcony'], R = [], OX0 = -7.3, OZ0 = 9.6;
    ROOMS.forEach(function (r) { if (!r.venue && HOME.indexOf(r.id) >= 0) (r.m || []).forEach(function (b) { R.push(b); }); });
    var inHome = function (x, z, k) { for (var i = 0; i < R.length; i++) { var b = R[i]; if (x > b[0] + k && x < b[2] - k && z > b[1] + k && z < b[3] - k) return true; } return x > 2.3 + k && x < 14.6 && z > 0.2 && z < 19.4; };
    [['x', OX0], ['z', OZ0], ['h', 0]].forEach(function (q) { Object.defineProperty(HOME_AT, q[0], { get: function () { return q[1]; }, set: function () {} }); });
    col(2.22, 2.5, 2.8, 9); col(2.22, 2.5, 9, 14.6);
    things.forEach(function (t) { if (inHome(t.x, t.z, -0.3) && t.x > 2.0) { t.label = function () { return ''; }; t.go = function () {}; t.r = 0; } });
    // 家裡的東西整個拿掉（人物、公司、其他場景不動）
    var P = new Set(), bb = new THREE.Box3(), im = new THREE.Matrix4(), v = new THREE.Vector3(), cut = 0;
    var clean = function () {
      P.clear(); kids.forEach(function (k) { k.g.traverse(function (o) { P.add(o); }); }); scene.updateMatrixWorld(true);
      var kill = [];
      scene.traverse(function (o) {
        if (P.has(o) || o.__pubOk || !(o.isMesh || o.isLine || o.isPoints || o.isSprite || o.isPointLight || o.isSpotLight)) return; o.__pubOk = 1; bb.makeEmpty();
        if (o.isInstancedMesh) { for (var i = 0; i < o.count; i++) { o.getMatrixAt(i, im); v.setFromMatrixPosition(im).applyMatrix4(o.matrixWorld); bb.expandByPoint(v); } }
        else if (o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); }
        else { o.getWorldPosition(v); bb.expandByPoint(v); }
        if (bb.isEmpty() || bb.max.x - bb.min.x > 30 || bb.max.z - bb.min.z > 30) return;
        if (inHome((bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2, 0.12)) kill.push(o);
      });
      kill.forEach(function (o) { cut++; if (o.children.length) { Object.defineProperty(o, 'visible', { get: function () { return false; }, set: function () {} }); } else if (o.parent) o.parent.remove(o); });
    };
    clean(); setTimeout(clean, 3000); setInterval(clean, 12000);
    // 封起來的門牆：蓋住整個門口，外面看起來就是一扇關著的門
    var M = function (c, r) { return new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: r }); }, W = function (w, h, d, m, x, y, z) { var o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.__pubOk = 1; scene.add(o); return o; };
    W(0.08, 2.75, 5.9, M('#e9e4dc', 0.9), 2.24, 1.375, 5.95); W(0.05, 2.2, 1.12, M('#6b4a34', 0.6), 2.18, 1.1, 7.1); W(0.05, 2.08, 0.98, M('#8a6246', 0.55), 2.16, 1.04, 7.1); W(0.06, 0.05, 0.16, M('#d8b46a', 0.3), 2.11, 1.02, 6.76);
    try { for (var si = STAMPS.length - 1; si >= 0; si--) if (HOME.indexOf(STAMPS[si][0]) >= 0) STAMPS.splice(si, 1); } catch (e) {}
    var last = [OX0, OZ0], spots = [[-0.4, 6.4], [0.3, 5.2], [1.1, 6.6], [0.4, 7.9]], told = 0;
    var bring = function () { kids.forEach(function (k, i) { if (k !== A && k.pos && inHome(k.pos.x, k.pos.z, -0.2)) { k.seat = null; k.pos.x = spots[i % 4][0]; k.pos.z = spots[i % 4][1]; if (k.path) k.path = null; } }); };
    tpTo(OX0, OZ0, 0); bring(); try { yaw = Math.PI; pitch = 0.2; dist = 4; } catch (e) {}
    var st = document.createElement('style'); st.textContent = 'body.pub-hall #map,body.pub-hall #v171-mini{visibility:hidden!important;clip-path:inset(50%)!important;opacity:0!important}#voiceB{visibility:hidden!important}'; document.head.appendChild(st);
    var prev = window.__moreTick2, acc = 9;
    window.__moreTick2 = function (dt, t) {
      if (prev) prev(dt, t);
      if (inHome(pos.x, pos.z, -0.05)) { tpTo(last[0], last[1], A.heading); if (performance.now() - told > 4000) { told = performance.now(); say('這扇門鎖著，去別的地方玩吧！'); } }
      else if (Math.abs(pos.x) < 60 && Math.abs(pos.z) < 60) { last[0] = pos.x; last[1] = pos.z; }
      if ((acc += dt || 0.016) > 0.4) { acc = 0; bring(); var r = roomAt(pos.x, pos.z); document.body.classList.toggle('pub-hall', !!r && !r.venue && !/^jio/i.test(r.id)); }
    };
    window.__pub = { rooms: R.length, inHome: inHome, cut: function () { return cut; } };
  } catch (e) { window.__pub = { err: String(e && e.stack || e) }; }
})();
`;
const at = (() => { const i = s.indexOf('// ===== 第 176 版'); const j = s.indexOf('\n})();\n</script>', i); if (i < 0 || j < 0) throw new Error('找不到主程式結尾'); let k = j; for (;;) { const n = s.indexOf('\n})();\n</script>', k + 5); if (n < 0) break; k = n; } return j; })();
s = s.slice(0, at) + '\n' + block + s.slice(at);

// ---- 拿掉註解與空白 ----
const esbuild = require('esbuild');
s = s.replace(/<!--(?!\[)[\s\S]*?-->/g, '').replace(/<script>([\s\S]*?)<\/script>/g, (m, c) => '<script>' + esbuild.transformSync(c, { loader: 'js', minifyWhitespace: true, charset: 'utf8', legalComments: 'none' }).code.replace(/<\/script/gi, '<\\/script') + '</script>');
s = s.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, c, z) => a + c.replace(/\/\*[\s\S]*?\*\//g, '') + z);
const beacon = `<script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "ddc186816940495cb1798a5f5b9c0a5a"}'></script>`;
s = s.includes('</body>') ? s.replace(/<\/body>(?![\s\S]*<\/body>)/, () => beacon + '</body>') : s + beacon;

// ---- 禁用字檢查 ----
const BAN = ['Lucas', 'Jasper', 'lucas', 'jasper', 'LJ_go', '家裡走走', '大谷', '達比修', 'FIGHTERS', 'Fighters', '日本ハム', 'ソフトバンク', 'タイガース', 'JIO 公司', '陽台拍的'].concat(teamKeys, Object.keys(nameMap).filter((n) => n.length > 3));
const left = BAN.filter((w) => s.includes(w)); if (left.length) throw new Error('公開版還有不該出現的字：' + left.join('、'));
fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, s);
console.log('已產生公開版', dest, s.length, 'chars；換掉球員', Object.keys(nameMap).length, '位、球隊', teamKeys.length, '隊');
