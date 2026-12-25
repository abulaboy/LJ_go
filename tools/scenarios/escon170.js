// 第 170 版：舊館內場地停用　node run.js ../index.html scenarios/escon170.js [375 812]
module.exports = async (p) => {
  const W = ms => p.waitForTimeout(ms);
  const ok = (n, pass, more) => console.log((pass ? 'OK　　 ' : '有問題 ') + n + ' ' + JSON.stringify(more === undefined ? '' : more));
  await W(7000);
  const n = await p.evaluate(() => [window.__T.colliders.filter(c => c.z0 > 1370 && c.z1 < 1630 && c.x0 > -130 && c.x1 < 130).length, window.__T.things.length]);
  ok('舊場地的碰撞幾乎沒了', n[0] < 60, n);
  await p.evaluate(() => window.__dbg.tp(15, 1396, 0)); await W(6000);
  const q = await p.evaluate(() => [window.__dbg.pos(), window.__v170.moved]);
  ok('到了舊場地會被帶回真正的球場', Math.abs(q[0][0]) < 3 && Math.abs(q[0][1] - 796) < 3 && q[1] === 1, q);
  const b = await p.evaluate(() => { try { window.__announce73(); const m = document.getElementById('escon-minimap-73'); return [!!window.__sfx73, getComputedStyle(m).display]; } catch (e) { return String(e); } });
  ok('打者廣播、球場地圖還在', b[0] === true && b[1] === 'block', b);
};
