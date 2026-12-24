// 第 168 版：走廊進主臥不會卡、球場裡面是真正的球場（電腦、手機都要跑）
//   node run.js ../index.html scenarios/escon168.js [375 812]
module.exports = async (p) => {
  const W = ms => p.waitForTimeout(ms);
  const ok = (n, pass, more) => console.log((pass ? 'OK　　 ' : '有問題 ') + n + ' ' + JSON.stringify(more === undefined ? '' : more));
  await W(7000);
  const r = await p.evaluate(() => {
    const T = window.__T, out = {};
    // 主臥門、書房門先打開（平常走近會自動開）
    T.colliders.forEach(c => { if ((c.x0 > 7.7 && c.x1 < 8 && c.z0 > 12.5 && c.z1 < 13.6) || (c.x0 > 6.5 && c.x1 < 7.6 && c.z0 > 14.3 && c.z1 < 14.6)) c.on = false; });
    for (const [n, z0, dir, goal, xs, as] of [['進', 12.2, 1, 14.95, [6.8, 7, 7.2, 7.4, 7.58], [-0.8, -0.4, -0.2, 0, 0.1, 0.2, 0.3, 0.4]], ['出', 16.2, -1, 13.9, [6.9, 7.2, 7.5, 7.8], [-0.8, -0.4, 0]]]) {
      let ok = 0, all = 0;
      for (const a of as) for (const x of xs) {
        window.__dbg.tp(x, z0, 0); T.step(0, 0, 0); all++;
        for (let k = 0; k < 300; k++) { T.step(Math.sin(a) * 1.9, Math.cos(a) * 1.9 * dir, 1 / 60); if ((T.pos.z - goal) * dir > 0) { ok++; break; } }
      }
      out[n] = [ok, all];
    }
    return out;
  });
  ok('走廊斜斜走進主臥都過得去', r['進'][0] === r['進'][1], r['進']);
  ok('主臥走出走廊都過得去', r['出'][0] === r['出'][1], r['出']);
  await p.evaluate(() => { const b = [...document.querySelectorAll('#goList button')].find(b => /球場裡面/.test(b.textContent)); b.click(); });
  await W(14000);
  const q = await p.evaluate(() => window.__dbg.pos());
  ok('「球場裡面」到真正球場的草地', Math.abs(q[0]) < 3 && Math.abs(q[1] - 796) < 3, q);
  await p.screenshot({ path: 'escon168.png' });
};
