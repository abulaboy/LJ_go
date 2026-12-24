// 第 166～167 版：互動切換、導覽誤判、小遊戲（電腦、手機都要跑）
//   node run.js ../index.html scenarios/escon167.js [375 812]
module.exports = async (p) => {
  const W = ms => p.waitForTimeout(ms);
  const ok = (n, pass, more) => console.log((pass ? 'OK　　 ' : '有問題 ') + n + ' ' + JSON.stringify(more === undefined ? '' : more));
  const tick = n => p.evaluate(n => { for (let i = 0; i < n; i++) window.__moreTick2(0.1, performance.now() / 1000); }, n);
  const start = i => p.evaluate(i => { const t = window.__T.things[i]; window.__dbg.tp(t.x + 0.2, t.z - 0.2, 0); t.go(); }, i);
  const idx = re => p.evaluate(s => window.__T.things.findIndex(t => { try { return t.z > 630 && t.z < 970 && new RegExp(s).test(t.label()); } catch (e) { return false; } }), re);
  const on = () => p.evaluate(() => [__G71.on(), __G80.on(), __RUN47.runActive]);
  await W(7000);
  await p.evaluate(() => window.__T.travel('escon')); await W(10000); await tick(12);
  const st = await p.evaluate(() => { const e = document.getElementById('escon-v116-tour-arrow'); return [__TOUR63.active, __JIO_TOUR_V115.getState().active, !!e && getComputedStyle(e).display !== 'none']; });
  ok('沒開導覽時不顯示導覽提示、不算路線', !st[0] && !st[1] && !st[2], st);
  await p.evaluate(() => window.__dbg.tp(0, 744, 0)); await W(3000);
  const seen = new Set();
  for (let i = 0; i < 9; i++) { seen.add(await p.evaluate(() => document.getElementById('prompt').textContent)); await p.evaluate(() => document.getElementById('v166-next').click()); await W(1500); }
  ok('本壘附近每個動作都換得到', seen.size >= 6, [...seen]);
  await start(await idx('全壘打大賽')); await W(3500); await tick(6); await W(2500);
  const sw = await p.evaluate(() => { const b = document.getElementById('escon-baseball-ui-v71').children[1].lastChild, r = b.getBoundingClientRect(); return [0.05, 0.5, 0.95].map(k => document.elementFromPoint(r.left + r.width * k, r.top + r.height / 2) === b); });
  ok('揮棒按鈕整顆都按得到', sw.every(Boolean), sw);
  await p.screenshot({ path: 'escon167.png' });
  await start(await idx('投手丘三振挑戰')); await W(3000); await tick(4);
  let s = await on(); ok('一次只有一個小遊戲', s[0] === 'idle' && s[1] === true, s);
  await start(await idx('外野接球挑戰')); await W(2500); await tick(4); s = await on(); ok('換成外野接球', s[0] === 'catch' && !s[1], s);
  await p.evaluate(() => window.__T.travel('park')); await W(4000); await tick(6);
  s = await on(); const pos = await p.evaluate(() => window.__dbg.pos());
  ok('去別的地方小遊戲就結束、人沒有被拉回來', s[0] === 'idle' && !s[1] && !s[2] && pos[1] < 0, [s, pos]);
};
