// 第 169 版：看台下美食街（電腦、手機都要跑）
//   node run.js ../index.html scenarios/escon169.js [375 812]
module.exports = async (p) => {
  const W = ms => p.waitForTimeout(ms);
  const ok = (n, pass, more) => console.log((pass ? 'OK　　 ' : '有問題 ') + n + ' ' + JSON.stringify(more === undefined ? '' : more));
  await W(7000);
  ok('不在球場時還沒蓋', await p.evaluate(() => !__v169.built));
  await p.evaluate(() => window.__T.travel('escon')); await W(12000);
  ok('進球場就蓋好', await p.evaluate(() => __v169.built));
  const r = await p.evaluate(() => {
    const T = window.__T, L = t => { try { return t.label(); } catch (e) { return ''; } }, find = s => T.things.find(t => t.z > 700 && t.z < 730 && new RegExp(s).test(L(t)));
    const o = { food: [], walk: [] };
    for (const f of ['起司拼盤', '拉麵', '烤豬', '和牛']) { const t = find('點.*' + f); window.__dbg.tp(t.x, t.z, Math.PI); t.go(); const a = L(t); t.go(); o.food.push(/吃掉/.test(a) && /點/.test(L(t))); }
    const g = find('戴上耳朵'); g.go(); const a = L(g); g.go(); o.ears = /拿下/.test(a) && /戴上/.test(L(g));
    // 從正門走到每一攤
    for (const s of ['問服務台', '戴上耳朵', '點起司', '洗手間', '點味噌', '點烤豬', '點和牛']) {
      const t = find(s); window.__dbg.tp(0, 700, 0); T.step(0, 0, 0);
      const sd = t.x > 0 ? 1 : -1, way = [[sd * 4, 712.5], [sd * 16.7, 714.9], [t.x, 715.3], [t.x, t.z]]; let done = 0;
      for (const w of way) for (let k = 0; k < 1500; k++) { const dx = w[0] - T.pos.x, dz = w[1] - T.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) { done++; break; } T.step(dx / d * 1.9, dz / d * 1.9, 1 / 60); }
      o.walk.push(done === way.length);
    }
    window.__dbg.tp(33.4, 712, Math.PI); T.step(0, 0, 0); for (let k = 0; k < 300; k++) T.step(0, -1.9, 1 / 60); o.wall = T.pos.z;
    o.places = __v169.places.map(q => { const s = __v169.spot(q[1], q[2]); return Math.hypot(s[0] - q[1], s[1] - q[2]) < 1.5; });
    find('問服務台').go(); return o;
  });
  ok('四種餐點：點了會出現、吃了會不見', r.food.every(Boolean), r.food);
  ok('耳朵髮箍戴上、拿下', r.ears);
  ok('從正門走得到七間攤位', r.walk.every(Boolean), r.walk);
  ok('紅磚牆走不過去', r.wall > 709.3, r.wall);
  ok('服務台帶路的八個地方都站得住', r.places.every(Boolean), r.places);
  await p.evaluate(() => { const t = window.__T.things.find(t => { try { return /問服務台/.test(t.label()); } catch (e) {} }); window.__dbg.tp(t.x, t.z, Math.PI); t.go(); }); await W(2500);
  const b = await p.evaluate(() => [...document.querySelectorAll('#v169-guide button')].map(b => { const r = b.getBoundingClientRect(); return [0.05, 0.5, 0.95].every(k => document.elementFromPoint(r.left + r.width * k, r.top + r.height / 2) === b); }));
  ok('帶路按鈕每顆都按得到', b.length === 9 && b.every(Boolean), b);
  await p.screenshot({ path: 'escon169.png' });
  await p.click('#v169-guide button'); await W(3000);
  const q = await p.evaluate(() => [window.__dbg.pos(), document.getElementById('v169-guide').hidden]);
  ok('按「投手丘」會帶過去', Math.hypot(q[0][0], q[0][1] - 760.8) < 2 && q[1], q);
};
