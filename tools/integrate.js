// 把交出的區塊插進 index.html 主程式的最後面（最後一版之後、結尾的「})();」之前），並檢查主程式語法
// （第 142b 版以後的區塊都接在 requestAnimationFrame(frame); 後面，所以插入點改成主程式結尾。）
// 用法：node tools/integrate.js tools/gemini/work/v80/block.js [--dry]
const fs = require('fs'), path = require('path'), os = require('os');
const { spawnSync } = require('child_process');
const [blockFile, dry] = process.argv.slice(2);
const file = path.resolve(__dirname, '..', 'index.html');
const HEAD = "<script>\n(function(){\n'use strict';", TAIL = '\n})();\n</script>';
// 主程式結尾：最後一個版本標頭之後的第一個「})();＋</script>」
const findEnd = (t) => { const k = t.lastIndexOf('\n// ===== 第 '); return k < 0 ? -1 : t.indexOf(TAIL, k); };
let h = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const start = h.indexOf(HEAD), end = findEnd(h);
if (start < 0 || h.indexOf(HEAD, start + 1) >= 0 || end < start) { console.log('找不到主程式的開頭或結尾（<script>(function(){ … })();</script>）'); process.exit(1); }
const block = fs.readFileSync(blockFile, 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
const title = (block.match(/\/\/ ===== (第 \d+ 版[^=]*)=====/) || [])[1];
if (!title) { console.log('區塊第一行缺少「// ===== 第 XX 版：標題 =====」'); process.exit(1); }
if (h.includes(block.split('\n')[0])) { console.log('index.html 已經有這一版了：' + title.trim()); process.exit(1); }
h = h.slice(0, end).replace(/\n+$/, '') + '\n\n' + block.trimEnd() + '\n' + h.slice(end);
const s = h.slice(start + 8, findEnd(h) + '\n})();\n'.length);
const tmp = path.join(os.tmpdir(), 'jiazou-check.js'); fs.writeFileSync(tmp, s);
const r = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
if (r.status !== 0) { console.log('整合後語法錯誤：\n' + r.stderr.slice(0, 800)); process.exit(2); }
if (dry === '--dry') { console.log('語法正確（試跑，沒有寫入）：' + title.trim()); process.exit(0); }
fs.writeFileSync(file, h);
console.log('已插入：' + title.trim());
