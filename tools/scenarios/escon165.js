// 第 164～165 版：球場抵達鏡頭、三角形數量、右上角版面（電腦、手機都要跑）
//   node run.js ../index.html scenarios/escon165.js [375 812]
module.exports = async (p) => {
  const W = ms => p.waitForTimeout(ms);
  const ok = (n, pass, more) => console.log((pass ? 'OK　　 ' : '有問題 ') + n + ' ' + JSON.stringify(more));
  const tris = () => p.evaluate(() => window.__T.renderer.info.render.triangles);
  await W(7000);
  await p.evaluate(() => window.__T.travel('escon')); await W(15000);
  const cam = await p.evaluate(() => { const T = window.__T, d = new T.camera.position.constructor(); T.camera.getWorldDirection(d); return { z: +d.z.toFixed(2), y: +d.y.toFixed(2) }; });
  ok('抵達時鏡頭朝球場、沒有一直往下看', cam.z > 0.7 && cam.y > -0.5, cam);
  let t = await tris(); ok('抵達點三角形少於 35 萬', t < 350000, t);
  const m = await p.evaluate(() => { const c = getComputedStyle(document.getElementById('map')).clipPath, r = i => { const e = document.getElementById(i); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }; return { clip: c, map73: r('escon-minimap-73'), fpv: r('jio-v119-fpv-btn'), tour: r('escon-v116-tour-arrow') }; });
  const hit = (a, b) => a && b && a[2] > a[0] && b[2] > b[0] && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  ok('家裡小地圖收起來了', /inset\(50%\)/.test(m.clip), m.clip);
  ok('球場地圖、第一人稱按鈕、導覽提示條互不重疊', !hit(m.map73, m.fpv) && !hit(m.map73, m.tour) && !hit(m.fpv, m.tour), m);
  await p.evaluate(() => { window.__dbg.tp(0, 763, 0); window.__dbg.cam(Math.PI / 2, 0.5, 30); }); await W(8000);
  t = await tris(); ok('投手丘三角形少於 55 萬', t < 550000, t);
  await p.screenshot({ path: 'escon165.png' });
};
