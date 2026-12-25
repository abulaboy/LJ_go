// 第 171～172 版：走廊、公司辦公室、投手、滑板車、按鈕、會議室螢幕與電視直播
//   node run.js ../index.html scenarios/escon171.js [375 812]
module.exports = async (p) => {
  const W = ms => p.waitForTimeout(ms);
  const ok = (n, pass, more) => console.log((pass ? 'OK　　 ' : '有問題 ') + n + ' ' + JSON.stringify(more === undefined ? '' : more));
  const E = (f, a) => p.evaluate(f, a);
  await W(6000);
  ok('走廊的板子拿掉了', await E(() => __v171.board === 2 && !window.__T.things.some(t => Math.abs(t.x - 7.1) < 0.1 && t.z > 12.3 && t.z < 13.6 && /去「/.test(t.label()))));
  const go = await E(() => { document.getElementById('goPanel').hidden = false; const r = [...document.querySelectorAll('#goList button, #goPanel button')].map(b => b.offsetWidth > 0 ? (b.textContent.trim() || b.getAttribute('aria-label') || '') : '').filter(t => /JIO|BEBENO|派工/.test(t)); document.getElementById('goPanel').hidden = true; return r; });
  ok('去哪裡只有一個公司連結、沒有派工流程', go.length === 1 && /BEBENO 公司/.test(go[0]), go);
  await E(() => { window.__w = []; const s = document.getElementById('v160-toast'); setInterval(() => { const b = document.querySelector('#banner'); const t = (s ? s.textContent : '') + (b ? b.textContent : ''); if (/歡迎.*(JIO|BEBENO)/.test(t)) window.__w.push(window.__dbg.pos()[0]); }, 60); window.__dbg.tp(-0.4, 7, -Math.PI / 2); });
  await W(5000); const w0 = await E(() => window.__w.length);
  const w = await E(() => { const T = window.__T; T.step(0, 0, 0); let k = 0; for (; k < 1200 && T.pos.x > -7; k++) T.step(-1.9, 0, 1 / 60); return [T.pos.x, T.pos.z]; });
  ok('大門外不會出現歡迎詞', w0 === 0, w0);
  ok('從大門外直直走得進辦公區', w[0] < -6.9, w);
  await W(3500);
  const s = await E(() => window.__v171);
  ok('接待大廳、茶水間、影印機都改好', s.foyer && s.pantry && s.copier && !s.err, s);
  const pan = await E(() => { const T = window.__T, o = []; for (const z of [9.4, 9.9, 10.4, 10.9, 11.4]) { window.__dbg.tp(-8.3, z, 0); T.step(0, 0, 0); for (let k = 0; k < 200; k++) T.step(-1.9, 0, 1 / 60); o.push(T.pos.x < -9.6); } return o; });
  ok('茶水間整排都走得進去', pan.every(Boolean), pan);
  await E(() => window.__dbg.tp(-7.3, 13, 0)); await W(3000);
  const m = []; for (let i = 0; i < 5; i++) { m.push(await E(() => { const c = document.getElementById('v171-mini'); const d = c.getContext('2d').getImageData(0, 0, 234, 320).data; let h = 0; for (let k = 0; k < d.length; k += 97) h = (h * 31 + d[k]) | 0; return h; })); await W(500); }
  ok('小地圖不會閃（連看五次一樣）', new Set(m).size === 1, m);
  const v = await E(() => { const b = document.querySelectorAll('#v171-view button'), r = []; b[0].click(); r.push(window.__JIO_FPV.isActive(), b[0].getAttribute('aria-pressed')); b[1].click(); r.push(window.__JIO_FPV.isActive(), b[1].getAttribute('aria-pressed')); return r; });
  ok('第一人稱／第三人稱切得動', v[0] === true && v[1] === 'true' && v[2] === false && v[3] === 'true', v);
  await E(() => { window.__dbg.tp(10.4, 6.9, Math.PI); window.__dbg.cam(0, 0.15, 3); window.__T.things.find(t => /客廳電視看直播/.test(t.label())).go(); }); await W(3500);
  const tv = await E(() => { const r = document.getElementById('v175-rc'), b = [...r.querySelectorAll('button')].filter(x => x.offsetWidth), hit = b.map(x => { const q = x.getBoundingClientRect(); return document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) === x; }), f = () => document.querySelector('#v175-box iframe'), s1 = f().src, q = document.getElementById('v175-box').getBoundingClientRect(); b.find(x => x.textContent === '▶').click(); const s2 = f().src; b.find(x => /放大/.test(x.textContent)).click(); const full = __v175.full; b.find(x => x.textContent === '✖').click(); return [/mute=1/.test(s1), hit.every(Boolean), s1 !== s2, q.width > 100 && q.left < innerWidth && q.right > 0 && Math.abs(q.width / q.height - 1.8) < 0.3, full, r.hidden && !f(), !__v175.err]; });
  ok('電視：畫面貼在電視上、預設沒聲音、按鈕按得到、換台、放大、關掉', tv.every(Boolean), tv);
  await E(() => window.__T.travel('esconIn')); await W(14000);
  await E(() => window.__v172.open()); await W(2500);
  const big = () => E(() => { const q = document.getElementById('v175-box').getBoundingClientRect(); return [q.width > 60 && q.right > 0 && q.left < innerWidth && q.bottom > 0 && q.top < innerHeight, q.x | 0, q.y | 0, q.width | 0, q.height | 0]; });
  const b1 = await big(); ok('球場大螢幕：打開就在眼前', b1[0], b1);
  await E(() => window.__dbg.cam(1.5, 0.05, 6)); await W(2500); const b2 = await big(); ok('球場大螢幕：轉到側邊換側邊螢幕播', b2[0], b2);
  await E(() => { __v175.turnOff(); document.getElementById('goPanel').hidden = false; }); await W(2500);
  ok('在球場打開去哪裡，公司按鈕還在', await E(() => document.getElementById('v171-go-jio').offsetWidth > 0)); await E(() => { document.getElementById('goPanel').hidden = true; });
  await E(() => window.__T.travel('escon')); await W(13000);
  await E(() => window.__dbg.tp(-3, 757, 0)); await W(4000);
  const pit = await E(() => { let st = null; window.__T.scene.traverse(o => { if (o.name === 'escon_stage3_v51') st = o; }); return st.children.filter(o => o.isGroup && Math.abs(o.rotation.x) > 0.3 && Math.abs(o.rotation.x) < 2.8).length; });
  ok('沒有球員躺在地上', pit === 0, pit);
  await p.click('#escon-minimap-73'); await W(1200);
  const pk = await E(() => { const k = document.getElementById('v171-pick'), b = [...k.querySelectorAll('button')]; return [!k.hidden, b.length, b.map(x => { x.scrollIntoView({ block: 'center' }); const r = x.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width * 0.9, r.top + r.height / 2); return e === x ? 1 : x.textContent.slice(0, 8) + '←' + (e && (e.id || e.className || e.tagName)); })]; });
  ok('點球場地圖會打開選單，每顆都按得到', pk[0] && pk[1] > 14 && pk[2].every(v => v === 1), pk);
  await E(() => [...document.querySelectorAll('#v171-pick button')].find(b => /^3F/.test(b.textContent)).click()); await W(2500);
  const f3 = await E(() => window.__T.A.jh); ok('選 3F 會到三樓', Math.abs(f3 - 15) < 1, f3);
};
